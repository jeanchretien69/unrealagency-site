// 🤖 Supervision AI — the master timeline of everything Claude does for Gael.
// Scroll from the last days → today (with a live NOW line) → the next 7 days.
// Data: ai_tasks (filled from ai_templates by ai_fill_day, Bangkok times in at_time),
// x_session_status (the real X sessions with live counters), bunny_videos. Admin only.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const LANES = {
  x: ['🐦', 'Twitter / X', '#1d9bf0'], snap: ['👻', 'Snap & Facebook', '#f5c400'], dating: ['💘', 'Dating apps', '#ff5fa2'],
  photos: ['📸', 'Photos', '#a463f2'], me: ['🎬', 'Papagael socials', '#ff7a45'], shop: ['👕', 'papagaelshop', '#13c2c2'],
  bunny: ['🐰', 'Bunny Chatting', '#eb2f96'], ig: ['📷', 'Instagram', '#e1306c'],
};
const BV = { to_make: ['🎬 To make', 'later'], ready: ['📤 To send', 'now'], sent: ['✅ Sent', 'done'], replied: ['💬 She answered', 'done'], signed: ['🤝 Signed', 'done'], no: ['✖ Not interested', 'skip'] };
const SL = { done: '✅ Done', doing: '🔄 Working', now: '⏳ Now', late: '⚠ Late', missed: '❌ Missed', blocked: '⛔ Blocked', skip: '⏭ Skipped', later: '🕒 Later', plan: '📅 Planned' };

const TZ = 'Asia/Bangkok';
const workday = (t = Date.now()) => new Date(t - 5 * 3600e3).toLocaleDateString('en-CA', { timeZone: TZ });
const shift = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const dayName = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
const dayDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const fmt = (ts, tz = TZ) => new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).toLowerCase().replace(' ', '');
// Bangkok "HH:MM" on a work day → absolute timestamp (times before 05:00 belong to the next calendar day)
const at = (day, hm) => { const [h, m] = hm.split(':').map(Number); const t = Date.parse(day + 'T00:00:00+07:00') + (h * 60 + m) * 60e3; return h < 5 ? t + 864e5 : t; };

