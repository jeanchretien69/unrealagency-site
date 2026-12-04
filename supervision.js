// 🤖 Supervision AI — v3 (Dec 4 2026 rebrand). One day at a time, every job Claude does, at a glance.
// Week strip on top → pick a day → its jobs in time order, with clear status. Right side: what needs Gael,
// the Tinder inbox (unanswered chats + IGs to add). Data: ai_tasks / ai_templates / x_session_status /
// tinder_leads / bunny_videos. Admin only.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const LANES = {
  ops: ['⚙️', 'Claude jobs', '#9b8cff'], dating: ['💘', 'Dating', '#ff5fa2'], snap: ['👻', 'Snap & FB', '#f5c400'],
  ig: ['📷', 'Instagram', '#ff4f8b'], x: ['🐦', 'Twitter / X', '#38a8ff'], bunny: ['🐰', 'Bunny', '#ff7ac6'],
  photos: ['📸', 'Photos', '#b58cff'], me: ['🎬', 'Papagael', '#ff8a4c'], shop: ['👕', 'Shop', '#2ad1c9'],
};
const ST = {
  done: ['Done', '✓'], doing: ['Working', '●'], now: ['Now', '●'], late: ['Late', '!'], missed: ['Missed', '✕'],
  blocked: ['Needs you', '!'], skip: ['Skipped', '–'], later: ['Later', '○'], plan: ['Planned', '○'],
};
const TZ = 'Asia/Bangkok';
const workday = (t = Date.now()) => new Date(t - 5 * 3600e3).toLocaleDateString('en-CA', { timeZone: TZ });
const shift = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const D_ = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const fmt = (ts, tz = TZ) => new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).toLowerCase().replace(' ', '');
const at = (day, hm) => { const [h, m] = hm.split(':').map(Number); const t = Date.parse(day + 'T00:00:00+07:00') + (h * 60 + m) * 60e3; return h < 5 ? t + 864e5 : t; };

