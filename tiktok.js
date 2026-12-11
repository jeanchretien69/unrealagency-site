// 🎵 TikTok sound list for members.html — every video made with "Construction la semaine" that we collected
// Data: Supabase tiktok_sound_videos (filled by Claude from TikWM + Apify). The TikTok rounds pick from here.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = x => { x = +x || 0; return x >= 1e6 ? (x / 1e6).toFixed(1) + 'M' : x >= 1e3 ? (x / 1e3).toFixed(1) + 'K' : String(x); };
const CSS = `
.tk-k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}.tk-k div{border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--card)}.tk-k b{display:block;font-size:20px}.tk-k span{font-size:12px;color:var(--muted)}
.tk-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.tk-bar button{border:1px solid var(--line);background:transparent;color:inherit;border-radius:999px;padding:7px 12px;font-size:13px;cursor:pointer}.tk-bar button.on{background:var(--pink-deep);border-color:var(--pink-deep);color:#fff}
.tk-bar input{flex:1;min-width:150px;max-width:260px;border-radius:999px;border:1px solid var(--line);background:transparent;color:inherit;padding:8px 12px;font-size:14px}
.tk-w{overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.tk-t{width:100%;border-collapse:collapse;font-size:13.5px}.tk-t th{text-align:left;font-size:12px;color:var(--muted);padding:9px;border-bottom:1px solid var(--line);white-space:nowrap}
.tk-t td{padding:9px;border-bottom:1px solid var(--line);vertical-align:top}.tk-t tr:last-child td{border-bottom:0}.tk-t .r{text-align:right;white-space:nowrap}
.tk-t .cap{max-width:320px;color:var(--muted);font-size:12.5px}.tk-pill{display:inline-block;font-size:11.5px;border-radius:999px;padding:2px 8px;background:var(--blush);white-space:nowrap}
@media (max-width:760px){.tk-k{grid-template-columns:repeat(2,1fr)}.tk-t .cap{min-width:180px}}`;
let F = 'todo', Q = '';
export async function tiktokView(sb) {
  const v = document.getElementById('view');
  if (!document.getElementById('tkCss')) { const st = document.createElement('style'); st.id = 'tkCss'; st.textContent = CSS; document.head.appendChild(st); }
  v.innerHTML = '<p class="muted">Loading…</p>';
  const { data, error } = await sb.from('tiktok_sound_videos').select('*').order('posted_at', { ascending: false }).limit(5000);
  if (error) { v.innerHTML = `<p>Error: ${esc(error.message)}</p>`; return; }
  const L = data || [], creators = new Set(L.map(x => x.username)).size, done = L.filter(x => x.commented_at).length;
  const recent = L.filter(x => x.posted_at && Date.now() - new Date(x.posted_at) < 90 * 864e5).length;
  const render = () => {
    const s = Q.trim().toLowerCase();
    const list = L.filter(x => (F === 'all' || (F === 'todo' ? !x.commented_at : F === 'done' ? x.commented_at : x.flag === 'company')) && (!s || [x.username, x.nickname, x.caption].join(' ').toLowerCase().includes(s)));
    v.querySelector('#tkBody').innerHTML = `<div class="tk-w"><table class="tk-t"><thead><tr><th>Creator</th><th>Video</th><th class="r">Views</th><th class="r">Likes</th><th>Posted</th><th>Caption</th><th>Status</th></tr></thead><tbody>
      ${list.slice(0, 600).map(x => `<tr><td><a href="https://www.tiktok.com/@${esc(x.username)}" target="_blank" rel="noopener"><b>@${esc(x.username)}</b></a>${x.nickname && x.nickname !== x.username ? `<div class="muted" style="font-size:12px">${esc(x.nickname)}</div>` : ''}</td>
        <td><a href="https://www.tiktok.com/@${esc(x.username)}/video/${esc(x.id)}" target="_blank" rel="noopener">Open ↗</a></td><td class="r">${n(x.plays)}</td><td class="r">${n(x.likes)}</td>
        <td style="white-space:nowrap">${x.posted_at ? new Date(x.posted_at).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: '2-digit' }) : '—'}</td><td class="cap">${esc(x.caption)}</td>
        <td>${x.flag === 'company' ? '<span class="tk-pill">🏗️ company</span> ' : ''}${x.commented_at ? '<span class="tk-pill">✅ commented</span>' : '<span class="tk-pill">to comment</span>'}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Nothing here.</td></tr>'}
      </tbody></table></div>${list.length > 600 ? `<p class="muted" style="font-size:12px">Showing 600 of ${list.length}. Search to narrow it down.</p>` : ''}`;
    v.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === F));
  };
  v.innerHTML = `<div class="tk-k"><div><b>${L.length}</b><span>Videos with the sound</span></div><div><b>${creators}</b><span>Creators</span></div><div><b>${recent}</b><span>Posted in the last 90 days</span></div><div><b>${done}</b><span>Commented</span></div></div>
    <div class="tk-bar">${[['todo', 'To comment'], ['company', '🏗️ Companies'], ['done', '✅ Commented'], ['all', 'All']].map(([k, t]) => `<button type="button" data-f="${k}">${t}</button>`).join('')}<input id="tkQ" type="search" placeholder="Search a creator or caption" value="${esc(Q)}"></div>
    <div id="tkBody"></div>`;
  v.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { F = b.dataset.f; render(); });
  v.querySelector('#tkQ').oninput = e => { Q = e.target.value; render(); };
  render();
}
