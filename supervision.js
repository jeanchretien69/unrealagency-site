// 🤖 Supervision AI tab for members.html — everything Claude does for Gael, day by day.
// Data: Supabase ai_tasks (one row per task per day, filled from ai_templates by ai_fill_day), bunny_videos. Admin only.
// Claude updates status/note as it works; this page only reads, except the two "I did it" buttons.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const LANES = [
  ['x', '🐦', 'Twitter / X', 'Kaya accounts in AdsPower: warm-up, posts, DMs'],
  ['snap', '👻', 'Snapchat & stories', 'Adds, replies, Spotlight, stories'],
  ['dating', '💘', 'Dating apps', 'Samsung Canada, ALI phone, Tinder'],
  ['photos', '📸', 'Photos', 'New pictures for the posts'],
  ['me', '🎬', 'Papagael socials', 'Your own accounts'],
  ['shop', '👕', 'papagaelshop', 'Sales videos, everywhere except Instagram'],
  ['bunny', '🐰', 'Bunny Chatting', 'Demo videos for the models'],
  ['ig', '📷', 'Instagram', 'Waiting for a safe way to post'],
];
const ST = {
  todo: ['⬜', 'Not started', 'td'], doing: ['🔄', 'Working on it', 'dg'], done: ['✅', 'Done', 'ok'],
  blocked: ['⛔', 'Blocked', 'bk'], skipped: ['⏭', 'Skipped', 'sk'],
};
const BV = { to_make: ['🎬 To make', 'td'], ready: ['📤 To send', 'dg'], sent: ['✅ Sent', 'ok'], replied: ['💬 She answered', 'ok'], signed: ['🤝 Signed', 'ok'], no: ['✖ Not interested', 'sk'] };

// a work day runs 05:00 → 04:59 Bangkok
const workday = (t = Date.now()) => new Date(t - 5 * 3600e3).toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
const shift = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const label = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const clk = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' });

const CSS = `
.sv-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.sv-top b{font-size:16px}.sv-live{font-size:12px;margin-left:auto}
.sv-hero{border-radius:18px;padding:16px;margin-bottom:14px}
.sv-hero h2{margin:0 0 4px;font-size:22px}.sv-hero p{margin:0;font-size:14px}
.sv-bar{height:12px;border-radius:8px;background:var(--line);overflow:hidden;margin:12px 0 8px;display:flex}
.sv-bar i{display:block;height:100%}.sv-bar .ok{background:var(--ok)}.sv-bar .dg{background:var(--pink)}.sv-bar .bk{background:var(--bad)}.sv-bar .sk{background:var(--muted)}
.sv-nums{display:flex;gap:14px;flex-wrap:wrap;font-size:13px}
.sv-week{display:flex;gap:6px;margin-top:12px}
.sv-week button{flex:1;border:1px solid var(--line);background:transparent;color:inherit;border-radius:10px;padding:6px 2px;font-size:11px;cursor:pointer;min-width:0}
.sv-week button.on{border-color:var(--pink);box-shadow:inset 0 0 0 1px var(--pink)}
.sv-week em{display:block;height:5px;border-radius:3px;background:var(--line);margin-top:4px;overflow:hidden;font-style:normal}
.sv-week em i{display:block;height:100%;background:var(--ok)}
.sv-need{border-radius:16px;padding:14px;margin-bottom:14px;border:1px solid var(--bad);background:var(--badbg)}
.sv-need h3{margin:0 0 8px;font-size:16px}
.sv-need .n{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid color-mix(in srgb,var(--bad) 25%,transparent)}
.sv-need .n:first-of-type{border-top:0}.sv-need .n div{flex:1;font-size:14px}.sv-need small{display:block;opacity:.75;margin-top:2px}
.sv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px}
.sv-lane{border-radius:16px;padding:14px}
.sv-lane .lh{display:flex;align-items:center;gap:8px}.sv-lane .lh h3{margin:0;font-size:16px;flex:1}
.sv-lane .lh span{font-size:13px;font-weight:700}
.sv-lane .ld{font-size:12px;margin:2px 0 0}
.sv-mini{height:6px;border-radius:4px;background:var(--line);overflow:hidden;margin:8px 0 4px}.sv-mini i{display:block;height:100%;background:var(--ok)}
.sv-t{display:flex;gap:9px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line)}
.sv-t .ic{flex:none;width:22px;text-align:center}
.sv-t .bd{flex:1;min-width:0}.sv-t b{font-size:14px;display:block}
.sv-t small{display:block;font-size:12px;color:var(--muted);margin-top:1px}
.sv-t .nt{font-size:13px;margin-top:4px;padding:6px 8px;border-radius:8px;background:var(--blush);white-space:pre-wrap;overflow-wrap:anywhere}
.sv-t .nd{font-size:13px;margin-top:4px;padding:6px 8px;border-radius:8px;background:var(--badbg);color:var(--bad)}
.sv-t.done b{color:var(--muted)}
.sv-tag{font-size:11px;border-radius:999px;padding:3px 8px;white-space:nowrap;flex:none;font-weight:700}
.sv-tag.td{background:var(--line);color:var(--muted)}.sv-tag.dg{background:var(--warnbg);color:var(--warn)}.sv-tag.ok{background:var(--okbg);color:var(--ok)}
.sv-tag.bk{background:var(--badbg);color:var(--bad)}.sv-tag.sk{background:var(--line);color:var(--muted)}
.sv-h{margin:22px 0 10px;font-size:19px}
.sv-bv{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.sv-b{border-radius:14px;padding:12px}.sv-b .top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.sv-b a{color:#e1306c;font-weight:600;text-decoration:none;font-size:14px}.sv-b p{margin:6px 0 0;font-size:13px}
.sv-b .act{margin-top:8px}
.sv-feed div{display:flex;gap:8px;padding:6px 0;border-top:1px solid var(--line);font-size:13px}.sv-feed div:first-child{border-top:0}
.sv-feed time{flex:none;color:var(--muted);width:44px}
@media (max-width:760px){.sv-grid{grid-template-columns:1fr}.sv-live{width:100%;margin-left:0}.sv-week button{font-size:10px}}
`;

