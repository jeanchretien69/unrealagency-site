// 🎨 Dashboard Editor (members, admin only): edit the look of /earnings-test with a live preview.
// Designs live in Supabase: dash_designs (presets), dash_design_versions (every save), dash_settings.test_active (applied to /earnings-test).
// Visual only: the financial simulation is never touched. Production /earnings does not read these designs yet.
import { DEFAULT, validate, COLOR_FIELDS, TYPE_PARTS, LAYOUT_FIELDS, COMP_SECTIONS, FONTS, WEIGHTS, ALIGNS, ICONS, ICON_NAMES, DEST, contrast } from './dash-theme.js?v=1';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const MODES = { desktop: ['🖥 Desktop', 1440, 900], laptop: ['💻 Laptop', 1280, 800], tablet: ['📱 Tablette', 820, 1180], mobile: ['📱 Mobile', 390, 844] };
const SHAPES = { round: 'Rond', rounded: 'Arrondi', square: 'Carré' }, SIDES = { right: 'Droite', left: 'Gauche' }, AL = { left: 'Gauche', center: 'Centre', right: 'Droite' };

const CSS = `
.de{display:grid;grid-template-columns:380px minmax(0,1fr);gap:16px;align-items:start}
.de-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}
.de-bar select,.de-bar input[type=text]{height:34px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;padding:0 10px;font:inherit;font-size:14px}
.de-bar input[type=text]{width:190px}
.de-b{height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.de-b:hover{border-color:var(--pink-deep)}.de-b:disabled{opacity:.4;cursor:default}
.de-b.pri{background:var(--pink-deep);border-color:var(--pink-deep);color:#fff;font-weight:700}
.de-st{font-size:12.5px;color:var(--muted);margin:-2px 0 10px}.de-st b{color:inherit}
.de-st .dirty{color:#e2367f;font-weight:700}
.de-ctl{border:1px solid var(--line);border-radius:14px;background:var(--card);max-height:calc(100vh - 170px);overflow-y:auto;position:sticky;top:12px}
.de-ctl details{border-bottom:1px solid var(--line)}
.de-ctl details details{border:0;border-top:1px dashed var(--line);margin:0 -12px;padding:0 12px}
.de-ctl summary{cursor:pointer;padding:12px 14px;font-weight:700;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;list-style:none}
.de-ctl details details summary{padding:9px 2px;font-size:13px;font-weight:600}
.de-ctl summary::-webkit-details-marker{display:none}
.de-in{padding:0 12px 12px}
.de-f{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;align-items:center;padding:5px 0;font-size:12.5px}
.de-f>span{color:var(--muted)}
.de-f .w{display:flex;gap:6px;align-items:center}
.de-f input[type=range]{width:110px;accent-color:#e2367f}
.de-f input[type=number]{width:62px;height:28px;border:1px solid var(--line);border-radius:8px;background:transparent;color:inherit;padding:0 6px;font:inherit;font-size:12.5px}
.de-f input[type=color]{width:30px;height:28px;border:1px solid var(--line);border-radius:8px;padding:1px;background:transparent;cursor:pointer}
.de-f input.hex{width:78px;height:28px;border:1px solid var(--line);border-radius:8px;background:transparent;color:inherit;padding:0 6px;font:12px ui-monospace,Menlo,monospace;text-transform:uppercase}
.de-f select{height:28px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:inherit;font:inherit;font-size:12.5px;max-width:150px}
.de-rs{font-size:11.5px;font-weight:500;color:var(--muted);text-decoration:underline;cursor:pointer;background:none;border:0}
.de-note{font-size:12px;color:var(--muted);line-height:1.45;margin:0 0 8px}
.de-lock{font-size:12px;line-height:1.45;padding:8px 10px;border-radius:10px;background:var(--blush);margin:8px 12px 12px}
.de-nav{display:flex;flex-direction:column;gap:6px}
.de-ni{display:grid;grid-template-columns:18px 26px minmax(0,1fr) auto;gap:6px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px;background:var(--card)}
.de-ni.drag{opacity:.4}.de-ni.over{border-color:#e2367f}
.de-ni .h{cursor:grab;color:var(--muted);text-align:center;user-select:none}
.de-ni svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.de-ni input[type=text]{width:100%;height:28px;border:1px solid var(--line);border-radius:8px;background:transparent;color:inherit;padding:0 6px;font:inherit;font-size:13px}
.de-ni .x{grid-column:2/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:var(--muted)}
.de-ni .x select{height:26px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:inherit;font:inherit;font-size:12px;max-width:170px}
.de-ni .x label{display:flex;gap:3px;align-items:center}
.de-ni .mv{display:flex;gap:2px}.de-ni .mv button{width:24px;height:24px;border:1px solid var(--line);border-radius:6px;background:transparent;color:inherit;cursor:pointer;font-size:12px}
.de-pv{min-width:0}
.de-modes{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
.de-modes .on{background:var(--pink-deep);border-color:var(--pink-deep);color:#fff}
.de-frame{position:relative;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#111113;margin:0 auto}
.de-frame iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#111113}
.de-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:90;display:flex;align-items:center;justify-content:center;padding:16px}
.de-ov .bx{background:var(--surface);color:var(--ink);border-radius:16px;padding:16px;width:min(520px,100%);max-height:80vh;overflow:auto}
.de-ov .vr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:13.5px}
@media (max-width:980px){.de{grid-template-columns:1fr}.de-ctl{position:static;max-height:none}}
`;

