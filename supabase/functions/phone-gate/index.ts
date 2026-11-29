import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Phone control gate: a phone reader asks "is this pass still good?".
// Pass comes in the x-pass header (Mac reader) or the vb_pass cookie (Montréal reader, via /api/phone-gate).
// Host comes from ?host= or the x-forwarded-host header.
// 200 = yes (body: {all, phones} = which phones). Anything else = no.
// Checks: signature, one phone address only, not expired, and the person still has access today.
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
// phone address -> phone_devices serial that holds its access list (null = Mac phones, per-serial lists)
const HOSTS: Record<string, string | null> = { "phone.unrealagency.ai": null, "mtl.unrealagency.ai": "mtl" };
const H = { "Cache-Control": "no-store" };
const no = () => new Response("no", { status: 401, headers: H });
const ok = (d: unknown) => new Response(JSON.stringify(d), { status: 200, headers: { ...H, "Content-Type": "application/json" } });
const b64u = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const cookie = (c: string, name: string) => { for (const part of c.split(";")) { const i = part.indexOf("="); if (i > 0 && part.slice(0, i).trim() === name) { try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return part.slice(i + 1).trim(); } } } return ""; };

Deno.serve(async (req: Request) => {
  const host = (new URL(req.url).searchParams.get("host") || req.headers.get("x-forwarded-host") || "").toLowerCase().split(":")[0];
  const pass = req.headers.get("x-pass") || cookie(req.headers.get("cookie") || "", "vb_pass");
  const p = pass.split("~");
  if (p.length !== 4 || !(host in HOSTS)) return no();
  const [uid, end, phone, sig] = p;
  if (phone !== host || !(Number(end) > Date.now())) return no();
  const secret = Deno.env.get("PHONE_SECRET") || "";
  if (secret.length < 24) return no();
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const want = b64u(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${uid}~${end}~${phone}`)));
  if (!same(want, sig)) return no();
  // access can be taken away any time: check the person today
  const { data: me } = await admin.from("profiles").select("role,approved,perms").eq("id", uid).maybeSingle();
  if (!me || me.approved === false || !(me.role === "admin" || (me.perms || []).includes("phone"))) return no();
  if (me.role === "admin") return ok({ all: true, phones: [] });
  const only = HOSTS[host];
  if (only) {
    // a single-phone address (Montréal): the person must be ticked on that phone in 🔐 Access
    const { data: row } = await admin.from("phone_devices").select("serial").eq("serial", only).contains("allow", [uid]).maybeSingle();
    return row ? ok({ all: false, phones: [only] }) : no();
  }
  // Mac phones: which phones this person may open (🔐 Access in Phone control)
  const { data: rows } = await admin.from("phone_devices").select("serial").contains("allow", [uid]);
  return ok({ all: false, phones: (rows || []).map((r: { serial: string }) => r.serial) });
});
