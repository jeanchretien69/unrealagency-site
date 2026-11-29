import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Phone control: gives a signed 12-hour pass to a signed-in, approved person who has the "phone" box ticked (admin always).
// The pass only works for ONE phone address (body {host}: phone.unrealagency.ai = Mac phones, mtl.unrealagency.ai = Montréal phone). Secret: Edge Function secret PHONE_SECRET (set in the Supabase dashboard).
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const HOSTS: Record<string, string | null> = { "phone.unrealagency.ai": null, "mtl.unrealagency.ai": "mtl" }; // address -> phone_devices serial for single-phone addresses
const b64u = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
  const { data: u } = await admin.auth.getUser(tok);
  if (!u?.user) return json({ error: "Please sign in again" }, 401);
  const { data: me } = await admin.from("profiles").select("role,approved,perms").eq("id", u.user.id).maybeSingle();
  const ok = !!me && me.approved !== false && (me.role === "admin" || (me.perms || []).includes("phone"));
  if (!ok) return json({ error: "no access" }, 403);
  let want = "phone.unrealagency.ai";
  try { const b = await req.json(); if (b && typeof b.host === "string") want = b.host.toLowerCase(); } catch { /* no body = Mac phones */ }
  if (!(want in HOSTS)) return json({ error: "unknown phone" }, 400);
  const only = HOSTS[want];
  if (only && me!.role !== "admin") {
    const { data: row } = await admin.from("phone_devices").select("serial").eq("serial", only).contains("allow", [u.user.id]).maybeSingle();
    if (!row) return json({ error: "no access" }, 403);
  }
  const HOST = want;
  const secret = Deno.env.get("PHONE_SECRET") || "";
  if (secret.length < 24) return json({ error: "not_set_up" }, 500);
  const end = Date.now() + 12 * 3600 * 1000;
  const body = `${u.user.id}~${end}~${HOST}`;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = b64u(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
  return json({ url: `https://${HOST}/?vbpass=${body}~${sig}`, host: HOST });
});
