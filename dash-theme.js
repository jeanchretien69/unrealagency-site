// 🎨 Visual design layer for the earnings simulator (/earnings-test).
// Purely visual: colors, fonts, sizes, navigation. It never touches the financial calculations.
// Shared by earnings-test.html (applies a design) and dash-editor.js (the editor in /members).
// DEFAULT = the current built-in look, value for value. With no design applied, the page uses its own CSS untouched.

export const FONTS = ['Roboto', 'Arial', 'Helvetica', 'system-ui', 'Georgia', 'Verdana', 'Trebuchet MS', 'Courier New'];
export const WEIGHTS = [300, 400, 500, 700];
export const ALIGNS = ['left', 'center', 'right'];

// icons for the left navigation (stroke paths, 24×24)
export const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  chat: '<path d="M4 5h16v11H9.5L4 20z"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 16-5-5-8 8"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M12 13v3.2h2.4"/>',
  bars: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  chart: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="m6.5 15 4-4 3 3 4.5-5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1-4 4.5-6 8-6s7 2 8 6"/>',
  dollar: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-1-1.5-1.5-2.8-1.5-1.6 0-2.7.8-2.7 2s1 1.7 2.7 2.1c1.8.4 2.9 1 2.9 2.3s-1.2 2.1-2.9 2.1c-1.4 0-2.5-.6-3-1.6M12 6v1.7M12 16.2V18"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.7-4.4 4 1.2 5.9L12 16.6l-5.3 2.9 1.2-5.9-4.4-4 5.9-.7z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5M4.5 10v8M9 10v8M15 10v8M19.5 10v8M3 20h18"/>',
};
export const ICON_NAMES = { home: 'Maison', bell: 'Cloche', chat: 'Message', grid: 'Grille', image: 'Image', calendar: 'Calendrier', bars: 'Barres', chart: 'Graphique', user: 'Profil', dollar: 'Dollar', star: 'Étoile', gear: 'Réglages', sliders: 'Curseurs', book: 'Livre', heart: 'Cœur', bank: 'Banque' };

// where a navigation item may point: only Unreal Agency features (no outside links)
export const DEST = {
  '': 'Pas encore disponible (grisé)',
  '/': 'Accueil (unrealagency.ai)',
  '#stats': 'Statements (cette page)',
  '#chart': 'Statistiques (graphique)',
  '#sim': 'Simulation (en bas)',
  '/members': 'Espace membres',
  '/members#aimsgs': 'Membres · AI messages',
  '/members#photos': 'Membres · Photos',
  '/members#mega': 'Membres · Mega',
  '/members#team': 'Membres · Team to-do',
  '/members#docs': 'Membres · Docs & scripts',
  '/members#personas': 'Membres · Personas',
  '/members#todo': 'Membres · To-do & Plan',
};

