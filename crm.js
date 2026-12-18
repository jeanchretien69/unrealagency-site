// 📇 Snap CRM for members.html — every Snapchat sales prospect: how hot he is, when to text him next, what he bought, paid and still owes.
// Data: Supabase snap_crm (one row per prospect) + snap_crm_log (every message / call / payment; a 'pay' row adds to paid by trigger).
// Times: next_at is a timestamptz. Gael types client times in Québec time (America/Toronto); we always show Québec + Thaïlande.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const QC = 'America/Toronto', TH = 'Asia/Bangkok';
const money = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('fr-CA', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' $';

export const STAGES = [
  ['new', '🆕 Nouveau'], ['talking', '💬 En jase'], ['ready', '🔥 Ready pour call'], ['call', '☎️ Call booké'], ['offer', '💰 Offre faite'],
  ['won', '✅ Client'], ['later', '⏳ Plus tard'], ['lost', '❌ Perdu'],
];
const ST = Object.fromEntries(STAGES);
export const PHONES = { gael: '📱 Phone Gaël', iphone14: '📱 iPhone 14 Gaël', phil: '📱 Phone Phil', samsung: '📱 Samsung', johnny: '🎤 Snap Johnny', other: '📱 Autre' };
export const OFFERS = { premium: ['Premium', 3949], normal: ['Normal', 2449], nego: ['Négo 1200 $ + 10 %', 1200], custom: ['Autre prix', 0] };
const HEAT = ['💀 Mort', '🧊 Froid', '🙂 Tiède', '😏 Intéressé', '🔥 Chaud', '🔥🔥 Prêt à payer'];
const KIND = { in: '⬅️ Il a écrit', out: '➡️ Texté', call: '☎️ Call', pay: '💵 Paiement', note: '📝 Note', stage: '🔀 Étape' };

/* ---------- playbook: everything we learned selling on Snap ---------- */
const PLAY = `
<h3>💰 Les offres (closing)</h3>
<ul>
  <li><b>Premium · 3 949 $</b> : tout le setup, sans limites. On le présente en premier.</li>
  <li><b>Normal · 2 449 $</b> : la version avec limites. Juste après le Premium, elle a l'air raisonnable.</li>
  <li><b>Négo · 1 200 $ + 10 %</b> des revenus jusqu'à ce que le package choisi soit payé. <b>Jamais au début</b> : seulement s'il le veut mais ne peut vraiment pas payer.</li>
  <li>Présenter les 2 packages ensemble (Premium d'abord) puis en recommander un : la question devient « lequel » et non « oui ou non ».</li>
  <li>« Je prends rarement des clients, mais pour toi… » : seulement avec une raison <b>précise à lui</b>, sinon ça sonne script.</li>
</ul>
<h3>📋 La technique Snapchat</h3>
<ol>
  <li>Regarder les stories du client (5–8 max) : sa job, sa région, ses intérêts, son budget → remplir sa fiche.</li>
  <li>On n'éternise pas : « quesque tu fais de bon dans la vie toi » + le script.</li>
  <li>Script terminé → direct au call : « on devrait se call, je te montre mes systemes, tu vas voir a quoi sa ressemble. es tu dispo pour un call? »</li>
  <li>Il donne une heure (heure du Québec) → on la met dans « Prochain texto ».</li>
  <li>À l'heure dite : « yo yo, es tu dispo pour call live? » (relance 10 min avant ; s'il répond pas, pas d'alarme).</li>
  <li>Il dit oui → 2e confirmation : « ok je t'appelle dans 5 minutes, cest bon? » → il reconfirme → alarme → Gael prend le call.</li>
</ul></ol>
<h3>💬 Script streaks (écrire EXACTEMENT comme ça)</h3>
<ol>
  <li>« yo yo »</li>
  <li>« quesque tu fais de bon dans la vie toi »</li>
  <li>Il donne sa job → « ahh thats it »</li>
  <li>S'il demande « toi ? » → « Moi je fais du IA modelling, IA automisation, tu peux regarder mes stories si tu veux voir un peu a quoi sa ressemble, work tu un peu online toi ? »</li>
</ol>
<h3>✅ Ce qui marche</h3>
<ul>
  <li><b>Priorité = amener au call</b>, avec une raison liée à SON problème (ex. « je te donnerais des conseils pour ton IA »).</li>
  <li>Il veut apprendre → 1 question : « ta déjà de l'expérience avec les modèles IA ? ou internet en général? » → peu importe la réponse, direct au call.</li>
  <li>Il dit oui au call → proposer tout de suite : « jsuis dispo » / « toi? ».</li>
  <li>Question trop curieuse (« tu changes la tête? ») → on esquive en riant : « noo noo ;) tu rentre dans les détails la :3 » et on ramène au call.</li>
  <li>Objection « qui paierait pour du fake? » → « c'est du OFM IA hybride :3 ya une vrai modèle derrière hehe ».</li>
  <li>Lead IA (ex. bloqué par l'IA) → valider (« cest possible avec le bon setup »), dire ce qu'on fait (« moi je fais du IA automisation »), finir par une question sur SON problème.</li>
  <li>Réaction à une story (emoji seul) → répondre avec une question courte.</li>
  <li>Quitter la conversation tout de suite après avoir envoyé, surtout s'il est en train d'écrire.</li>
  <li>⚠️ Lire TOUTE la convo avant de répondre. Pas de message de trop (leçon Simon) : script fait → call.</li>
</ul>
<h3>✍️ Style d'écriture de Gael</h3>
<ul>
  <li>Minuscules, sans apostrophes (« cest », « sa »), phrases courtes, pas de français trop propre.</li>
  <li>« :3 » « ;) » « hehe », « noo noo », « jpourrais » « cmt » « ya », « vite vite ». Ton taquin et léger.</li>
  <li>Français par défaut ; anglais seulement s'il écrit en anglais.</li>
</ul>
<h3>🤖 Quand l'AI texte</h3>
<ul>
  <li>Seulement les prospects avec « L'AI peut texter » coché, et le message de « Message prêt ».</li>
  <li>Après chaque envoi : ajouter « ➡️ Texté » dans l'historique, mettre la chaleur à jour et la date du prochain texto.</li>
</ul>`;

/* ---------- time helpers (Québec ⇄ UTC) ---------- */
function tzParts(d, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d).map(x => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute };
}
function zonedToDate(str, tz) { // 'YYYY-MM-DDTHH:MM' in tz → Date
  const [dt, tm = '00:00'] = str.split('T'); const [y, m, d] = dt.split('-').map(Number); const [h, mi] = tm.split(':').map(Number);
  let t = Date.UTC(y, m - 1, d, h, mi);
  for (let i = 0; i < 2; i++) { const p = tzParts(new Date(t), tz); const shown = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi); t += Date.UTC(y, m - 1, d, h, mi) - shown; }
  return new Date(t);
}
const pad = n => String(n).padStart(2, '0');
const toInput = (iso, tz = QC) => { if (!iso) return ''; const p = tzParts(new Date(iso), tz); return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`; };
const fmt = (iso, tz, withDay = true) => new Date(iso).toLocaleString('fr-CA', { timeZone: tz, ...(withDay ? { weekday: 'short', day: 'numeric', month: 'short' } : {}), hour: '2-digit', minute: '2-digit' });
const both = iso => iso ? `<b>${fmt(iso, QC)}</b> Québec <span class="cr-mut">· ${fmt(iso, TH)} TH</span>` : '<span class="cr-mut">pas de date</span>';
const dayKey = (iso, tz = TH) => { const p = tzParts(new Date(iso), tz); return `${p.y}-${pad(p.m)}-${pad(p.d)}`; };
const ago = iso => { if (!iso) return '—'; const d = Math.round((Date.now() - new Date(iso)) / 864e5); return d <= 0 ? "aujourd'hui" : d === 1 ? 'hier' : `il y a ${d} j`; };
const left = c => Math.max(0, (+c.price || 0) - (+c.paid || 0));
const active = c => !['won', 'lost'].includes(c.stage) || left(c) > 0;

const CSS = `
.cr-k{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-bottom:14px}
.cr-k div{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:10px 12px}
.cr-k b{display:block;font-size:20px;font-family:var(--display)}.cr-k span{font-size:12px;color:var(--muted)}
.cr-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.cr-tab{border:1px solid var(--line);background:transparent;color:inherit;border-radius:999px;padding:8px 14px;font-size:14px;cursor:pointer}
.cr-tab.on{background:var(--pink-deep);border-color:var(--pink-deep);color:#fff}
.cr-add{margin-left:auto;border:0;background:var(--pink-deep);color:#fff;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer}
.cr-mut{color:var(--muted)}
.cr-sec{margin:16px 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.cr-sec.late{color:var(--bad)}
.cr-it{display:flex;gap:12px;align-items:flex-start;border:1px solid var(--line);background:var(--card);border-radius:14px;padding:12px;margin-bottom:8px;cursor:pointer}
.cr-it.late{border-color:var(--bad);box-shadow:inset 4px 0 0 var(--bad)}
.cr-it .m{flex:1;min-width:0}.cr-it .n{font-weight:700;font-size:15px}
.cr-it .w{font-size:13.5px;margin-top:3px}.cr-it .t{font-size:12.5px;margin-top:4px}
.cr-it .dr{font-size:13px;margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--blush);white-space:pre-wrap}
.cr-it .acts{display:flex;flex-direction:column;gap:6px;flex:none}
.cr-btn{border:1px solid var(--line);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer;white-space:nowrap}
.cr-btn.ok{background:var(--ok);border-color:var(--ok);color:#fff}
.cr-pill{display:inline-block;font-size:11.5px;border-radius:999px;padding:2px 8px;background:var(--blush);margin:0 4px 0 0;white-space:nowrap}
.cr-cal{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:12px;margin-bottom:8px}
.cr-cal .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:700}
.cr-cal .g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}
.cr-cal .dn{font-size:11px;color:var(--muted);padding:2px 0}
.cr-cal .d{border-radius:10px;padding:6px 0;font-size:13px;cursor:pointer;min-height:40px;border:1px solid transparent}
.cr-cal .d.o{opacity:.35}.cr-cal .d.td{border-color:var(--pink-deep)}.cr-cal .d.sel{background:var(--pink-deep);color:#fff}
.cr-cal .d i{display:block;font-style:normal;font-size:10.5px;font-weight:700;color:var(--pink-deep)}.cr-cal .d.sel i{color:#fff}
.cr-board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(230px,1fr);gap:10px;overflow-x:auto;padding-bottom:8px}
.cr-col{border:1px solid var(--line);background:var(--blush);border-radius:14px;padding:8px;min-height:120px}
.cr-col h4{margin:2px 4px 8px;font-size:14px;display:flex;justify-content:space-between}
.cr-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:6px;cursor:pointer;font-size:13px}
.cr-card b{font-size:14px}
.cr-tbl{width:100%;border-collapse:collapse;font-size:13.5px}
.cr-tblw{overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.cr-tbl th{text-align:left;font-size:12px;color:var(--muted);padding:10px;border-bottom:1px solid var(--line);cursor:pointer;white-space:nowrap}
.cr-tbl td{padding:10px;border-bottom:1px solid var(--line);white-space:nowrap;cursor:pointer}
.cr-tbl tr:last-child td{border-bottom:0}.cr-tbl .r{text-align:right}
.cr-q{flex:1;min-width:150px;max-width:260px;border-radius:999px;border:1px solid var(--line);background:transparent;color:inherit;padding:8px 12px;font-size:14px}
.cr-sel{border-radius:999px;border:1px solid var(--line);background:var(--card);color:inherit;padding:7px 10px;font-size:13px}
.cr-play{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:6px 18px 16px;font-size:14px;line-height:1.55}
.cr-play h3{font-size:16px;margin:16px 0 6px}.cr-play ul,.cr-play ol{margin:0;padding-left:20px}.cr-play li{margin:3px 0}
.cr-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:80;display:flex;justify-content:flex-end}
.cr-dw{width:min(560px,100%);height:100%;overflow-y:auto;background:var(--surface);color:var(--ink);padding:18px 18px calc(40px + env(safe-area-inset-bottom));box-shadow:-10px 0 40px rgba(0,0,0,.25)}
.cr-dw .top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}
.cr-dw h2{margin:0;font-size:20px}
.cr-f{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cr-f label{display:block;font-size:12px;color:var(--muted)}.cr-f .full{grid-column:1/-1}
.cr-f input,.cr-f select,.cr-f textarea{display:block;width:100%;margin-top:4px;border:1px solid var(--line);background:var(--card);color:inherit;border-radius:10px;padding:9px 10px;font:inherit;font-size:16px}
.cr-f textarea{min-height:64px;resize:vertical}
.cr-f .hint{font-size:12px;color:var(--muted);margin-top:3px}
.cr-quick{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.cr-heat{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}.cr-heat button{border:1px solid var(--line);background:transparent;color:inherit;border-radius:999px;padding:6px 9px;font-size:13px;cursor:pointer}.cr-heat button.on{background:var(--pink-deep);border-color:var(--pink-deep);color:#fff}
.cr-money{display:flex;gap:8px;margin:12px 0;flex-wrap:wrap}.cr-money div{flex:1;min-width:100px;border:1px solid var(--line);border-radius:12px;padding:8px 10px}.cr-money b{display:block;font-size:17px}.cr-money span{font-size:12px;color:var(--muted)}
.cr-log{margin-top:6px}.cr-log div{border-left:3px solid var(--line);padding:4px 0 8px 10px;font-size:13.5px}
.cr-log small{color:var(--muted)}
.cr-addlog{display:grid;grid-template-columns:auto 1fr;gap:8px;margin-top:8px}
.cr-addlog textarea{grid-column:1/-1}
.cr-save{width:100%;margin-top:14px;border:0;border-radius:999px;background:var(--pink-deep);color:#fff;padding:13px;font-size:16px;font-weight:700;cursor:pointer}
.cr-del{border:0;background:transparent;color:var(--bad);font-size:13px;cursor:pointer;margin-top:14px}
@media (max-width:760px){.cr-k{grid-template-columns:repeat(3,1fr)}.cr-k b{font-size:17px}.cr-f{grid-template-columns:1fr}.cr-add{margin-left:0}.cr-q{max-width:none}.cr-it{flex-wrap:wrap}.cr-it .acts{flex-direction:row;width:100%}}
`;

let VIEW = (() => { try { return localStorage.getItem('cr-view') || 'agenda'; } catch (e) { return 'agenda'; } })();
let L = [], selDay = null, calM = null, sortK = 'next', sortD = 1, q = '', fStage = 'active';

export async function crmView(sb) {
  const v = document.getElementById('view');
  if (!document.getElementById('crCss')) { const st = document.createElement('style'); st.id = 'crCss'; st.textContent = CSS; document.head.appendChild(st); }
  v.innerHTML = '<p class="cr-mut">Chargement…</p>';
  const { data, error } = await sb.from('snap_crm').select('*').order('next_at', { ascending: true, nullsFirst: false });
  if (error) { v.innerHTML = `<p>Erreur : ${esc(error.message)}</p>`; return; }
  const isJ = c => c.phone === 'johnny';
  L = (data || []).filter(c => VIEW === 'johnny' ? isJ(c) : !isJ(c));
  const won = L.filter(c => c.stage === 'won' || +c.paid > 0);
  const k = [
    [L.filter(c => !['won', 'lost'].includes(c.stage)).length, 'Prospects actifs'],
    [L.filter(c => c.stage === 'ready').length, '🔥 Ready pour call'],
    [L.filter(c => c.heat >= 4 && !['won', 'lost'].includes(c.stage)).length, '🔥 Chauds'],
    [L.filter(c => c.next_at && new Date(c.next_at) < Date.now() && active(c)).length, '🔴 Relances en retard'],
    [money(won.reduce((a, c) => a + (+c.price || 0), 0)), '💰 Vendu'],
    [money(L.reduce((a, c) => a + (+c.paid || 0), 0)), '💵 Encaissé'],
    [money(L.reduce((a, c) => a + left(c), 0)), '⏳ Reste à payer'],
  ];
  v.innerHTML = `
    <div class="cr-k">${k.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    <div class="cr-bar">
      ${[['agenda', '📅 À texter'], ['board', '🗂 Pipeline'], ['table', '📋 Tableau'], ['comm', '🤝 Commissions'], ['play', '📖 Playbook'], ['johnny', '🎤 Johnny']].map(([k2, t]) => `<button type="button" class="cr-tab${VIEW === k2 ? ' on' : ''}" data-v="${k2}">${t}</button>`).join('')}
      <button type="button" class="cr-add" id="crAdd">＋ Prospect</button>
    </div>
    <div id="crBody"></div>`;
  v.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { VIEW = b.dataset.v; try { localStorage.setItem('cr-view', VIEW); } catch (e) {} crmView(sb); });
  v.querySelector('#crAdd').onclick = () => openCard(sb, null);
  const body = v.querySelector('#crBody');
  VIEW === 'johnny' ? agenda(sb, body) : ({ agenda, board, table, comm, play })[VIEW] ? ({ agenda, board, table, comm, play })[VIEW](sb, body) : agenda(sb, body);
}

/* ---------- 📅 agenda + month calendar ---------- */
function itemHtml(c, late) {
  return `<div class="cr-it${late ? ' late' : ''}" data-id="${c.id}">
    <div class="m">
      <div class="n">${esc(c.name)} <span class="cr-pill">${HEAT[c.heat]}</span><span class="cr-pill">${ST[c.stage]}</span></div>
      <div class="w">${esc(c.next_what || '—')}</div>
      <div class="t">${both(c.next_at)} · ${PHONES[c.phone] || ''}${c.ai_ok ? ' · 🤖 AI ok' : ''}${left(c) ? ` · reste ${money(left(c))}` : ''}</div>
      ${c.next_msg ? `<div class="dr">🤖 ${esc(c.next_msg)}</div>` : ''}
    </div>
    <div class="acts"><button type="button" class="cr-btn ok" data-done="${c.id}">✓ Texté</button>${c.next_msg ? `<button type="button" class="cr-btn" data-copy="${c.id}">Copier</button>` : ''}</div>
  </div>`;
}
function agenda(sb, body) {
  const now = new Date(), todayK = dayKey(now.toISOString()), tmrK = dayKey(new Date(Date.now() + 864e5).toISOString());
  const list = L.filter(active);
  const dated = list.filter(c => c.next_at), undated = list.filter(c => !c.next_at && c.stage !== 'later');
  const later = list.filter(c => !c.next_at && c.stage === 'later');
  if (!calM) { const p = tzParts(now, TH); calM = [p.y, p.m - 1]; }
  const [cy, cm] = calM, first = new Date(Date.UTC(cy, cm, 1)), start = (first.getUTCDay() + 6) % 7, dim = new Date(Date.UTC(cy, cm + 1, 0)).getUTCDate();
  const cnt = {}; dated.forEach(c => { const k2 = dayKey(c.next_at); cnt[k2] = (cnt[k2] || 0) + 1; });
  let cells = ''; for (let i = 0; i < 42; i++) { const dd = i - start + 1, d = new Date(Date.UTC(cy, cm, dd)), k2 = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    if (i >= 35 && dd > dim) break;
    cells += `<div class="d${dd < 1 || dd > dim ? ' o' : ''}${k2 === todayK ? ' td' : ''}${k2 === selDay ? ' sel' : ''}" data-day="${k2}">${d.getUTCDate()}${cnt[k2] ? `<i>${cnt[k2]} 👻</i>` : ''}</div>`; }
  const monthName = first.toLocaleDateString('fr-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const groups = selDay ? [[`📅 ${new Date(selDay + 'T12:00:00Z').toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}`, dated.filter(c => dayKey(c.next_at) === selDay)]] : [
    ['🔴 En retard', dated.filter(c => new Date(c.next_at) < now)],
    ["Aujourd'hui (heure Thaïlande)", dated.filter(c => new Date(c.next_at) >= now && dayKey(c.next_at) === todayK)],
    ['Demain', dated.filter(c => dayKey(c.next_at) === tmrK)],
    ['Plus tard', dated.filter(c => new Date(c.next_at) >= now && ![todayK, tmrK].includes(dayKey(c.next_at)))],
    ['📌 Sans date : à planifier', undated.sort((a, b) => b.heat - a.heat)],
    ['⏳ Plus tard (en attente)', later],
  ];
  body.innerHTML = `
    <div class="cr-cal"><div class="hd"><button type="button" class="cr-btn" data-m="-1">‹</button><span>${monthName}</span><button type="button" class="cr-btn" data-m="1">›</button></div>
      <div class="g">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<div class="dn">${x}</div>`).join('')}${cells}</div>
      ${selDay ? '<div style="margin-top:8px"><button type="button" class="cr-btn" id="crAll">Voir toutes les relances</button></div>' : ''}</div>
    ${groups.filter(g => g[1].length || selDay).map(([t, items]) => { const lt = !selDay && t.startsWith('🔴'); return `<div class="cr-sec${lt ? ' late' : ''}">${t} · ${items.length}</div>${items.map(c => itemHtml(c, lt)).join('') || '<p class="cr-mut">Rien ce jour-là.</p>'}`; }).join('')}`;
  body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const d = new Date(Date.UTC(calM[0], calM[1] + +b.dataset.m, 1)); calM = [d.getUTCFullYear(), d.getUTCMonth()]; agenda(sb, body); });
  body.querySelectorAll('[data-day]').forEach(d => d.onclick = () => { selDay = selDay === d.dataset.day ? null : d.dataset.day; agenda(sb, body); });
  const all = body.querySelector('#crAll'); if (all) all.onclick = () => { selDay = null; agenda(sb, body); };
  wireItems(sb, body);
}
function wireItems(sb, body) {
  body.querySelectorAll('[data-id]').forEach(el => el.onclick = e => { if (e.target.closest('button')) return; openCard(sb, L.find(c => c.id == el.dataset.id)); });
  body.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { const c = L.find(x => x.id == b.dataset.copy); try { await navigator.clipboard.writeText(c.next_msg); b.textContent = 'Copié ✓'; } catch (e) {} });
  body.querySelectorAll('[data-done]').forEach(b => b.onclick = () => doneDialog(sb, L.find(c => c.id == b.dataset.done)));
}
// ✓ Texté → log it, then pick the next follow-up
function doneDialog(sb, c) {
  const ov = document.createElement('div'); ov.className = 'cr-ov';
  ov.innerHTML = `<div class="cr-dw" style="height:auto;margin:auto;border-radius:18px;max-width:440px">
    <div class="top"><h2>✓ ${esc(c.name)} texté</h2><button type="button" class="cr-btn" data-x>✕</button></div>
    <div class="cr-f"><label class="full">Ce que tu lui as écrit (optionnel)<textarea id="dTxt" placeholder="ex. yo yo, es tu dispo pour call live?">${esc(c.next_msg || '')}</textarea></label>
    <label class="full">Prochaine relance (heure du Québec)<input type="datetime-local" id="dAt"><div class="cr-quick">${[['+1 j', 1], ['+2 j', 2], ['+3 j', 3], ['+1 sem', 7], ['Aucune', 0]].map(([t, n]) => `<button type="button" class="cr-btn" data-n="${n}">${t}</button>`).join('')}</div><div class="hint" id="dHint"></div></label>
    <label class="full">Quoi faire à la relance<input id="dWhat" value="${esc(c.next_what || '')}"></label></div>
    <button type="button" class="cr-save" id="dOk">Enregistrer</button></div>`;
  document.body.appendChild(ov);
  const at = ov.querySelector('#dAt'), hint = ov.querySelector('#dHint');
  const showHint = () => { hint.innerHTML = at.value ? `= ${fmt(zonedToDate(at.value, QC).toISOString(), TH)} en Thaïlande` : 'Pas de prochaine relance'; };
  ov.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (!n) at.value = ''; else { const d = new Date(Date.now() + n * 864e5); const p = tzParts(d, QC); at.value = `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(Math.max(p.h, 0))}:00`; const s = at.value.split('T')[0]; at.value = s + 'T18:00'; } showHint(); });
  at.oninput = showHint; showHint();
  ov.querySelector('[data-x]').onclick = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.querySelector('#dOk').onclick = async () => {
    const txt = ov.querySelector('#dTxt').value.trim();
    await sb.from('snap_crm_log').insert({ crm_id: c.id, kind: 'out', body: txt || 'Texté' });
    await sb.from('snap_crm').update({ last_at: new Date().toISOString(), next_at: at.value ? zonedToDate(at.value, QC).toISOString() : null, next_what: ov.querySelector('#dWhat').value.trim() || null, next_msg: null }).eq('id', c.id);
    ov.remove(); crmView(sb);
  };
}