let svDay = null, svTimer = null;

export async function supervisionView(sb, isOn = () => true) {
  const v = document.getElementById('view');
  if (!document.getElementById('svCss')) { const st = document.createElement('style'); st.id = 'svCss'; st.textContent = CSS; document.head.appendChild(st); }
  clearInterval(svTimer);
  const today = workday();
  if (!svDay) svDay = today;

  const load = async () => {
    if (svDay === today) await sb.rpc('ai_fill_day', { p_day: today }); // today's list always exists, even before Claude starts
    const [t, w, b] = await Promise.all([
      sb.from('ai_tasks').select('*').eq('day', svDay).order('sort').order('id'),
      sb.from('ai_tasks').select('day,status').gte('day', shift(today, -6)).lte('day', today),
      sb.from('bunny_videos').select('*').order('id'),
    ]);
    if (t.error) throw t.error;
    return { tasks: t.data || [], week: w.data || [], bunny: b.data || [] };
  };

  const draw = D => {
    const { tasks, week, bunny } = D;
    const n = k => tasks.filter(x => x.status === k).length, tot = tasks.length || 1;
    const pct = k => (100 * n(k) / tot).toFixed(1);
    const needs = tasks.filter(x => x.need && !x.need_done_at);
    const days = [...Array(7)].map((_, i) => shift(today, i - 6));
    const feed = tasks.filter(x => x.status !== 'todo').sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, 12);
    const head = n('done') === tasks.length && tasks.length ? 'Everything is done ✅' : n('doing') ? 'Claude is working 🔄' : n('todo') ? `${n('todo')} task${n('todo') > 1 ? 's' : ''} not started yet` : 'Nothing left to start';

    v.innerHTML = `
      <div class="sv-top"><button class="btn sm ghost" id="svPrev">◀</button><b>${svDay === today ? 'Today · ' : ''}${esc(label(svDay))}</b>
        <button class="btn sm ghost" id="svNext"${svDay >= today ? ' disabled' : ''}>▶</button>${svDay !== today ? '<button class="btn sm" id="svToday">Today</button>' : ''}
        <span class="muted sv-live">● live · ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</span></div>
      <div class="card sv-hero"><h2>🤖 ${esc(head)}</h2><p class="muted">Every job Claude does for you. A task still on ⬜ at the end of the day was skipped.</p>
        <div class="sv-bar"><i class="ok" style="width:${pct('done')}%"></i><i class="dg" style="width:${pct('doing')}%"></i><i class="bk" style="width:${pct('blocked')}%"></i><i class="sk" style="width:${pct('skipped')}%"></i></div>
        <div class="sv-nums"><span>✅ <b>${n('done')}</b> done</span><span>🔄 <b>${n('doing')}</b> in progress</span><span>⬜ <b>${n('todo')}</b> not started</span><span>⛔ <b>${n('blocked')}</b> blocked</span>${n('skipped') ? `<span>⏭ <b>${n('skipped')}</b> skipped</span>` : ''}</div>
        <div class="sv-week">${days.map(d => { const l = week.filter(x => x.day === d), dn = l.filter(x => x.status === 'done').length; return `<button type="button" data-d="${d}" class="${d === svDay ? 'on' : ''}">${esc(label(d).split(' ').slice(0, 2).join(' '))}<br><b>${l.length ? dn + '/' + l.length : '–'}</b><em><i style="width:${l.length ? 100 * dn / l.length : 0}%"></i></em></button>`; }).join('')}</div></div>
      ${needs.length ? `<div class="sv-need"><h3>🙋 Claude needs you (${needs.length})</h3>${needs.map(x => `<div class="n"><div><b>${esc(x.title)}</b><small>${esc(x.need)}</small></div><button type="button" class="btn sm" data-need="${x.id}">✅ I did it</button></div>`).join('')}</div>` : ''}
      <div class="sv-grid">${LANES.map(([k, ic, name, desc]) => { const l = tasks.filter(x => x.lane === k); if (!l.length) return ''; const dn = l.filter(x => x.status === 'done').length;
        return `<div class="card sv-lane"><div class="lh"><h3>${ic} ${esc(name)}</h3><span>${dn}/${l.length}</span></div><p class="muted ld">${esc(desc)}</p>
          <div class="sv-mini"><i style="width:${100 * dn / l.length}%"></i></div>
          ${l.map(x => { const s = ST[x.status] || ST.todo; return `<div class="sv-t ${x.status}"><span class="ic">${s[0]}</span><div class="bd"><b>${esc(x.title)}</b>${x.detail ? `<small>${esc(x.detail)}</small>` : ''}
            ${x.note ? `<div class="nt">${esc(x.note)}</div>` : ''}${x.need && !x.need_done_at ? `<div class="nd">🙋 ${esc(x.need)}</div>` : ''}</div>
            <span class="sv-tag ${s[2]}">${x.status === 'done' && x.done_at ? clk(x.done_at) : s[1]}</span></div>`; }).join('')}</div>`; }).join('')}</div>
      <h2 class="sv-h">🐰 Bunny Chatting videos</h2>
      <div class="sv-bv">${bunny.map(x => { const s = BV[x.status] || BV.ready; return `<div class="card sv-b"><div class="top"><b>${esc(x.model)}${x.lang ? ' · ' + esc(x.lang) : ''}</b><span class="sv-tag ${s[1]}">${s[0]}</span></div>
        ${x.ig ? `<a href="https://instagram.com/${encodeURIComponent(x.ig)}" target="_blank" rel="noopener">@${esc(x.ig)}</a>` : ''}
        <p class="muted">${esc(x.hook || '')}${x.file ? '<br>🎞 ' + esc(x.file) : ''}${x.note ? '<br>' + esc(x.note) : ''}${x.sent_at ? '<br>Sent ' + new Date(x.sent_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</p>
        ${x.status === 'ready' ? `<div class="act"><button type="button" class="btn sm" data-bv="${x.id}" data-s="sent">✅ I sent it</button></div>` : x.status === 'sent' ? `<div class="act"><button type="button" class="btn sm ghost" data-bv="${x.id}" data-s="replied">💬 She answered</button></div>` : ''}</div>`; }).join('') || '<p class="muted">No video yet.</p>'}</div>
      <h2 class="sv-h">📜 Last moves</h2>
      <div class="card sv-feed" style="padding:10px 14px">${feed.map(x => `<div><time>${clk(x.updated_at)}</time><span>${(ST[x.status] || ST.todo)[0]} <b>${esc(x.title)}</b>${x.note ? ' — ' + esc(x.note.split('\n')[0].slice(0, 140)) : ''}</span></div>`).join('') || '<p class="muted" style="margin:6px 0">Nothing yet for this day.</p>'}</div>`;

    const go = d => { svDay = d; refresh(); };
    v.querySelector('#svPrev').onclick = () => go(shift(svDay, -1));
    v.querySelector('#svNext').onclick = () => svDay < today && go(shift(svDay, 1));
    const td = v.querySelector('#svToday'); if (td) td.onclick = () => go(today);
    v.querySelectorAll('.sv-week [data-d]').forEach(b => b.onclick = () => go(b.dataset.d));
    v.querySelectorAll('[data-need]').forEach(b => b.onclick = async () => { b.disabled = true; await sb.from('ai_tasks').update({ need_done_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', b.dataset.need); refresh(); });
    v.querySelectorAll('[data-bv]').forEach(b => b.onclick = async () => { b.disabled = true; const s = b.dataset.s; await sb.from('bunny_videos').update({ status: s, updated_at: new Date().toISOString(), ...(s === 'sent' ? { sent_at: new Date().toISOString() } : {}) }).eq('id', b.dataset.bv); refresh(); });
  };

  const refresh = async () => {
    try { const D = await load(); if (!isOn()) return; draw(D); }
    catch (e) { if (isOn()) v.innerHTML = `<div class="msg err">${esc(e.message || String(e))}</div>`; }
  };
  await refresh();
  svTimer = setInterval(() => { if (!isOn()) return clearInterval(svTimer); if (!document.hidden) refresh(); }, 15000);
}