const CSS = `
.sv{--sv-r:18px;position:relative}
.sv-head{position:sticky;top:0;z-index:20;margin:-4px -4px 14px;padding:12px 14px;border-radius:0 0 18px 18px;background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sv-head h1{font-family:var(--display);font-size:20px;margin:0;letter-spacing:-.02em}
.sv-clock{font-family:var(--display);font-size:20px;color:var(--pink-deep);margin-left:auto;font-variant-numeric:tabular-nums}
.sv-clock small{font-family:var(--body);font-size:11px;color:var(--muted);display:block;text-align:right;letter-spacing:0}
.sv-chips{display:flex;gap:6px;flex-wrap:wrap;width:100%}
.sv-chip{border:1px solid var(--line);background:var(--card);color:inherit;border-radius:999px;padding:5px 11px;font-size:12.5px;cursor:pointer;font-weight:600}
.sv-chip.on{background:var(--ink);color:var(--surface);border-color:var(--ink)}
.sv-hero{display:grid;grid-template-columns:auto 1fr;gap:22px;align-items:center;padding:22px;border-radius:24px;margin-bottom:16px;color:#fff;background:radial-gradient(120% 140% at 0% 0%,#ff8cc0 0%,#ff5fa2 35%,#b4246b 100%);box-shadow:0 18px 40px -18px #e2367f}
.sv-ring{width:132px;height:132px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#fff var(--p),rgba(255,255,255,.22) 0)}
.sv-ring div{width:104px;height:104px;border-radius:50%;background:#c8307a;display:grid;place-items:center;text-align:center;font-family:var(--display);font-size:28px;line-height:1}
.sv-ring small{display:block;font-family:var(--body);font-size:11px;opacity:.85;margin-top:4px}
.sv-hero h2{font-family:var(--display);font-size:24px;margin:0 0 6px;letter-spacing:-.02em}
.sv-hero p{margin:0 0 14px;opacity:.9;font-size:14px}
.sv-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.sv-kpi{background:rgba(255,255,255,.16);border-radius:14px;padding:10px 12px}
.sv-kpi b{display:block;font-family:var(--display);font-size:22px}.sv-kpi span{font-size:12px;opacity:.9}
.sv-need{border-radius:20px;padding:16px 18px;margin-bottom:16px;border:2px solid var(--bad);background:var(--badbg)}
.sv-need h3{margin:0 0 6px;font-size:17px;color:var(--bad)}
.sv-need .n{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid color-mix(in srgb,var(--bad) 22%,transparent)}
.sv-need .n div{flex:1;font-size:14px}.sv-need small{display:block;opacity:.8;margin-top:2px}
.sv-day{margin-bottom:10px}
.sv-dh{position:sticky;top:var(--sv-top,104px);z-index:10;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:16px;background:var(--card);border:1px solid var(--line);cursor:pointer;list-style:none;box-shadow:0 6px 18px -14px rgba(0,0,0,.35)}
.sv-dh::-webkit-details-marker{display:none}
.sv-dh .dn{font-family:var(--display);font-size:17px;letter-spacing:-.01em}
.sv-dh .dd{color:var(--muted);font-size:13px}
.sv-dh .tag{font-size:11px;font-weight:800;border-radius:999px;padding:3px 9px;text-transform:uppercase;letter-spacing:.04em}
.sv-day.past .tag{background:var(--line);color:var(--muted)}.sv-day.today .tag{background:var(--pink);color:#fff}.sv-day.next .tag{background:var(--okbg);color:var(--ok)}
.sv-dh .sum{margin-left:auto;display:flex;gap:10px;align-items:center;font-size:13px;white-space:nowrap}
.sv-dh .pb{width:120px;height:8px;border-radius:9px;background:var(--blush);overflow:hidden;display:flex}
.sv-dh .pb i{height:100%}.pb .d{background:var(--ok)}.pb .m{background:var(--bad)}
.sv-day.today .sv-dh{border:2px solid var(--pink)}
.sv-tl{position:relative;padding:14px 0 6px 92px}
.sv-tl:before{content:"";position:absolute;left:76px;top:0;bottom:0;width:2px;background:var(--line)}
.sv-it{position:relative;margin-bottom:10px}
.sv-it .tm{position:absolute;left:-92px;width:66px;text-align:right;top:12px;font-weight:800;font-size:13.5px;font-variant-numeric:tabular-nums}
.sv-it .tm small{display:block;font-weight:500;font-size:10.5px;color:var(--muted)}
.sv-it .dot{position:absolute;left:-22px;top:15px;width:14px;height:14px;border-radius:50%;background:var(--card);border:3px solid var(--muted)}
.sv-it .cd{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:12px 14px;border-left:5px solid var(--lc)}
.sv-it .sv-tp{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.sv-it .ln{font-size:11.5px;font-weight:700;color:var(--lc);background:color-mix(in srgb,var(--lc) 13%,transparent);border-radius:999px;padding:2px 9px}
.sv-it .tt{font-weight:700;font-size:15px;flex:1;min-width:180px}
.sv-it .ds{font-size:12.5px;color:var(--muted);margin-top:4px}
.sv-st{font-size:11.5px;font-weight:800;border-radius:999px;padding:3px 10px;white-space:nowrap}
.st-done .sv-st{background:var(--okbg);color:var(--ok)}.st-done .dot{border-color:var(--ok);background:var(--ok)}.st-done .cd{opacity:.78}
.st-doing .sv-st,.st-now .sv-st{background:var(--warnbg);color:var(--warn)}.st-doing .dot,.st-now .dot{border-color:var(--pink);background:var(--pink);box-shadow:0 0 0 5px var(--pink-soft);animation:svp 1.6s infinite}
.st-now .cd,.st-doing .cd{box-shadow:0 0 0 2px var(--pink-soft)}
.st-late .sv-st,.st-missed .sv-st,.st-blocked .sv-st{background:var(--badbg);color:var(--bad)}.st-late .dot,.st-missed .dot,.st-blocked .dot{border-color:var(--bad)}
.st-missed .cd{background:color-mix(in srgb,var(--badbg) 55%,var(--card))}
.st-skip .sv-st,.st-later .sv-st,.st-plan .sv-st{background:var(--blush);color:var(--muted)}.st-skip .cd{opacity:.6}
.st-plan .cd{border-style:dashed;background:transparent}
@keyframes svp{50%{box-shadow:0 0 0 9px transparent}}
.sv-goals{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px 14px;margin-top:10px}
.sv-g .gt{display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:3px}.sv-g .gt b{font-variant-numeric:tabular-nums}
.sv-bar{height:7px;border-radius:9px;background:var(--blush);overflow:hidden}.sv-bar i{display:block;height:100%;background:var(--pink);border-radius:9px;transition:width .5s}
.sv-g.f .sv-bar i{background:var(--ok)}.sv-g.f .gt span{color:var(--muted)}
.sv-nt{margin-top:8px;font-size:12.5px;padding:7px 10px;border-radius:10px;background:var(--blush);white-space:pre-wrap;overflow-wrap:anywhere;max-height:84px;overflow:auto}
.sv-nd{margin-top:8px;font-size:13px;padding:7px 10px;border-radius:10px;background:var(--badbg);color:var(--bad);font-weight:600}
.sv-now{position:relative;margin:4px 0 14px;height:0;border-top:2px solid var(--bad)}
.sv-now span{position:absolute;left:-92px;top:-11px;width:66px;text-align:right;font-size:11px;font-weight:900;color:#fff}
.sv-now span b{background:var(--bad);border-radius:999px;padding:3px 7px}
.sv-now:before{content:"";position:absolute;left:-25px;top:-7px;width:12px;height:12px;border-radius:50%;background:var(--bad)}
.sv-empty{color:var(--muted);font-size:13px;padding:8px 0}
.sv-sec{font-family:var(--display);font-size:19px;margin:26px 0 12px;letter-spacing:-.01em}
.sv-bv{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.sv-b{border-radius:16px;padding:12px 14px;border:1px solid var(--line);background:var(--card)}
.sv-b .sv-tp{display:flex;justify-content:space-between;gap:8px}.sv-b a{color:#e1306c;font-weight:600;text-decoration:none;font-size:13.5px}.sv-b p{margin:6px 0 0;font-size:12.5px}
.sv-b .act{margin-top:8px}
.sv-b.st-now{border-color:var(--pink)}
body.sv-full .side,body.sv-full header.nav,body.sv-full .aisub{display:none!important}
body.sv-full main.wrap{max-width:none!important;padding-top:0!important}
body.sv-full .app{display:block!important}
@media (max-width:760px){
 .sv-hero{grid-template-columns:1fr;justify-items:center;text-align:center;padding:18px}
 .sv-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}
 .sv-tl{padding-left:62px}.sv-tl:before{left:50px}
 .sv-it .tm{left:-62px;width:44px;font-size:12px}.sv-it .tm small{display:none}.sv-it .dot{left:-19px}
 .sv-now span{left:-62px;width:44px}.sv-now:before{left:-22px}
 .sv-dh{flex-wrap:wrap;gap:6px 10px}.sv-dh .sum{margin-left:0;width:100%}.sv-dh .pb{flex:1}
 .sv-clock{font-size:16px}
}`;

