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
.sx{--bg:var(--surface);--cd:var(--card);--cd2:var(--blush);--ln:var(--line);--tx:var(--ink);--mu:var(--muted);--pk:var(--pink);--ok2:var(--ok);--wa:var(--warn);--bd:var(--bad);color:var(--tx)}
.sx *{box-sizing:border-box}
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
.sx-row{display:grid;grid-template-columns:42px minmax(0,1fr) auto 14px;gap:12px;align-items:center;background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:12px 14px;cursor:pointer;transition:border-color .15s,transform .15s}
.sx-row:hover{border-color:var(--pk);transform:translateY(-1px)}
.sx-row .go{color:var(--mu);font-size:18px}
.sx-ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,var(--lc) 16%,transparent)}
.sx-t{min-width:0}.sx-t b{display:block;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-t span{display:block;font-size:13px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;margin-top:2px}
.sx-pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;border-radius:999px;padding:5px 11px;white-space:nowrap;background:var(--cd2);color:var(--mu)}
.s-done .sx-pill{background:var(--okbg);color:var(--ok)}
.s-doing .sx-pill,.s-now .sx-pill{background:var(--pink-soft);color:var(--pink-deep)}.s-doing,.s-now{border-color:var(--pk)}
.s-late .sx-pill,.s-missed .sx-pill,.s-blocked .sx-pill{background:var(--badbg);color:var(--bad)}.s-blocked,.s-missed{border-color:color-mix(in srgb,var(--bad) 45%,transparent)}
.s-skip{opacity:.5}.s-plan{background:transparent;border-style:dashed}
.sx-mini{display:inline-block;width:70px;height:6px;border-radius:6px;background:var(--cd2);overflow:hidden;vertical-align:middle;margin-left:8px}.sx-mini em{display:block;height:100%;background:var(--pk)}
.sx-side{display:flex;flex-direction:column;gap:14px;position:sticky;top:76px}
.sx-box{background:var(--cd);border:1px solid var(--ln);border-radius:20px;padding:16px}
.sx-box h3{margin:0 0 10px;font-size:15px;display:flex;align-items:center;gap:8px}
.sx-box h3 span{margin-left:auto;font-size:12px;background:var(--cd2);border-radius:999px;padding:2px 9px;color:var(--mu)}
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
@media (max-width:900px){.sx-grid{grid-template-columns:1fr}.sx-side{position:static;order:-1}}
@media (max-width:600px){
 .sx-hero h2{font-size:24px}.sx-stats{margin-left:0;width:100%}.sx-s{flex:1;min-width:0;padding:8px 10px}
 .sx-row{grid-template-columns:36px minmax(0,1fr) 12px;gap:10px;padding:11px}.sx-ic{width:36px;height:36px;font-size:17px}
 .sx-row .sx-pill{grid-column:2;grid-row:2;justify-self:start}.sx-row .go{grid-row:1/3;grid-column:3}
 .sx-ov{align-items:flex-end}.sx-dr{height:92%;border-radius:22px 22px 0 0;border-left:0;padding:18px 16px 50px}
}`;

let svTimer = null, svDay = null, svLane = 'all', svStat = '', svOpen = new Set();

export async function supervisionView(sb, isOn = () => true) {
  const v = document.getElementById('view');
  if (!document.getElementById('svCss4')) { document.getElementById('svCss')?.remove(); document.getElementById('svCss3')?.remove(); const st = document.createElement('style'); st.id = 'svCss4'; st.textContent = CSS; document.head.appendChild(st); }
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
      out.push({ k: 't' + (x.id || x.title), id: x.id, report: x.report || null, ts, lane: x.lane, title: x.title, detail: x.detail, s, bars, note: x.note, need: x.need && !x.need_done_at ? x.need : '' });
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
  const link = t => esc(t).replace(/(^|[\s(])@([A-Za-z0-9._]{2,30})/g, (m, a, h) => `${a}<a href="https://instagram.com/${h}" target="_blank" rel="noopener">@${h}</a>`).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  const bar = ([l, h, n]) => `<div class="sx-bar${h >= n ? ' f' : ''}"><small><span>${l}</span><b>${h}/${n}</b></small><i><em style="width:${pct(h, n)}%"></em></i></div>`;
  const clean = t => String(t || '').split('\n').map(l => l.replace(/^\s*\d{1,2}:\d{2}\s*(am|pm)?\s*[·:-]?\s*/i, '').trim()).filter(Boolean);
  const summaryOf = it => it.report?.summary || (it.need && it.s === 'blocked' ? '🙋 ' + it.need : clean(it.note).pop() || it.detail || '');
  const row = it => {
    const L = LANES[it.lane] || ['•', it.lane, '#888'], S = ST[it.s] || [it.s];
    const pb = it.bars.length === 1 ? `<span class="sx-mini"><em style="width:${pct(it.bars[0][1], it.bars[0][2])}%"></em></span>` : '';
    return `<div class="sx-row s-${it.s}" data-k="${esc(it.k)}" style="--lc:${L[2]}">
      <div class="sx-ic">${L[0]}</div><div class="sx-t"><b>${esc(it.title)}${pb}</b><span>${esc(summaryOf(it))}</span></div>
      <span class="sx-pill">${S[0]}</span><span class="go">›</span></div>`;
  };
  const drawer = it => {
    const L = LANES[it.lane] || ['•', it.lane, '#888'], S = ST[it.s] || [it.s], r = it.report || {};
    const log = clean(it.note).filter(l => l !== r.summary);
    const html = `<div class="sx-ov"><div class="sx-dr" style="--lc:${L[2]}">
      <div class="hd"><div class="sx-ic">${L[0]}</div><div><h2>${esc(it.title)}</h2><p class="what">${esc(L[1])} · <b>${S[0]}</b>${it.detail ? ' · ' + esc(it.detail) : ''}</p></div><button class="x" aria-label="Close">✕</button></div>
      ${summaryOf(it) ? `<div class="sum">${link(summaryOf(it))}</div>` : ''}
      ${(r.you || []).length || it.need ? `<h4>🙋 For you</h4><div class="you"><ul>${[...(r.you || []), ...(it.need && !(r.you || []).length ? [it.need] : [])].map(x => `<li>${link(x)}</li>`).join('')}</ul></div>` : ''}
      ${(r.people || []).length ? `<h4>👥 People</h4><div class="sx-pp">${r.people.map(p => `<div class="sx-p"><b>${esc(p.n)}${p.ig ? ` · <a href="https://instagram.com/${encodeURIComponent(p.ig)}" target="_blank" rel="noopener">@${esc(p.ig)}</a>` : ''}</b><span class="w">${esc(p.w || '')}</span><small>${esc(p.s || '')}</small></div>`).join('')}</div>` : ''}
      ${(r.done || []).length ? `<h4>✅ What I did</h4><ul>${r.done.map(x => `<li>${link(x)}</li>`).join('')}</ul>` : ''}
      ${it.bars.length ? `<h4>📊 Progress</h4><div class="sx-bars">${it.bars.map(bar).join('')}</div>` : ''}
      ${it.xs ? `<h4>🐦 Sessions</h4><div class="sx-pp">${it.xs.map(x => `<div class="sx-p"><b>@${esc(x.a)}</b><span class="w">${x.ok ? '✅ Done' : 'Not done'}</span><small>${esc(x.n)}</small></div>`).join('')}</div>` : ''}
      ${(r.links || []).length ? `<h4>🔗 Links</h4><ul>${r.links.map(l => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a></li>`).join('')}</ul>` : ''}
      ${log.length ? `<h4>📝 My notes</h4><div class="sx-log">${log.map(link).join('\n')}</div>` : ''}
      ${!summaryOf(it) && !log.length && !it.bars.length ? '<p class="what">Nothing done on this job yet.</p>' : ''}
    </div></div>`;
    document.querySelector('.sx-ov')?.remove();
    const w = document.createElement('div'); w.innerHTML = html; const ov = w.firstElementChild; document.body.appendChild(ov);
    const close = () => { ov.remove(); svOpen.clear(); document.removeEventListener('keydown', esc_); };
    const esc_ = e => { if (e.key === 'Escape') close(); };
    ov.onclick = e => { if (e.target === ov || e.target.closest('.x')) close(); };
    document.addEventListener('keydown', esc_); svOpen.clear(); svOpen.add(it.k);
  };

  const draw = D => {
    const days = []; for (let d = from; d <= to; d = shift(d, 1)) days.push(d);
    const GR = { done: ['done'], work: ['doing', 'now'], left: ['later', 'plan'], bad: ['late', 'missed', 'blocked'] };
    const all = items(D, svDay), list = (svLane === 'all' ? all : all.filter(x => x.lane === svLane)).filter(x => !svStat || GR[svStat].includes(x.s));
    const n = k => all.filter(x => k.includes(x.s)).length, real = all.filter(x => x.s !== 'skip').length;
    const done = n(['done']), work = n(['doing', 'now']), bad = n(['late', 'missed', 'blocked']), left = n(['later', 'plan']);
    const needs = D.tasks.filter(x => x.need && !x.need_done_at && x.status !== 'done');
    const isT = svDay === today, lanes = ['all', ...Object.keys(LANES).filter(k => all.some(x => x.lane === k))];
    // order: needs you / working first, then coming, then done, then skipped
    const rank = { blocked: 0, late: 1, missed: 1, doing: 2, now: 2, later: 3, plan: 3, done: 4, skip: 5 };
    const sorted = [...list].sort((a, b) => (rank[a.s] ?? 3) - (rank[b.s] ?? 3) || a.ts - b.ts);

    v.innerHTML = `<div class="sx">
      <div class="sx-top"><div class="grow"></div><button class="sx-btn" id="sxFull">${document.body.classList.contains('sv-full') ? '✕ Exit full screen' : '⛶ Full screen'}</button></div>
      <div class="sx-week">${days.map(d => { const its = items(D, d), r = its.filter(x => x.s !== 'skip').length, dn = its.filter(x => x.s === 'done').length;
        return `<button class="sx-d${d === svDay ? ' on' : ''}${d === today ? ' tod' : ''}" data-day="${d}"><small>${D_(d, { weekday: 'short' })}</small><b>${D_(d, { day: 'numeric' })}</b><i><em style="width:${r && d <= today ? pct(dn, r) : 0}%"></em></i></button>`; }).join('')}</div>
      <div class="sx-hero"><div><h2>${isT ? 'Today' : svDay === shift(today, 1) ? 'Tomorrow' : svDay === shift(today, -1) ? 'Yesterday' : D_(svDay, { weekday: 'long' })}</h2>
        <p>${D_(svDay, { weekday: 'long', day: 'numeric', month: 'long' })} · ${all.length} jobs · tap a job to see what's going on</p></div>
        <div class="sx-stats">${[['done', 'ok', done, 'Done'], ['work', '', work, 'Working'], ['left', '', left, svDay > today ? 'Planned' : 'Coming'], ['bad', 'bd', bad, 'Needs you / late']].map(([k, c, nn, l]) => `<button class="sx-s ${c}${svStat === k ? ' on' : ''}" data-stat="${k}"><b>${nn}</b><span>${l}</span></button>`).join('')}</div></div>
      <div class="sx-prog"><i class="a" style="width:${real ? 100 * done / real : 0}%"></i><i class="b" style="width:${real ? 100 * work / real : 0}%"></i><i class="c" style="width:${real ? 100 * bad / real : 0}%"></i></div>
      <div class="sx-grid"><div>
        ${svStat ? `<div class="sx-filter"><button class="sx-f on" data-stat="${svStat}">Showing: ${{ done: 'Done', work: 'Working', left: 'Coming', bad: 'Needs you / late' }[svStat]} ✕</button></div>` : ''}
        ${lanes.length > 2 ? `<div class="sx-filter">${lanes.map(k => `<button class="sx-f${svLane === k ? ' on' : ''}" data-lane="${k}">${k === 'all' ? 'All' : LANES[k][0] + ' ' + LANES[k][1]}</button>`).join('')}</div>` : ''}
        <div class="sx-list">${sorted.map(row).join('') || '<div class="sx-empty">Nothing on this day.</div>'}</div></div>
        <div class="sx-side">
          <div class="sx-box need"><h3>🙋 Needs you<span>${needs.length}</span></h3>
            ${needs.map(x => `<div class="sx-it" data-open="${x.id}" style="cursor:pointer"><b>${esc(x.title)}</b><p>${link(x.need)}</p><button class="sx-btn pk" data-need="${x.id}">✓ I did it</button></div>`).join('') || '<div class="sx-empty">Nothing — all clear ✅</div>'}</div>
          <div class="sx-box"><h3>🔥 Tinder inbox<span>${D.tinder.length}</span></h3>
            ${D.tinder.map(x => `<div class="sx-it"><b>${esc(x.name)}${x.age ? ', ' + x.age : ''}</b>${x.stage === 'got_ig' && x.ig ? `<p>Dropped her IG: <a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a></p><button class="sx-btn" data-tl="${x.id}" data-s="added">✓ I added her</button>` : `<p>${esc(x.note || 'Unanswered message')}</p><button class="sx-btn" data-tl="${x.id}" data-s="answered">✓ Answered</button>`}</div>`).join('') || '<div class="sx-empty">No unanswered chats.</div>'}</div>
          ${D.bunny.length ? `<div class="sx-box"><h3>🐰 Bunny videos to send<span>${D.bunny.length}</span></h3>${D.bunny.map(x => `<div class="sx-it"><b>${esc(x.model)}</b>${x.ig ? `<p><a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a></p>` : ''}<button class="sx-btn" data-bv="${x.id}">✓ I sent it</button></div>`).join('')}</div>` : ''}
        </div></div></div>`;

    { const w = v.querySelector('.sx-week'), o = v.querySelector('.sx-d.on'); if (w && o) w.scrollLeft = o.offsetLeft - w.offsetLeft - (w.clientWidth - o.offsetWidth) / 2; }
    v.querySelectorAll('[data-day]').forEach(b => b.onclick = () => { svDay = b.dataset.day; svLane = 'all'; svStat = ''; draw(D); });
    v.querySelectorAll('[data-stat]').forEach(b => b.onclick = () => { svStat = svStat === b.dataset.stat ? '' : b.dataset.stat; draw(D); });
    v.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { if (e.target.closest('button,a')) return; const it = all.find(x => x.id == b.dataset.open) || items(D, (D.tasks.find(t => t.id == b.dataset.open) || {}).day || today).find(x => x.id == b.dataset.open); if (it) drawer(it); });
    v.querySelectorAll('[data-lane]').forEach(b => b.onclick = () => { svLane = b.dataset.lane; draw(D); });
    v.querySelectorAll('.sx-row').forEach(r => r.onclick = () => { const it = all.find(x => x.k === r.dataset.k); if (it) drawer(it); });
    v.querySelector('#sxFull').onclick = () => { const on = document.body.classList.toggle('sv-full'); try { on ? document.documentElement.requestFullscreen?.() : document.fullscreenElement && document.exitFullscreen(); } catch (e) {} draw(D); };
    const stamp = () => new Date().toISOString();
    v.querySelectorAll('[data-need]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('ai_tasks').update({ need_done_at: stamp(), updated_at: stamp() }).eq('id', b.dataset.need); refresh(); });
    v.querySelectorAll('[data-tl]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('tinder_leads').update({ stage: b.dataset.s, updated_at: stamp() }).eq('id', b.dataset.tl); refresh(); });
    v.querySelectorAll('[data-bv]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('bunny_videos').update({ status: 'sent', sent_at: stamp(), updated_at: stamp() }).eq('id', b.dataset.bv); refresh(); });
  };

  const refresh = async () => {
    if (document.querySelector('.sx-ov')) return; // don't redraw under an open report
    try { const D = await load(); if (!isOn()) { document.body.classList.remove('sv-full'); return; } draw(D); }
    catch (e) { if (isOn()) v.innerHTML = `<div class="msg err">${esc(e.message || String(e))}</div>`; }
  };
  await refresh();
  svTimer = setInterval(() => { if (!isOn()) { document.body.classList.remove('sv-full'); document.querySelector('.sx-ov')?.remove(); return clearInterval(svTimer); } if (!document.hidden) refresh(); }, 30000);
}