let S = null;   // editor state for this visit
let listening = false;

export async function dashEditorView(sb, me) {
  const v = document.getElementById('view');
  if (me?.role !== 'admin') { v.innerHTML = '<p>Réservé aux administrateurs.</p>'; return; }
  if (!document.getElementById('deCss')) { const st = document.createElement('style'); st.id = 'deCss'; st.textContent = CSS; document.head.appendChild(st); }
  v.innerHTML = '<p class="de-note">Chargement…</p>';
  const [{ data: designs, error }, { data: act }, { data: people }] = await Promise.all([
    sb.from('dash_designs').select('id,name,config,updated_at').order('updated_at', { ascending: false }),
    sb.from('dash_settings').select('value').eq('key', 'test_active').maybeSingle(),
    sb.from('profiles').select('id,full_name,email,perms').order('full_name'),
  ]);
  if (error) { v.innerHTML = `<p>Erreur : ${esc(error.message)}</p><p class="de-note">La table dash_designs est-elle créée?</p>`; return; }
  const activeId = act?.value?.id || null;
  const first = designs.find(d => d.id === activeId) || null;
  S = S && document.contains(S.root) ? S : null;
  S = { sb, me, designs, activeId, id: first?.id || null, name: first?.name || 'Mon design', cur: validate(first?.config || DEFAULT),
    saved: null, undo: [], redo: [], mode: 'desktop', open: new Set(['colors']), models: (people || []).filter(u => (u.perms || []).includes('earnings') || u.id === me.id), root: null, frame: null, hT: null };
  S.saved = JSON.stringify(S.cur);
  if (!listening) {
    listening = true;
    addEventListener('message', e => { if (e.origin === location.origin && e.data?.type === 'dash-ready' && S?.frame && e.source === S.frame.contentWindow) send(); });
    addEventListener('resize', () => S && fit());
  }
  draw();
}