const CSS = `
.sx{--bg:#0e0c11;--cd:#17141c;--cd2:#1e1a25;--ln:#2a2433;--tx:#f4eff6;--mu:#9a90a6;--pk:#ff5fa2;--ok:#3ddc97;--wa:#ffb547;--bd:#ff5b6e;
 background:var(--bg);color:var(--tx);border-radius:26px;padding:22px;font-family:var(--body,system-ui);min-height:80vh}
.sx *{box-sizing:border-box}
.sx-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:18px}
.sx-logo{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;font-size:22px;background:linear-gradient(135deg,#ff8cc0,#ff3d8b);box-shadow:0 8px 24px -8px #ff3d8b}
.sx-top h1{margin:0;font-size:21px;letter-spacing:-.02em;font-family:var(--display,inherit)}
.sx-top h1 small{display:block;font-size:12px;color:var(--mu);font-weight:500;letter-spacing:0;font-family:var(--body,system-ui)}
.sx-clock{margin-left:auto;text-align:right;font-variant-numeric:tabular-nums}
.sx-clock b{font-size:22px;display:block;letter-spacing:-.02em}.sx-clock span{font-size:11.5px;color:var(--mu)}
.sx-btn{border:1px solid var(--ln);background:var(--cd);color:var(--tx);border-radius:12px;padding:8px 13px;font-size:13px;font-weight:600;cursor:pointer}
.sx-btn:hover{border-color:var(--pk)}.sx-btn.pk{background:var(--pk);border-color:var(--pk);color:#fff}
.sx-week{display:flex;gap:8px;overflow-x:auto;padding:10px 2px 6px;margin-bottom:20px;scrollbar-width:none}
.sx-week::-webkit-scrollbar{display:none}
.sx-d{flex:1 0 74px;border:1px solid var(--ln);background:var(--cd);color:var(--tx);border-radius:16px;padding:10px 8px 9px;cursor:pointer;text-align:center;position:relative}
.sx-d small{display:block;font-size:11px;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.sx-d b{display:block;font-size:22px;margin:2px 0 6px;letter-spacing:-.02em}
.sx-d i{display:block;height:4px;border-radius:4px;background:var(--ln);overflow:hidden}.sx-d i em{display:block;height:100%;background:var(--ok)}
.sx-d.tod{border-color:#ff5fa266}.sx-d.tod:after{content:"TODAY";position:absolute;top:-8px;left:50%;transform:translateX(-50%);font-size:9px;font-weight:900;background:var(--pk);color:#fff;border-radius:9px;padding:2px 7px;letter-spacing:.06em}
.sx-d.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}.sx-d.on small{color:#6b6175}.sx-d.on i{background:#ddd}
.sx-hero{display:flex;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:18px}
.sx-hero h2{margin:0;font-size:34px;letter-spacing:-.03em;line-height:1;font-family:var(--display,inherit)}
.sx-hero p{margin:6px 0 0;color:var(--mu);font-size:14px}
.sx-stats{display:flex;gap:8px;margin-left:auto;flex-wrap:wrap}
.sx-s{background:var(--cd);border:1px solid var(--ln);border-radius:14px;padding:9px 14px;min-width:86px}
.sx-s b{display:block;font-size:22px;letter-spacing:-.02em}.sx-s span{white-space:nowrap;font-size:11.5px;color:var(--mu);font-weight:600}
.sx-s.ok b{color:var(--ok)}.sx-s.wa b{color:var(--wa)}.sx-s.bd b{color:var(--bd)}
.sx-prog{height:8px;border-radius:9px;background:var(--cd2);overflow:hidden;display:flex;margin-bottom:22px}
.sx-prog i{height:100%}.sx-prog .a{background:var(--ok)}.sx-prog .b{background:var(--wa)}.sx-prog .c{background:var(--bd)}
.sx-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px;align-items:start}
.sx-list{display:flex;flex-direction:column;gap:8px}
.sx-row{display:grid;grid-template-columns:62px 40px minmax(0,1fr) auto;gap:12px;align-items:center;background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:12px 14px;cursor:pointer;transition:border-color .15s}
.sx-row:hover{border-color:#ffffff30}
.sx-tm{font-weight:800;font-size:13.5px;font-variant-numeric:tabular-nums;color:var(--mu)}
.sx-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:19px;background:color-mix(in srgb,var(--lc) 18%,transparent)}
.sx-t{min-width:0}.sx-t b{display:block;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-t span{display:block;font-size:12.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.sx-pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;border-radius:999px;padding:5px 11px;white-space:nowrap;background:var(--cd2);color:var(--mu)}
.sx-pill em{font-style:normal;width:16px;height:16px;border-radius:50%;display:grid;place-items:center;font-size:10px;background:currentColor}
.sx-pill em:before{content:attr(data-g);color:var(--cd)}
.s-done .sx-pill{background:#3ddc9722;color:var(--ok)}.s-done{opacity:.85}
.s-doing .sx-pill,.s-now .sx-pill{background:#ff5fa222;color:var(--pk)}.s-doing,.s-now{border-color:#ff5fa288;box-shadow:0 0 0 3px #ff5fa214}
.s-late .sx-pill,.s-missed .sx-pill,.s-blocked .sx-pill{background:#ff5b6e22;color:var(--bd)}.s-blocked,.s-missed{border-color:#ff5b6e55}
.s-skip{opacity:.45}.s-plan{background:transparent;border-style:dashed}
.sx-x{grid-column:1/-1;display:none;border-top:1px solid var(--ln);margin-top:6px;padding-top:10px;font-size:13px;line-height:1.5}
.sx-row.open .sx-x{display:block}
.sx-x .nt{white-space:pre-wrap;color:#d9d0e0;overflow-wrap:anywhere}
.sx-x .nd{margin-top:8px;padding:9px 11px;border-radius:11px;background:#ff5b6e1c;color:#ffb3bc;font-weight:600}
.sx-bars{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px 14px;margin-top:8px}
.sx-bar small{display:flex;justify-content:space-between;font-size:12px;color:var(--mu);margin-bottom:3px}.sx-bar small b{color:var(--tx)}
.sx-bar i{display:block;height:6px;border-radius:6px;background:var(--cd2);overflow:hidden}.sx-bar i em{display:block;height:100%;background:var(--pk)}
.sx-bar.f i em{background:var(--ok)}
.sx-mini{display:inline-block;width:70px;height:6px;border-radius:6px;background:var(--cd2);overflow:hidden;vertical-align:middle;margin-left:8px}.sx-mini em{display:block;height:100%;background:var(--pk)}
.sx-now{display:flex;align-items:center;gap:10px;color:var(--bd);font-size:11.5px;font-weight:900;letter-spacing:.06em;margin:2px 0}
.sx-now:after{content:"";flex:1;height:2px;background:var(--bd);border-radius:2px}
.sx-side{display:flex;flex-direction:column;gap:14px;position:sticky;top:12px}
.sx-box{background:var(--cd);border:1px solid var(--ln);border-radius:20px;padding:16px}
.sx-box h3{margin:0 0 10px;font-size:15px;display:flex;align-items:center;gap:8px}
.sx-box h3 span{margin-left:auto;font-size:12px;background:var(--cd2);border-radius:999px;padding:2px 9px;color:var(--mu)}
.sx-box.need{border-color:#ff5b6e66;background:linear-gradient(180deg,#ff5b6e14,transparent 70%),var(--cd)}
.sx-it{padding:10px 0;border-top:1px solid var(--ln);font-size:13px;line-height:1.45}.sx-it:first-of-type{border-top:0;padding-top:0}
.sx-it b{display:block;font-size:13.5px}.sx-it p{margin:3px 0 8px;color:#d9d0e0}
.sx-it a{color:#ff7ab3;font-weight:700;text-decoration:none}
.sx-it .sx-btn{padding:6px 10px;font-size:12px}
.sx-empty{color:var(--mu);font-size:13px}
.sx-filter{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.sx-f{border:1px solid var(--ln);background:transparent;color:var(--mu);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:700;cursor:pointer}
.sx-f.on{background:var(--cd2);color:var(--tx);border-color:#ffffff30}
body.sv-full .side,body.sv-full header.nav,body.sv-full .aisub{display:none!important}
body.sv-full main.wrap{max-width:none!important;padding:0!important}body.sv-full .app{display:block!important}
body.sv-full .sx{border-radius:0;min-height:100vh}
@media (max-width:900px){.sx-grid{grid-template-columns:1fr}.sx-side{position:static;order:-1}}
@media (max-width:600px){
 .sx{padding:14px;border-radius:18px}.sx-hero h2{font-size:26px}.sx-stats{margin-left:0;width:100%}.sx-s{flex:1;min-width:0;padding:8px 10px}
 .sx-row{grid-template-columns:44px 34px minmax(0,1fr);gap:9px;padding:10px 11px}.sx-ic{width:34px;height:34px;font-size:16px}
 .sx-row .sx-pill{grid-column:2/-1;justify-self:start}.sx-tm{font-size:12px}.sx-clock span{display:none}
}`;

