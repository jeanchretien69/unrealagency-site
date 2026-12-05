// 👻 Snapchat tab for members.html — who we add on Snap (and who we don't), the clients reviewed, and the screen recordings.
// To add a client: insert a row in Supabase table snap_clients (acc gael|phil, n, h, job, tag fit|check|watch). Videos live in R2 under snap/ (not Mega): upload with PUT /api/files/snap/<name>, then push its key in VIDEOS.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const WANT = [
  ['🏗', 'Gars de construction', 'chantier, électricien, plombier, opérateur de machinerie'],
  ['⛏', 'Gars qui travaillent dans le Nord', 'mines, chantiers éloignés, fly-in / fly-out'],
  ['🚜', 'Fermiers / agriculteurs', 'tracteur, vaches, ferme en photo'],
  ['🚛', 'Camionneurs / truckers', ''],
  ['🛻', 'Country boys', 'pick-up, Cummins, Ram, chars modifiés, racing, motoneige, chasse, pêche'],
  ['👷', 'Profil mature, région du Québec', 'une vraie job'],
  ['➕', 'Etc.', ''],
];
export const NOPE = [
  ['👕', 'Gars en chest', 'photos torse nu'],
  ['🔞', 'Gars qui envoient des nudes', ''],
  ['🚫', 'Gars qui veulent juste du sexe', ''],
  ['💎', 'Profil street / flex trop jeune', 'grillz, Dior, chaînes, « 2005 » dans le username'],
  ['⛔', 'Moins de 18 ans', 'jamais, aucune exception'],
];
export const SIGNS = [
  'Emojis 🚜 🐄 🔧 🏒 🌾 🦌 🎣 🛻 dans le nom',
  'Stories de camions, machinerie, chantier, ferme, garage',
  'Bio avec une ville de région + char / truck (ex. Saint-François-Xavier-de-Brompton, Camaro, Cummins)',
  'Spotlight / stories de pick-up, motoneige, VTT, moto, garage (ex. Bibeaud69, Jessy Bujold, Elmecano1)',
  'Drapeau gay 🏳️‍🌈 dans le nom, photo en chest ou gars qui veut des nudes → X « I don\'t know this person »',
];
export const ROUTINE = [
  'Ouvrir le profil avant d\'ajouter (stories + bio)',
  'Ajouter seulement si ✅',
  'Ignorer / supprimer si ❌',
];