/* ---------- state helpers ---------- */
const dirty = () => JSON.stringify(S.cur) !== S.saved;
function send() { try { S.frame?.contentWindow?.postMessage({ type: 'dash-preview', config: S.cur }, location.origin); } catch (e) {} }
function snap() { S.undo.push(JSON.stringify(S.cur)); if (S.undo.length > 100) S.undo.shift(); S.redo = []; }
function change(mut, { now = false, redraw = false } = {}) {
  if (!S.hT) snap();                       // one undo step per burst of slider moves
  clearTimeout(S.hT); S.hT = setTimeout(() => { S.hT = null; }, now ? 0 : 400);
  mut(S.cur); S.cur = validate(S.cur); send(); status();
  if (redraw) controls();
}
function setAll(cfg, msg) { snap(); S.cur = validate(cfg); send(); controls(); status(msg); }
function status(msg) {
  const el = S.root?.querySelector('#deSt'); if (!el) return;
  const ap = S.designs.find(d => d.id === S.activeId);
  el.innerHTML = `${S.id ? `Preset : <b>${esc(S.name)}</b>` : 'Nouveau design (pas encore enregistré)'}${dirty() ? ' · <span class="dirty">modifications non enregistrées</span>' : S.id ? ' · enregistré' : ''}
    · Appliqué à /earnings-test : <b>${ap ? esc(ap.name) : 'aucun (look d\'origine)'}</b>${msg ? ` · ${esc(msg)}` : ''}`;
  S.root.querySelector('#deUndo').disabled = !S.undo.length; S.root.querySelector('#deRedo').disabled = !S.redo.length;
}

/* ---------- layout ---------- */
function draw() {
  const v = document.getElementById('view');
  v.innerHTML = `<div id="deRoot">
    <div class="de-bar">
      <select id="dePick" aria-label="Preset"><option value="">— Design actuel (par défaut) —</option>${S.designs.map(d => `<option value="${d.id}" ${d.id === S.id ? 'selected' : ''}>${esc(d.name)}${d.id === S.activeId ? ' ✓ appliqué' : ''}</option>`).join('')}</select>
      <input type="text" id="deName" maxlength="60" value="${esc(S.name)}" aria-label="Nom du preset">
      <button class="de-b pri" id="deSave">💾 Enregistrer</button><button class="de-b" id="deNew">＋ Nouveau preset</button><button class="de-b" id="deDup">⧉ Dupliquer</button>
      <button class="de-b" id="deUndo" title="Annuler">↶</button><button class="de-b" id="deRedo" title="Rétablir">↷</button>
      <button class="de-b" id="deVers">🕘 Versions</button><button class="de-b" id="deResetAll">Tout réinitialiser</button>
      <button class="de-b" id="deExp">⬇ Exporter</button><label class="de-b" style="display:inline-flex;align-items:center">⬆ Importer<input type="file" id="deImp" accept="application/json,.json" hidden></label>
      <button class="de-b pri" id="dePub">✅ Appliquer à /earnings-test</button><button class="de-b" id="deUnpub">Revenir au look d'origine</button>
    </div>
    <div class="de-st" id="deSt"></div>
    <div class="de">
      <div class="de-ctl" id="deCtl"></div>
      <div class="de-pv">
        <div class="de-modes">${Object.entries(MODES).map(([k, m]) => `<button class="de-b${k === S.mode ? ' on' : ''}" data-mode="${k}">${m[0]}</button>`).join('')}
          <button class="de-b" id="deReload" title="Recharger l'aperçu">⟳</button><a class="de-b" href="/earnings-test" target="_blank" rel="noopener" style="display:inline-flex;align-items:center">Ouvrir /earnings-test ↗</a></div>
        <div class="de-frame" id="deFrame"><iframe id="dePv" title="Aperçu /earnings-test" src="/earnings-test?preview=1"></iframe></div>
        <p class="de-note" style="margin-top:8px">Aperçu en direct, rien n'est publié. /earnings (production) ne change pas.</p>
      </div>
    </div></div>`;
  S.root = v.querySelector('#deRoot'); S.frame = v.querySelector('#dePv');
  const $ = s => S.root.querySelector(s);
  S.frame.onload = () => setTimeout(send, 50);
  $('#dePick').onchange = e => { if (dirty() && !confirm('Charger un autre preset? Les modifications non enregistrées seront perdues.')) { e.target.value = S.id || ''; return; } load(e.target.value); };
  $('#deName').oninput = e => { S.name = e.target.value.trim() || 'Mon design'; };
  $('#deSave').onclick = save; $('#deNew').onclick = () => saveNew(false); $('#deDup').onclick = () => saveNew(true);
  $('#deUndo').onclick = () => { if (!S.undo.length) return; S.redo.push(JSON.stringify(S.cur)); S.cur = JSON.parse(S.undo.pop()); send(); controls(); status(); };
  $('#deRedo').onclick = () => { if (!S.redo.length) return; S.undo.push(JSON.stringify(S.cur)); S.cur = JSON.parse(S.redo.pop()); send(); controls(); status(); };
  $('#deResetAll').onclick = () => { if (confirm('Remettre tout le design au look d\'origine? (Tu peux annuler avec ↶)')) setAll(DEFAULT, 'tout réinitialisé'); };
  $('#deExp').onclick = () => { const b = new Blob([JSON.stringify({ app: 'unreal-dashboard-design', name: S.name, config: S.cur }, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (S.name.replace(/[^\w -]/g, '').trim() || 'design') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $('#deImp').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const j = JSON.parse(await f.text()); setAll(j.config || j, 'importé (vérifie puis enregistre)'); if (j.name) { S.name = String(j.name).slice(0, 60); $('#deName').value = S.name; } } catch (err) { status('fichier illisible'); } };
  $('#deVers').onclick = versions;
  $('#dePub').onclick = publish; $('#deUnpub').onclick = unpublish;
  $('#deReload').onclick = () => { S.frame.src = S.frame.src.split('#')[0]; };
  S.root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; S.root.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); fit(); });
  controls(); fit(); status();
}
function fit() {
  const box = S.root?.querySelector('#deFrame'); if (!box) return;
  const [, w, h] = MODES[S.mode], avail = box.parentElement.clientWidth, k = Math.min(1, avail / w);
  Object.assign(S.frame.style, { width: w + 'px', height: h + 'px', transform: `scale(${k})` });
  Object.assign(box.style, { width: Math.round(w * k) + 'px', height: Math.round(h * k) + 'px' });
}