let svTimer = null, svLane = 'all', svOpen = {}, svFirst = true;

export async function supervisionView(sb, isOn = () => true) {
  const v = document.getElementById('view');
  if (!document.getElementById('svCss')) { const st = document.createElement('style'); st.id = 'svCss'; st.textContent = CSS; document.head.appendChild(st); }
  clearInterval(svTimer);
  const today = workday(), from = shift(today, -3), to = shift(today, 7);

  const load = async () => {
    await sb.rpc('ai_fill_day', { p_day: today });
    const [t, tp, xs, b] = await Promise.all([
      sb.from('ai_tasks').select('*').gte('day', from).lte('day', to).neq('lane', 'x').order('day').order('at_time').order('sort'),
      sb.from('ai_templates').select('*').eq('active', true),
      sb.rpc('x_session_status', { p_from: from, p_to: to }),
      sb.from('bunny_videos').select('*').order('id'),
    ]);
    if (t.error) throw t.error;
    return { tasks: t.data || [], tpl: tp.data || [], xs: xs.data || [], bunny: b.data || [] };
  };

  // every row of the timeline, as { day, ts, lane, title, detail, state, goals, note, need, id }
  const items = D => {
    const now = Date.now(), out = [];
    for (let d = from; d <= to; d = shift(d, 1)) {
      const rows = D.tasks.filter(x => x.day === d);
      const list = rows.length ? rows : d > today ? D.tpl.map(x => ({ day: d, lane: x.lane, title: x.title, detail: x.detail, at_time: x.at_time, status: 'plan', prog_goal: x.auto_need })) : [];
      list.forEach(x => {
        const ts = x.at_time ? at(d, x.at_time.slice(0, 5)) : at(d, '23:00');
        let s = x.status;
        if (s === 'plan') s = 'plan';
        else if (s === 'skipped') s = 'skip';
        else if (s === 'todo') s = d < today ? 'missed' : now > ts + 2 * 3600e3 ? 'late' : now >= ts - 15 * 60e3 ? 'now' : 'later';
        const goals = x.prog_goal > 1 ? [['🎯', 'Progress', x.prog_have || 0, x.prog_goal]] : [];
        out.push({ id: x.id, day: d, ts, lane: x.lane, title: x.title, detail: x.detail, state: s, goals, note: x.note, need: x.need && !x.need_done_at ? x.need : '' });
      });
      D.xs.filter(r => r.day === d).forEach(r => {
        const a = +new Date(r.st), b = +new Date(r.en), c = { ...r }, full = c.c_posts >= c.posts && c.c_replies >= c.replies && c.c_likes >= c.likes && c.c_follows >= c.follows;
        const s = full ? 'done' : d > today ? 'plan' : now < a ? 'later' : now < b ? 'now' : 'missed';
        out.push({ day: d, ts: a, x: true, lane: 'x', title: `@${r.account} · ${r.title || 'Session ' + r.slot}`, state: s,
          goals: [[/schedule picture/i.test(r.title || '') ? '📅' : '✍', /schedule picture/i.test(r.title || '') ? 'Schedule' : 'Post', +c.c_posts, +c.posts], ['💬', 'Replies', +c.c_replies, +c.replies], ['❤', 'Likes', +c.c_likes, +c.likes], ['➕', 'Follows', +c.c_follows, +c.follows]] });
      });
    }
    return out.sort((a, b) => a.ts - b.ts);
  };

  const goal = ([ic, l, h, n]) => `<div class="sv-g${h >= n ? ' f' : ''}"><div class="gt"><span>${ic} ${l}</span><b>${h}/${n}${h >= n ? ' ✅' : ''}</b></div><div class="sv-bar"><i style="width:${n ? Math.min(100, Math.round(100 * h / n)) : 100}%"></i></div></div>`;
  const card = it => { const L = LANES[it.lane] || ['•', it.lane, '#999'];
    return `<div class="sv-it st-${it.state}" style="--lc:${L[2]}"><div class="tm">${fmt(it.ts)}${it.x ? `<small>${fmt(it.ts, 'Asia/Manila')} PH · ${fmt(it.ts, 'Europe/Rome')} IT</small>` : ''}</div><span class="dot"></span>
      <div class="cd"><div class="sv-tp"><span class="ln">${L[0]} ${esc(L[1])}</span><span class="tt">${esc(it.title)}</span><span class="sv-st">${SL[it.state] || it.state}</span></div>
      ${it.detail ? `<div class="ds">${esc(it.detail)}</div>` : ''}${it.goals.length ? `<div class="sv-goals">${it.goals.map(goal).join('')}</div>` : ''}
      ${it.note ? `<div class="sv-nt">${esc(it.note.split('\n').slice(-3).join('\n'))}</div>` : ''}${it.need ? `<div class="sv-nd">🙋 ${esc(it.need)}</div>` : ''}</div></div>`; };

  const draw = D => {
    const all = items(D), now = Date.now();
    const vis = svLane === 'all' ? all : all.filter(x => x.lane === svLane);
    const td = all.filter(x => x.day === today), c = k => td.filter(x => x.state === k).length;
    const tdDone = c('done'), tdTot = td.filter(x => x.state !== 'skip').length || 1, pct = Math.round(100 * tdDone / tdTot);
    const needs = D.tasks.filter(x => x.need && !x.need_done_at);
    const nextUp = td.filter(x => ['now', 'later', 'doing'].includes(x.state))[0];
    const days = []; for (let d = from; d <= to; d = shift(d, 1)) days.push(d);
    const lanes = ['all', ...Object.keys(LANES).filter(k => all.some(x => x.lane === k))];

    v.innerHTML = `<div class="sv">
      <div class="sv-head"><h1>🤖 Supervision AI</h1>
        <button class="btn sm ghost" id="svNowBtn">⬇ Jump to now</button>
        <button class="btn sm" id="svFull">${document.body.classList.contains('sv-full') ? '🗗 Exit full screen' : '⛶ Full screen'}</button>
        <div class="sv-clock">${fmt(now)}<small>Bangkok · ${fmt(now, 'Asia/Manila')} PH · ${fmt(now, 'Europe/Rome')} Italy</small></div>
        <div class="sv-chips">${lanes.map(k => `<button class="sv-chip${svLane === k ? ' on' : ''}" data-lane="${k}">${k === 'all' ? '✨ Everything' : LANES[k][0] + ' ' + LANES[k][1]}</button>`).join('')}</div></div>

      <div class="sv-hero"><div class="sv-ring" style="--p:${pct}%"><div>${pct}%<small>today done</small></div></div>
        <div><h2>${c('late') || c('missed') ? `⚠ ${c('late') + c('missed')} late today` : tdDone === td.length && td.length ? 'Everything done today ✅' : nextUp ? `Next: ${esc(nextUp.title)}` : 'All good'}</h2>
        <p>${nextUp ? `${fmt(nextUp.ts)} · ${esc((LANES[nextUp.lane] || [''])[1])}` : 'Scroll down to see every day: what was done, what was missed and what is coming.'}</p>
        <div class="sv-kpis"><div class="sv-kpi"><b>${tdDone}</b><span>✅ done</span></div><div class="sv-kpi"><b>${c('now') + c('doing')}</b><span>⏳ right now</span></div><div class="sv-kpi"><b>${c('later')}</b><span>🕒 coming today</span></div><div class="sv-kpi"><b>${c('late') + c('missed') + c('blocked')}</b><span>⚠ late / blocked</span></div><div class="sv-kpi"><b>${needs.length}</b><span>🙋 need you</span></div></div></div></div>

      ${needs.length ? `<div class="sv-need"><h3>🙋 Claude needs you (${needs.length})</h3>${needs.map(x => `<div class="n"><div><b>${esc(x.title)}</b><small>${esc(x.need)}</small></div><button type="button" class="btn sm" data-need="${x.id}">✅ I did it</button></div>`).join('')}</div>` : ''}

      ${days.map(d => { const l = vis.filter(x => x.day === d), all_d = all.filter(x => x.day === d);
        const dn = all_d.filter(x => x.state === 'done').length, ms = all_d.filter(x => ['missed', 'late'].includes(x.state)).length, tot = all_d.filter(x => x.state !== 'skip').length || 1;
        const kind = d < today ? 'past' : d === today ? 'today' : 'next', open = d in svOpen ? svOpen[d] : d >= today && d <= shift(today, 1);
        let body = '', nowDone = d !== today;
        l.forEach(it => { if (!nowDone && it.ts > now) { body += `<div class="sv-now" id="svNow"><span><b>NOW</b></span></div>`; nowDone = true; } body += card(it); });
        if (!nowDone) body += `<div class="sv-now" id="svNow"><span><b>NOW</b></span></div>`;
        return `<details class="sv-day ${kind}" data-day="${d}"${open ? ' open' : ''}><summary class="sv-dh"><span class="tag">${kind === 'past' ? 'Past' : kind === 'today' ? 'Today' : d === shift(today, 1) ? 'Tomorrow' : 'Coming'}</span><span class="dn">${dayName(d)}</span><span class="dd">${dayDate(d)}</span>
          <span class="sum">${kind === 'next' ? `<span class="muted">${all_d.length} planned</span>` : `<span>✅ ${dn}/${all_d.length}</span>${ms ? `<span style="color:var(--bad)">❌ ${ms} missed</span>` : ''}<span class="pb"><i class="d" style="width:${100 * dn / tot}%"></i><i class="m" style="width:${100 * ms / tot}%"></i></span>`}</span></summary>
          <div class="sv-tl">${body || '<div class="sv-empty">Nothing in this lane this day.</div>'}</div></details>`; }).join('')}

      <h2 class="sv-sec">🐰 Bunny Chatting videos</h2>
      <div class="sv-bv">${D.bunny.map(x => { const s = BV[x.status] || BV.ready; return `<div class="sv-b st-${s[1]}"><div class="sv-tp"><b>${esc(x.model)}${x.lang ? ' · ' + esc(x.lang) : ''}</b><span class="sv-st">${s[0]}</span></div>
        ${x.ig ? `<a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a>` : ''}
        <p class="muted">${esc(x.hook || '')}${x.note ? '<br>' + esc(x.note) : ''}${x.sent_at ? '<br>Sent ' + new Date(x.sent_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</p>
        ${x.status === 'ready' ? `<div class="act"><button type="button" class="btn sm" data-bv="${x.id}" data-s="sent">✅ I sent it</button></div>` : x.status === 'sent' ? `<div class="act"><button type="button" class="btn sm ghost" data-bv="${x.id}" data-s="replied">💬 She answered</button></div>` : ''}</div>`; }).join('') || '<p class="muted">No video yet.</p>'}</div>
    </div>`;

    const head = v.querySelector('.sv-head'), nav = document.querySelector('header.nav'), nh = nav && nav.offsetParent !== null ? nav.offsetHeight : 0;
    head.style.top = nh + 'px'; v.querySelector('.sv').style.setProperty('--sv-top', (nh + head.offsetHeight + 4) + 'px');
    v.querySelectorAll('details.sv-day').forEach(el => el.addEventListener('toggle', () => { svOpen[el.dataset.day] = el.open; }));
    v.querySelectorAll('[data-lane]').forEach(b => b.onclick = () => { svLane = b.dataset.lane; draw(D); });
    const jump = () => { const n = v.querySelector('#svNow'); if (n) window.scrollTo({ top: n.getBoundingClientRect().top + scrollY - nh - head.offsetHeight - 140, behavior: 'smooth' }); };
    v.querySelector('#svNowBtn').onclick = jump;
    v.querySelector('#svFull').onclick = () => { const on = document.body.classList.toggle('sv-full'); try { on ? document.documentElement.requestFullscreen?.() : document.fullscreenElement && document.exitFullscreen(); } catch (e) {} draw(D); };
    v.querySelectorAll('[data-need]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('ai_tasks').update({ need_done_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', b.dataset.need); refresh(); });
    v.querySelectorAll('[data-bv]').forEach(b => b.onclick = async () => { b.disabled = true; const s = b.dataset.s; await sb.from('bunny_videos').update({ status: s, updated_at: new Date().toISOString(), ...(s === 'sent' ? { sent_at: new Date().toISOString() } : {}) }).eq('id', b.dataset.bv); refresh(); });
    if (svFirst) { svFirst = false; setTimeout(jump, 150); }
  };

  const refresh = async () => {
    try { const D = await load(); if (!isOn()) { document.body.classList.remove('sv-full'); return; } draw(D); }
    catch (e) { if (isOn()) v.innerHTML = `<div class="msg err">${esc(e.message || String(e))}</div>`; }
  };
  await refresh();
  svTimer = setInterval(() => { if (!isOn()) { document.body.classList.remove('sv-full'); return clearInterval(svTimer); } if (!document.hidden) refresh(); }, 30000);
}
