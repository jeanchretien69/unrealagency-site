// 🤖 Supervision AI — v3 (Dec 4 2026 rebrand). One day at a time, every job Claude does, at a glance.
// Week strip on top → pick a day → its jobs in time order, with clear status. Right side: what needs Gael,
// the Tinder inbox (unanswered chats + IGs to add). Data: ai_tasks / ai_templates / x_session_status /
// tinder_leads / bunny_videos. Admin only.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const LANES = {
  ops: ['⚙️', 'Claude jobs', '#9b8cff'], dating: ['💘', 'Dating', '#ff5fa2'], snap: ['👻', 'Snap & FB', '#f5c400'],
  ig: ['📷', 'Instagram', '#ff4f8b'], x: ['🐦', 'Twitter / X', '#38a8ff'], bunny: ['🐰', 'Bunny', '#ff7ac6'],
  photos: ['📸', 'Photos', '#b58cff'], me: ['🎬', 'Papagael', '#ff8a4c'], shop: ['👕', 'Shop', '#2ad1c9'],
  tech: ['🛠', 'Tech', '#7c8cff'], 'personal-brand': ['🎬', 'Papagael', '#ff8a4c'], gym: ['💪', 'Gym', '#34c38f'], tinder: ['🔥', 'Tinder', '#ff6b5f'], business: ['💼', 'Business', '#9aa0a6'], admin: ['🗂', 'Admin', '#9aa0a6'],
};
const ST = {
  done: ['Done', '✓'], doing: ['Working', '●'], now: ['Now', '●'], late: ['No proof yet', '!'], missed: ['Not done', '✕'],
  blocked: ['Needs you', '!'], skip: ['Skipped', '–'], later: ['Later', '○'], plan: ['Planned', '○'],
};
const TZ = 'Asia/Bangkok';
// 📋 Copy prompt: one standard prompt per job = intro + the job's guide + the one closing line that ticks it here
const jobPrompt = tp => `Job for Gael (Unreal Agency): ${tp.title}${tp.at_time ? ' (planned ' + tp.at_time.slice(0, 5) + ' Bangkok)' : ''}.
Reply to me in English, short. Things I must do go in **bold**. Load the skill "unreal-job-rules" first.
Never touch phone network settings, Wi-Fi, Apple ID or account settings. Never post on the model accounts without my OK unless this job says so. Open a NEW Chrome tab for your work and close it when done.

THE JOB:
${String(tp.guide || tp.detail || '').replace(/\{tab:(\w+)\}/g, 'unrealagency.ai/members#$1').split('\n').filter(l => !/^\s*PROOF\b/i.test(l)).join('\n').trim()}

WHEN I SAY "go" = do one full run.

END OF EVERY RUN — MANDATORY, this is the only way the job gets ticked in Supervision AI (Supabase project ljhpdqttcxwgufcejfor, execute_sql):
select job_done(${tp.id}, '<1 line with the numbers>', <how many actions>);
If you can't finish because I must do something:
select job_blocked(${tp.id}, '<exactly what I must do>');
Then 3 lines max to me: what you did, numbers, anything I must do (bold).`;
const workday = (t = Date.now()) => new Date(t - 5 * 3600e3).toLocaleDateString('en-CA', { timeZone: TZ });
const shift = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const D_ = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const fmt = (ts, tz = TZ) => new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).toLowerCase().replace(' ', '');
const at = (day, hm) => { const [h, m] = hm.split(':').map(Number); const t = Date.parse(day + 'T00:00:00+07:00') + (h * 60 + m) * 60e3; return h < 5 ? t + 864e5 : t; };