export const DEFAULT = {
  v: 1,
  colors: {
    pageBg: '#111113', sidebarBg: '#111113', cardBg: '#111113', balanceHeadBg: '#101E26',
    text1: '#F4F5F6', text2: '#778492', border: '#2B2E33', divider: '#27292D', icon: '#778492',
    accent: '#149EEC', btnBg: '#393C40', btnText: '#777777',
    chartPurple: '#382C4D', chartBlue: '#1E80F0', chartGrid: '#1C1C20',
    topBg: '#122832', topBorder: '#294653', star: '#FFA500',
    msgBg: '#161618', msgBorder: '#36363A', tipBg: '#161618', tipBorder: '#36363A',
    navActive: '#F4F5F6', avatarBg: '#E2367F', sbId: '#D98CB0',
  },
  type: {
    header:    { family: 'Roboto', size: 18, weight: 500, color: '#F4F5F6', ls: 0, lh: 20, align: 'left' },
    section:   { family: 'Roboto', size: 14, weight: 500, color: '#778492', ls: 0, lh: 16, align: 'left' },
    balLabel:  { family: 'Roboto', size: 14, weight: 500, color: '#F4F5F6', ls: 0, lh: 16, align: 'left' },
    balAmount: { family: 'Roboto', size: 18, weight: 500, color: '#F4F5F6', ls: 0, lh: 20, align: 'right' },
    pendLabel: { family: 'Roboto', size: 16, weight: 500, color: '#778492', ls: 0, lh: 18, align: 'left' },
    sideNav:   { family: 'Roboto', size: 18, weight: 500, color: '#8A97A5', ls: 0, lh: 20, align: 'left' },
    menu:      { family: 'Roboto', size: 16, weight: 500, color: '#778492', ls: 0, lh: 18, align: 'left' },
    monthCard: { family: 'Roboto', size: 16, weight: 400, color: '#F4F5F6', ls: 0, lh: 18, align: 'left' },
    rows:      { family: 'Roboto', size: 14, weight: 400, color: '#778492', ls: 0, lh: 16, align: 'left' },
    button:    { family: 'Roboto', size: 14, weight: 500, color: '#777777', ls: 0, lh: 16, align: 'center' },
    chart:     { family: 'Roboto', size: 11, weight: 400, color: '#778492', ls: 0, lh: 13, align: 'left' },
    tooltip:   { family: 'Roboto', size: 11, weight: 400, color: '#F4F5F6', ls: 0, lh: 15, align: 'left' },
    date:      { family: 'Roboto', size: 14, weight: 400, color: '#778492', ls: 0, lh: 16, align: 'center' },
    topCard:   { family: 'Roboto', size: 12, weight: 500, color: '#F4F5F6', ls: 0, lh: 16, align: 'left' },
    msgbar:    { family: 'Roboto', size: 14, weight: 500, color: '#F4F5F6', ls: 0, lh: 16, align: 'left' },
  },
  layout: { sidebarW: 254, maxW: 1180, headerH: 54, leftColW: 301, colGap: 32, padT: 17, padL: 16, padR: 25, radius: 6, borderW: 1, cardGap: 12, iconSize: 16 },
  comp: {
    header: { showBack: true, showHelp: true },
    avatar: { show: true, size: 40, shape: 'round' },
    sidebar: { itemH: 56, iconSize: 24, gap: 24 },
    topc: { show: true, h: 52 },
    bal: { headH: 52, pendH: 55, wdW: 190, wdH: 36, wdRadius: 18 },
    stats: { itemH: 60 },
    chart: { h: 191, lineW: 2 },
    tooltip: { w: 170, radius: 6 },
    date: { h: 48, radius: 24 },
    months: { h: 51 },
    msgbar: { show: true, side: 'right', w: 370, h: 54, offsetX: 32, bottom: 6 },
    footer: { radius: 6, pad: 20 },
  },
  nav: [
    { id: 'home', label: 'Home', icon: 'home', href: '/', on: true, mobile: true, adm: false },
    { id: 'notif', label: 'Notifications', icon: 'bell', href: '', on: true, mobile: false, adm: false },
    { id: 'msgs', label: 'Messages', icon: 'chat', href: '/members#aimsgs', on: true, mobile: false, adm: true },
    { id: 'content', label: 'Content', icon: 'grid', href: '/members#photos', on: true, mobile: false, adm: true },
    { id: 'media', label: 'Media library', icon: 'image', href: '/members#mega', on: true, mobile: false, adm: true },
    { id: 'sched', label: 'Scheduled content', icon: 'calendar', href: '/members#team', on: true, mobile: false, adm: true },
    { id: 'stmt', label: 'Statements', icon: 'bars', href: '#stats', on: true, mobile: true, adm: false },
    { id: 'stats', label: 'Statistics', icon: 'chart', href: '#chart', on: true, mobile: true, adm: false },
    { id: 'profile', label: 'Profile', icon: 'user', href: '/members', on: true, mobile: false, adm: false },
  ],
};