/* ---------- 🗂 pipeline ---------- */
function board(sb, body) {
  body.innerHTML = `<div class="cr-board">${STAGES.map(([s, t]) => { const items = L.filter(c => c.stage === s).sort((a, b) => b.heat - a.heat);
    return `<div class="cr-col"><h4><span>${t}</span><span class="cr-mut">${items.length}</span></h4>${items.map(c => `<div class="cr-card" data-id="${c.id}"><b>${esc(c.name)}</b> <span class="cr-pill">${HEAT[c.heat]}</span>
      <div class="cr-mut" style="margin-top:4px">${c.next_at ? '📅 ' + fmt(c.next_at, QC) + ' QC' : esc(c.next_what || '')}</div>
      ${+c.price ? `<div style="margin-top:4px">💰 ${money(c.price)} · payé ${money(c.paid)}</div>` : ''}</div>`).join('')}</div>`; }).join('')}</div>`;
  wireItems(sb, body);
}

/* ---------- 📋 table ---------- */
function table(sb, body) {
  const cols = [['name', 'Nom'], ['phone', 'Snap'], ['stage', 'Étape'], ['heat', 'Chaleur'], ['offer', 'Offre'], ['price', 'Prix'], ['paid', 'Payé'], ['left', 'Reste'], ['next', 'Prochain texto (QC)'], ['last', 'Dernier contact']];
  const val = (c, k2) => ({ left: left(c), next: c.next_at ? +new Date(c.next_at) : 9e15, last: c.last_at ? -new Date(c.last_at) : 9e15, price: +c.price, paid: +c.paid })[k2] ?? (c[k2] ?? '');
  const s = q.trim().toLowerCase();
  const list = L.filter(c => (fStage === 'all' || (fStage === 'active' ? !['won', 'lost'].includes(c.stage) : c.stage === fStage)) && (!s || [c.name, c.handle, c.job, c.region, c.notes, c.persona].join(' ').toLowerCase().includes(s)))
    .sort((a, b) => { const x = val(a, sortK), y = val(b, sortK); return (x > y ? 1 : x < y ? -1 : 0) * sortD; });
  body.innerHTML = `<div class="cr-bar"><input class="cr-q" placeholder="Chercher (nom, job, région…)" value="${esc(q)}">
    <select class="cr-sel" id="crF"><option value="active">Actifs</option><option value="all">Tous</option>${STAGES.map(([k2, t]) => `<option value="${k2}">${t}</option>`).join('')}</select></div>
    <div class="cr-tblw"><table class="cr-tbl"><thead><tr>${cols.map(([k2, t]) => `<th data-s="${k2}">${t}${sortK === k2 ? (sortD > 0 ? ' ↑' : ' ↓') : ''}</th>`).join('')}</tr></thead><tbody>
    ${list.map(c => `<tr data-id="${c.id}"><td><b>${esc(c.name)}</b>${c.handle ? ` <span class="cr-mut">@${esc(c.handle)}</span>` : ''}</td><td>${PHONES[c.phone] || ''}</td><td>${ST[c.stage]}</td><td>${HEAT[c.heat]}</td>
      <td>${c.offer ? OFFERS[c.offer][0] : '—'}</td><td class="r">${+c.price ? money(c.price) : '—'}</td><td class="r">${+c.paid ? money(c.paid) : '—'}</td><td class="r">${left(c) ? money(left(c)) : '—'}</td>
      <td>${c.next_at ? fmt(c.next_at, QC) : '—'}</td><td>${ago(c.last_at)}</td></tr>`).join('') || `<tr><td colspan="10" class="cr-mut">Aucun prospect.</td></tr>`}</tbody></table></div>`;
  body.querySelector('#crF').value = fStage;
  body.querySelector('#crF').onchange = e => { fStage = e.target.value; table(sb, body); };
  const qi = body.querySelector('.cr-q'); qi.oninput = e => { q = e.target.value; const pos = e.target.selectionStart; table(sb, body); const n = body.querySelector('.cr-q'); n.focus(); n.setSelectionRange(pos, pos); };
  body.querySelectorAll('[data-s]').forEach(th => th.onclick = () => { if (sortK === th.dataset.s) sortD = -sortD; else { sortK = th.dataset.s; sortD = 1; } table(sb, body); });
  wireItems(sb, body);
}