const CSS = `
.sx{--bg:var(--surface);--cd:var(--card);--cd2:var(--blush);--ln:var(--line);--tx:var(--ink);--mu:var(--muted);--pk:var(--pink);--ok2:var(--ok);--wa:var(--warn);--bd:var(--bad);color:var(--tx)}
.sx *{box-sizing:border-box}
.sx-sticky{position:sticky;top:0;z-index:30;background:var(--surface);padding:6px 0 4px;margin-bottom:10px;border-bottom:1px solid var(--line)}
.sx-sticky .sx-week{margin-bottom:6px;align-items:stretch}.sx-sticky .sx-btn{flex:none;align-self:center}
.sx-day{margin-bottom:26px;scroll-margin-top:160px}
.sx-dh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:6px 0 10px}
.sx-dh h2{margin:0;font-size:24px;font-family:var(--display);letter-spacing:-.02em}
.sx-dh span{color:var(--muted);font-size:13.5px}.sx-dh em{font-style:normal;margin-left:auto;font-size:13px;color:var(--muted)}.sx-dh em b{color:var(--bad)}
.sx-dp{display:block;flex-basis:100%;height:5px;border-radius:5px;background:var(--blush);overflow:hidden}.sx-dp i{display:block;height:100%;background:var(--ok)}
.sx-day.tod .sx-dh h2{color:var(--pink-deep)}
.sx-job{background:var(--cd);border:1px solid var(--ln);border-radius:16px;overflow:hidden;transition:border-color .15s}
.sx-job:hover{border-color:var(--pk)}.sx-job .sx-row{border:0;border-radius:0;background:transparent}.sx-job .sx-row:hover{transform:none}
.sx-job.open{border-color:var(--pk);box-shadow:0 8px 24px -16px var(--pink)}.sx-job.open .go{transform:rotate(180deg)}
.sx-dt{padding:0 16px}.sx-job.open .sx-dt{padding:2px 16px 16px;border-top:1px solid var(--line)}
.sx-guide{margin-top:12px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--surface)}.sx-guide summary{cursor:pointer;font-weight:800;font-size:13.5px}.sx-guide .g{white-space:pre-wrap;font-size:13.5px;line-height:1.55;margin-top:8px}
.sx-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.sx-chips i{font-style:normal;font-size:11.5px;padding:2px 7px;border-radius:99px;background:var(--blush);color:var(--muted)}.sx-chips i b{color:var(--ink)}.sx-chips i.f{background:rgba(52,195,143,.15)}
.sx-posts{background:var(--card);border:1px solid var(--line);border-left:6px solid #ff8a4c;border-radius:14px;padding:10px 14px;margin:0 0 12px}.sx-posts h4{margin:0 0 6px;font-size:13px}.sx-post{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:6px 0;border-top:1px solid var(--line)}.sx-post:first-of-type{border-top:0}.sx-post b{font-size:13.5px;flex:1 1 220px}.sx-post span{display:flex;flex-wrap:wrap;gap:4px}.sx-pl{border:1px solid var(--line);background:var(--surface);border-radius:99px;padding:3px 9px;font-size:12px;font-weight:700;cursor:pointer;color:var(--muted)}.sx-pl.on{background:rgba(52,195,143,.18);border-color:var(--ok);color:var(--ink)}
.sx-hub{display:flex;flex-wrap:wrap;gap:6px}.sx-hub .sx-tab{margin:0;padding:6px 10px}
.sx-tab{border:1px solid var(--pink);background:var(--pink-soft);color:var(--pink-deep);border-radius:9px;padding:2px 9px;font-size:12.5px;font-weight:700;cursor:pointer;margin:0 2px}
.sx-ta{width:100%;font:inherit;font-size:13px;border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--card);color:var(--ink)}
.sx-dt .what{color:var(--muted);font-size:13.5px;margin:10px 0 0}
.sx-dt h4{margin:16px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.sx-dt ul{margin:0;padding-left:18px;line-height:1.6;font-size:14.5px}.sx-dt .you{border:2px solid var(--pink);border-radius:14px;padding:10px 14px;background:var(--surface)}.sx-dt .you li{font-weight:700}
.sx-dt a{color:var(--pink-deep);font-weight:700;text-decoration:none}
.go{transition:transform .2s}
.sx-f b{margin-left:4px}
.sx-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.sx-top .grow{flex:1}
.sx-btn{border:1px solid var(--ln);background:var(--cd);color:var(--tx);border-radius:12px;padding:8px 13px;font-size:13px;font-weight:600;cursor:pointer}
.sx-btn:hover{border-color:var(--pk)}.sx-btn.pk{background:var(--pk);border-color:var(--pk);color:#fff}
.sx-week{display:flex;gap:8px;overflow-x:auto;padding:10px 2px 6px;margin-bottom:18px;scrollbar-width:none}
.sx-week::-webkit-scrollbar{display:none}
.sx-d{flex:1 0 70px;border:1px solid var(--ln);background:var(--cd);color:var(--tx);border-radius:16px;padding:10px 8px 9px;cursor:pointer;text-align:center;position:relative}
.sx-d small{display:block;font-size:11px;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.sx-d b{display:block;font-size:22px;margin:2px 0 6px;font-family:var(--display)}
.sx-d i{display:block;height:4px;border-radius:4px;background:var(--cd2);overflow:hidden}.sx-d i em{display:block;height:100%;background:var(--ok2)}
.sx-d.tod:after{content:"TODAY";position:absolute;top:-8px;left:50%;transform:translateX(-50%);font-size:9px;font-weight:900;background:var(--pk);color:#fff;border-radius:9px;padding:2px 7px;letter-spacing:.06em}
.sx-d.on{background:var(--pk);color:#fff;border-color:var(--pk)}.sx-d.on small{color:#fff;opacity:.85}.sx-d.on i{background:rgba(255,255,255,.35)}.sx-d.on i em{background:#fff}
.sx-hero{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:14px}
.sx-hero h2{margin:0;font-size:30px;letter-spacing:-.02em;line-height:1;font-family:var(--display)}
.sx-hero p{margin:6px 0 0;color:var(--mu);font-size:14px}
.sx-stats{display:flex;gap:8px;margin-left:auto;flex-wrap:wrap}
.sx-s{background:var(--cd);border:1px solid var(--ln);border-radius:14px;padding:9px 14px;min-width:86px}
.sx-s b{display:block;font-size:22px;font-family:var(--display)}.sx-s span{white-space:nowrap;font-size:11.5px;color:var(--mu);font-weight:600}
.sx-s{cursor:pointer;text-align:left;font:inherit;color:inherit}.sx-s:hover{border-color:var(--pk)}.sx-s.on{border:2px solid var(--pk);background:var(--pink-soft)}.sx-s.ok b{color:var(--ok2)}.sx-s.bd b{color:var(--bd)}
.sx-prog{height:8px;border-radius:9px;background:var(--cd2);overflow:hidden;display:flex;margin-bottom:20px}
.sx-prog i{height:100%}.sx-prog .a{background:var(--ok2)}.sx-prog .b{background:var(--pk)}.sx-prog .c{background:var(--bd)}
.sx-grid{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:20px;align-items:start}
.sx-list{display:flex;flex-direction:column;gap:8px}
.sx-row{display:grid;grid-template-columns:24px 42px minmax(0,1fr) auto 14px;gap:12px;align-items:center;background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:12px 14px;cursor:pointer;transition:border-color .15s,transform .15s}
.sx-row:hover{border-color:var(--pk);transform:translateY(-1px)}
.sx-row .go{color:var(--mu);font-size:18px}
.sx-ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,var(--lc) 28%,transparent)}
.sx-job{border-left:6px solid var(--lc) !important;background:linear-gradient(90deg,color-mix(in srgb,var(--lc) 9%,var(--cd)),var(--cd) 55%)}
.sx-t b .ln{font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--lc);margin-right:6px}
.sx-ck{width:24px;height:24px;border-radius:50%;border:2px solid color-mix(in srgb,var(--lc) 70%,var(--line));background:transparent;cursor:pointer;display:grid;place-items:center;font-size:13px;color:#fff;padding:0;transition:.2s}.sx-ck:hover{background:color-mix(in srgb,var(--ok) 25%,transparent);border-color:var(--ok)}.sx-ck.on{background:var(--ok);border-color:var(--ok)}
.sx-job.sx-gone{transition:opacity .45s,transform .45s,height .45s .1s,margin .45s .1s;opacity:0;transform:translateX(24px)}
.sx-arch{margin-top:10px;border:1px dashed var(--line);border-radius:14px;padding:6px 10px}.sx-arch summary{cursor:pointer;font-weight:800;font-size:13.5px;color:var(--muted);padding:4px 2px}.sx-arch .sx-list{margin-top:6px;opacity:.75}
.sx-t{min-width:0}.sx-t b{display:block;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-t span{display:block;font-size:13px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;margin-top:2px}
.sx-pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;border-radius:999px;padding:5px 11px;white-space:nowrap;background:var(--cd2);color:var(--mu)}
.s-done .sx-pill{background:var(--okbg);color:var(--ok)}
.s-doing .sx-pill,.s-now .sx-pill{background:var(--pink-soft);color:var(--pink-deep)}.s-doing,.s-now{border-color:var(--pk)}.sx-job.s-blocked,.sx-job.s-missed,.sx-job.s-late{border-color:color-mix(in srgb,var(--bad) 45%,transparent)}.sx-job.s-skip{opacity:.5}.sx-job.s-plan{background:transparent;border-style:dashed}
.sx-job.s-late .sx-pill{background:color-mix(in srgb,#f59e0b 18%,transparent);color:#b45309}.sx-job.s-late{border-color:color-mix(in srgb,#f59e0b 55%,transparent)}
.s-late-x .sx-pill,.s-missed .sx-pill,.s-blocked .sx-pill{background:var(--badbg);color:var(--bad)}.s-blocked,.s-missed{border-color:color-mix(in srgb,var(--bad) 45%,transparent)}
.s-skip{opacity:.5}.s-plan{background:transparent;border-style:dashed}
.sx-mini{display:inline-block;width:70px;height:6px;border-radius:6px;background:var(--cd2);overflow:hidden;vertical-align:middle;margin-left:8px}.sx-mini em{display:block;height:100%;background:var(--pk)}
.sx-side{display:flex;flex-direction:column;gap:14px;position:sticky;top:200px;max-height:calc(100vh - 210px);overflow-y:auto;overscroll-behavior:contain;padding-right:4px;scrollbar-width:thin}
.sx-side>.sx-box{flex:none}
.sx-tdg{border-top:1px solid var(--line);padding:6px 0}.sx-tdg:first-of-type{border-top:0}
.sx-tdg summary{cursor:pointer;font-weight:800;font-size:13.5px;display:flex;align-items:center;gap:8px;padding:4px 0;list-style:none}.sx-tdg summary::-webkit-details-marker{display:none}
.sx-tdg summary:before{content:'›';display:inline-block;transition:transform .15s;color:var(--muted)}.sx-tdg[open] summary:before{transform:rotate(90deg)}
.sx-tdg summary span{margin-left:auto;font-size:11.5px;background:var(--blush);border-radius:999px;padding:1px 8px;color:var(--muted)}
.sx-td{display:flex;gap:9px;align-items:flex-start;padding:6px 2px;font-size:13.5px;line-height:1.4;cursor:pointer;border-radius:8px}.sx-td:hover{background:var(--blush)}
.sx-td input{margin-top:2px;width:17px;height:17px;accent-color:var(--pink);flex:none}.sx-td small{display:block;color:var(--muted);font-size:12px}
.sx-td.dn span{text-decoration:line-through;opacity:.5}
.sx-out{opacity:0;transform:translateX(12px);overflow:hidden;transition:opacity .35s ease,transform .35s ease,height .4s ease,padding .4s ease,margin .4s ease;padding-top:0!important;padding-bottom:0!important;margin:0!important}
.sx-lk{border:0;background:none;color:var(--pink-deep);font-weight:700;font-size:12.5px;cursor:pointer;padding:6px 0 0}
.sx-go{display:flex;flex-wrap:wrap;gap:6px}.sx-go button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;padding:6px 10px;font-size:12.5px;font-weight:600;cursor:pointer}.sx-go button:hover{border-color:var(--pink)}
.sx-box{background:var(--cd);border:1px solid var(--ln);border-radius:20px;padding:16px}
.sx-box h3{margin:0 0 10px;font-size:15px;display:flex;align-items:center;gap:8px}
.sx-box h3 span{margin-left:auto;font-size:12px;background:var(--cd2);border-radius:999px;padding:2px 9px;color:var(--mu)}
.sx-fshots{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.sx-fshots img{width:72px;height:128px;object-fit:cover;border-radius:8px;cursor:zoom-in;background:#000}.sx-fwhy{opacity:.7;font-size:12.5px}.sx-fd{border:2px solid #f5a524}
.sx-box.need{border:2px solid var(--bad);background:var(--badbg)}
.sx-it{padding:10px 0;border-top:1px solid var(--ln);font-size:13px;line-height:1.45}.sx-it:first-of-type{border-top:0;padding-top:0}
.sx-it b{display:block;font-size:13.5px}.sx-it p{margin:3px 0 8px}
.sx-it a,.sx-dr a{color:var(--pink-deep);font-weight:700;text-decoration:none}
.sx-it .sx-btn{padding:6px 10px;font-size:12px}
.sx-empty{color:var(--mu);font-size:13px}
.sx-filter{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.sx-f{border:1px solid var(--ln);background:var(--cd);color:var(--mu);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:700;cursor:pointer}
.sx-f.on{background:var(--ink);color:var(--surface);border-color:var(--ink)}
.sx-ov{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.35);backdrop-filter:blur(3px);display:flex;justify-content:flex-end}
.sx-dr{width:min(560px,100%);height:100%;overflow:auto;background:var(--surface);color:var(--ink);border-left:1px solid var(--line);padding:22px 22px 60px;box-shadow:-20px 0 50px rgba(0,0,0,.2);animation:sxin .2s ease}
@keyframes sxin{from{transform:translateX(40px);opacity:0}}
.sx-dr .hd{display:flex;gap:12px;align-items:flex-start}.sx-dr .hd .sx-ic{flex:none}
.sx-dr h2{margin:0;font-size:20px;line-height:1.25;font-family:var(--display)}
.sx-dr .x{margin-left:auto;border:0;background:var(--blush);color:var(--ink);width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer;flex:none}
.sx-dr .what{color:var(--muted);font-size:13.5px;margin:6px 0 0}
.sx-dr .sum{font-size:16px;line-height:1.5;margin:18px 0;padding:14px 16px;border-radius:16px;background:var(--blush)}
.sx-dr h4{margin:20px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.sx-dr ul{margin:0;padding-left:18px;line-height:1.6;font-size:14.5px}
.sx-dr .you{border:2px solid var(--pink);border-radius:16px;padding:12px 16px;background:var(--card)}
.sx-dr .you li{font-weight:700}
.sx-pp{display:flex;flex-direction:column;gap:6px}
.sx-p{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);font-size:14px}
.sx-p small{color:var(--muted);grid-column:1/-1;font-size:12.5px}.sx-p .w{font-size:12px;color:var(--muted);font-weight:700}
.sx-log{font-size:13px;color:var(--muted);white-space:pre-wrap;line-height:1.55;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.sx-nd{margin-top:8px;padding:12px 14px;border-radius:14px;background:var(--badbg);color:var(--bad);font-weight:700}
.sx-bars{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px 14px}
.sx-bar small{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:3px}.sx-bar small b{color:var(--ink)}
.sx-bar i{display:block;height:6px;border-radius:6px;background:var(--blush);overflow:hidden}.sx-bar i em{display:block;height:100%;background:var(--pink)}.sx-bar.f i em{background:var(--ok)}
body.sv-full .side,body.sv-full header.nav,body.sv-full .aisub{display:none!important}
body.sv-full main.wrap{max-width:none!important}body.sv-full .app{display:block!important}
@media (max-width:900px){.sx-grid{grid-template-columns:1fr}.sx-side{position:static!important;order:-1;max-height:none!important;overflow:visible}}
@media (max-width:600px){
 .sx-hero h2{font-size:24px}.sx-stats{margin-left:0;width:100%}.sx-s{flex:1;min-width:0;padding:8px 10px}
 .sx-row{grid-template-columns:22px 36px minmax(0,1fr) 12px;gap:8px;padding:11px}.sx-ic{width:36px;height:36px;font-size:17px}
 .sx-row .sx-pill{grid-column:3;grid-row:2;justify-self:start}.sx-row .go{grid-row:1/3;grid-column:4}.sx-row .sx-ck,.sx-row>span:first-child{grid-row:1/3;align-self:center}.sx-row .sx-ic{grid-row:1/3}.sx-ck{width:22px;height:22px}
 .sx-ov{align-items:flex-end}.sx-dr{height:92%;border-radius:22px 22px 0 0;border-left:0;padding:18px 16px 50px}
}`;