/* ---------- the editor's controls: [key, label, kind, min, max, step] ---------- */
export const COLOR_FIELDS = [
  ['pageBg', 'Fond de page'], ['sidebarBg', 'Fond de la barre latérale'], ['cardBg', 'Fond des cartes'], ['balanceHeadBg', 'Fond « Current balance »'],
  ['text1', 'Texte principal'], ['text2', 'Texte secondaire'], ['border', 'Bordures'], ['divider', 'Lignes de séparation'], ['icon', 'Icônes'],
  ['accent', 'Accent (date, ligne du total)'], ['btnBg', 'Bouton · fond'], ['btnText', 'Bouton · texte'],
  ['chartPurple', 'Graphique · ligne totale'], ['chartBlue', 'Graphique · ligne abonnements'], ['chartGrid', 'Graphique · grille'],
  ['topBg', 'Carte Top Creator · fond'], ['topBorder', 'Carte Top Creator · bordure'], ['star', 'Étoile dorée'],
  ['msgBg', 'Barre Messages · fond'], ['msgBorder', 'Barre Messages · bordure'], ['tipBg', 'Infobulle · fond'], ['tipBorder', 'Infobulle · bordure'],
  ['navActive', 'Navigation · élément actif'], ['avatarBg', 'Photo de profil · fond'], ['sbId', 'Étiquette « Simulator »'],
];
export const TYPE_PARTS = [
  ['header', 'En-tête (STATEMENTS)'], ['section', 'Titre de section'], ['balLabel', 'Solde · étiquette'], ['balAmount', 'Solde · montants'],
  ['pendLabel', 'Solde en attente · étiquette'], ['sideNav', 'Navigation latérale'], ['menu', 'Menu Earnings / Payout…'],
  ['monthCard', 'Cartes mensuelles'], ['rows', 'Lignes du détail'], ['button', 'Boutons'], ['chart', 'Étiquettes du graphique'],
  ['tooltip', 'Infobulle du graphique'], ['date', 'Sélecteur de dates'], ['topCard', 'Carte Top Creator'], ['msgbar', 'Barre Messages'],
];
export const LAYOUT_FIELDS = [
  ['sidebarW', 'Largeur de la barre latérale', 180, 360, 1], ['maxW', 'Largeur max du contenu', 900, 1800, 10], ['headerH', 'Hauteur de l\'en-tête', 40, 90, 1],
  ['leftColW', 'Largeur de la colonne solde', 240, 420, 1], ['colGap', 'Espace entre colonnes', 8, 64, 1],
  ['padT', 'Marge du haut', 0, 60, 1], ['padL', 'Marge de gauche', 0, 60, 1], ['padR', 'Marge de droite', 0, 60, 1],
  ['radius', 'Arrondi des cartes', 0, 24, 1], ['borderW', 'Épaisseur des bordures', 0, 4, 1], ['cardGap', 'Espace entre cartes', 0, 40, 1], ['iconSize', 'Taille des petites icônes', 10, 28, 1],
];
// component sections: [section, title, fields: [key, label, kind, min, max, step | options]]
export const COMP_SECTIONS = [
  ['header', 'En-tête', [['showBack', 'Flèche retour', 'bool'], ['showHelp', 'Icône d\'aide', 'bool']]],
  ['avatar', 'Photo de profil', [['show', 'Afficher', 'bool'], ['size', 'Taille', 'px', 24, 80, 1], ['shape', 'Forme', 'sel', ['round', 'rounded', 'square']]]],
  ['sidebar', 'Navigation latérale', [['itemH', 'Hauteur des éléments', 36, 72, 1], ['iconSize', 'Taille des icônes', 16, 32, 1], ['gap', 'Espace icône / texte', 6, 40, 1]].map(f => [f[0], f[1], 'px', f[2], f[3], f[4]])],
  ['topc', 'Cible Top Creator (hypothétique)', [['show', 'Afficher', 'bool'], ['h', 'Hauteur', 'px', 36, 80, 1]]],
  ['bal', 'Carte du solde (simulé)', [['headH', 'Hauteur « Current balance »', 'px', 40, 80, 1], ['pendH', 'Hauteur « Pending »', 'px', 40, 80, 1], ['wdW', 'Bouton retrait · largeur', 'px', 120, 280, 1], ['wdH', 'Bouton retrait · hauteur', 'px', 28, 56, 1], ['wdRadius', 'Bouton retrait · arrondi', 'px', 0, 28, 1]]],
  ['stats', 'Menu Earnings statistics', [['itemH', 'Hauteur des éléments', 'px', 40, 80, 1]]],
  ['chart', 'Graphique', [['h', 'Hauteur', 'px', 140, 320, 1], ['lineW', 'Épaisseur des lignes', 'px', 1, 5, 0.5]]],
  ['tooltip', 'Infobulle du graphique', [['w', 'Largeur', 'px', 140, 260, 1], ['radius', 'Arrondi', 'px', 0, 16, 1]]],
  ['date', 'Sélecteur de dates', [['h', 'Hauteur', 'px', 36, 64, 1], ['radius', 'Arrondi', 'px', 0, 32, 1]]],
  ['months', 'Cartes mensuelles', [['h', 'Hauteur', 'px', 40, 72, 1]]],
  ['msgbar', 'Barre Messages', [['show', 'Afficher', 'bool'], ['side', 'Côté', 'sel', ['right', 'left']], ['w', 'Largeur', 'px', 220, 480, 1], ['h', 'Hauteur', 'px', 40, 72, 1], ['offsetX', 'Distance du bord', 'px', 0, 120, 1], ['bottom', 'Distance du bas', 'px', 0, 60, 1]]],
  ['footer', 'Pied de page (simulateur)', [['radius', 'Arrondi', 'px', 0, 24, 1], ['pad', 'Marge intérieure', 'px', 8, 40, 1]]],
];
const TYPE_LIMITS = { size: [8, 40], ls: [-2, 4], lh: [8, 48] };