// tag: 'fit' = bon fit, 'check' = à valider (stories), 'watch' = pas le bon profil
export const CLIENTS = [
  { acc: 'phil', n: 'El Brunosss CUSTOM', h: 'elbrunosss', job: 'Modif de chars (esthétique + perf) · 10+ amis en commun · ajouté par Claude', tag: 'fit', d: 'Dec 5' },
  { acc: 'phil', n: 'Antoine Breault', h: 'antoine20090923', job: 'VTT mais né en 2009 = mineur — jamais', tag: 'watch', d: 'Dec 5' },
  { acc: 'phil', n: 'Dennis', h: 'gimmeabeeror2', job: 'Bio « 16 » = mineur — jamais', tag: 'watch', d: 'Dec 5' },
  { acc: 'phil', n: 'That Mxz Guy', h: 'herman2557', job: 'Motoneige mais photo en chest — non', tag: 'watch', d: 'Dec 5' },
  { acc: 'phil', n: 'Saël Leconte Emmanuel', job: '19 ans, photos gym en chest — non', tag: 'watch', d: 'Dec 5' },
  { n: 'Bibeaud69', h: 'bibeaud666', job: 'Pick-up, spotlight de char · Au île moukmouk · a ajouté back + écrit « T ki »', tag: 'fit', d: 'Dec 5' },
  { n: 'Jessy Bujold', h: 'jessyb411', job: 'Motoneige, VTT, chasse · 2 905 followers', tag: 'fit', d: 'Dec 5' },
  { n: 'Elmecano1', h: 'elmecano1', job: 'Moto / mécano · 1 615 followers', tag: 'fit', d: 'Dec 5' },
  { n: 'Christo Desbiens', h: 'cica_officiel23', job: '40+ amis en commun · ajouté', tag: 'fit', d: 'Dec 5' },
  { n: 'Student Qc', job: 'Drapeau gay / pas la cible — retiré', tag: 'watch', d: 'Dec 5' },
  { n: 'Saguenay Saguenay', job: 'En chest / nudes — retiré', tag: 'watch', d: 'Dec 5' },
  { n: 'Ramsy', job: 'En chest / nudes — retiré', tag: 'watch', d: 'Dec 5' },
  { n: 'Trucker_Matt', job: 'Camionneur', tag: 'fit', d: 'Dec 3' },
  { n: 'Liam', h: 'donovanracing', job: 'Country boy · Camaro Z28, Cummins 2018 · région Brompton · 24 ans', tag: 'fit', d: 'Dec 3' },
  { n: 'Zach 🚜🐄', job: 'Fermier', tag: 'fit', d: 'Dec 3' },
  { n: 'Ti-Mat 🚜🐄', job: 'Fermier', tag: 'fit', d: 'Dec 3' },
  { n: 'Le Country Boy', job: 'Country', tag: 'fit', d: 'Dec 3' },
  { n: 'Brendon Sirois', job: 'Camion en photo', tag: 'fit', d: 'Dec 3' },
  { n: 'M. Travailleur', job: 'Travailleur', tag: 'fit', d: 'Dec 3' },
  { n: 'Nick', h: 'nortuso127', job: 'Racing · 2 645 followers', tag: 'fit', d: 'Dec 3' },
  ...['Émile Laliberté 🔧', 'Rick Charron', 'TitJeff 13238', 'Félix Robert', 'Sam Royveilleux', 'Ryan Chenard', 'Jonathan', 'Luigi Tremblay', 'Tristan Sanschagrin', 'Martel250', 'Aleck', 'Rémi', 'Marco Cout', 'Samuel', 'Mick', 'Éze', 'Alexis', 'Willy', 'Félix-Antoine Carpette', 'Nick', 'Link', 'vincent fleury', 'Ludo 🇨🇦', 'Sonny', 'Jay Ben']
    .map(n => ({ n, job: 'Gars du Québec — checker ses stories', tag: 'check', d: 'Dec 3' })),
  { n: 'GZIYMM23OFF', h: 'onlyreal.ymm', job: 'Style street (grillz, Dior) — pas la cible', tag: 'watch', d: 'Dec 3' },
  { n: 'P-O', h: 'justpo2005', job: 'Trop jeune (2005), bio vulgaire', tag: 'watch', d: 'Dec 3' },
  { n: 'Antoine', job: '22 ans — jeune, à valider', tag: 'watch', d: 'Dec 3' },
];

export const VIDEOS = [
  { key: 'snap/clients_dec5_part1.mp4', t: 'Ajouts Snap — Dec 5 (partie 1)', dur: '1:42' },
  { key: 'snap/clients_dec5_part2.mp4', t: 'Ajouts Snap — Dec 5 (partie 2)', dur: '1:18' },
  { key: 'snap/clients_dec3_part1.mp4', t: 'Clients ajoutés — Dec 3 (partie 1)', dur: '1:50' },
  { key: 'snap/clients_dec3_part2.mp4', t: 'Clients ajoutés — Dec 3 (partie 2)', dur: '1:47' },
];

const TAGS = { fit: ['✅ Bon fit', 'ok'], check: ['🔎 À valider', 'ck'], watch: ['👀 Pas le bon profil', 'no'] };