let svTimer = null, svDay = null, svTd = (() => { try { return JSON.parse(localStorage.getItem('sx-td')) || { now: 1, today: 1 }; } catch (e) { return { now: 1, today: 1 }; } })(),  svLane = 'all', svStat = '', svOpen = new Set();

export async function supervisionView(sb, isOn = () => true) {
  const v = document.getElementById('view');
  if (!document.getElementById('svCss8')) { document.getElementById('svCss')?.remove(); document.getElementById('svCss3')?.remove(); document.getElementById('svCss4')?.remove(); document.getElementById('svCss5')?.remove(); document.getElementById('svCss6')?.remove(); document.getElementById('svCss7')?.remove(); const st = document.createElement('style'); st.id = 'svCss8'; st.textContent = CSS; document.head.appendChild(st); }
  clearInterval(svTimer);
  const today = workday(), from = shift(today, -6), to = shift(today, 7);
  if (!svDay || svDay < from || svDay > to) svDay = today;

  const load = async () => {
    await sb.rpc('ai_fill_day', { p_day: today }); await sb.rpc('ai_autoproof', { p_day: today }).then(() => {}, () => {});
    const [t, tp, xs, tl, b, td, xq, cp, fd, ph, st] = await Promise.all([
      sb.from('ai_tasks').select('*').gte('day', from).lte('day', to).order('day').order('at_time').order('sort'),
      sb.from('ai_templates').select('*').eq('active', true),
      sb.rpc('x_session_status', { p_from: from, p_to: to }),
      sb.from('tinder_leads').select('*').in('stage', ['unanswered', 'got_ig']).order('updated_at', { ascending: false }),
      sb.from('bunny_videos').select('*').eq('status', 'ready').order('id'),
      sb.from('my_todos').select('id,title,bucket,area,note').eq('done', false).order('sort').order('created_at'),
      sb.from('x_plan').select('account,day,posted_at').lte('day', today),
      sb.from('content_posts').select('*').gte('day', from).lte('day', to).order('at_time'),
      sb.from('tt_findings').select('*').eq('status', 'new').order('at', { ascending: false }),
      sb.from('phone_health').select('*'),
      sb.from('snap_crm').select('id,name,phone,next_at,next_what,stage').not('next_at', 'is', null).lt('next_at', new Date(Date.now() + 7 * 864e5).toISOString()).order('next_at', { ascending: true }),
    ]);
    if (t.error) throw t.error;
    return { tasks: t.data || [], tpl: tp.data || [], xs: xs.data || [], tinder: tl.data || [], bunny: b.data || [], todos: td.data || [], xq: xq.data || [], cp: cp.data || [], fd: fd.data || [], ph: ph.data || [], st: (st.data || []).map(x => ({ id: x.id, name: x.name, phone: x.phone, text_at: x.next_at, note: x.next_what })) };
  };

  const items = (D, d) => {
    const now = Date.now(), out = [];
    const rows = D.tasks.filter(x => x.day === d);
    const list = rows.length ? rows : d > today ? D.tpl.map(x => ({ template_id: x.id, lane: x.lane, title: x.title, detail: x.detail, at_time: x.at_time, status: 'plan', prog_goal: x.auto_need })) : [];
    list.forEach(x => {
      const ts = x.at_time ? at(d, x.at_time.slice(0, 5)) : at(d, '23:00');
      let s = x.status;
      if (s === 'skipped') s = 'skip';
      else if (s === 'todo') s = d < today ? 'missed' : now > ts + 2 * 3600e3 ? 'late' : now >= ts - 15 * 60e3 ? 'now' : 'later';
      if (x.need && !x.need_done_at && s !== 'done') s = 'blocked'; else if (s === 'blocked' && x.need_done_at) s = 'doing';
      const st = x.report && x.report.stats; const bars = st ? Object.entries(st).filter(([, v]) => Array.isArray(v) && +v[1] > 0).map(([l, v]) => [l, +v[0] || 0, +v[1]]) : x.prog_goal > 1 ? [['Progress', x.prog_have || 0, x.prog_goal]] : [];
      const tp = D.tpl.find(t => t.id === x.template_id);
      out.push({ k: 't' + (x.id || x.title), id: x.id, seq: x.seq, tid: tp?.id, guide: tp?.guide || '', report: x.report || null, ts, lane: x.lane, title: x.title, detail: x.detail, s, bars, chips: st ? bars : null, note: x.note, need: x.need && !x.need_done_at ? x.need : '' });
    });
    // all X sessions of the day → one grouped row
    const xr = d < '2026-12-01' ? D.xs.filter(r => r.day === d) : []; // Gian's tracked sessions (he left Nov 30)
    if (xr.length) {
      const sum = k => xr.reduce((a, r) => a + (+r[k] || 0), 0);
      const full = r => +r.c_posts >= +r.posts && +r.c_replies >= +r.replies && +r.c_likes >= +r.likes && +r.c_follows >= +r.follows;
      const done = xr.filter(full).length, first = Math.min(...xr.map(r => +new Date(r.st))), last = Math.max(...xr.map(r => +new Date(r.en)));
      const s = done === xr.length ? 'done' : d > today ? 'plan' : d < today ? 'missed' : now < first ? 'later' : now < last ? 'doing' : 'late';
      out.push({ k: 'x' + d, ts: first, lane: 'x', title: `Twitter · ${xr.length} sessions`, detail: `${done}/${xr.length} sessions complete · ${[...new Set(xr.map(r => '@' + r.account))].join(' ')}`, s,
        bars: [['Posts', sum('c_posts'), sum('posts')], ['Replies', sum('c_replies'), sum('replies')], ['Likes', sum('c_likes'), sum('likes')], ['Follows', sum('c_follows'), sum('follows')]],
        xs: xr.sort((a, b) => new Date(a.st) - new Date(b.st)).map(r => ({ t: +new Date(r.st), a: r.account, n: r.title || 'Session ' + r.slot, ok: full(r) })) });
    }
    return out.sort((a, b) => a.ts - b.ts);
  };

  const pct = (h, n) => n ? Math.min(100, Math.round(100 * h / n)) : 100;
  const link = t => esc(t).replace(/(https?:\/\/[^\s<]+)|(^|[\s(])@([A-Za-z0-9._]{2,30})/g, (m, u, a, h) => u ? `<a href="${u}" target="_blank" rel="noopener">${u}</a>` : `${a}<a href="https://instagram.com/${h}" target="_blank" rel="noopener">@${h}</a>`);
  const bar = ([l, h, n]) => `<div class="sx-bar${h >= n ? ' f' : ''}"><small><span>${l}</span><b>${h}/${n}</b></small><i><em style="width:${pct(h, n)}%"></em></i></div>`;
  const clean = t => String(t || '').split('\n').map(l => l.replace(/^\s*\d{1,2}:\d{2}\s*(am|pm)?\s*[·:-]?\s*/i, '').trim()).filter(Boolean);
  const summaryOf = it => it.report?.summary || (it.need && it.s === 'blocked' ? '🙋 ' + it.need : clean(it.note).pop() || it.detail || '');
  const TABN = { gym: '💪 Gym', mega: '🗄 Mega', phone: '🕹 Phone control', tinder: '🔥 Tinder page', snap: '👻 Snapchat page', photos: '📸 Photos', plan: '📋 My plan', notes: '📓 Notes', todo: '🎯 To-do', twitter: '🐦 Twitter', shop: '👕 Shop' };
  const guideHtml = g => link(g).replace(/\{tab:([a-z]+)\}/g, (m, t) => `<button class="sx-tab" data-go="${t}">${TABN[t] || t} ›</button>`);
  const detail = it => {
    const r = it.report || {}, log = clean(it.note).filter(l => l !== r.summary);
    return `${it.detail ? `<p class="what">${esc(it.detail)}</p>` : ''}
      ${it.tid ? `<details class="sx-guide"${it.guide ? '' : ' open'}><summary>📘 How to do this job</summary><div class="g">${it.guide ? guideHtml(it.guide) : '<span class="what">No guide yet.</span>'}</div><button class="sx-lk" data-edit="${it.tid}">✏️ Edit guide</button> <button class="sx-lk" data-prompt="${it.tid}">📋 Copy prompt</button></details>` : ''}
      ${(r.you || []).length || it.need ? `<h4>🙋 For you</h4><div class="you"><ul>${[...(r.you || []), ...(it.need && !(r.you || []).length ? [it.need] : [])].map(x => `<li>${link(x)}</li>`).join('')}</ul></div>` : ''}
      ${(r.people || []).length ? `<h4>👥 People</h4><div class="sx-pp">${r.people.map(p => `<div class="sx-p"><b>${esc(p.n)}${p.ig ? ` · <a href="https://instagram.com/${encodeURIComponent(p.ig)}" target="_blank" rel="noopener">@${esc(p.ig)}</a>` : ''}</b><span class="w">${esc(p.w || '')}</span><small>${esc(p.s || '')}</small></div>`).join('')}</div>` : ''}
      ${(r.done || []).length ? `<h4>✅ What I did</h4><ul>${r.done.map(x => `<li>${link(x)}</li>`).join('')}</ul>` : ''}
      ${it.bars.length ? `<h4>📊 Progress</h4><div class="sx-bars">${it.bars.map(bar).join('')}</div>` : ''}
      ${it.xs ? `<h4>🐦 Sessions</h4><div class="sx-pp">${it.xs.map(x => `<div class="sx-p"><b>@${esc(x.a)}</b><span class="w">${x.ok ? '✅ Done' : 'Not done'}</span><small>${esc(x.n)}</small></div>`).join('')}</div>` : ''}
      ${(r.links || []).length ? `<h4>🔗 Links</h4><ul>${r.links.map(l => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a></li>`).join('')}</ul>` : ''}
      ${log.length ? `<h4>📝 My notes</h4><div class="sx-log">${log.map(link).join('\n')}</div>` : ''}
      ${!summaryOf(it) && !log.length && !it.bars.length ? '<p class="what">Nothing done on this job yet.</p>' : ''}`;
  };
  const row = (it, i) => {
    const L = LANES[it.lane] || ['•', it.lane, '#888'], S = ST[it.s] || [it.s], open = svOpen.has(it.k);
    const pb = it.bars.length === 1 ? `<span class="sx-mini"><em style="width:${pct(it.bars[0][1], it.bars[0][2])}%"></em></span>` : '';
    return `<div class="sx-job s-${it.s}${open ? ' open' : ''}" style="--lc:${L[2]}"><div class="sx-row" data-k="${esc(it.k)}">
      ${it.id ? `<button class="sx-ck${it.s === 'done' ? ' on' : ''}" data-ck="${it.id}" title="${it.s === 'done' ? 'Done' : 'Mark done'}">${it.s === 'done' ? '✓' : ''}</button>` : '<span></span>'}<div class="sx-ic">${L[0]}</div><div class="sx-t"><b><span class="ln">${it.seq ? `#${it.seq} · ` : ''}${esc(L[1])}</span>${esc(it.title)}${pb}</b><span>${esc(summaryOf(it))}</span>${it.chips ? `<span class="sx-chips">${it.chips.map(([l, h, n]) => `<i class="${h >= n ? 'f' : ''}">${esc(l)} <b>${h}/${n}</b></i>`).join('')}</span>` : ''}</div>
      <span class="sx-pill">${S[0]}</span><span class="go">⌄</span></div><div class="sx-dt">${open ? detail(it) : ''}</div></div>`;
  };
  const PLN = { tiktok: '🎵 TikTok', instagram: '📷 IG', facebook: '📘 FB', x: '𝕏 X', youtube: '▶️ YT', snap: '👻 Snap' };
  const svArch = window._svArch || (window._svArch = {});
  const TDB = [['now', '🔥 Now'], ['today', '☀️ Today'], ['week', '📅 This week'], ['later', '🗂 Later']];
  const GO = [['snap', '👻 Snapchat'], ['phone', '🕹 Phones'], ['photos', '📸 Photos'], ['plan', '📋 My plan'], ['notes', '📓 Notes'], ['twitter', '🐦 Twitter'], ['shop', '👕 Shop'], ['todo', '🎯 To-do'], ['gym', '💪 Gym'], ['mega', '🗄 Mega'], ['core', '🚀 Autopilot']];
  const GR = { done: ['done'], work: ['doing', 'now'], left: ['later', 'plan'], bad: ['late', 'missed', 'blocked'] };
  const rank = { blocked: 0, late: 1, missed: 1, doing: 2, now: 2, later: 3, plan: 3, done: 4, skip: 5 };
  const dayTitle = d => d === today ? 'Today' : d === shift(today, 1) ? 'Tomorrow' : d === shift(today, -1) ? 'Yesterday' : D_(d, { weekday: 'long' });

  const draw = D => {
    const days = []; for (let d = from; d <= to; d = shift(d, 1)) days.push(d);
    const byDay = Object.fromEntries(days.map(d => [d, items(D, d)]));
    const td = byDay[today], cnt = k => td.filter(x => GR[k].includes(x.s)).length;
    const needs = D.tasks.filter(x => x.need && !x.need_done_at && x.status !== 'done');
    const sec = d => {
      const all = byDay[d], list = all.filter(x => !svStat || GR[svStat].includes(x.s)).sort((a, b) => (rank[a.s] ?? 3) - (rank[b.s] ?? 3) || a.ts - b.ts);
      const dn = all.filter(x => x.s === 'done').length, bad = all.filter(x => GR.bad.includes(x.s)).length, real = all.filter(x => x.s !== 'skip').length;
      return `<section class="sx-day${d === today ? ' tod' : ''}" id="sxd-${d}" data-d="${d}"><div class="sx-dh"><h2>${dayTitle(d)}</h2><span>${D_(d, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        <em>${d > today ? `${all.length} planned` : `✅ ${dn}/${real}${bad ? ` · <b>${bad} need you / late</b>` : ''}`}</em>
        <i class="sx-dp"><i style="width:${real && d <= today ? pct(dn, real) : 0}%"></i></i></div>
        ${(() => { const ps = D.cp.filter(x => x.day === d); return ps.length ? `<div class="sx-posts"><h4>📅 Posts · ${ps.length}</h4>${ps.map(x => `<div class="sx-post"><b>${x.at_time ? esc(x.at_time.slice(0, 5)) + ' · ' : ''}${esc(x.title)}</b><span>${x.platforms.map(pl => `<button class="sx-pl${(x.done_on || []).includes(pl) ? ' on' : ''}" data-cp="${x.id}" data-pl="${esc(pl)}" title="${(x.done_on || []).includes(pl) ? 'Posted' : 'Not posted yet'} — click to switch">${PLN[pl] || esc(pl)}</button>`).join('')}</span></div>`).join('')}</div>` : ''; })()}
        ${(() => { const arch = svStat === 'done' ? [] : list.filter(x => x.s === 'done' || x.s === 'skip'), act = svStat === 'done' ? list : list.filter(x => !(x.s === 'done' || x.s === 'skip'));
        return `<div class="sx-list">${act.map((x, i) => row(x, i)).join('') || `<div class="sx-empty">${svStat ? 'Nothing in this filter.' : arch.length ? 'All done for this day ✅' : 'Nothing on this day.'}</div>`}</div>${arch.length ? `<details class="sx-arch"${svArch[d] ? ' open' : ''} data-arch="${d}"><summary>🗄 Archive · ${arch.length} done</summary><div class="sx-list">${arch.map((x, i) => row(x, act.length + i)).join('')}</div></details>` : ''}`; })()}</section>`;
    };
    const keepY = scrollY, first = !v.querySelector('.sx'), keepSide = v.querySelector('.sx-side')?.scrollTop || 0;
    v.innerHTML = `<div class="sx">
      <div class="sx-sticky"><div class="sx-week">${days.map(d => { const its = byDay[d], r = its.filter(x => x.s !== 'skip').length, dn = its.filter(x => x.s === 'done').length;
        return `<button class="sx-d${d === svDay ? ' on' : ''}${d === today ? ' tod' : ''}" data-day="${d}"><small>${D_(d, { weekday: 'short' })}</small><b>${D_(d, { day: 'numeric' })}</b><i><em style="width:${r && d <= today ? pct(dn, r) : 0}%"></em></i></button>`; }).join('')}
        <button class="sx-btn" id="sxFull" title="Full screen">${document.body.classList.contains('sv-full') ? '✕' : '⛶'}</button></div>
        <div class="sx-filter">${[['', 'All', td.length], ['bad', '🙋 Needs you / late', cnt('bad')], ['work', '🔄 Working', cnt('work')], ['left', '🕒 Coming', cnt('left')], ['done', '✅ Done', cnt('done')]].map(([k, l, n]) => `<button class="sx-f${svStat === k ? ' on' : ''}" data-stat="${k}">${l} <b>${n}</b></button>`).join('')}</div></div>
      <div class="sx-grid"><div>${days.map(sec).join('')}</div>
        <div class="sx-side">
          <div class="sx-box need"><h3>🙋 Needs you<span>${needs.length}</span></h3>
            ${needs.map(x => `<div class="sx-it" data-open="${x.id}" data-day="${x.day}" style="cursor:pointer"><b>${esc(x.title)}</b><p>${link(x.need)}</p><button class="sx-btn pk" data-need="${x.id}">✓ I did it</button></div>`).join('') || '<div class="sx-empty">Nothing — all clear ✅</div>'}</div>
          ${(() => { const sl = td.filter(x => x.tid && ['now', 'late'].includes(x.s) && Date.now() > x.ts + 3600e3); return sl.length ? `<div class="sx-box need"><h3>🔕 Silent jobs<span>${sl.length}</span></h3><p class="what" style="margin:0 0 8px">Planned 1h+ ago and no chat reported. Open a new chat, paste the prompt, say go.</p>${sl.map(x => `<div class="sx-it"><b>${esc(x.title)}</b><p>planned ${new Date(x.ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ })}</p><button class="sx-btn pk" data-prompt="${x.tid}">📋 Copy prompt</button></div>`).join('')}</div>` : ''; })()}
          ${D.ph.length ? (() => { const rows = D.ph.map(p => { const min = Math.round((Date.now() - new Date(p.at)) / 60000), bad = min > 5 || p.adb_ok === false || p.tunnel_ok === false || (p.battery != null && p.battery < 20 && !p.charging); return { p, min, bad }; }); return `<div class="sx-box${rows.some(r => r.bad) ? ' need' : ''}"><h3>📱 Phones health</h3>${rows.map(({ p, min, bad }) => `<div class="sx-it"><b>${bad ? '🔴' : '🟢'} ${esc(p.phone === 'mtl' ? 'Téléphone Montréal' : p.phone)}</b><p>${min > 5 ? `No signal for ${min < 120 ? min + ' min' : Math.round(min / 60) + ' h'} (PC off or no internet)` : `🔋 ${p.battery ?? '?'}%${p.charging ? ' ⚡' : ' not charging'} · phone ${p.adb_ok ? 'OK' : 'NOT FOUND'} · link ${p.tunnel_ok ? 'OK' : 'DOWN'}`}${p.note ? ' · ' + esc(p.note) : ''}</p></div>`).join('')}</div>`; })() : ''}
          ${D.fd.length ? `<div class="sx-box sx-fd"><h3>🔎 TikTok findings<span>${D.fd.length}</span></h3>${D.fd.map(x => `<div class="sx-it" data-fid="${x.id}"><b>${({ fake_shirts: '🚨 Fake shirts', business: '💼 Business', lead: '🎯 Lead', fan: '⭐ Big fan', other: '👀 Weird' })[x.kind] || '👀 ' + esc(x.kind)}${x.handle ? ` · <a href="https://www.tiktok.com/@${encodeURIComponent(x.handle.replace(/^@/, ''))}" target="_blank" rel="noopener">@${esc(x.handle.replace(/^@/, ''))}</a>` : ''}</b><p>${esc(x.what)}</p>${x.why ? `<p class="sx-fwhy">${esc(x.why)}</p>` : ''}${x.url ? `<p><a href="${esc(x.url)}" target="_blank" rel="noopener">Open on TikTok ›</a></p>` : ''}<div class="sx-fshots">${(x.shots || []).map(k => `<img data-shot="${esc(k)}" alt="">`).join('')}</div><input type="file" accept="image/*" multiple class="sx-fup" data-fid="${x.id}" hidden><button class="sx-btn" data-fdone="${x.id}">✓ Checked</button></div>`).join('')}</div>` : ''}
          <div class="sx-box"><h3>🧭 All pages</h3><div class="sx-hub">${GO.map(([k, l]) => `<button class="sx-tab" data-go="${k}">${l}</button>`).join('')}</div></div>
          ${(() => { const q = {}; D.xq.filter(x => !x.posted_at).forEach(x => { q[x.account] = (q[x.account] || 0) + 1; }); const ks = Object.keys(q); return `<div class="sx-box"><h3>🐦 X posts waiting<span>${ks.reduce((a, k) => a + q[k], 0)}</span></h3>${ks.map(k => `<div class="sx-it"><b>@${esc(k)}</b><p>${q[k]} scheduled post${q[k] > 1 ? 's' : ''} not out yet</p></div>`).join('') || '<div class="sx-empty">All scheduled X posts are out ✅</div>'}<button class="sx-lk" data-go="twitter">Open Twitter page ›</button></div>`; })()}
          <div class="sx-box"><h3>🎯 My to-do<span>${D.todos.length}</span></h3>
            ${TDB.map(([k, l]) => { const it = D.todos.filter(x => (x.bucket || 'today') === k); return it.length ? `<details class="sx-tdg" data-tdg="${k}"${svTd[k] ? ' open' : ''}><summary>${l}<span>${it.length}</span></summary>${it.map(x => `<label class="sx-td"><input type="checkbox" data-todo="${x.id}"><span>${link(x.title)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</span></label>`).join('')}</details>` : ''; }).join('') || '<div class="sx-empty">🎉 Nothing left.</div>'}
            <button class="sx-lk" data-go="todo">Open full to-do ›</button></div>
          <div class="sx-box${D.st.some(x => x.text_at && Date.now() > new Date(x.text_at)) ? ' need' : ''}"><h3>👻 Snap · to text<span>${D.st.length}</span><a href="#crm" onclick="document.querySelector('[data-tab=crm]')?.click();return false" style="margin-left:auto;font-size:12px;font-weight:600;color:var(--pink-deep)">CRM →</a></h3>
            ${D.st.map(x => { const ph = ({ phil: '📱 Phone de Phil', gael: '📱 Phone de Gaël', samsung: '📱 Samsung', johnny: '🎤 Snap Johnny' })[x.phone] || x.phone; const t = x.text_at ? new Date(x.text_at) : null, late = t && Date.now() > t; return `<div class="sx-it"><b>${late ? '🔴 ' : ''}${esc(x.name)}</b><p>${ph} · ${t ? (late ? 'was due ' : 'text at ') + t.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: TZ }) : 'anytime'}</p>${x.note ? `<p>${esc(x.note)}</p>` : ''}<button class="sx-btn" data-stt="${x.id}">✓ Texted</button></div>`; }).join('') || '<div class="sx-empty">Nobody to text.</div>'}</div>
          <div class="sx-box"><h3>🔥 Tinder · IGs to add<span>${D.tinder.length}</span></h3>
            ${D.tinder.map(x => `<div class="sx-it"><b>${esc(x.name)}${x.age ? ', ' + x.age : ''}</b>${x.stage === 'got_ig' && x.ig ? `<p>Dropped her IG: <a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a></p><button class="sx-btn" data-tl="${x.id}" data-s="added">✓ I added her</button>` : `<p>${esc(x.note || 'Unanswered message')}</p><button class="sx-btn" data-tl="${x.id}" data-s="answered">✓ Answered</button>`}</div>`).join('') || '<div class="sx-empty">No new IG to add.</div>'}</div>
          ${D.bunny.length ? `<div class="sx-box"><h3>🐰 Bunny videos to send<span>${D.bunny.length}</span></h3>${D.bunny.map(x => `<div class="sx-it"><b>${esc(x.model)}</b>${x.ig ? `<p><a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a></p>` : ''}<button class="sx-btn" data-bv="${x.id}">✓ I sent it</button></div>`).join('')}</div>` : ''}
        </div></div></div>`;

    const nav = document.querySelector('header.nav'), stk = v.querySelector('.sx-sticky');
    // sticky week bar sits under the site header AND, on phones, under the ☰ menu button (else it covers it and you can't leave the page)
    const navH = () => { const mn = document.getElementById('mnav'); const h = nav && nav.offsetParent !== null && getComputedStyle(nav).position !== 'static' ? nav.offsetHeight : 0;
      return mn && mn.offsetParent !== null && getComputedStyle(mn).position === 'sticky' ? (parseFloat(getComputedStyle(mn).top) || h) + mn.getBoundingClientRect().height + 6 : h; };
    stk.style.top = navH() + 'px';
    const goDay = (d, smooth = true) => { const el = v.querySelector('#sxd-' + d); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - navH() - stk.offsetHeight - 8, behavior: smooth ? 'smooth' : 'auto' }); };
    const mark = d => { if (svDay === d) return; svDay = d; v.querySelectorAll('.sx-d').forEach(b => b.classList.toggle('on', b.dataset.day === d)); const w = v.querySelector('.sx-week'), o = v.querySelector('.sx-d.on'); if (w && o) w.scrollTo({ left: o.offsetLeft - w.offsetLeft - (w.clientWidth - o.offsetWidth) / 2, behavior: 'smooth' }); };
    { const w = v.querySelector('.sx-week'), o = v.querySelector('.sx-d.on'); if (w && o) w.scrollLeft = o.offsetLeft - w.offsetLeft - (w.clientWidth - o.offsetWidth) / 2; }
    // highlight the day you're scrolled to
    window.removeEventListener('scroll', window._sxScroll || (() => {}));
    window._sxScroll = () => { if (!document.body.contains(stk)) return window.removeEventListener('scroll', window._sxScroll); const y = navH() + stk.offsetHeight + 40; let cur = from; v.querySelectorAll('.sx-day').forEach(s => { if (s.getBoundingClientRect().top <= y) cur = s.dataset.d; }); mark(cur); };
    window.addEventListener('scroll', window._sxScroll, { passive: true });
    v.querySelectorAll('.sx-d[data-day]').forEach(b => b.onclick = () => { mark(b.dataset.day); goDay(b.dataset.day); });
    v.querySelectorAll('[data-stat]').forEach(b => b.onclick = () => { svStat = b.dataset.stat; draw(D); goDay(svDay, false); });
    const toggle = (k, d) => { const job = v.querySelector(`.sx-row[data-k="${window.CSS.escape(k)}"]`)?.closest('.sx-job'); if (!job) return;
      const it = byDay[d]?.find(x => x.k === k); if (!it) return;
      if (svOpen.has(k)) { svOpen.delete(k); job.classList.remove('open'); job.querySelector('.sx-dt').innerHTML = ''; }
      else { svOpen.add(k); job.classList.add('open'); job.querySelector('.sx-dt').innerHTML = detail(it); } };
    v.onclick = async e => {
      const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); document.querySelector(`#side button[data-tab="${g.dataset.go}"]`)?.click(); return; }
      const pb = e.target.closest('[data-prompt]'); if (pb) { e.stopPropagation(); const tp = D.tpl.find(t => t.id == pb.dataset.prompt); if (!tp) return; const txt = jobPrompt(tp); try { await navigator.clipboard.writeText(txt); pb.textContent = '✅ Copied'; } catch (x) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); pb.textContent = '✅ Copied'; } setTimeout(() => { pb.textContent = '📋 Copy prompt'; }, 2500); return; }
      const ed = e.target.closest('[data-edit]'); if (!ed) return;
      const box = ed.closest('.sx-guide'), tp = D.tpl.find(t => t.id == ed.dataset.edit); if (!box || !tp) return;
      box.querySelector('.g').innerHTML = `<textarea class="sx-ta" rows="10">${esc(tp.guide || '')}</textarea><div style="display:flex;gap:6px;margin-top:6px"><button class="sx-btn pk" data-save>Save</button><button class="sx-btn" data-cancel>Cancel</button></div><small class="what">Tip: {tab:snap} makes a button to the Snapchat page (also phone, tinder, photos, plan, notes, todo, twitter, shop).</small>`;
      ed.hidden = true;
      box.querySelector('[data-cancel]').onclick = () => refresh();
      box.querySelector('[data-save]').onclick = async () => { const val = box.querySelector('textarea').value; await sb.from('ai_templates').update({ guide: val }).eq('id', tp.id); tp.guide = val; refresh(); };
    };
    v.querySelectorAll('.sx-row').forEach(r => r.onclick = e => { if (e.target.closest('[data-ck]')) return; toggle(r.dataset.k, r.closest('.sx-day').dataset.d); });
    v.querySelectorAll('[data-cp]').forEach(b => b.onclick = async e => { e.stopPropagation(); const x = D.cp.find(c => String(c.id) === b.dataset.cp); if (!x) return; const pl = b.dataset.pl, on = (x.done_on || []).includes(pl);
      x.done_on = on ? x.done_on.filter(p => p !== pl) : [...(x.done_on || []), pl]; b.classList.toggle('on', !on);
      sb.from('content_posts').update({ done_on: x.done_on, updated_at: new Date().toISOString() }).eq('id', x.id).then(() => {}); });
    v.querySelectorAll('[data-arch]').forEach(d => d.addEventListener('toggle', () => { svArch[d.dataset.arch] = d.open ? 1 : 0; }));
    v.querySelectorAll('[data-ck]').forEach(b => b.onclick = async e => { e.stopPropagation(); if (b.classList.contains('on')) return; b.classList.add('on'); b.textContent = '✓';
      const t = D.tasks.find(x => String(x.id) === b.dataset.ck); const now = new Date().toISOString();
      if (t) { t.status = 'done'; t.done_at = now; }
      sb.from('ai_tasks').update({ status: 'done', done_at: now, updated_at: now }).eq('id', b.dataset.ck).then(() => {});
      const job = b.closest('.sx-job'); job.style.height = job.offsetHeight + 'px'; job.style.overflow = 'hidden';
      setTimeout(() => { job.classList.add('sx-gone'); requestAnimationFrame(() => { job.style.height = '0px'; job.style.marginTop = '-10px'; }); }, 250);
      setTimeout(() => draw(D), 900); });
    v.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { if (e.target.closest('button,a')) return; const k = 't' + b.dataset.open, d = b.dataset.day; if (svStat) { svStat = ''; draw(D); } if (!svOpen.has(k)) toggle(k, d); const el = v.querySelector(`.sx-row[data-k="${window.CSS.escape(k)}"]`); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - navH() - stk.offsetHeight - 16, behavior: 'smooth' }); });
    v.querySelector('#sxFull').onclick = () => { const on = document.body.classList.toggle('sv-full'); try { on ? document.documentElement.requestFullscreen?.() : document.fullscreenElement && document.exitFullscreen(); } catch (e) {} draw(D); goDay(svDay, false); };
    const stamp = () => new Date().toISOString();
    // fade an item out in place (no redraw, no jump), then fix the counters
    const fade = (el, after) => { if (!el) return; el.style.height = el.offsetHeight + 'px'; el.classList.add('sx-out'); requestAnimationFrame(() => { el.style.height = '0px'; }); setTimeout(() => { const box = el.closest('.sx-box'), grp = el.closest('.sx-tdg'); el.remove(); after && after(box, grp); }, 420); };
    const recount = (box, grp) => { if (grp) { const n = grp.querySelectorAll('.sx-td').length; const b = grp.querySelector('summary span'); if (b) b.textContent = n; if (!n) grp.remove(); } if (box) { const items = box.querySelectorAll('.sx-td, .sx-it').length, b = box.querySelector('h3 span'); if (b) b.textContent = items; } };
    v.querySelectorAll('[data-todo]').forEach(c => c.onchange = async () => { c.disabled = true; const it = c.closest('.sx-td'); it.classList.add('dn'); const tid = c.dataset.todo; D.todos = D.todos.filter(x => String(x.id) !== tid); sb.from('my_todos').update({ done: true, done_at: stamp(), done_by: 'me' }).eq('id', tid).then(() => {}); setTimeout(() => fade(it, recount), 350); });
    v.querySelectorAll('[data-tdg]').forEach(d => d.addEventListener('toggle', () => { svTd[d.dataset.tdg] = d.open ? 1 : 0; try { localStorage.setItem('sx-td', JSON.stringify(svTd)); } catch (e) {} }));
    v.querySelectorAll('[data-go]').forEach(b => b.onclick = () => document.querySelector(`#side button[data-tab="${b.dataset.go}"]`)?.click());
    { const side = v.querySelector('.sx-side'); if (side && innerWidth > 900) { const t = navH() + stk.offsetHeight + 10; side.style.top = t + 'px'; side.style.maxHeight = (innerHeight - t - 12) + 'px'; } }
    v.querySelectorAll('[data-need]').forEach(b => b.onclick = async e => { e.stopPropagation(); b.disabled = true; const t = D.tasks.find(x => String(x.id) === b.dataset.need); if (t) t.need_done_at = stamp(); sb.from('ai_tasks').update({ need_done_at: stamp(), updated_at: stamp() }).eq('id', b.dataset.need).then(() => {}); fade(b.closest('.sx-it'), recount); });
    v.querySelectorAll('[data-tl]').forEach(b => b.onclick = async () => { b.disabled = true; D.tinder = D.tinder.filter(x => String(x.id) !== b.dataset.tl); sb.from('tinder_leads').update({ stage: b.dataset.s, updated_at: stamp() }).eq('id', b.dataset.tl).then(() => {}); fade(b.closest('.sx-it'), recount); });
    v.querySelectorAll('[data-stt]').forEach(b => b.onclick = async () => { b.disabled = true; D.st = D.st.filter(x => String(x.id) !== b.dataset.stt); sb.from('snap_crm').update({ last_at: stamp(), next_at: null }).eq('id', b.dataset.stt).then(() => {}); sb.from('snap_crm_log').insert({ crm_id: +b.dataset.stt, kind: 'out', body: 'Texté (Supervision AI)' }).then(() => {}); fade(b.closest('.sx-it'), recount); });
    v.querySelectorAll('[data-fdone]').forEach(b => b.onclick = async () => { b.disabled = true; D.fd = D.fd.filter(x => String(x.id) !== b.dataset.fdone); sb.from('tt_findings').update({ status: 'checked' }).eq('id', b.dataset.fdone).then(() => {}); fade(b.closest('.sx-it'), recount); });
    { const auth = async () => { const { data: { session } } = await sb.auth.getSession(); return { Authorization: 'Bearer ' + (session?.access_token || '') }; };
      v.querySelectorAll('img[data-shot]').forEach(async im => { try { const r = await fetch('/api/mega', { method: 'POST', headers: { ...(await auth()), 'Content-Type': 'application/json' }, body: JSON.stringify({ key: im.dataset.shot }) }); const u = (await r.json()).url + '&inline'; im.src = u; im.onclick = () => window.open(u, '_blank'); } catch (e) {} });
      // screenshots added by the TikTok chat (file_upload into this input) go to Mega/findings and onto the finding
      v.querySelectorAll('.sx-fup').forEach(inp => inp.onchange = async () => { const id = inp.dataset.fid, x = D.fd.find(f => String(f.id) === id); const keys = [];
        for (const f of inp.files) { const key = 'mega/findings/' + id + '-' + Date.now() + '-' + f.name.replace(/[^A-Za-z0-9._-]/g, '_'); const r = await fetch('/api/files/' + key.split('/').map(encodeURIComponent).join('/'), { method: 'PUT', headers: { ...(await auth()), 'Content-Type': f.type || 'image/png' }, body: f }); if (r.ok) keys.push(key); }
        if (keys.length && x) { x.shots = [...(x.shots || []), ...keys]; await sb.from('tt_findings').update({ shots: x.shots }).eq('id', id); refresh(); } }); }
    v.querySelectorAll('[data-bv]').forEach(b => b.onclick = async () => { b.disabled = true; D.bunny = D.bunny.filter(x => String(x.id) !== b.dataset.bv); sb.from('bunny_videos').update({ status: 'sent', sent_at: stamp(), updated_at: stamp() }).eq('id', b.dataset.bv).then(() => {}); fade(b.closest('.sx-it'), recount); });
    if (first) { svDay = today; setTimeout(() => goDay(today, false), 60); } else { window.scrollTo(0, keepY); const sd = v.querySelector('.sx-side'); if (sd) sd.scrollTop = keepSide; }
  };

  const refresh = async () => {
    if (v.querySelector('.sx-out')) return;
    try { const D = await load(); if (!isOn()) { document.body.classList.remove('sv-full'); return; } draw(D); }
    catch (e) { if (isOn()) v.innerHTML = `<div class="msg err">${esc(e.message || String(e))}</div>`; }
  };
  await refresh();
  svTimer = setInterval(() => { if (!isOn()) { document.body.classList.remove('sv-full'); return clearInterval(svTimer); } if (!document.hidden) refresh(); }, 30000);
}
