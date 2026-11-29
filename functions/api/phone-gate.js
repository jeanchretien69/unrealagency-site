// Phone gate for the Montréal phone reader (Windows PC, phone at mtl.unrealagency.ai).
// The reader calls: GET /api/phone-gate?host=<phone host> with "cookie: vb_pass=<pass>" (and x-forwarded-host).
// We ask the Supabase function phone-gate (signature, expiry, address, person's access today) and answer 200 or 401.
// No redirect, no cache. Called by the PC with no session, so it must stay outside any sign-in or bot check.
const SB_URL = 'https://ljhpdqttcxwgufcejfor.supabase.co';
const SB_KEY = 'sb_publishable_Nu7S4SnvuTFRg1ODn4VVrA_hCH5X1wY';
const H = { 'Cache-Control': 'no-store' };

async function gate(request) {
  const url = new URL(request.url);
  const host = (url.searchParams.get('host') || request.headers.get('x-forwarded-host') || '').toLowerCase();
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)vb_pass=([^;]+)/);
  const pass = m ? m[1] : '';
  if (!host || !/^[A-Za-z0-9._~-]{20,400}$/.test(pass)) return new Response(null, { status: 401, headers: H });
  try {
    const r = await fetch(`${SB_URL}/functions/v1/phone-gate?host=${encodeURIComponent(host)}`, {
      headers: { apikey: SB_KEY, 'x-pass': pass },
      signal: AbortSignal.timeout(6000),
    });
    return new Response(null, { status: r.status === 200 ? 200 : 401, headers: H });
  } catch (e) {
    return new Response(null, { status: 503, headers: H });
  }
}
export const onRequestGet = ({ request }) => gate(request);