/* ---------- controls ---------- */
const colorF = (path, label, val) => `<div class="de-f"><span>${esc(label)}</span><div class="w"><input type="color" value="${val}" data-c="${path}"><input class="hex" value="${val}" maxlength="7" data-h="${path}" aria-label="${esc(label)} HEX"></div></div>`;
const pxF = (path, label, val, min, max, step = 1) => `<div class="de-f"><span>${esc(label)}</span><div class="w"><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-r="${path}"><input type="number" min="${min}" max="${max}" step="${step}" value="${val}" data-n="${path}"></div></div>`;
const selF = (path, label, val, opts) => `<div class="de-f"><span>${esc(label)}</span><select data-s="${path}">${Object.entries(opts).map(([k, t]) => `<option value="${esc(k)}" ${String(val) === String(k) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
const boolF = (path, label, val) => `<div class="de-f"><span>${esc(label)}</span><input type="checkbox" data-b="${path}" ${val ? 'checked' : ''}></div>`;
const sec = (id, title, body, resetKey) => `<details data-sec="${id}" ${S.open.has(id) ? 'open' : ''}><summary><span>${title}</span>${resetKey ? `<button class="de-rs" data-reset="${resetKey}">Réinitialiser</button>` : ''}</summary><div class="de-in">${body}</div></details>`;
const typeBody = p => { const t = S.cur.type[p], k = 'type.' + p;
  return selF(k + '.family', 'Police', t.family, Object.fromEntries(FONTS.map(f => [f, f]))) + pxF(k + '.size', 'Taille (px)', t.size, 8, 40) + selF(k + '.weight', 'Graisse', t.weight, Object.fromEntries(WEIGHTS.map(w => [w, w])))
    + colorF(k + '.color', 'Couleur', t.color) + pxF(k + '.ls', 'Espacement des lettres (px)', t.ls, -2, 4, 0.1) + pxF(k + '.lh', 'Hauteur de ligne (px)', t.lh, 8, 48) + selF(k + '.align', 'Alignement', t.align, AL); };

function controls() {
  const C = S.cur, ctl = S.root.querySelector('#deCtl');
  const low = contrast(C.colors.text1, C.colors.pageBg) < 3 ? '<p class="de-note" style="color:#e2367f">⚠️ Le texte principal est peu lisible sur ce fond.</p>' : '';
  ctl.innerHTML =
    sec('colors', '🎨 Couleurs', low + COLOR_FIELDS.map(([k, l]) => colorF('colors.' + k, l, C.colors[k])).join(''), 'colors')
    + sec('type', '🔤 Typographie', '<p class="de-note">Chaque élément se règle à part.</p>' + TYPE_PARTS.map(([p, l]) => sec('t-' + p, l, typeBody(p), 'type.' + p)).join(''))
    + sec('layout', '📐 Mise en page', '<p class="de-note">En pixels. Sur tablette et téléphone, la page garde sa mise en page adaptée.</p>' + LAYOUT_FIELDS.map(([k, l, a, b, st]) => pxF('layout.' + k, l, C.layout[k], a, b, st)).join(''), 'layout')
    + sec('comp', '🧩 Composants', COMP_SECTIONS.map(([s2, title, fields]) => sec('c-' + s2, title, fields.map(([k, l, kind, a, b, st]) => {
        const path = `comp.${s2}.${k}`, val = C.comp[s2][k];
        return kind === 'bool' ? boolF(path, l, val) : kind === 'sel' ? selF(path, l, val, Object.fromEntries(a.map(o => [o, (k === 'shape' ? SHAPES : SIDES)[o]]))) : pxF(path, l, val, a, b, st);
      }).join('') + (s2 === 'avatar' ? avatarTools() : ''), 'comp.' + s2)).join(''))
    + sec('nav', '🧭 Navigation', navBody(), 'nav')
    + `<div class="de-lock">🔒 Toujours visibles, peu importe le design : la mention « Simulated figures, not real account earnings », le titre « Projected earnings », l'étiquette « Unreal Agency · Simulator » et l'avertissement du simulateur. La carte Top Creator reste marquée comme une cible hypothétique.</div>`;
  wire(ctl);
}
function avatarTools() {
  return `<p class="de-note" style="margin-top:8px">Photo de profil d'une modèle (sauvegardée pour elle seule) :</p>
    <div class="de-f"><span>Modèle</span><select id="deModel">${S.models.map(u => `<option value="${u.id}">${esc(u.full_name || u.email)}</option>`).join('')}</select></div>
    <button class="de-b" id="dePhoto" style="width:100%;margin-top:4px">📷 Téléverser / recadrer sa photo dans l'aperçu</button>`;
}
function navBody() {
  const C = S.cur;
  return `<p class="de-note">Glisse ⠿ pour réordonner. Les liens restent sur les pages d'Unreal Agency. « Plus » (Members, Simulation, Sign out) reste toujours à la fin.</p>
    ${colorF('type.sideNav.color', 'Couleur · inactif', C.type.sideNav.color)}${colorF('colors.navActive', 'Couleur · actif / survol', C.colors.navActive)}
    <div class="de-nav" id="deNav">${C.nav.map((it, i) => `<div class="de-ni" draggable="true" data-i="${i}">
      <span class="h" title="Glisser">⠿</span><svg viewBox="0 0 24 24">${ICONS[it.icon]}</svg>
      <input type="text" maxlength="24" value="${esc(it.label)}" data-nl="${i}" aria-label="Nom">
      <span class="mv"><button data-up="${i}" title="Monter">↑</button><button data-dn="${i}" title="Descendre">↓</button><button data-del="${i}" title="Supprimer">✕</button></span>
      <div class="x"><select data-ni="${i}" aria-label="Icône">${Object.keys(ICONS).map(k => `<option value="${k}" ${k === it.icon ? 'selected' : ''}>${ICON_NAMES[k]}</option>`).join('')}</select>
        <select data-nh="${i}" aria-label="Lien">${Object.entries(DEST).map(([k, t]) => `<option value="${esc(k)}" ${k === it.href ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
        <label><input type="checkbox" data-non="${i}" ${it.on ? 'checked' : ''}>Affiché</label><label><input type="checkbox" data-nm="${i}" ${it.mobile ? 'checked' : ''}>Mobile</label><label title="Grisé pour les modèles"><input type="checkbox" data-na="${i}" ${it.adm ? 'checked' : ''}>Admin seulement</label></div>
    </div>`).join('')}</div>
    <button class="de-b" id="deNavAdd" style="width:100%;margin-top:8px" ${C.nav.length >= 14 ? 'disabled' : ''}>＋ Ajouter un élément</button>`;
}
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const put = (o, p, val) => { const ks = p.split('.'), last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = val; };
function wire(ctl) {
  ctl.querySelectorAll('details').forEach(d => d.ontoggle = () => { d.open ? S.open.add(d.dataset.sec) : S.open.delete(d.dataset.sec); });
  ctl.querySelectorAll('[data-reset]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const p = b.dataset.reset;
    change(c => { if (p === 'nav') c.nav = clone(DEFAULT.nav); else put(c, p, clone(get(DEFAULT, p))); }, { now: true, redraw: true }); status('« ' + b.closest('summary').querySelector('span').textContent + ' » réinitialisé'); });
  const sync = (path, val) => { ctl.querySelectorAll(`[data-r="${path}"],[data-n="${path}"],[data-c="${path}"],[data-h="${path}"]`).forEach(x => { if (x !== document.activeElement) x.value = val; }); };
  ctl.querySelectorAll('[data-r],[data-n]').forEach(inp => inp.oninput = () => { const path = inp.dataset.r || inp.dataset.n, n = Number(inp.value); if (!Number.isFinite(n) || inp.value === '') return;
    change(c => put(c, path, n)); sync(path, get(S.cur, path)); });
  ctl.querySelectorAll('[data-n]').forEach(inp => inp.onblur = () => { inp.value = get(S.cur, inp.dataset.n); });
  ctl.querySelectorAll('[data-c]').forEach(inp => inp.oninput = () => { const path = inp.dataset.c; change(c => put(c, path, inp.value.toUpperCase())); sync(path, get(S.cur, path)); });
  ctl.querySelectorAll('[data-h]').forEach(inp => inp.oninput = () => { let h = inp.value.trim(); if (!h.startsWith('#')) h = '#' + h; if (!/^#[0-9a-fA-F]{6}$/.test(h)) return; const path = inp.dataset.h; change(c => put(c, path, h.toUpperCase())); sync(path, get(S.cur, path)); });
  ctl.querySelectorAll('[data-h]').forEach(inp => inp.onblur = () => { inp.value = get(S.cur, inp.dataset.h); });
  ctl.querySelectorAll('[data-s]').forEach(sel => sel.onchange = () => { const path = sel.dataset.s, w = path.endsWith('.weight'); change(c => put(c, path, w ? Number(sel.value) : sel.value), { now: true }); });
  ctl.querySelectorAll('[data-b]').forEach(cb => cb.onchange = () => change(c => put(c, cb.dataset.b, cb.checked), { now: true }));
  // navigation
  const navSet = (fn, redraw = true) => change(c => fn(c.nav), { now: true, redraw });
  ctl.querySelectorAll('[data-nl]').forEach(i => i.oninput = () => navSet(n => { n[+i.dataset.nl].label = i.value; }, false));
  ctl.querySelectorAll('[data-ni]').forEach(s2 => s2.onchange = () => navSet(n => { n[+s2.dataset.ni].icon = s2.value; }));
  ctl.querySelectorAll('[data-nh]').forEach(s2 => s2.onchange = () => navSet(n => { n[+s2.dataset.nh].href = s2.value; }, false));
  ctl.querySelectorAll('[data-non]').forEach(b => b.onchange = () => navSet(n => { n[+b.dataset.non].on = b.checked; }, false));
  ctl.querySelectorAll('[data-nm]').forEach(b => b.onchange = () => navSet(n => { n[+b.dataset.nm].mobile = b.checked; }, false));
  ctl.querySelectorAll('[data-na]').forEach(b => b.onchange = () => navSet(n => { n[+b.dataset.na].adm = b.checked; }, false));
  const move = (i, j) => navSet(n => { if (j < 0 || j >= n.length) return; const [x] = n.splice(i, 1); n.splice(j, 0, x); });
  ctl.querySelectorAll('[data-up]').forEach(b => b.onclick = () => move(+b.dataset.up, +b.dataset.up - 1));
  ctl.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => move(+b.dataset.dn, +b.dataset.dn + 1));
  ctl.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (S.cur.nav.length > 1) navSet(n => { n.splice(+b.dataset.del, 1); }); });
  const add = ctl.querySelector('#deNavAdd'); if (add) add.onclick = () => navSet(n => { n.push({ id: 'n' + Date.now().toString(36), label: 'Nouvel élément', icon: 'star', href: '', on: true, mobile: false, adm: false }); });
  let from = null;
  ctl.querySelectorAll('.de-ni').forEach(row => {
    row.addEventListener('dragstart', e => { from = +row.dataset.i; row.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(from)); });
    row.addEventListener('dragend', () => row.classList.remove('drag'));
    row.addEventListener('dragover', e => { e.preventDefault(); row.classList.add('over'); });
    row.addEventListener('dragleave', () => row.classList.remove('over'));
    row.addEventListener('drop', e => { e.preventDefault(); row.classList.remove('over'); const to = +row.dataset.i; if (from !== null && from !== to) move(from, to); from = null; });
  });
  // profile picture: opens the simulator's own photo editor (per model) inside the preview
  const ph = ctl.querySelector('#dePhoto');
  if (ph) ph.onclick = () => { const id = ctl.querySelector('#deModel').value; S.frame.src = `/earnings-test?preview=1&model=${encodeURIComponent(id)}`;
    S.frame.onload = () => { setTimeout(() => { send(); try { S.frame.contentWindow.postMessage({ type: 'dash-scroll', id: 'pp' }, location.origin); } catch (e) {} }, 1200); };
    status('photo : utilise « Choisir une photo » dans l\'aperçu'); };
}

/* ---------- database ---------- */
async function load(id) {
  if (!id) { S.id = null; S.name = 'Mon design'; S.cur = validate(DEFAULT); }
  else { const d = S.designs.find(x => x.id === id); S.id = d.id; S.name = d.name; S.cur = validate(d.config); }
  S.saved = JSON.stringify(S.cur); S.undo = []; S.redo = [];
  S.root.querySelector('#deName').value = S.name; send(); controls(); status('preset chargé');
}
async function refreshList(msg) {
  const { data } = await S.sb.from('dash_designs').select('id,name,config,updated_at').order('updated_at', { ascending: false });
  S.designs = data || [];
  S.root.querySelector('#dePick').innerHTML = `<option value="">— Design actuel (par défaut) —</option>` + S.designs.map(d => `<option value="${d.id}" ${d.id === S.id ? 'selected' : ''}>${esc(d.name)}${d.id === S.activeId ? ' ✓ appliqué' : ''}</option>`).join('');
  status(msg);
}
async function save() {
  if (!S.id) return saveNew(false);
  const cfg = validate(S.cur), now = new Date().toISOString();
  const { error } = await S.sb.from('dash_designs').update({ name: S.name, config: cfg, updated_at: now, updated_by: S.me.id }).eq('id', S.id);
  if (error) return status('erreur : ' + error.message);
  await S.sb.from('dash_design_versions').insert({ design_id: S.id, config: cfg, note: 'Enregistré', created_by: S.me.id });
  S.saved = JSON.stringify(S.cur);
  await refreshList(S.id === S.activeId ? 'enregistré · déjà en ligne sur /earnings-test' : 'enregistré');
}
async function saveNew(dup) {
  let name = S.name; if (dup || S.designs.some(d => d.name === name)) name = name + (dup ? ' (copie)' : ' 2');
  const cfg = validate(S.cur);
  const { data, error } = await S.sb.from('dash_designs').insert({ name, config: cfg, updated_by: S.me.id }).select('id').single();
  if (error) return status('erreur : ' + error.message);
  await S.sb.from('dash_design_versions').insert({ design_id: data.id, config: cfg, note: dup ? 'Dupliqué' : 'Créé', created_by: S.me.id });
  S.id = data.id; S.name = name; S.saved = JSON.stringify(S.cur); S.root.querySelector('#deName').value = name;
  await refreshList(dup ? 'preset dupliqué' : 'nouveau preset enregistré');
}
async function versions() {
  if (!S.id) return status('enregistre d\'abord ce design pour avoir des versions');
  const { data, error } = await S.sb.from('dash_design_versions').select('id,note,created_at,config').eq('design_id', S.id).order('created_at', { ascending: false }).limit(60);
  if (error) return status('erreur : ' + error.message);
  const ov = document.createElement('div'); ov.className = 'de-ov';
  ov.innerHTML = `<div class="bx"><div style="display:flex;justify-content:space-between;align-items:center"><b>🕘 Versions · ${esc(S.name)}</b><button class="de-b" data-x>✕</button></div>
    ${(data || []).map((x, i) => `<div class="vr"><span>${new Date(x.created_at).toLocaleString('fr-CA', { dateStyle: 'medium', timeStyle: 'short' })} · ${esc(x.note || '')}${i === 0 ? ' (dernière)' : ''}</span><button class="de-b" data-v="${x.id}">Restaurer</button></div>`).join('') || '<p class="de-note">Aucune version.</p>'}
    <p class="de-note" style="margin-top:10px">Restaurer charge la version dans l'éditeur. Clique ensuite « Enregistrer » pour la garder.</p></div>`;
  document.body.appendChild(ov);
  ov.onclick = e => { if (e.target === ov || e.target.closest('[data-x]')) ov.remove(); };
  ov.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const x = data.find(y => String(y.id) === b.dataset.v); setAll(x.config, 'version restaurée, pas encore enregistrée'); ov.remove(); });
}
async function publish() {
  if (!S.id || dirty()) return status('enregistre le design avant de l\'appliquer');
  if (!confirm(`Appliquer « ${S.name} » à /earnings-test pour tout le monde? (/earnings ne change pas)`)) return;
  const { error } = await S.sb.from('dash_settings').upsert({ key: 'test_active', value: { id: S.id }, updated_at: new Date().toISOString() });
  if (error) return status('erreur : ' + error.message);
  await S.sb.from('dash_design_versions').insert({ design_id: S.id, config: validate(S.cur), note: 'Appliqué à /earnings-test', created_by: S.me.id });
  S.activeId = S.id; await refreshList('appliqué à /earnings-test');
}
async function unpublish() {
  if (!S.activeId) return status('/earnings-test a déjà le look d\'origine');
  if (!confirm('Remettre /earnings-test au look d\'origine?')) return;
  const { error } = await S.sb.from('dash_settings').upsert({ key: 'test_active', value: null, updated_at: new Date().toISOString() });
  if (error) return status('erreur : ' + error.message);
  S.activeId = null; await refreshList('/earnings-test est revenu au look d\'origine');
}