/* ---------- validation: anything odd falls back to the default, so a layout can't break ---------- */
const clone = o => JSON.parse(JSON.stringify(o));
const isHex = s => typeof s === 'string' && /^#[0-9a-fA-F]{6}$/.test(s);
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
export function validate(input) {
  const c = input && typeof input === 'object' ? input : {}, out = clone(DEFAULT);
  for (const k in out.colors) if (isHex(c.colors?.[k])) out.colors[k] = c.colors[k].toUpperCase();
  for (const p in out.type) {
    const s = c.type?.[p] || {}, d = out.type[p];
    if (FONTS.includes(s.family)) d.family = s.family;
    d.size = num(s.size, ...TYPE_LIMITS.size, d.size); d.ls = num(s.ls, ...TYPE_LIMITS.ls, d.ls); d.lh = num(s.lh, ...TYPE_LIMITS.lh, d.lh);
    if (WEIGHTS.includes(Number(s.weight))) d.weight = Number(s.weight);
    if (isHex(s.color)) d.color = s.color.toUpperCase();
    if (ALIGNS.includes(s.align)) d.align = s.align;
  }
  for (const [k, , lo, hi] of LAYOUT_FIELDS) out.layout[k] = num(c.layout?.[k], lo, hi, out.layout[k]);
  for (const [sec, , fields] of COMP_SECTIONS) for (const [k, , kind, a, b] of fields) {
    const v = c.comp?.[sec]?.[k], d = out.comp[sec];
    if (kind === 'bool') { if (typeof v === 'boolean') d[k] = v; }
    else if (kind === 'sel') { if (a.includes(v)) d[k] = v; }
    else d[k] = num(v, a, b, d[k]);
  }
  if (Array.isArray(c.nav)) {
    const seen = new Set();
    const nav = c.nav.slice(0, 14).map((it, i) => ({
      id: String(it?.id || 'n' + i).replace(/[^\w-]/g, '').slice(0, 24) || 'n' + i,
      label: String(it?.label ?? '').replace(/[<>]/g, '').trim().slice(0, 24) || 'Item',
      icon: ICONS[it?.icon] ? it.icon : 'grid',
      href: Object.prototype.hasOwnProperty.call(DEST, it?.href) ? it.href : '',
      on: it?.on !== false, mobile: !!it?.mobile, adm: !!it?.adm,
    })).filter(it => !seen.has(it.id) && seen.add(it.id));
    if (nav.length) out.nav = nav;
  }
  return out;
}

