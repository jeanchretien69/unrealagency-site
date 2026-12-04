// 🔥 Tinder tab for members.html — Gael's Tinder script (Phone Gaël) and the Instagrams the girls drop.
// Data: Supabase table tinder_leads (admin only). Claude adds a row per chat and fills ig when she drops it.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const SCRIPT = [
  ['1', 'Opener (right after the match, with her name)', 'hey {name}!! whats your perfect first date ? Dinner at restaurant or beach massage ?'],
  ['2', 'After she answers', 'interesting choice, i like your taste 😉'],
  ['3', 'Right after', 'i would love to talk to you on insta do u have one can u drop it here !! Im rarely active here haha'],
];
export const RULES = [
  'Customize the reply to what she says when needed',
  'Never double-text: wait for her answer',
  'She drops her IG → send it to Gael, he adds her',
  'Start slow: a few chats at a time',
];

const STAGES = {
  unanswered: ['🔴 Unanswered', 'ak'],
  opener: ['👋 Opener sent', 'op'],
  replied: ['💬 Replied', 'rp'],
  asked_ig: ['📸 IG asked', 'ak'],
  got_ig: ['✅ Got IG', 'ok'],
  added: ['➕ Added on IG', 'ad'],
};

const CSS = `
.td-note{background:linear-gradient(90deg,rgba(254,60,114,.14),rgba(255,138,0,.10));border:1px solid rgba(254,60,114,.35);border-radius:14px;padding:12px 14px;margin-bottom:14px;font-size:14px}
.td-two{display:grid;grid-template-columns:3fr 2fr;gap:14px;margin-bottom:14px}
.td-card{border-radius:16px;padding:16px}.td-card h3{margin:0 0 10px;font-size:17px}
.td-step{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid rgba(127,127,127,.15)}
.td-step:first-of-type{border-top:0}
.td-step .n{flex:none;width:26px;height:26px;border-radius:50%;background:#fe3c72;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700}
.td-step small{opacity:.65;display:block;margin-bottom:4px}
.td-step .msg{font-size:14px;background:rgba(127,127,127,.10);border-radius:12px;padding:8px 10px}
.td-step .cp{flex:none;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;border-radius:999px;padding:5px 10px;font-size:12px;cursor:pointer}
.td-card ul{margin:0;padding-left:20px}.td-card li{margin:6px 0;font-size:14px}
.td-stats{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 14px}
.td-stat{border-radius:14px;padding:10px 14px;min-width:110px}.td-stat b{display:block;font-size:22px}.td-stat small{opacity:.7}
.td-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:22px 0 10px}.td-h h2{margin:0;font-size:20px}
.td-chip{border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer}
.td-chip.on{background:#fe3c72;border-color:#fe3c72;color:#fff}
.td-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.td-l{border-radius:14px;padding:12px}
.td-l .top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.td-l b{font-size:15px}.td-l p{margin:6px 0 0;font-size:13px;opacity:.85}
.td-l a.ig{display:inline-block;margin-top:8px;font-size:14px;font-weight:600;color:#e1306c;text-decoration:none}
.td-l .act{margin-top:8px;border:0;border-radius:999px;padding:6px 12px;font-size:12px;background:#fe3c72;color:#fff;cursor:pointer}
.td-tag{font-size:11px;border-radius:999px;padding:3px 8px;white-space:nowrap;flex:none}
.td-tag.op{background:rgba(127,127,127,.18)}.td-tag.rp{background:rgba(59,130,246,.16);color:#2563eb}.td-tag.ak{background:rgba(234,179,8,.18);color:#ca8a04}
.td-tag.ok{background:rgba(34,197,94,.16);color:#16a34a}.td-tag.ad{background:rgba(226,54,127,.15);color:#e2367f}
.td-muted{font-size:13px;opacity:.7}
@media (max-width:760px){.td-two{grid-template-columns:1fr}}
`;