let svTimer = null, svDay = null, svLane = 'all', svOpen = new Set();

export async function supervisionView(sb, isOn = () => true) {
  const v = document.getElementById('view');
  if (!document.getElementById('svCss3')) { document.getElementById('svCss')?.remove(); const st = document.createElement('style'); st.id = 'svCss3'; st.textContent = CSS; document.head.appendChild(st); }
  clearInterval(svTimer);
  const today = workday(), from = shift(today, -6), to = shift(today, 7);
  if (!svDay || svDay < from || svDay > to) svDay = today;

  const load = async () => {
    await sb.rpc('ai_fill_day', { p_day: today });
    const [t, tp, xs, tl, b] = await Promise.all([
      sb.from('ai_tasks').select('*').gte('day', from).lte('day', to).neq('lane', 'x').order('day').order('at_time').order('sort'),
      sb.from('ai_templates').select('*').eq('active', true),
      sb.rpc('x_session_status', { p_from: from, p_to: to }),
      sb.from('tinder_leads').select('*').in('stage', ['unanswered', 'got_ig']).order('updated_at', { ascending: false }),
      sb.from('bunny_videos').select('*').eq('status', 'ready').order('id'),
    ]);
    if (t.error) throw t.error;
    return { tasks: t.data || [], tpl: tp.data || [], xs: xs.data || [], tinder: tl.data || [], bunny: b.data || [] };
  };

  const items = (D, d) => {
    const now = Date.now(), out = [];
    const rows = D.tasks.filter(x => x.day === d);
    const list = rows.length ? rows : d > today ? D.tpl.filter(x => x.lane !== 'x').map(x => ({ lane: x.lane, title: x.title, detail: x.detail, at_time: x.at_time, status: 'plan', prog_goal: x.auto_need })) : [];
    list.forEach(x => {
      const ts = x.at_time ? at(d, x.at_time.slice(0, 5)) : at(d, '23:00');
      let s = x.status;
      if (s === 'skipped') s = 'skip';
      else if (s === 'todo') s = d < today ? 'missed' : now > ts + 2 * 3600e3 ? 'late' : now >= ts - 15 * 60e3 ? 'now' : 'later';
      if (x.need && !x.need_done_at && s !== 'done') s = 'blocked';
      const bars = x.prog_goal > 1 ? [['Progress', x.prog_have || 0, x.prog_goal]] : [];
      out.push({ k: 't' + (x.id || x.title), id: x.id, ts, lane: x.lane, title: x.title, detail: x.detail, s, bars, note: x.note, need: x.need && !x.need_done_at ? x.need : '' });
    });
    // all X sessions of the day → one grouped row
    const xr = D.xs.filter(r => r.day === d);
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
  const bar = ([l, h, n]) => `<div class="sx-bar${h >= n ? ' f' : ''}"><small><span>${l}</span><b>${h}/${n}</b></small><i><em style="width:${pct(h, n)}%"></em></i></div>`;
  const row = it => {
    const L = LANES[it.lane] || ['•', it.lane, '#888'], S = ST[it.s] || [it.s, '•'], sub = it.need && it.s === 'blocked' ? '🙋 ' + it.need : it.note ? it.note.split('\n').filter(Boolean).pop() : it.detail || L[1];
    const pb = it.bars.length === 1 ? `<span class="sx-mini"><em style="width:${pct(it.bars[0][1], it.bars[0][2])}%"></em></span>` : '';
    return `<div class="sx-row s-${it.s}${svOpen.has(it.k) ? ' open' : ''}" data-k="${esc(it.k)}" style="--lc:${L[2]}">
      <div class="sx-tm">${fmt(it.ts)}</div><div class="sx-ic">${L[0]}</div>
      <div class="sx-t"><b>${esc(it.title)}${pb}</b><span>${esc(sub)}</span></div>
      <span class="sx-pill"><em data-g="${S[1]}"></em>${S[0]}</span>
      <div class="sx-x">${it.detail ? `<div style="color:var(--mu);margin-bottom:6px">${esc(it.detail)}</div>` : ''}
        ${it.bars.length ? `<div class="sx-bars">${it.bars.map(bar).join('')}</div>` : ''}
        ${it.xs ? `<div style="margin-top:10px">${it.xs.map(x => `<div style="display:flex;gap:10px;padding:3px 0"><span style="width:62px;color:var(--mu)">${fmt(x.t)}</span><span style="flex:1">@${esc(x.a)} · ${esc(x.n)}</span><span>${x.ok ? '✅' : '·'}</span></div>`).join('')}</div>` : ''}
        ${it.note ? `<div class="nt" style="margin-top:8px">${esc(it.note)}</div>` : ''}${it.need ? `<div class="nd">🙋 ${esc(it.need)}</div>` : ''}
        ${!it.note && !it.need && !it.bars.length && !it.detail ? '<span style="color:var(--mu)">No details yet.</span>' : ''}</div></div>`;
  };

  const draw = D => {
    const now = Date.now(), days = []; for (let d = from; d <= to; d = shift(d, 1)) days.push(d);
    const all = items(D, svDay), list = svLane === 'all' ? all : all.filter(x => x.lane === svLane);
    const n = k => all.filter(x => k.includes(x.s)).length, real = all.filter(x => x.s !== 'skip').length;
    const done = n(['done']), work = n(['doing', 'now']), bad = n(['late', 'missed', 'blocked']), left = n(['later', 'plan']);
    const needs = D.tasks.filter(x => x.need && !x.need_done_at && x.status !== 'done');
    const isT = svDay === today, lanes = ['all', ...Object.keys(LANES).filter(k => all.some(x => x.lane === k))];
    let body = '', nowPut = !isT;
    list.forEach(it => { if (!nowPut && it.ts > now) { body += `<div class="sx-now" id="sxNow">NOW ${fmt(now)}</div>`; nowPut = true; } body += row(it); });
    if (!nowPut && list.length) body += `<div class="sx-now" id="sxNow">NOW ${fmt(now)}</div>`;

    v.innerHTML = `<div class="sx">
      <div class="sx-top"><div class="sx-logo">🤖</div><h1>Supervision AI<small>Everything Claude does for you, day by day</small></h1>
        <div class="sx-clock"><b>${fmt(now)}</b><span>Bangkok · ${fmt(now, 'Asia/Manila')} PH · ${fmt(now, 'Europe/Rome')} IT</span></div>
        <button class="sx-btn" id="sxFull">${document.body.classList.contains('sv-full') ? '✕ Exit' : '⛶ Full screen'}</button></div>

      <div class="sx-week">${days.map(d => { const its = items(D, d), r = its.filter(x => x.s !== 'skip').length, dn = its.filter(x => x.s === 'done').length;
        return `<button class="sx-d${d === svDay ? ' on' : ''}${d === today ? ' tod' : ''}" data-day="${d}"><small>${D_(d, { weekday: 'short' })}</small><b>${D_(d, { day: 'numeric' })}</b><i><em style="width:${r && d <= today ? pct(dn, r) : 0}%"></em></i></button>`; }).join('')}</div>

      <div class="sx-hero"><div><h2>${isT ? 'Today' : svDay === shift(today, 1) ? 'Tomorrow' : svDay === shift(today, -1) ? 'Yesterday' : D_(svDay, { weekday: 'long' })}</h2>
        <p>${D_(svDay, { weekday: 'long', day: 'numeric', month: 'long' })} · ${all.length} jobs${svDay > today ? ' planned' : ''}</p></div>
        <div class="sx-stats"><div class="sx-s ok"><b>${done}</b><span>Done</span></div><div class="sx-s"><b>${work}</b><span>Working</span></div>
        <div class="sx-s"><b>${left}</b><span>${svDay > today ? 'Planned' : 'Coming'}</span></div><div class="sx-s bd"><b>${bad}</b><span>Late / blocked</span></div></div></div>
      <div class="sx-prog"><i class="a" style="width:${real ? 100 * done / real : 0}%"></i><i class="b" style="width:${real ? 100 * work / real : 0}%"></i><i class="c" style="width:${real ? 100 * bad / real : 0}%"></i></div>

      <div class="sx-grid"><div>
        ${lanes.length > 2 ? `<div class="sx-filter">${lanes.map(k => `<button class="sx-f${svLane === k ? ' on' : ''}" data-lane="${k}">${k === 'all' ? 'All' : LANES[k][0] + ' ' + LANES[k][1]}</button>`).join('')}</div>` : ''}
        <div class="sx-list">${body || '<div class="sx-empty">Nothing on this day.</div>'}</div></div>

        <div class="sx-side">
          <div class="sx-box need"><h3>🙋 Needs you<span>${needs.length}</span></h3>
            ${needs.map(x => `<div class="sx-it"><b>${esc(x.title)}</b><p>${esc(x.need)}</p><button class="sx-btn pk" data-need="${x.id}">✓ I did it</button></div>`).join('') || '<div class="sx-empty">Nothing — all clear ✅</div>'}</div>
          <div class="sx-box"><h3>🔥 Tinder inbox<span>${D.tinder.length}</span></h3>
            ${D.tinder.map(x => `<div class="sx-it"><b>${esc(x.name)}${x.age ? ', ' + x.age : ''}</b>${x.stage === 'got_ig' && x.ig ? `<p>Dropped her IG: <a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a></p><button class="sx-btn" data-tl="${x.id}" data-s="added">✓ I added her</button>` : `<p>${esc(x.note || 'Unanswered message')}</p><button class="sx-btn" data-tl="${x.id}" data-s="answered">✓ Answered</button>`}</div>`).join('') || '<div class="sx-empty">No unanswered chats.</div>'}</div>
          ${D.bunny.length ? `<div class="sx-box"><h3>🐰 Bunny videos to send<span>${D.bunny.length}</span></h3>${D.bunny.map(x => `<div class="sx-it"><b>${esc(x.model)}</b>${x.ig ? `<p><a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a></p>` : ''}<button class="sx-btn" data-bv="${x.id}">✓ I sent it</button></div>`).join('')}</div>` : ''}
        </div></div></div>`;

    { const w = v.querySelector('.sx-week'), o = v.querySelector('.sx-d.on'); if (w && o) w.scrollLeft = o.offsetLeft - w.offsetLeft - (w.clientWidth - o.offsetWidth) / 2; }
    v.querySelectorAll('[data-day]').forEach(b => b.onclick = () => { svDay = b.dataset.day; svLane = 'all'; draw(D); });
    v.querySelectorAll('[data-lane]').forEach(b => b.onclick = () => { svLane = b.dataset.lane; draw(D); });
    v.querySelectorAll('.sx-row').forEach(r => r.onclick = () => { const k = r.dataset.k; svOpen.has(k) ? svOpen.delete(k) : svOpen.add(k); r.classList.toggle('open'); });
    v.querySelector('#sxFull').onclick = () => { const on = document.body.classList.toggle('sv-full'); try { on ? document.documentElement.requestFullscreen?.() : document.fullscreenElement && document.exitFullscreen(); } catch (e) {} draw(D); };
    const stamp = () => new Date().toISOString();
    v.querySelectorAll('[data-need]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('ai_tasks').update({ need_done_at: stamp(), updated_at: stamp() }).eq('id', b.dataset.need); refresh(); });
    v.querySelectorAll('[data-tl]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('tinder_leads').update({ stage: b.dataset.s, updated_at: stamp() }).eq('id', b.dataset.tl); refresh(); });
    v.querySelectorAll('[data-bv]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('bunny_videos').update({ status: 'sent', sent_at: stamp(), updated_at: stamp() }).eq('id', b.dataset.bv); refresh(); });
  };

  const refresh = async () => {
    try { const D = await load(); if (!isOn()) { document.body.classList.remove('sv-full'); return; } draw(D); }
    catch (e) { if (isOn()) v.innerHTML = `<div class="msg err">${esc(e.message || String(e))}</div>`; }
  };
  await refresh();
  svTimer = setInterval(() => { if (!isOn()) { document.body.classList.remove('sv-full'); return clearInterval(svTimer); } if (!document.hidden) refresh(); }, 30000);
}