/* ---------- 🤝 commissions: sales on partners' Snaps (ex. Philippe) where Gael gets a % ---------- */
async function comm(sb, body) {
  body.innerHTML = '<p class="cr-mut">Chargement…</p>';
  const { data, error } = await sb.from('snap_commissions').select('*').order('day', { ascending: false }).order('id', { ascending: false });
  if (error) { body.innerHTML = `<p>Erreur : ${esc(error.message)}</p>`; return; }
  const R = data || [], sum = k => R.reduce((a, r) => a + (+r[k] || 0), 0);
  const owed = sum('cut') - sum('received');
  body.innerHTML = `
    <div class="cr-money"><div><b>${money(sum('sale'))}</b><span>💰 Ventes des clients</span></div><div><b>${money(sum('cut'))}</b><span>🤝 Ma part</span></div><div><b>${money(sum('received'))}</b><span>💵 Reçu</span></div><div><b>${money(owed)}</b><span>⏳ On me doit</span></div></div>
    <div class="cr-tblw"><table class="cr-tbl"><thead><tr><th>Date</th><th>Client</th><th>Snap de</th><th class="r">Vente</th><th class="r">%</th><th class="r">Ma part</th><th class="r">Reçu</th><th></th></tr></thead><tbody>
    ${R.map(r => `<tr><td>${esc(r.day)}</td><td><b>${esc(r.client)}</b>${r.note ? `<div class="cr-mut" style="white-space:normal;font-size:12px">${esc(r.note)}</div>` : ''}</td><td>${esc(r.partner)}</td><td class="r">${money(r.sale)}</td><td class="r">${+r.pct} %</td><td class="r">${money(r.cut)}</td><td class="r">${+r.received >= +r.cut ? '✅ ' : ''}${money(r.received)}</td><td><button type="button" class="cr-btn" data-cdel="${r.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="8" class="cr-mut">Aucune vente.</td></tr>'}
    </tbody></table></div>
    <div class="cr-sec">＋ Ajouter une vente</div>
    <div class="cr-f">
      <label>Client<input id="cCl" placeholder="ex. Steve Gagnon"></label>
      <label>Snap de<input id="cPa" value="Philippe"></label>
      <label>Vente du client ($)<input id="cSa" type="number" step="0.01" inputmode="decimal"></label>
      <label>Ma part (%)<input id="cPc" type="number" step="0.01" value="33.33" inputmode="decimal"></label>
      <label>Reçu ($)<input id="cRe" type="number" step="0.01" inputmode="decimal"><div class="hint" id="cHint"></div></label>
      <label>Date<input id="cDa" type="date" value="${new Date().toLocaleDateString('en-CA', { timeZone: TH })}"></label>
      <label class="full">Note<input id="cNo"></label>
    </div>
    <button type="button" class="cr-save" id="cAdd">Ajouter</button>`;
  const $ = s => body.querySelector(s), cut = () => Math.round((+$('#cSa').value || 0) * (+$('#cPc').value || 0)) / 100;
  const hint = () => { $('#cHint').textContent = `Ma part = ${money(cut())}`; }; $('#cSa').oninput = hint; $('#cPc').oninput = hint; hint();
  $('#cAdd').onclick = async () => {
    if (!$('#cCl').value.trim()) return $('#cCl').focus();
    const c = cut(), rv = $('#cRe').value === '' ? 0 : +$('#cRe').value;
    const { error: e } = await sb.from('snap_commissions').insert({ client: $('#cCl').value.trim(), partner: $('#cPa').value.trim() || 'Philippe', sale: +$('#cSa').value || 0, pct: +$('#cPc').value || 0, cut: c, received: rv, day: $('#cDa').value || undefined, note: $('#cNo').value.trim() || null });
    if (e) { $('#cHint').textContent = 'Erreur : ' + e.message; return; } comm(sb, body);
  };
  body.querySelectorAll('[data-cdel]').forEach(b => b.onclick = async () => { if (b.dataset.sure) { await sb.from('snap_commissions').delete().eq('id', b.dataset.cdel); comm(sb, body); } else { b.dataset.sure = 1; b.textContent = 'Sûr?'; } });
}

function play(sb, body) { body.innerHTML = `<div class="cr-play">${PLAY}</div>`; }

/* ---------- prospect card (drawer) ---------- */
async function openCard(sb, c) {
  const isNew = !c; c = c || { name: '', phone: VIEW === 'johnny' ? 'johnny' : 'gael', stage: 'new', heat: 2, price: 0, paid: 0, ai_ok: false };
  const ov = document.createElement('div'); ov.className = 'cr-ov';
  ov.innerHTML = `<div class="cr-dw">
    <div class="top"><h2>${isNew ? '＋ Nouveau prospect' : esc(c.name)}</h2><button type="button" class="cr-btn" data-x>✕</button></div>
    ${isNew ? '' : `<div class="cr-money"><div><b>${+c.price ? money(c.price) : '—'}</b><span>Prix</span></div><div><b>${money(c.paid)}</b><span>Payé</span></div><div><b>${money(left(c))}</b><span>Reste à payer</span></div></div>`}
    <div class="cr-f">
      <label>Nom Snap<input id="fName" value="${esc(c.name)}" placeholder="ex. Cedric Viel"></label>
      <label>@ Snap<input id="fHandle" value="${esc(c.handle || '')}" placeholder="username"></label>
      <label>Sur quel téléphone<select id="fPhone">${Object.entries(PHONES).map(([k2, t]) => `<option value="${k2}">${t}</option>`).join('')}</select></label>
      <label>Étape<select id="fStage">${STAGES.map(([k2, t]) => `<option value="${k2}">${t}</option>`).join('')}</select></label>
      <label class="full">À quel point il est chaud<div class="cr-heat" id="fHeat">${HEAT.map((t, i) => `<button type="button" data-h="${i}" class="${i === c.heat ? 'on' : ''}">${t}</button>`).join('')}</div></label>
      <label class="full">📅 Prochain texto (heure du Québec)<input type="datetime-local" id="fAt" value="${toInput(c.next_at)}">
        <div class="cr-quick">${[['Ce soir 18h', 'tonight'], ['Demain 18h', 1], ['+3 j', 3], ['+1 sem', 7], ['Effacer', 0]].map(([t, n]) => `<button type="button" class="cr-btn" data-q="${n}">${t}</button>`).join('')}</div><div class="hint" id="fHint"></div></label>
      <label class="full">Quoi faire à ce moment-là<input id="fWhat" value="${esc(c.next_what || '')}" placeholder="ex. lui demander s'il est dispo pour un call"></label>
      <label class="full">🤖 Message prêt (l'AI ou toi l'envoie)<textarea id="fMsg" placeholder="ex. yo yo, es tu dispo pour call live?">${esc(c.next_msg || '')}</textarea></label>
      <label class="full" style="display:flex;gap:8px;align-items:center;font-size:14px;color:inherit"><input type="checkbox" id="fAi" style="width:auto;margin:0" ${c.ai_ok ? 'checked' : ''}> L'AI peut le texter toute seule</label>
      <label>Offre<select id="fOffer"><option value="">—</option>${Object.entries(OFFERS).map(([k2, [t, p]]) => `<option value="${k2}">${t}${p && k2 !== 'nego' ? ' · ' + money(p) : ''}</option>`).join('')}</select></label>
      <label>Prix total ($)<input id="fPrice" type="number" inputmode="decimal" min="0" step="1" value="${+c.price || ''}" placeholder="0"></label>
      <label>Job<input id="fJob" value="${esc(c.job || '')}"></label>
      <label>Région<input id="fRegion" value="${esc(c.region || '')}"></label>
      <label class="full">Persona (stories, intérêts, comment il écrit)<textarea id="fPersona">${esc(c.persona || '')}</textarea></label>
      <label class="full">Notes<textarea id="fNotes">${esc(c.notes || '')}</textarea></label>
      <label class="full">Source<input id="fSource" value="${esc(c.source || '')}" placeholder="ex. a répondu à une story"></label>
    </div>
    <button type="button" class="cr-save" id="fSave">${isNew ? 'Ajouter le prospect' : 'Enregistrer'}</button>
    ${isNew ? '' : `<div class="cr-sec" style="margin-top:22px">Historique</div>
      <div class="cr-addlog"><select class="cr-sel" id="lKind">${Object.entries(KIND).filter(([k2]) => k2 !== 'stage').map(([k2, t]) => `<option value="${k2}">${t}</option>`).join('')}</select>
        <input class="cr-sel" id="lAmt" type="number" inputmode="decimal" placeholder="Montant $ (paiement)" style="display:none">
        <textarea class="cr-sel" id="lBody" style="border-radius:10px;min-height:60px;font:inherit;font-size:16px;padding:9px 10px" placeholder="Ce qu'il a dit, ce que tu as envoyé, le paiement…"></textarea>
        <button type="button" class="cr-btn ok" id="lAdd" style="grid-column:1/-1;padding:10px">Ajouter à l'historique</button></div>
      <div class="cr-log" id="lList"><p class="cr-mut">Chargement…</p></div>
      <button type="button" class="cr-del" id="fDel">Supprimer ce prospect</button>`}
  </div>`;
  document.body.appendChild(ov);
  const $ = s => ov.querySelector(s);
  $('#fPhone').value = c.phone; $('#fStage').value = c.stage; $('#fOffer').value = c.offer || '';
  let heat = c.heat;
  ov.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { heat = +b.dataset.h; ov.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('on', x === b)); });
  const hint = () => { $('#fHint').innerHTML = $('#fAt').value ? `= ${fmt(zonedToDate($('#fAt').value, QC).toISOString(), TH)} en Thaïlande` : 'Pas de date'; };
  $('#fAt').oninput = hint; hint();
  ov.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const n = b.dataset.q; if (n === '0') $('#fAt').value = ''; else { const d = new Date(Date.now() + (n === 'tonight' ? 0 : +n) * 864e5); const p = tzParts(d, QC); $('#fAt').value = `${p.y}-${pad(p.m)}-${pad(p.d)}T18:00`; } hint(); });
  $('#fOffer').onchange = () => { const o = OFFERS[$('#fOffer').value]; if (o && o[1] && !+$('#fPrice').value) $('#fPrice').value = $('#fOffer').value === 'nego' ? '' : o[1]; };
  const close = () => ov.remove();
  $('[data-x]').onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
  $('#fSave').onclick = async () => {
    const row = { name: $('#fName').value.trim(), handle: $('#fHandle').value.trim().replace(/^@/, '') || null, phone: $('#fPhone').value, stage: $('#fStage').value, heat,
      next_at: $('#fAt').value ? zonedToDate($('#fAt').value, QC).toISOString() : null, next_what: $('#fWhat').value.trim() || null, next_msg: $('#fMsg').value.trim() || null, ai_ok: $('#fAi').checked,
      offer: $('#fOffer').value || null, price: +$('#fPrice').value || 0, job: $('#fJob').value.trim() || null, region: $('#fRegion').value.trim() || null,
      persona: $('#fPersona').value.trim() || null, notes: $('#fNotes').value.trim() || null, source: $('#fSource').value.trim() || null };
    if (!row.name) { $('#fName').focus(); return; }
    $('#fSave').disabled = true; $('#fSave').textContent = 'Enregistrement…';
    let r;
    if (isNew) r = await sb.from('snap_crm').insert(row).select('id').single();
    else { r = await sb.from('snap_crm').update(row).eq('id', c.id); if (!r.error && row.stage !== c.stage) await sb.from('snap_crm_log').insert({ crm_id: c.id, kind: 'stage', body: `${ST[c.stage]} → ${ST[row.stage]}` }); }
    if (r.error) { $('#fSave').disabled = false; $('#fSave').textContent = 'Erreur : ' + r.error.message; return; }
    close(); crmView(sb);
  };
  if (isNew) { $('#fName').focus(); return; }
  const kindSel = $('#lKind'); kindSel.onchange = () => { $('#lAmt').style.display = kindSel.value === 'pay' ? '' : 'none'; };
  const loadLog = async () => {
    const { data } = await sb.from('snap_crm_log').select('*').eq('crm_id', c.id).order('at', { ascending: false });
    $('#lList').innerHTML = (data || []).map(x => `<div><small>${KIND[x.kind]} · ${fmt(x.at, QC)} QC${x.by === 'claude' ? ' · 🤖' : ''}</small><br>${x.kind === 'pay' ? `<b>${money(x.amount)}</b> ` : ''}${esc(x.body || '')}</div>`).join('') || '<p class="cr-mut">Rien encore.</p>';
  };
  loadLog();
  $('#lAdd').onclick = async () => {
    const kind = kindSel.value, body = $('#lBody').value.trim(), amount = kind === 'pay' ? +$('#lAmt').value || 0 : null;
    if (!body && !amount) return;
    $('#lAdd').disabled = true;
    await sb.from('snap_crm_log').insert({ crm_id: c.id, kind, body: body || null, amount });
    if (kind !== 'note') await sb.from('snap_crm').update({ last_at: new Date().toISOString() }).eq('id', c.id);
    if (kind === 'pay') { close(); crmView(sb); return; }
    $('#lBody').value = ''; $('#lAdd').disabled = false; loadLog();
  };
  $('#fDel').onclick = async () => { if (!confirm(`Supprimer ${c.name} et tout son historique?`)) return; await sb.from('snap_crm').delete().eq('id', c.id); close(); crmView(sb); };
}