export async function tinderView(sb) {
  const v = document.getElementById('view');
  if (!document.getElementById('tdCss')) { const st = document.createElement('style'); st.id = 'tdCss'; st.textContent = CSS; document.head.appendChild(st); }
  let filter = 'all', rows = [];
  v.innerHTML = `
    <div class="td-note">🔥 Tinder on <b>Phone Gaël</b> (Tinder Gold). Claude chats with the script below. When a girl drops her Instagram, it lands here and Gael adds her.</div>
    <div class="td-two">
      <div class="card td-card"><h3>💬 Script</h3>${SCRIPT.map(([n, t, m], i) => `
        <div class="td-step"><span class="n">${n}</span><div style="flex:1"><small>${esc(t)}</small><div class="msg">${esc(m)}</div></div><button type="button" class="cp" data-i="${i}">Copy</button></div>`).join('')}</div>
      <div class="card td-card"><h3>📌 Rules</h3><ul>${RULES.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    </div>
    <div class="td-stats" id="tdStats"></div>
    <div class="td-h"><h2>📸 Instagrams & chats</h2>
      <button type="button" class="td-chip" data-f="all">All</button>
      <button type="button" class="td-chip" data-f="got_ig">✅ To add</button>
      <button type="button" class="td-chip" data-f="added">➕ Added</button>
      <button type="button" class="td-chip" data-f="chat">💬 Still chatting</button></div>
    <div class="td-list" id="tdList"><p class="td-muted">Loading…</p></div>`;

  v.querySelectorAll('.td-step .cp').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(SCRIPT[+b.dataset.i][2]); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); } catch (e) {}
  });

  const draw = () => {
    const n = k => rows.filter(r => r.stage === k).length;
    v.querySelector('#tdStats').innerHTML = [
      [rows.length, 'Chats'], [n('got_ig') + n('added'), 'IGs dropped'], [n('got_ig'), 'To add'], [n('added'), 'Added'],
    ].map(([b, s]) => `<div class="card td-stat"><b>${b}</b><small>${s}</small></div>`).join('');
    const list = rows.filter(r => filter === 'all' || (filter === 'chat' ? !['got_ig', 'added'].includes(r.stage) : r.stage === filter));
    v.querySelector('#tdList').innerHTML = list.map(r => {
      const ig = (r.ig || '').replace(/^@/, '');
      const st = STAGES[r.stage] || STAGES.opener;
      return `<div class="card td-l"><div class="top"><div><b>${esc(r.name)}${r.age ? ', ' + r.age : ''}</b></div><span class="td-tag ${st[1]}">${st[0]}</span></div>
        ${r.note ? `<p>${esc(r.note)}</p>` : ''}
        ${ig ? `<a class="ig" href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener">@${esc(ig)}</a>` : ''}
        ${r.stage === 'got_ig' ? `<div><button type="button" class="act" data-id="${r.id}">➕ I added her</button></div>` : ''}
        <p class="td-muted" style="margin-top:6px">${new Date(r.updated_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p></div>`;
    }).join('') || '<p class="td-muted">Nothing here yet.</p>';
    v.querySelectorAll('.td-chip').forEach(b => b.classList.toggle('on', b.dataset.f === filter));
    v.querySelectorAll('.td-l .act').forEach(b => b.onclick = async () => {
      b.disabled = true;
      const { error } = await sb.from('tinder_leads').update({ stage: 'added', updated_at: new Date().toISOString() }).eq('id', b.dataset.id);
      if (!error) { rows.find(r => r.id == b.dataset.id).stage = 'added'; draw(); } else b.disabled = false;
    });
  };
  v.querySelectorAll('.td-chip').forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });

  const { data, error } = await sb.from('tinder_leads').select('*').order('updated_at', { ascending: false });
  if (error) { v.querySelector('#tdList').innerHTML = `<p class="td-muted">Could not load (${esc(error.message)})</p>`; return; }
  rows = data || [];
  draw();
}