const CSS = `
.sn-note{background:linear-gradient(90deg,rgba(255,252,0,.14),rgba(226,54,127,.10));border:1px solid rgba(255,252,0,.35);border-radius:14px;padding:12px 14px;margin-bottom:14px;font-size:14px}
.sn-two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
.sn-card{border-radius:16px;padding:16px}
.sn-card h3{margin:0 0 10px;font-size:17px}
.sn-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid rgba(127,127,127,.15)}
.sn-row:first-of-type{border-top:0}
.sn-row .i{font-size:20px;width:26px;text-align:center;flex:none}
.sn-row b{display:block;font-size:14px}.sn-row small{opacity:.7}
.sn-want{border-left:4px solid #22c55e}.sn-nope{border-left:4px solid #ef4444}
.sn-card ol,.sn-card ul{margin:0;padding-left:20px}.sn-card li{margin:5px 0;font-size:14px}
.sn-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:22px 0 10px}
.sn-h h2{margin:0;font-size:20px}
.sn-chip{border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer}
.sn-chip.on{background:#e2367f;border-color:#e2367f;color:#fff}
.sn-search{flex:1;min-width:160px;max-width:260px;border-radius:999px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;padding:7px 12px;font-size:13px}
.sn-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.sn-cl{border-radius:14px;padding:12px}
.sn-cl .top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.sn-cl b{font-size:15px}.sn-cl .hd{font-size:12px;opacity:.6}
.sn-cl p{margin:6px 0 0;font-size:13px;opacity:.85}
.sn-tag{font-size:11px;border-radius:999px;padding:3px 8px;white-space:nowrap;flex:none}
.sn-tag.ok{background:rgba(34,197,94,.16);color:#16a34a}.sn-tag.ck{background:rgba(234,179,8,.18);color:#ca8a04}.sn-tag.no{background:rgba(239,68,68,.15);color:#dc2626}
.sn-vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.sn-v{border-radius:16px;padding:12px}
.sn-v .ph{aspect-ratio:9/16;max-height:520px;width:100%;border-radius:12px;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden}
.sn-v video{width:100%;height:100%;object-fit:contain;background:#000}
.sn-v .play{font-size:15px;border:0;border-radius:999px;padding:10px 18px;background:#e2367f;color:#fff;cursor:pointer}
.sn-v b{display:block;margin-top:8px;font-size:14px}.sn-v small{opacity:.65}
.sn-count{font-size:13px;opacity:.7}
.sn-acc{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}.sn-acc button{flex:1;min-width:150px;border:2px solid rgba(127,127,127,.3);background:transparent;color:inherit;border-radius:14px;padding:12px;font-size:15px;font-weight:700;cursor:pointer}.sn-acc button.on{background:#e2367f;border-color:#e2367f;color:#fff}.sn-acc small{display:block;font-weight:500;opacity:.75;font-size:12px}
@media (max-width:760px){.sn-two{grid-template-columns:1fr}.sn-search{max-width:none}}
`;