/* ---------- design → CSS (layout rules sit in the same breakpoints as the page, so phones keep their layout) ---------- */
const lum = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const fam = f => f === 'Roboto' ? "'Roboto',Arial,sans-serif" : `'${f}',Arial,sans-serif`;
const font = t => `font-family:${fam(t.family)};font-size:${t.size}px;font-weight:${t.weight};color:${t.color};letter-spacing:${t.ls}px;line-height:${t.lh}px;text-align:${t.align}`;
const just = a => ({ left: 'flex-start', center: 'center', right: 'flex-end' })[a];
export function buildCss(input) {
  const d = validate(input), C = d.colors, T = d.type, L = d.layout, K = d.comp;
  const shape = { round: '50%', rounded: '10px', square: '0' }[K.avatar.shape];
  // the simulation disclosures always stay readable, whatever the background
  const capColor = contrast('#778492', C.pageBg) >= 3 ? '#778492' : (lum(C.pageBg) > .4 ? '#3A3F45' : '#C9CED4');
  return `
:root{--background:${C.pageBg};--balance-background:${C.balanceHeadBg};--text-primary:${C.text1};--text-secondary:${C.text2};--border:${C.border};--divider:${C.divider};--chart-grid:${C.chartGrid};--accent-blue:${C.accent};--chart-blue:${C.chartBlue};--chart-purple:${C.chartPurple};--disabled-button:${C.btnBg};--disabled-text:${C.btnText};--pink2:${C.avatarBg}}
.sb{background:${C.sidebarBg};border-right-width:${L.borderW}px}
.box,.bal,.range,.other{border-width:${L.borderW}px}
.box{background:${C.cardBg};border-radius:${L.radius}px}
.bal,.topc,.other{border-radius:${L.radius}px}
.hdr{height:${L.headerH}px;border-bottom-width:${L.borderW}px}
.hdr .back{display:${K.header.showBack ? 'flex' : 'none'}}.hdr .help{display:${K.header.showHelp ? 'flex' : 'none'}}
.hdr h1{${font(T.header)};flex:1}
.sth h2{${font(T.section)}}
.bal .bh{${font(T.balLabel)};height:${K.bal.headH}px}
.bal .bh .v,.bal .pend .v{${font(T.balAmount)}}
.bal .pend{height:${K.bal.pendH}px}
.bal .pend .l{${font(T.pendLabel)}}
.bal svg,.box .bt svg,.bal .pend .l svg{width:${L.iconSize}px;height:${L.iconSize}px;color:${C.icon}}
.bal .wd button{${font(T.button)};width:${K.bal.wdW}px;height:${K.bal.wdH}px;border-radius:${K.bal.wdRadius}px;background:${C.btnBg}}
.sb a.it{${font(T.sideNav)}}.sb a.it.on,.sb a.it:hover{color:${C.navActive}}.sb a.it.off:hover{color:${T.sideNav.color}}
${K.avatar.show ? '' : '.sb .av{display:none!important}'}
.sb .av{width:${K.avatar.size}px;height:${K.avatar.size}px;border-radius:${shape};background:${C.avatarBg}}
.sb-id{color:${C.sbId}}
.menu a{${font(T.menu)};height:${K.stats.itemH}px;border-bottom-width:${L.borderW}px}.menu a.on{color:${C.text1}}
.box .bt{${font(T.monthCard)};height:${K.months.h}px}.all .bt{height:${K.months.h + 1}px;font-weight:${Math.min(700, T.monthCard.weight + 100)}}
.rows .rw{${font(T.rows)}}
#chartSvg text{font-family:${fam(T.chart.family)};font-size:${T.chart.size}px;font-weight:${T.chart.weight};fill:${T.chart.color};letter-spacing:${T.chart.ls}px}
#chartSvg path[stroke]{stroke-width:${K.chart.lineW}px}
.chart svg{height:${K.chart.h}px}
.ctip{${font(T.tooltip)};width:${K.tooltip.w}px;border-radius:${K.tooltip.radius}px;background:${C.tipBg};border-color:${C.tipBorder}}
.range{height:${K.date.h}px;border-radius:${K.date.radius}px}
.range .t,.range select{font-family:${fam(T.date.family)};font-size:${T.date.size}px;letter-spacing:${T.date.ls}px}.range .t{color:${T.date.color};font-weight:${T.date.weight};justify-content:${just(T.date.align)}}
.topc{${font(T.topCard)};height:${K.topc.h}px;background:${C.topBg};border-color:${C.topBorder};justify-content:${just(T.topCard.align)}}
.topc svg{fill:${C.star}}
${K.topc.show ? '' : '.topc{display:none}'}
.msgbar{${font(T.msgbar)};width:${K.msgbar.w}px;height:${K.msgbar.h}px;bottom:${K.msgbar.bottom}px;${K.msgbar.side === 'left' ? `left:${K.msgbar.offsetX}px;right:auto` : `right:${K.msgbar.offsetX}px;left:auto`};background:${C.msgBg};border-color:${C.msgBorder};justify-content:${just(T.msgbar.align)}}
${K.msgbar.show ? '' : '.msgbar{display:none}'}
.sim{border-radius:${K.footer.radius}px;padding:${K.footer.pad}px ${K.footer.pad}px ${Math.max(8, K.footer.pad - 4)}px;border-width:${L.borderW}px}
@media (min-width:1101px){
  .shell{grid-template-columns:${L.sidebarW}px minmax(0,1fr);max-width:${L.maxW}px}
  .sb a.it{height:${K.sidebar.itemH}px;gap:${K.sidebar.gap}px;justify-content:${just(T.sideNav.align)}}
  .sb a.it svg{width:${K.sidebar.iconSize}px;height:${K.sidebar.iconSize}px}
}
@media (min-width:901px){
  .cols{grid-template-columns:${L.leftColW}px minmax(0,1fr);column-gap:${L.colGap}px;padding:${L.padT}px ${L.padR}px 40px ${L.padL}px}
  .menu a.on::after{width:${Math.round(L.leftColW * 191 / 301)}px}
  .box,#months .box{margin-bottom:${L.cardGap}px}.all{margin-bottom:${L.cardGap}px}
}
@media (max-width:700px){
  .rows .rw{font-size:${Math.max(8, T.rows.size - 1)}px}
  .range .t,.range select{font-size:${Math.max(8, T.date.size - 1)}px}
  .chart svg{height:${Math.round(K.chart.h * 170 / 191)}px}
  .sim{padding:16px 14px}
}
/* 🔒 simulation disclosures: always shown, never restyled by a design */
.simcap,#simWho,#simEst{display:inline!important;visibility:visible!important;opacity:1!important}
.simcap{display:block!important;font:400 12px/16px 'Roboto',Arial,sans-serif!important;color:${capColor}!important;letter-spacing:0!important}
.disc{display:block!important;visibility:visible!important;opacity:1!important;font:400 13px/1.45 'Roboto',Arial,sans-serif!important}
.sb-id{visibility:visible!important;opacity:1!important}
#secTitle{visibility:visible!important;opacity:1!important}
`;
}

/* ---------- navigation: rebuild the left items (More stays as it is) ---------- */
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
export function navHtml(input) {
  const d = validate(input);
  return d.nav.filter(it => it.on).map(it => {
    const cls = ['it']; if (!it.mobile) cls.push('x'); if (!it.href) cls.push('off'); if (it.href === '#stats') cls.push('on');
    const href = it.href ? ` href="${esc(it.href)}"` : ' aria-disabled="true" title="Not available yet"';
    return `<a class="${cls.join(' ')}"${href}${it.adm ? ' data-adm' : ''} data-nav="${esc(it.id)}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[it.icon]}</svg><span>${esc(it.label)}</span></a>`;
  }).join('');
}