export const ACCOUNTS = { gael: ['📱 Snap Gaël', 'ton iPhone'], phil: ['📱 Snap Philippe', 'Phone Philippe (Samsung)'], mtl: ['🇨🇦 Snap Canada', 'Samsung Canada (Montréal)'] };
let DBC = []; // rows from Supabase snap_clients (filled by any Claude chat after a round)
export async function snapchatView(sb, accIn) {
  const v = document.getElementById('view');
  try { const { data } = await sb.from('snap_clients').select('acc,n,h,job,tag,d').order('id', { ascending: false }); if (data) DBC = data; } catch (e) {}
  const ALL = [...DBC, ...CLIENTS];
  let acc = accIn || (() => { try { return localStorage.getItem('sn-acc') || 'gael'; } catch (e) { return 'gael'; } })();
  if (!ACCOUNTS[acc]) acc = 'gael';
  const CL = ALL.filter(c => (c.acc || 'gael') === acc), VI = VIDEOS.filter(x => (x.acc || 'gael') === acc);
  if (!document.getElementById('snCss')) { const st = document.createElement('style'); st.id = 'snCss'; st.textContent = CSS; document.head.appendChild(st); }
  let filter = 'all', q = '';
  const blobs = {};
  const rows = list => list.map(([i, b, s]) => `<div class="sn-row"><span class="i">${i}</span><div><b>${esc(b)}</b>${s ? `<small>${esc(s)}</small>` : ''}</div></div>`).join('');
  const count = t => CL.filter(c => c.tag === t).length;

  v.innerHTML = `
    <div class="sn-acc">${Object.entries(ACCOUNTS).map(([k, [t, sub]]) => `<button type="button" data-acc="${k}" class="${k === acc ? 'on' : ''}">${t}<small>${sub} · ${ALL.filter(c => (c.acc || 'gael') === k).length} clients</small></button>`).join('')}</div>
    <div class="sn-note">👻 Avant d'ajouter un gars sur Snap : ouvre son profil, regarde ses stories et sa bio. On garde seulement les vrais gars de région avec une job.</div>
    <div class="sn-two">
      <div class="card sn-card sn-want"><h3>✅ On veut</h3>${rows(WANT)}</div>
      <div class="card sn-card sn-nope"><h3>❌ On veut pas</h3>${rows(NOPE)}</div>
    </div>
    <div class="sn-two">
      <div class="card sn-card"><h3>🔎 Signes à repérer</h3><ul>${SIGNS.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
      <div class="card sn-card"><h3>🔁 Routine</h3><ol>${ROUTINE.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
    </div>
    <div class="sn-h"><h2>🎥 Vidéos</h2><span class="sn-count">${VI.length} enregistrement${VI.length > 1 ? 's' : ''}</span></div>
    <div class="sn-vids">${VI.length ? '' : '<p class="sn-count">Pas encore de vidéo pour ce Snap.</p>'}${VI.map((x, i) => `
      <div class="card sn-v"><div class="ph" data-i="${i}"><button type="button" class="play">▶ Play</button></div>
      <b>${esc(x.t)}</b><small>${esc(x.dur)}</small></div>`).join('')}</div>
    <div class="sn-h"><h2>👥 Clients revus</h2>
      <button type="button" class="sn-chip" data-f="all">Tous (${CL.length})</button>
      <button type="button" class="sn-chip" data-f="fit">✅ Bons fits (${count('fit')})</button>
      <button type="button" class="sn-chip" data-f="check">🔎 À valider (${count('check')})</button>
      <button type="button" class="sn-chip" data-f="watch">👀 Pas le bon profil (${count('watch')})</button>
      <input class="sn-search" placeholder="Chercher un nom…"></div>
    <div class="sn-list" id="snList"></div>`;

  const drawList = () => {
    const s = q.trim().toLowerCase();
    const list = CL.filter(c => (filter === 'all' || c.tag === filter) && (!s || (c.n + ' ' + (c.h || '') + ' ' + c.job).toLowerCase().includes(s)));
    v.querySelector('#snList').innerHTML = list.map(c => `
      <div class="card sn-cl"><div class="top"><div><b>${esc(c.n)}</b>${c.h ? `<div class="hd">@${esc(c.h)}</div>` : ''}</div><span class="sn-tag ${TAGS[c.tag][1]}">${TAGS[c.tag][0]}</span></div>
      <p>${esc(c.job)}</p></div>`).join('') || '<p class="sn-count">Aucun résultat.</p>';
    v.querySelectorAll('.sn-chip').forEach(b => b.classList.toggle('on', b.dataset.f === filter));
  };
  v.querySelectorAll('.sn-chip').forEach(b => b.onclick = () => { filter = b.dataset.f; drawList(); });
  v.querySelector('.sn-search').oninput = e => { q = e.target.value; drawList(); };
  drawList();
  v.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { try { localStorage.setItem('sn-acc', b.dataset.acc); } catch (e) {} snapchatView(sb, b.dataset.acc); });

  v.querySelectorAll('.sn-v .ph').forEach(ph => ph.querySelector('.play').onclick = async () => {
    const x = VI[+ph.dataset.i];
    ph.innerHTML = '<small style="color:#fff;opacity:.7">Chargement…</small>';
    try {
      if (!blobs[x.key]) {
        const { data } = await sb.auth.getSession();
        const r = await fetch('/api/files/' + x.key.split('/').map(encodeURIComponent).join('/'), { headers: { Authorization: 'Bearer ' + (data.session?.access_token || '') } });
        if (!r.ok) throw new Error(r.status);
        blobs[x.key] = URL.createObjectURL(await r.blob());
      }
      ph.innerHTML = `<video src="${blobs[x.key]}" controls autoplay playsinline></video>`;
    } catch (e) { ph.innerHTML = '<small style="color:#fff">Vidéo introuvable (' + esc(e.message) + ')</small>'; }
  });
}
