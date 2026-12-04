// Notion-style editor for the Notes tab (members.html).
// Pages are stored as Markdown. This file renders Markdown to an editable page, lets you type straight in it
// (/ menu, shortcuts, toggles, tables, to-dos, drag blocks), and turns the page back into Markdown to autosave.
let L = null, TD = null;
export function ntEdSetup(libs){ L = libs; TD = makeTD(); }

const escH = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DOC = '<svg viewBox="0 0 16 16"><path d="M4 1.5h5.4L12.5 4.6V14a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V2a.5.5 0 0 1 .5-.5zM9.2 1.7v3.1h3.1M5.6 8h4.8M5.6 10.2h4.8M5.6 12.3h3" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/></svg>';

// ---------- Markdown -> HTML ----------
export function linkRow(id, title, icon){
  return `<a class="nt-link" href="#n-${escH(id)}" contenteditable="false"><span class="nt-li">${icon ? escH(icon) : DOC}</span><span class="nt-lt">${escH(title || 'Untitled')}</span></a>`;
}
export function mdToHtml(md, ctx){
  const src = String(md || '').replace(/\]\(nf:/g, '](#nf-').replace(/<aside>\n(?!\n)/g, '<aside>\n\n');
  const t = document.createElement('div');
  t.innerHTML = L.purify.sanitize(L.marked.parse(src), { ADD_TAGS: ['details', 'summary', 'aside'], ADD_ATTR: ['open'] });
  // a paragraph that is only a link to another page becomes a page row, like a Notion sub-page
  t.querySelectorAll('p').forEach(p => {
    const kids = [...p.childNodes].filter(x => !(x.nodeType === 3 && !x.textContent.trim()));
    if (kids.length !== 1 || kids[0].nodeName !== 'A') return;
    const a = kids[0], h = a.getAttribute('href') || '';
    if (!h.startsWith('#n-')) return;
    const tg = ctx && ctx.note ? ctx.note(h.slice(3)) : null;
    const w = document.createElement('div'); w.innerHTML = linkRow(h.slice(3), (tg && tg.title) || a.textContent.trim(), tg && tg.icon);
    p.replaceWith(w.firstChild);
  });
  t.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || ''; if (h.startsWith('#nf-') && !a.textContent.trim() && !a.querySelector('img')) a.textContent = '📎 ' + decodeURIComponent(h.slice(4)).split('/').pop(); });
  // toggle colors like the old Notion: gray under Team / Specific / Archive sections, blue under the others
  { let col = ''; for (const x of t.children) { if (/^H[23]$/.test(x.tagName)) col = /team|specific|archive|personal/i.test(x.textContent) ? 'nt-tg-gray' : 'nt-tg-blue'; else if (x.tagName === 'DETAILS' && col) x.classList.add(col); } }
  // no clickable web/email links: keep the text (and the address when it's different), but nothing opens a page
  t.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href') || ''; if (h.startsWith('#')) return;
    const tx = a.textContent.trim(), addr = h.replace(/^mailto:/, '');
    const same = !tx || tx === addr || tx.replace(/\/$/, '') === addr.replace(/^https?:\/\//, '').replace(/\/$/, '') || tx.replace(/\/$/, '') === addr.replace(/\/$/, '');
    if (!same && !a.querySelector('img')) a.append(' (' + addr + ')');
    a.replaceWith(...a.childNodes); });
  const h2s = [...t.children].filter(x => x.tagName === 'H2');
  h2s.forEach(h => { h.classList.add('nt-sh'); const f = h.firstChild; if (f && f.nodeType === 3) f.data = f.data.replace(/^[\s🔹🔷]+/u, ''); });
  // hub pages (mostly links under 3+ sections) get the 2-column layout of the old Notion home
  if (h2s.length >= 3) {
    let after = false, total = 0, links = 0;
    for (const x of t.children) { if (x.tagName === 'H2') { after = true; continue; } if (after) { total++; if (x.classList.contains('nt-link')) links++; } }
    if (total && links / total >= 0.6) {
      const board = document.createElement('div'); board.className = 'nt-board';
      let sec = null, started = false;
      for (const x of [...t.childNodes]) {
        if (x.tagName === 'H2') { started = true; sec = document.createElement('div'); sec.className = 'nt-sec'; board.appendChild(sec); }
        if (started) sec.appendChild(x);
      }
      t.appendChild(board);
    }
  }
  return t.innerHTML;
}

// ---------- HTML -> Markdown ----------
function makeTD(){
  const td = new L.Turndown({ headingStyle: 'atx', hr: '---', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*', strongDelimiter: '**', br: '' });
  const base = td.escape.bind(td);
  // same as the default, but leave snake_case and file_names alone
  td.escape = s => base(s).replace(/([A-Za-z0-9])\\_(?=[A-Za-z0-9])/g, '$1_');
  const href = n => n.getAttribute('href') || '';
  td.addRule('strike', { filter: ['del', 's', 'strike'], replacement: c => c.trim() ? '~~' + c + '~~' : '' });
  td.addRule('underline', { filter: ['u'], replacement: (c, n) => !c.trim() || n.querySelector('li,p,ol,ul,div,table,h1,h2,h3') ? c : '<u>' + c + '</u>' });
  td.addRule('autoLink', { filter: n => n.nodeName === 'A' && /^https?:\/\/[^\s<>()]+$/.test(href(n)) && n.textContent === href(n) && !n.querySelector('*'), replacement: (c, n) => '<' + href(n) + '>' });
  td.addRule('fileLink', { filter: n => n.nodeName === 'A' && href(n).startsWith('#nf-'), replacement: (c, n) => '[' + (c || 'file') + '](nf:' + href(n).slice(4) + ')' });
  td.addRule('img', { filter: 'img', replacement: (c, n) => {
    const k = n.getAttribute('data-nk') || ((n.getAttribute('src') || '').startsWith('#nf-') ? n.getAttribute('src').slice(4) : '');
    const alt = (n.getAttribute('alt') || '').replace(/[\[\]]/g, '');
    if (k) return '![' + alt + '](nf:' + k + ')';
    const s = n.getAttribute('src') || ''; return s && !/^(blob|data):/.test(s) ? '![' + alt + '](' + s + ')' : '';
  } });
  td.addRule('pageRow', { filter: n => n.nodeName === 'A' && n.classList.contains('nt-link'), replacement: (c, n) => {
    const t = (n.querySelector('.nt-lt') || n).textContent.trim().replace(/([\[\]\\])/g, '\\$1');
    return '\n\n[' + (t || 'Untitled') + '](' + href(n) + ')\n\n';
  } });
  td.addRule('ui', { filter: n => n.nodeType === 1 && n.hasAttribute('data-ui'), replacement: () => '' });
  td.addRule('check', { filter: n => n.nodeName === 'INPUT' && n.getAttribute('type') === 'checkbox', replacement: (c, n) => n.hasAttribute('checked') ? '[x] ' : '[ ] ' });
  td.addRule('li', { filter: 'li', replacement: (content, node) => {
    const p = node.closest('ol,ul'); let prefix = '- ';
    if (p && p.nodeName === 'OL') { const start = p.getAttribute('start'); const i = Math.max(0, [...p.querySelectorAll('li')].filter(x => x.closest('ol,ul') === p).indexOf(node)); prefix = (start ? Number(start) + i : i + 1) + '. '; }
    content = content.replace(/^\n+/, '').replace(/^(\[[ x]\])\s+/, '$1 ').replace(/\n+$/, '\n').replace(/\n/gm, '\n' + ' '.repeat(prefix.length));
    content = content.replace(/\s+$/, ''); if (/^\[[ x]\]$/.test(content)) content += ' &nbsp;';
    return prefix + content + (node.nextSibling || node.parentNode !== p ? '\n' : '');
  } });
  td.addRule('pre', { filter: n => n.nodeName === 'PRE', replacement: (c, n) => {
    const code = n.querySelector('code'); const lang = code ? ((code.className || '').match(/language-(\S+)/) || [])[1] || '' : '';
    const text = (code || n).textContent.replace(/\n$/, '');
    let fence = '```'; while (text.includes(fence)) fence += '`';
    return '\n\n' + fence + lang + '\n' + text + '\n' + fence + '\n\n';
  } });
  td.addRule('aside', { filter: 'aside', replacement: c => '\n\n<aside>\n\n' + c.trim() + '\n\n</aside>\n\n' });
  td.addRule('summary', { filter: 'summary', replacement: () => '' });
  td.addRule('details', { filter: 'details', replacement: (c, n) => {
    const s = [...n.children].find(x => x.nodeName === 'SUMMARY');
    return '\n\n<details>\n<summary>' + escH(s ? s.textContent.trim() : '') + '</summary>\n\n' + c.trim() + '\n\n</details>\n\n';
  } });
  td.addRule('table', { filter: 'table', replacement: (c, node) => {
    const rows = [...node.querySelectorAll('tr')].filter(tr => tr.closest('table') === node);
    if (!rows.length) return '';
    const cell = x => td.turndown(x.innerHTML || '').replace(/\s*\n+\s*/g, '<br>').replace(/\|/g, '\\|').trim();
    const data = rows.map(r => [...r.children].filter(x => /^T[HD]$/.test(x.nodeName)).map(cell));
    const cols = Math.max(1, ...data.map(r => r.length));
    const line = r => '| ' + Array.from({ length: cols }, (_, i) => r[i] || '').join(' | ') + ' |';
    return '\n\n' + [line(data[0]), '|' + '---|'.repeat(cols), ...data.slice(1).map(line)].join('\n') + '\n\n';
  } });
  return td;
}
export function htmlToMd(root){
  root.querySelectorAll('input[type=checkbox]').forEach(i => { if (i.checked) i.setAttribute('checked', ''); else i.removeAttribute('checked'); });
  const md = TD.turndown(root);
  return md.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
// does a page survive open -> save unchanged? returns null when it does, or what would change
export function rtCheck(md, ctx){
  const sig = d => ({
    text: d.textContent.replace(/\s+/g, ''), links: [...d.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).join('|'),
    imgs: [...d.querySelectorAll('img')].map(i => i.getAttribute('data-nk') || i.getAttribute('src')).join('|'),
    cells: d.querySelectorAll('td,th').length, li: [...d.querySelectorAll('li')].filter(x => x.textContent.trim() || x.querySelector('input,img')).length, head: [...d.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h => h.textContent.trim()).map(h => h.tagName).join(''),
    chk: [...d.querySelectorAll('input')].map(i => i.hasAttribute('checked') ? 1 : 0).join(''), pre: d.querySelectorAll('pre').length, quote: [...d.querySelectorAll('blockquote')].filter(x => x.textContent.trim()).length,
    bold: d.querySelectorAll('strong,b').length, ital: d.querySelectorAll('em,i').length, aside: d.querySelectorAll('aside').length, det: d.querySelectorAll('details').length, hr: d.querySelectorAll('hr').length,
  });
  const d1 = document.createElement('div'); d1.innerHTML = mdToHtml(md, ctx);
  const d2 = document.createElement('div'); d2.innerHTML = mdToHtml(htmlToMd(d1), ctx);
  const a = sig(d1), b = sig(d2); const bad = Object.keys(a).filter(k => a[k] !== b[k]);
  return bad.length ? bad : null;
}

// ---------- the editor ----------
const SLASH = [
  { k: 'p', t: 'Text', d: 'Just start writing', i: 'Aa', w: 'text plain paragraph texte' },
  { k: 'page', t: 'Page', d: 'A new page inside this one', i: '📄', w: 'page sub subpage' },
  { k: 'todo', t: 'To-do list', d: 'Checkboxes', i: '☑', w: 'todo to-do task check checkbox' },
  { k: 'h1', t: 'Heading 1', d: 'Big title', i: 'H1', w: 'h1 heading title titre' },
  { k: 'h2', t: 'Heading 2', d: 'Section title', i: 'H2', w: 'h2 heading section' },
  { k: 'h3', t: 'Heading 3', d: 'Small title', i: 'H3', w: 'h3 heading' },
  { k: 'table', t: 'Table', d: 'Rows and columns', i: '▦', w: 'table tableau grid database' },
  { k: 'ul', t: 'Bulleted list', d: 'Simple list', i: '•', w: 'bullet list liste ul' },
  { k: 'ol', t: 'Numbered list', d: '1, 2, 3', i: '1.', w: 'number numbered list ol' },
  { k: 'toggle', t: 'Toggle', d: 'Hide content inside', i: '▸', w: 'toggle collapse details' },
  { k: 'quote', t: 'Quote', d: 'Quote', i: '❝', w: 'quote citation' },
  { k: 'callout', t: 'Callout', d: 'Stand-out box', i: '💡', w: 'callout box note aside' },
  { k: 'hr', t: 'Divider', d: 'A line', i: '—', w: 'divider line hr separator' },
  { k: 'code', t: 'Code', d: 'Code or text to copy', i: '&lt;/&gt;', w: 'code snippet copy' },
  { k: 'file', t: 'Image or file', d: 'Upload from your computer', i: '🖼', w: 'image photo picture file upload video pdf' },
];
const TURN = [['p', 'Text'], ['h1', 'Heading 1'], ['h2', 'Heading 2'], ['h3', 'Heading 3'], ['ul', 'Bulleted list'], ['ol', 'Numbered list'], ['todo', 'To-do list'], ['toggle', 'Toggle'], ['quote', 'Quote'], ['callout', 'Callout'], ['code', 'Code']];

export function mountEditor(o){
  const body = o.body, root = o.root, page = o.page;
  const el = (tag, cls, html) => { const x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; };
  const newP = () => el('p', '', '<br>');
  const off = [];
  const on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); off.push(() => t.removeEventListener(ev, fn, opt)); };

  body.innerHTML = mdToHtml(o.md, o.ctx);
  if (!body.firstElementChild) body.appendChild(newP());
  body.contentEditable = 'true'; body.spellcheck = false;
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
  const emptyCheck = () => body.classList.toggle('is-empty', body.children.length === 1 && body.firstElementChild.nodeName === 'P' && !body.textContent.trim() && !body.querySelector('img,input,hr'));
  const prep = () => {
    body.querySelectorAll('input[type=checkbox][disabled]').forEach(i => i.removeAttribute('disabled'));
    body.querySelectorAll('a.nt-link').forEach(a => a.setAttribute('contenteditable', 'false'));
    const imgs = [...body.querySelectorAll('img')].filter(i => { const s = i.getAttribute('src') || ''; if (s.startsWith('#nf-')) { i.setAttribute('data-nk', s.slice(4)); i.removeAttribute('src'); } return i.hasAttribute('data-nk') && !i.getAttribute('src'); });
    let n = 0; const next = async () => { const i = imgs[n++]; if (!i) return; try { const u = await o.blobUrl(i.getAttribute('data-nk')); if (u) i.src = u; else i.alt = '(image missing)'; } catch (e) {} next(); };
    for (let k = 0; k < 4; k++) next();
    emptyCheck();
  };
  prep();

  // ----- saving -----
  let dirty = false, timer = null, chain = Promise.resolve(), dead = false;
  const save = () => {
    clearTimeout(timer); if (!dirty) return chain;
    dirty = false; let md; try { md = htmlToMd(body); } catch (e) { dirty = true; o.status('error'); return chain; }
    o.status('saving');
    chain = chain.then(() => o.save(md)).then(() => { if (!dirty && !dead) o.status('saved'); }, () => { dirty = true; if (!dead) o.status('error'); });
    return chain;
  };
  const mark = () => { dirty = true; o.status('typing'); clearTimeout(timer); timer = setTimeout(save, 900); emptyCheck(); snapSoon(); };

  // ----- undo / redo (page snapshots) -----
  const hist = { st: [], i: -1, t: null };
  const caretOff = () => { const s = getSelection(); if (!s.rangeCount || !body.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(body); try { r.setEnd(s.focusNode, s.focusOffset); } catch (e) { return null; } return r.toString().length; };
  const place = (node, offset) => { const s = getSelection(), r = document.createRange(); try { r.setStart(node, offset); } catch (e) { r.selectNodeContents(node); r.collapse(false); } r.collapse(true); s.removeAllRanges(); s.addRange(r); };
  const caretEnd = node => { const s = getSelection(), r = document.createRange(); r.selectNodeContents(node); r.collapse(false); const l = node.lastChild; if (l && l.nodeName === 'BR') { r.setStartBefore(l); r.collapse(true); } s.removeAllRanges(); s.addRange(r); };
  const caretStart = node => { const s = getSelection(), r = document.createRange(); r.selectNodeContents(node); r.collapse(true); s.removeAllRanges(); s.addRange(r); };
  const setCaretOff = n => { if (n == null) return; const w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT); let t, left = n; while ((t = w.nextNode())) { if (left <= t.length) return place(t, left); left -= t.length; } caretEnd(body); };
  const snap = () => {
    clearTimeout(hist.t);
    body.querySelectorAll('input[type=checkbox]').forEach(i => { if (i.checked) i.setAttribute('checked', ''); else i.removeAttribute('checked'); });
    const html = body.innerHTML; if (hist.st[hist.i] && hist.st[hist.i].html === html) return;
    hist.st.length = hist.i + 1; hist.st.push({ html, c: caretOff() });
    let size = hist.st.reduce((a, s) => a + s.html.length, 0);
    while (hist.st.length > 2 && (hist.st.length > 80 || size > 12e6)) size -= hist.st.shift().html.length;
    hist.i = hist.st.length - 1;
  };
  const snapSoon = () => { clearTimeout(hist.t); hist.t = setTimeout(snap, 350); };
  const restore = i => { const s = hist.st[i]; if (!s) return; hist.i = i; body.innerHTML = s.html; prep(); hideAll(); body.focus(); setCaretOff(s.c); dirty = true; o.status('typing'); clearTimeout(timer); timer = setTimeout(save, 900); };
  const undo = () => { snap(); if (hist.i > 0) restore(hist.i - 1); };
  const redo = () => { if (hist.i < hist.st.length - 1) restore(hist.i + 1); };
  snap();

  // ----- where am I -----
  const BLOCKS = 'P,H1,H2,H3,H4,H5,H6,LI,BLOCKQUOTE,SUMMARY,TD,TH,PRE,DIV,ASIDE,DETAILS';
  const inner = node => { let x = node && (node.nodeType === 1 ? node : node.parentElement); while (x && x !== body && !x.matches(BLOCKS)) x = x.parentElement; return x && x !== body ? x : null; };
  const isBox = x => x === body || (x.classList && (x.classList.contains('nt-sec') || x.classList.contains('nt-board')));
  const top = node => { let x = node && (node.nodeType === 1 ? node : node.parentElement); if (!x || !body.contains(x) || x === body) return null; while (x.parentElement && !isBox(x.parentElement)) x = x.parentElement; return x.classList.contains('nt-sec') || x.classList.contains('nt-board') ? null : x; };
  const cur = () => { const s = getSelection(); return s.rangeCount && body.contains(s.anchorNode) ? inner(s.anchorNode) : null; };
  const atStart = b => { const s = getSelection(); if (!s.isCollapsed || !b) return false; const r = document.createRange(); r.selectNodeContents(b); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString() === '' && !r.cloneContents().querySelector('img,input,br+*'); };
  const isBlank = b => !b.textContent.trim() && !b.querySelector('img,input[type=checkbox],hr,table,a.nt-link');
  const cb = () => { const i = document.createElement('input'); i.type = 'checkbox'; return i; };
  const mergeLists = l => { if (!l || !/^[UO]L$/.test(l.nodeName)) return; const p = l.previousElementSibling, n = l.nextElementSibling; if (n && n.nodeName === l.nodeName) { while (n.firstChild) l.appendChild(n.firstChild); n.remove(); } if (p && p.nodeName === l.nodeName) { while (l.firstChild) p.appendChild(l.firstChild); l.remove(); } };
  const liftLi = li => {
    const list = li.parentNode, p = document.createElement('p'), nested = [];
    [...li.childNodes].forEach(c => { if (c.nodeName === 'INPUT') return c.remove(); if (/^[UO]L$/.test(c.nodeName)) return nested.push(c); if (c.nodeName === 'P') { while (c.firstChild) p.appendChild(c.firstChild); return; } p.appendChild(c); });
    if (!p.firstChild) p.appendChild(document.createElement('br'));
    const after = document.createElement(list.nodeName); while (li.nextSibling) after.appendChild(li.nextSibling);
    list.after(p); let last = p; nested.forEach(n => { last.after(n); last = n; }); if (after.firstChild) last.after(after);
    li.remove(); if (!list.firstChild) list.remove(); return p;
  };
  // turn a block into another kind of block; returns the element to put the caret in
  const turnInto = (b, kind) => {
    if (!b) return null;
    if (b.nodeName === 'LI') {
      const list = b.parentNode, has = b.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]');
      if (kind === 'todo') { if (!has) b.prepend(cb()); return b; }
      if (kind === 'ul' || kind === 'ol') { if (has) has.remove(); if (list.nodeName.toLowerCase() !== kind) { const n = document.createElement(kind); while (list.firstChild) n.appendChild(list.firstChild); list.replaceWith(n); mergeLists(n); } return b; }
      b = liftLi(b); if (kind === 'p') return b;
    }
    if (b.nodeName === 'SUMMARY' || b.nodeName === 'TD' || b.nodeName === 'TH') return b;
    if (b.nodeName === 'BLOCKQUOTE' || b.nodeName === 'ASIDE') { const p = document.createElement('p'); [...b.childNodes].forEach(c => { if (c.nodeName === 'P') { if (p.firstChild) p.appendChild(document.createElement('br')); while (c.firstChild) p.appendChild(c.firstChild); } else p.appendChild(c); }); b.replaceWith(p); b = p; }
    if (b.nodeName === 'PRE') { const p = document.createElement('p'); p.textContent = b.textContent; b.replaceWith(p); b = p; }
    const take = into => { while (b.firstChild) into.appendChild(b.firstChild); if (!into.textContent && !into.querySelector('br,img,input')) into.appendChild(document.createElement('br')); return into; };
    let n, focus;
    if (/^(p|h1|h2|h3)$/.test(kind)) { n = focus = take(document.createElement(kind)); }
    else if (kind === 'ul' || kind === 'ol' || kind === 'todo') { n = document.createElement(kind === 'ol' ? 'ol' : 'ul'); focus = take(document.createElement('li')); if (kind === 'todo') focus.prepend(cb()); n.appendChild(focus); }
    else if (kind === 'toggle') { n = document.createElement('details'); n.open = true; focus = take(document.createElement('summary')); n.append(focus, newP()); }
    else if (kind === 'quote') { n = document.createElement('blockquote'); focus = take(document.createElement('p')); n.appendChild(focus); }
    else if (kind === 'callout') { n = document.createElement('aside'); focus = take(document.createElement('p')); if (!focus.textContent.trim()) focus.textContent = '💡\u00a0'; n.appendChild(focus); }
    else if (kind === 'code') { n = document.createElement('pre'); focus = document.createElement('code'); focus.textContent = b.textContent || '\n'; n.appendChild(focus); }
    else return b;
    b.replaceWith(n); if (/^[UO]L$/.test(n.nodeName)) mergeLists(n);
    if (/^(DETAILS|BLOCKQUOTE|ASIDE|PRE)$/.test(n.nodeName) && !n.nextElementSibling && isBox(n.parentNode)) n.after(newP());
    return focus;
  };
  const placeAfter = (b, node) => { // put a new block after block b (or in its place when b is an empty line)
    const anchor = b ? (b.nodeName === 'LI' ? b.closest('ul,ol') : /^(SUMMARY|TD|TH)$/.test(b.nodeName) ? top(b) : b) : null;
    if (!anchor) { body.appendChild(node); } else { anchor.after(node); if (anchor === b && isBlank(b) && /^(P|DIV)$/.test(b.nodeName)) b.remove(); }
    if (!node.nextElementSibling) node.after(newP());
  };
  const makeTable = () => { const t = el('table'); t.innerHTML = '<thead><tr><th><br></th><th><br></th><th><br></th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody>'; return t; };
  const insertFiles = async (files, b) => {
    for (const f of files) {
      o.toast('Uploading ' + f.name + '…');
      let key; try { key = await o.upload(f); } catch (e) { o.toast('Upload failed'); continue; }
      const p = document.createElement('p');
      if (/^image\//.test(f.type)) { const i = document.createElement('img'); i.setAttribute('data-nk', key); i.src = URL.createObjectURL(f); p.appendChild(i); }
      else { const a = document.createElement('a'); a.setAttribute('href', '#nf-' + key); a.textContent = '📎 ' + f.name; p.appendChild(a); }
      placeAfter(b, p); b = p; mark();
    }
    if (b && b.nextElementSibling) caretStart(b.nextElementSibling);
  };
  const pickFiles = b => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.onchange = () => insertFiles([...i.files], b); i.click(); };
  const run = async (kind, b) => {
    snap();
    if (kind === 'hr') { const h = document.createElement('hr'); placeAfter(b, h); caretStart(h.nextElementSibling); }
    else if (kind === 'table') { const t = makeTable(); placeAfter(b, t); caretStart(t.querySelector('th')); }
    else if (kind === 'file') { pickFiles(b); return; }
    else if (kind === 'page') {
      const pg = await o.createPage(); if (!pg) return;
      const w = document.createElement('div'); w.innerHTML = linkRow(pg.id, pg.title, pg.icon); placeAfter(b, w.firstChild);
      mark(); await save(); o.openPage(pg.id, true); return;
    }
    else { const f = turnInto(b, kind); if (f) (kind === 'toggle' && f.textContent.trim() ? caretEnd(f) : f.nodeName === 'CODE' ? caretStart(f) : caretEnd(f)); }
    mark(); snap();
  };

  // ----- floating bits: / menu, selection bar, block handle -----
  const coarse = () => matchMedia('(hover:none), (max-width:820px)').matches;
  const menu = el('div', 'nt-pop nt-float nt-slash'); menu.hidden = true; document.body.appendChild(menu);
  const bar = el('div', 'nt-pop nt-float nt-bar'); bar.hidden = true; document.body.appendChild(bar);
  const bm = el('div', 'nt-pop nt-float nt-bm'); bm.hidden = true; document.body.appendChild(bm);
  const tb = el('div', 'nt-float nt-mtb'); tb.hidden = true; document.body.appendChild(tb);
  // on a phone: taps on our menus must not steal the cursor from the page (the keyboard would close)
  const guard = box => { let sx = 0, sy = 0; on(box, 'touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    on(box, 'touchend', e => { const t = e.changedTouches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10 || e.target.tagName === 'INPUT') return; e.preventDefault(); const b = e.target.closest('button'); if (b && box.contains(b)) b.click(); }); };
  [menu, bar, bm, tb].forEach(guard);
  const vv = window.visualViewport;
  const kbFix = () => document.documentElement.style.setProperty('--nt-kb', (vv ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0) + 'px');
  if (vv) { on(vv, 'resize', kbFix); on(vv, 'scroll', kbFix); } kbFix();
  const hd = el('div', 'nt-hd', '<button type="button" class="nt-hd-a" title="Add a block below">+</button><button type="button" class="nt-hd-g" draggable="true" title="Drag to move · click for options">⋮⋮</button>'); hd.hidden = true; page.appendChild(hd);
  const line = el('div', 'nt-dropline'); line.hidden = true; page.appendChild(line);
  const cp = el('button', 'nt-cpy', 'Copy'); cp.type = 'button'; cp.hidden = true; page.appendChild(cp);
  [menu, bar, bm, tb].forEach(x => on(x, 'mousedown', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }));
  const fit = (box, x, y) => { box.style.left = '0px'; box.style.top = '0px'; box.hidden = false; const w = box.offsetWidth, h = box.offsetHeight; box.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px'; box.style.top = (y + h > innerHeight - 8 ? Math.max(8, y - h - 30) : y) + 'px'; };
  let slash = null;
  const hideAll = () => { menu.hidden = true; bar.hidden = true; bm.hidden = true; hd.hidden = true; cp.hidden = true; slash = null; };
  const inUi = n => !!n && [menu, bar, bm, tb].some(x => x.contains(n));
  const caretRect = () => { const s = getSelection(); if (!s.rangeCount) return null; const r = s.getRangeAt(0).cloneRange(); let rc = r.getClientRects()[0]; if (!rc) { const b = cur(); rc = b ? b.getBoundingClientRect() : null; } return rc; };
  const drawSlash = () => {
    const q = slash.q.toLowerCase(); slash.items = SLASH.filter(i => !q || i.t.toLowerCase().includes(q) || i.w.includes(q));
    if (!slash.items.length) { menu.hidden = true; slash = null; return; }
    slash.sel = Math.min(slash.sel || 0, slash.items.length - 1);
    menu.innerHTML = '<div class="nt-pop-h">Blocks</div>' + slash.items.map((i, n) => `<button type="button" data-n="${n}" class="${n === slash.sel ? 'on' : ''}"><i>${i.i}</i><span><b>${i.t}</b><small>${i.d}</small></span></button>`).join('');
    menu.querySelectorAll('button').forEach(b => b.onclick = () => pickSlash(+b.dataset.n));
    const rc = caretRect(); if (rc) fit(menu, rc.left, rc.bottom + 6);
    const onb = menu.querySelector('.on'); if (onb) onb.scrollIntoView({ block: 'nearest' });
  };
  const checkSlash = () => {
    const s = getSelection(); const n = s.anchorNode;
    if (!s.isCollapsed || !n || n.nodeType !== 3 || !body.contains(n)) { menu.hidden = true; slash = null; return; }
    const m = n.data.slice(0, s.anchorOffset).match(/(?:^|\s)\/([^\s\/]{0,20})$/);
    if (!m || (inner(n) && inner(n).nodeName === 'PRE')) { menu.hidden = true; slash = null; return; }
    slash = { node: n, start: s.anchorOffset - m[1].length - 1, q: m[1], sel: slash ? slash.sel : 0 }; drawSlash();
  };
  const pickSlash = n => {
    const it = slash && slash.items[n]; if (!it) return;
    const s = getSelection(); const end = s.anchorNode === slash.node ? s.anchorOffset : slash.node.length;
    slash.node.deleteData(slash.start, Math.max(0, end - slash.start)); place(slash.node, slash.start);
    const b = inner(slash.node); menu.hidden = true; slash = null; run(it.k, b);
  };
  // selection bar
  let linkRange = null;
  const drawBar = () => {
    bar.innerHTML = '<button type="button" data-c="bold" title="Bold"><b>B</b></button><button type="button" data-c="italic" title="Italic"><i>i</i></button><button type="button" data-c="underline" title="Underline"><u>U</u></button><button type="button" data-c="strikeThrough" title="Strikethrough"><s>S</s></button><button type="button" data-c="code" title="Code">&lt;/&gt;</button><button type="button" data-c="link" title="Link">🔗</button>';
    bar.querySelectorAll('button').forEach(b => b.onclick = () => fmt(b.dataset.c));
  };
  const fmt = c => {
    if (c === 'link') {
      const s = getSelection(); if (!s.rangeCount) return; linkRange = s.getRangeAt(0).cloneRange();
      const a = (s.anchorNode.parentElement || body).closest('a');
      bar.innerHTML = '<input type="url" placeholder="Paste a link, then Enter" value="' + escH(a && !a.classList.contains('nt-link') ? a.getAttribute('href') : '') + '"><button type="button" data-ok>OK</button>' + (a ? '<button type="button" data-rm>Remove</button>' : '');
      const inp = bar.querySelector('input'); inp.focus();
      const go = rm => { const s2 = getSelection(); s2.removeAllRanges(); s2.addRange(linkRange); let u = inp.value.trim(); if (rm || !u) document.execCommand('unlink'); else { if (!/^(https?:|mailto:|#)/.test(u)) u = 'https://' + u; document.execCommand('createLink', false, u); } bar.hidden = true; mark(); };
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } if (e.key === 'Escape') { bar.hidden = true; } };
      bar.querySelector('[data-ok]').onclick = () => go(); const rm = bar.querySelector('[data-rm]'); if (rm) rm.onclick = () => go(true);
      return;
    }
    if (c === 'code') { const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return; const r = s.getRangeAt(0); const inCode = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement).closest('code'); if (inCode && !inCode.closest('pre')) { inCode.replaceWith(...inCode.childNodes); } else { const code = document.createElement('code'); try { r.surroundContents(code); } catch (e) { code.textContent = r.toString(); r.deleteContents(); r.insertNode(code); } } mark(); return; }
    document.execCommand(c); mark();
  };
  const selBar = () => {
    if (dead) return; const s = getSelection();
    if (document.activeElement && bar.contains(document.activeElement)) return;
    if (coarse()) { bar.hidden = true; return; }
    if (!s.rangeCount || s.isCollapsed || !body.contains(s.anchorNode) || !body.contains(s.focusNode) || !s.toString().trim()) { bar.hidden = true; return; }
    const rc = s.getRangeAt(0).getBoundingClientRect(); if (!rc.width && !rc.height) { bar.hidden = true; return; }
    drawBar(); fit(bar, rc.left + rc.width / 2 - 110, rc.top - 44 < 60 ? rc.bottom + 8 : rc.top - 44);
  };
  // block handle
  let hov = null, dragB = null, lastCell = null;
  const blockAt = (x, y) => { const r = body.getBoundingClientRect(); if (y < r.top || y > r.bottom) return null; const px = Math.max(r.left + 12, Math.min(x, r.right - 12)); let t = document.elementFromPoint(px, y); if (!t || !body.contains(t)) return null; return top(t); };
  const showHd = b => { hov = b; if (!b) { hd.hidden = true; return; } const r = b.getBoundingClientRect(), pr = page.getBoundingClientRect(); hd.style.left = (r.left - pr.left - 46) + 'px'; hd.style.top = (r.top - pr.top + (/^H[1-3]$/.test(b.nodeName) ? 8 : 3)) + 'px'; hd.hidden = false; };
  const moveHd = e => {
    if (dead || dragB || !bm.hidden || matchMedia('(hover:none)').matches) return;
    if (hd.contains(e.target)) return;
    const b = blockAt(e.clientX, e.clientY); if (b) { if (b !== hov) showHd(b); } else if (!page.contains(e.target)) hd.hidden = true;
    const pre = e.target.closest && e.target.closest('.nt-body pre, .nt-body blockquote');
    if (pre && body.contains(pre)) { const r = pre.getBoundingClientRect(), pr = page.getBoundingClientRect(); cp.style.left = (r.right - pr.left - 62) + 'px'; cp.style.top = (r.top - pr.top + 5) + 'px'; cp.hidden = false; cp._t = pre; cp.textContent = 'Copy'; }
    else if (e.target !== cp) cp.hidden = true;
  };
  cp.onmousedown = e => e.preventDefault();
  cp.onclick = async () => { if (!cp._t) return; try { await navigator.clipboard.writeText(cp._t.innerText.trim()); cp.textContent = 'Copied'; } catch (e) {} };
  const cellOps = (cell, op, op2) => {
    const tr = cell.parentNode, table = cell.closest('table'), idx = [...tr.children].indexOf(cell), rows = [...table.querySelectorAll('tr')];
    if (op === 'row') { const n = document.createElement('tr'); for (let i = 0; i < tr.children.length; i++) n.appendChild(el('td', '', '<br>')); const tb = table.tBodies[0] || table.appendChild(document.createElement('tbody')); if (tr.parentNode.nodeName === 'THEAD') tb.prepend(n); else tr.after(n); caretStart(n.children[op2 === 'first' ? 0 : Math.min(idx, n.children.length - 1)]); }
    if (op === 'col') rows.forEach(r => { const c = el(r.parentNode.nodeName === 'THEAD' ? 'th' : 'td', '', '<br>'); (r.children[idx] || r.lastElementChild).after(c); });
    if (op === 'delrow') { if (rows.length > 1 && tr.parentNode.nodeName !== 'THEAD') tr.remove(); }
    if (op === 'delcol') { if (tr.children.length > 1) rows.forEach(r => r.children[idx] && r.children[idx].remove()); }
  };
  // a table -> one toggle per row (first column = toggle title, other columns inside as "Header: value")
  const tableToToggles = t => {
    const rows = [...t.querySelectorAll('tr')]; if (!rows.length) return null;
    const head = [...rows[0].children].map(c => c.textContent.trim());
    const out = document.createDocumentFragment(); let first = null;
    rows.slice(1).forEach(r => {
      const cells = [...r.children]; if (!cells.some(c => c.textContent.trim())) return;
      const d = document.createElement('details'), sm = document.createElement('summary');
      sm.innerHTML = cells[0] ? cells[0].innerHTML.replace(/<br\s*\/?>/gi, ' ') : ''; if (!sm.textContent.trim()) sm.textContent = 'Untitled';
      d.appendChild(sm);
      cells.slice(1).forEach((c, i) => { const v = c.textContent.trim(); if (!v || v === '—' || v === '-') return; const p = el('p'); const h = head[i + 1]; if (h) { const b = el('b'); b.textContent = h + ':'; p.append(b, ' '); } p.insertAdjacentHTML('beforeend', c.innerHTML); d.appendChild(p); });
      if (d.children.length === 1) d.appendChild(newP());
      out.appendChild(d); first = first || d;
    });
    t.replaceWith(out); return first;
  };
  const allToToggles = () => { const ts = [...body.querySelectorAll('table')]; if (!ts.length) { o.toast('No table on this page'); return 0; } snap(); ts.forEach(tableToToggles); mark(); snap(); save(); return ts.length; };
  const openBm = b => {
    if (!b) return; const isLink = b.matches('a.nt-link'), isTable = b.nodeName === 'TABLE';
    const cell = isTable && lastCell && b.contains(lastCell) ? lastCell : isTable ? b.querySelector('td,th') : null;
    bm.innerHTML = '<button type="button" data-a="below">＋ Add text below</button>' + (isLink ? '<button type="button" data-a="open">↗ Open page</button><button type="button" data-a="unlink">Remove from this page</button><button type="button" data-a="trash" class="red">🗑 Delete page</button>' : '<button type="button" data-a="del" class="red">🗑 Delete</button><button type="button" data-a="dup">⧉ Duplicate</button>')
      + '<button type="button" data-a="up">↑ Move up</button><button type="button" data-a="down">↓ Move down</button>'
      + (isTable ? '<div class="nt-pop-h">Table</div><button type="button" data-a="tog">▸ Turn into toggles</button><button type="button" data-a="row">+ Row below</button><button type="button" data-a="col">+ Column right</button><button type="button" data-a="delrow">− Delete row</button><button type="button" data-a="delcol">− Delete column</button>' : '')
      + (!isLink && !isTable && b.nodeName !== 'HR' ? '<div class="nt-pop-h">Turn into</div>' + TURN.map(t => `<button type="button" data-t="${t[0]}">${t[1]}</button>`).join('') : '');
    if (hd.hidden || coarse()) fit(bm, 8, innerHeight); else { const r = hd.getBoundingClientRect(); fit(bm, r.left, r.bottom + 4); }
    bm.querySelectorAll('button').forEach(x => x.onclick = async () => {
      const a = x.dataset.a, t = x.dataset.t; bm.hidden = true; snap();
      if (t) { const tgt = /^[UO]L$/.test(b.nodeName) ? b.querySelector('li') : b; const f = turnInto(tgt, t); if (f) caretEnd(f); }
      else if (a === 'below') { const p = newP(); b.after(p); body.focus(); caretStart(p); }
      else if (a === 'open') return o.openPage(b.getAttribute('href').slice(3));
      else if (a === 'trash') { if (!(await o.trashPage(b.getAttribute('href').slice(3)))) return; b.remove(); }
      else if (a === 'del' || a === 'unlink') { const n = b.nextElementSibling || b.previousElementSibling; b.remove(); if (!body.firstElementChild) body.appendChild(newP()); if (n && n.isConnected && !n.matches('a.nt-link,hr,table')) caretStart(n); }
      else if (a === 'tog') tableToToggles(b);
      else if (a === 'dup') b.after(b.cloneNode(true));
      else if (a === 'up') { if (b.previousElementSibling) b.previousElementSibling.before(b); }
      else if (a === 'down') { if (b.nextElementSibling) b.nextElementSibling.after(b); }
      else if (cell) cellOps(cell, a);
      hd.hidden = true; mark(); snap();
    });
  };
  hd.querySelector('.nt-hd-a').onclick = () => { if (!hov) return; snap(); const p = newP(); hov.after(p); caretStart(p); mark(); showHd(p); };
  const grip = hd.querySelector('.nt-hd-g');
  grip.onclick = () => openBm(hov);
  on(grip, 'dragstart', e => { if (!hov) return e.preventDefault(); dragB = hov; snap(); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ' '); e.dataTransfer.setDragImage(dragB, 0, 0); } catch (x) {} dragB.classList.add('nt-dragging'); });
  on(grip, 'dragend', () => { if (dragB) dragB.classList.remove('nt-dragging'); dragB = null; line.hidden = true; });
  let dropT = null;
  on(page, 'dragover', e => {
    if (!dragB) { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); return; }
    e.preventDefault(); const b = blockAt(e.clientX, e.clientY); if (!b || b === dragB) { line.hidden = true; dropT = null; return; }
    const r = b.getBoundingClientRect(), pr = page.getBoundingClientRect(), before = e.clientY < r.top + r.height / 2;
    dropT = { b, before }; line.style.left = (r.left - pr.left) + 'px'; line.style.width = r.width + 'px'; line.style.top = ((before ? r.top : r.bottom) - pr.top - 1) + 'px'; line.hidden = false;
  });
  on(page, 'drop', e => {
    if (dragB) { e.preventDefault(); if (dropT) { dropT.before ? dropT.b.before(dragB) : dropT.b.after(dragB); mark(); snap(); } line.hidden = true; dropT = null; return; }
    const files = e.dataTransfer ? [...e.dataTransfer.files] : []; if (!files.length) return;
    e.preventDefault(); insertFiles(files, blockAt(e.clientX, e.clientY) || body.lastElementChild);
  });

  // ----- phone toolbar (sits on top of the keyboard) -----
  tb.innerHTML = [['add', '＋', 'Add a block'], ['todo', '☑', 'To-do'], ['turn', 'Aa', 'Turn into'], ['bold', '<b>B</b>', 'Bold'], ['italic', '<i>i</i>', 'Italic'], ['link', '🔗', 'Link'], 0, ['in', '⇥', 'Indent'], ['out', '⇤', 'Outdent'], ['up', '↑', 'Move up'], ['down', '↓', 'Move down'], ['more', '⋯', 'More'], ['del', '🗑', 'Delete block'], 0, ['undo', '↶', 'Undo'], ['redo', '↷', 'Redo']]
    .map(x => x ? `<button type="button" data-a="${x[0]}" title="${x[2]}" aria-label="${x[2]}">${x[1]}</button>` : '<span class="sep"></span>').join('') + '<button type="button" data-a="done" class="done">Done</button>';
  const sheet = (title, items, pick) => { slash = null; menu.innerHTML = '<div class="nt-pop-h">' + title + '</div>' + items.map((i, n) => `<button type="button" data-n="${n}"><i>${i.i}</i><span><b>${i.t}</b><small>${i.d || ''}</small></span></button>`).join(''); menu.querySelectorAll('button').forEach(x => x.onclick = () => { menu.hidden = true; pick(items[+x.dataset.n]); }); fit(menu, 8, innerHeight); };
  const keepCaret = fn => { const s = getSelection(); const n = s.anchorNode, o2 = s.anchorOffset; fn(); if (n && n.isConnected && body.contains(n)) place(n, o2); };
  const tbAct = a => {
    const b = cur(); bm.hidden = true;
    if (a === 'done') { tb.hidden = true; menu.hidden = true; getSelection().removeAllRanges(); body.blur(); return; }
    if (a === 'undo') return undo(); if (a === 'redo') return redo();
    if (a === 'bold' || a === 'italic') return fmt(a);
    if (a === 'link') { if (getSelection().isCollapsed) return o.toast('Select some text first'); drawBar(); fit(bar, 8, innerHeight); return fmt('link'); }
    if (!b) { if (a === 'add') sheet('Add a block', SLASH, it => run(it.k, body.lastElementChild)); return; }
    const li = b.closest('li'), blk = top(b);
    if (a === 'add') return sheet('Add a block', SLASH, it => { let t = b; if (/^(p|h1|h2|h3|ul|ol|todo|toggle|quote|callout|code)$/.test(it.k) && !isBlank(b)) { t = newP(); (blk || b).after(t); caretStart(t); } run(it.k, t); });
    if (a === 'turn') return sheet('Turn into', TURN.map(t => ({ k: t[0], t: t[1], i: (SLASH.find(x => x.k === t[0]) || {}).i || '' })), it => { snap(); const f = turnInto(/^(SUMMARY|TD|TH)$/.test(b.nodeName) ? null : b, it.k); if (f) caretEnd(f); mark(); snap(); });
    if (a === 'more') return openBm(blk);
    snap();
    if (a === 'todo') { const has = li && li.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]'); if (has) { has.remove(); caretEnd(li); } else { const f = turnInto(b, 'todo'); if (f) caretEnd(f); } }
    else if (a === 'in' || a === 'out') { if (li) document.execCommand(a === 'in' ? 'indent' : 'outdent'); else return o.toast('Indent works inside a list'); }
    else if (a === 'up' || a === 'down') { const m = li && li.parentNode.children.length > 1 ? li : blk; if (!m) return; const sib = a === 'up' ? m.previousElementSibling : m.nextElementSibling; if (sib) keepCaret(() => a === 'up' ? sib.before(m) : sib.after(m)); }
    else if (a === 'del') { const m = li && li.parentNode.children.length > 1 ? li : blk; if (!m) return; const n = m.nextElementSibling || m.previousElementSibling; m.remove(); if (!body.firstElementChild) body.appendChild(newP()); const f = n && n.isConnected ? n : body.lastElementChild; if (f && !f.matches('a.nt-link,hr,table')) caretStart(f); else getSelection().removeAllRanges(); }
    mark(); snap();
  };
  tb.querySelectorAll('button').forEach(x => x.onclick = () => tbAct(x.dataset.a));
  const tbShow = () => { if (dead) return; const s = getSelection(); const inBody = s.rangeCount && body.contains(s.anchorNode) && (document.activeElement === body || body.contains(document.activeElement)); const show = coarse() && (inBody || inUi(document.activeElement));
    tb.hidden = !show; if (!show) return; kbFix();
    if (vv && inBody && s.isCollapsed) { const rc = caretRect(); const edge = vv.offsetTop + vv.height - tb.offsetHeight - 8; if (rc && rc.bottom > edge) window.scrollBy(0, rc.bottom - edge + 6); } };
  on(body, 'focusout', () => setTimeout(() => { if (!dead && document.activeElement !== body && !inUi(document.activeElement)) { tb.hidden = true; } }, 200));

  // ----- typing -----
  const shortcut = () => { // "# ", "- ", "[] ", "> ", "1. " at the start of a line
    const s = getSelection(); const n = s.anchorNode; if (!s.isCollapsed || !n || n.nodeType !== 3) return false;
    const b = inner(n); if (!b || !/^(P|DIV|LI)$/.test(b.nodeName) || !isBox(b.parentNode) && b.nodeName !== 'LI' && !/^(DETAILS|ASIDE|BLOCKQUOTE)$/.test(b.parentNode.nodeName)) return false;
    const r = document.createRange(); r.selectNodeContents(b); r.setEnd(n, s.anchorOffset); const pre = r.toString().replace(/ /g, ' ');
    const map = { '# ': 'h1', '## ': 'h2', '### ': 'h3', '- ': 'ul', '* ': 'ul', '+ ': 'ul', '1. ': 'ol', '[] ': 'todo', '[ ] ': 'todo', '> ': 'toggle', '" ': 'quote', '``` ': 'code' };
    const kind = map[pre]; if (!kind) return false;
    if (b.nodeName === 'LI' && kind !== 'todo') return false;
    snap(); r.deleteContents(); const f = turnInto(b, kind); if (f) caretEnd(f);
    return true;
  };
  on(body, 'input', e => {
    if (e.inputType === 'insertText' && e.data === ' ' && shortcut()) { mark(); snap(); return; }
    if (e.inputType === 'insertText' && e.data === '-') { const b = cur(); if (b && /^(P|DIV)$/.test(b.nodeName) && b.textContent === '---') { snap(); const h = document.createElement('hr'); b.before(h); b.innerHTML = '<br>'; caretStart(b); } }
    if (e.inputType === 'insertParagraph') { const b = cur(), li = b && b.closest('li'), pv = li && li.previousElementSibling; const has = x => x.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]'); if (li && pv && pv.nodeName === 'LI' && has(pv) && !has(li)) { li.prepend(cb()); caretEnd(li); } }
    mark(); checkSlash();
  });
  on(body, 'change', mark);
  on(body, 'keydown', e => {
    const mod = e.metaKey || e.ctrlKey, k = e.key;
    if (slash && !menu.hidden) {
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); slash.sel = (slash.sel + (k === 'ArrowDown' ? 1 : slash.items.length - 1)) % slash.items.length; drawSlash(); return; }
      if (k === 'Enter' || k === 'Tab') { e.preventDefault(); pickSlash(slash.sel); return; }
      if (k === 'Escape') { e.preventDefault(); menu.hidden = true; slash = null; return; }
    }
    if (mod && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && k.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (mod && e.shiftKey && k.toLowerCase() === 's') { e.preventDefault(); fmt('strikeThrough'); return; }
    if (mod && k.toLowerCase() === 's') { e.preventDefault(); save(); return; }
    if (mod && k.toLowerCase() === 'e') { e.preventDefault(); fmt('code'); return; }
    if (mod && k.toLowerCase() === 'k' && !getSelection().isCollapsed) { e.preventDefault(); e.stopPropagation(); drawBar(); const rc = getSelection().getRangeAt(0).getBoundingClientRect(); fit(bar, rc.left, rc.bottom + 8); fmt('link'); return; }
    const b = cur(); if (!b) return;
    if (k === ' ' && b.nodeName === 'SUMMARY') { e.preventDefault(); document.execCommand('insertText', false, ' '); return; }
    if (k === 'Tab') {
      e.preventDefault();
      const cell = b.closest('td,th');
      if (cell) { const cells = [...cell.closest('table').querySelectorAll('td,th')]; let n = cells[cells.indexOf(cell) + (e.shiftKey ? -1 : 1)]; if (!n && !e.shiftKey) { snap(); cellOps(cell, 'row', 'first'); mark(); return; } if (n) { const r = document.createRange(); r.selectNodeContents(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } return; }
      if (b.closest('li')) { snap(); document.execCommand(e.shiftKey ? 'outdent' : 'indent'); mark(); return; }
      if (b.nodeName === 'PRE' || b.closest('pre')) document.execCommand('insertText', false, '  ');
      return;
    }
    if (k === 'Enter' && !e.shiftKey && !e.isComposing) {
      const li = b.closest('li'), cell = b.closest('td,th'), pre = b.closest('pre');
      if (b.nodeName === 'SUMMARY') { e.preventDefault(); snap(); const d = b.parentNode; d.open = true; let f = b.nextElementSibling; if (!f) { f = newP(); d.appendChild(f); } else if (!isBlank(f)) { const p = newP(); b.after(p); f = p; } caretStart(f); mark(); return; }
      if (pre) { e.preventDefault(); if (mod) { const p = newP(); pre.after(p); caretStart(p); } else { const s = getSelection(), r = s.getRangeAt(0); r.deleteContents(); const t = document.createTextNode('\n'); r.insertNode(t); const af = document.createRange(); af.selectNodeContents(pre); af.setStartAfter(t); if (af.toString() === '') t.after(document.createTextNode('\n')); r.setStartAfter(t); r.collapse(true); s.removeAllRanges(); s.addRange(r); } mark(); return; }
      if (cell) { e.preventDefault(); document.execCommand('insertLineBreak'); mark(); return; }
      if (li && li.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]')) {
        if (!li.textContent.trim()) { e.preventDefault(); snap(); caretStart(liftLi(li)); mark(); return; }
        return; // the new line gets its checkbox in the input handler
      }
      const box = b.parentNode;
      if (/^(P|DIV)$/.test(b.nodeName) && isBlank(b) && box && /^(BLOCKQUOTE|ASIDE|DETAILS)$/.test(box.nodeName) && !b.nextElementSibling) { e.preventDefault(); snap(); box.after(b); if (!box.textContent.trim() && box.nodeName !== 'DETAILS') box.remove(); caretStart(b); mark(); return; }
      if (b.nodeName === 'BLOCKQUOTE' && !b.querySelector('p')) { const s = getSelection(); const r = document.createRange(); r.selectNodeContents(b); r.setStart(s.anchorNode, s.anchorOffset); if (r.toString() === '') { e.preventDefault(); const p = newP(); b.after(p); caretStart(p); mark(); return; } }
      return;
    }
    if (k === 'Backspace' && atStart(b)) {
      if (/^H[1-6]$/.test(b.nodeName)) { e.preventDefault(); snap(); caretStart(turnInto(b, 'p')); mark(); return; }
      const li = b.closest('li'); const box = li ? li.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]') : null;
      if (li && box && atStart(li)) { e.preventDefault(); snap(); box.remove(); caretStart(li); mark(); return; }
      if (b.nodeName === 'SUMMARY' && !b.textContent.trim()) { e.preventDefault(); snap(); const d = b.parentNode; b.remove(); const first = d.firstElementChild; d.replaceWith(...(d.childNodes.length ? d.childNodes : [newP()])); if (first && first.isConnected) caretStart(first); mark(); return; }
      const bx = b.parentNode;
      if (bx && /^(BLOCKQUOTE|ASIDE)$/.test(bx.nodeName) && !b.previousElementSibling) { e.preventDefault(); snap(); bx.before(b); if (!bx.textContent.trim()) bx.remove(); caretStart(b); mark(); return; }
      if (b.nodeName === 'BLOCKQUOTE' || b.nodeName === 'PRE') { e.preventDefault(); snap(); caretStart(turnInto(b, 'p')); mark(); return; }
    }
  });
  on(body, 'click', e => {
    const t = e.target;
    if (t.nodeName === 'SUMMARY') { const r = t.getBoundingClientRect(); if (e.clientX - r.left > 24) e.preventDefault(); return; }
    const a = t.closest && t.closest('a'); if (!a || !body.contains(a)) return;
    const h = a.getAttribute('href') || ''; e.preventDefault();
    if (a.classList.contains('nt-link') && matchMedia('(hover:none)').matches && e.clientX > a.getBoundingClientRect().right - 46) { openBm(a); return; }
    if (!getSelection().isCollapsed && !a.classList.contains('nt-link')) return;
    if (h.startsWith('#n-')) o.openPage(h.slice(3));
    else if (h.startsWith('#nf-')) o.blobUrl(h.slice(4)).then(u => u ? window.open(u, '_blank') : o.toast('File not found'));
    else if (h && (e.metaKey || e.ctrlKey)) window.open(h, '_blank', 'noopener'); // web links only open with Cmd/Ctrl + click
  });
  on(body, 'paste', e => {
    const cd = e.clipboardData; if (!cd) return;
    const files = [...cd.files]; e.preventDefault(); snap();
    const b = cur();
    if (files.length) { insertFiles(files, b || body.lastElementChild); return; }
    const html = cd.getData('text/html'), text = cd.getData('text/plain');
    const inline = b && (b.closest('td,th,summary,pre') || b.nodeName === 'SUMMARY');
    if (inline || (!html && !/\n/.test(text))) {
      if (!html && /^https?:\/\/\S+$/.test(text.trim()) && !getSelection().isCollapsed) document.execCommand('createLink', false, text.trim());
      else document.execCommand('insertText', false, b && b.closest('pre') ? text : text.replace(/\s*\n\s*/g, ' '));
      mark(); return;
    }
    const box = document.createElement('div');
    box.innerHTML = html ? L.purify.sanitize(html, { ALLOWED_TAGS: ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'del', 'code', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr', 'input', 'details', 'summary', 'aside', 'div', 'span', 'img'], ALLOWED_ATTR: ['href', 'type', 'checked', 'class', 'data-nk', 'src', 'alt', 'style'] }) : mdToHtml(text, o.ctx);
    box.querySelectorAll('span[style],p[style] > span').forEach(x => { const st = x.style; const wrap = t => { const w = document.createElement(t); w.append(...x.childNodes); x.appendChild(w); }; if (st.fontWeight === 'bold' || +st.fontWeight >= 600) wrap('b'); if (st.fontStyle === 'italic') wrap('i'); if (/line-through/.test(st.textDecoration || st.textDecorationLine)) wrap('s'); });
    box.querySelectorAll('[style]').forEach(x => x.removeAttribute('style'));
    box.querySelectorAll('[class]').forEach(x => { if (!(x.nodeName === 'A' && x.classList.contains('nt-link') && (x.getAttribute('href') || '').startsWith('#n-'))) x.removeAttribute('class'); });
    box.querySelectorAll('h4,h5,h6').forEach(h => { const n = document.createElement('h3'); n.append(...h.childNodes); h.replaceWith(n); });
    box.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('data-nk') && !/^https?:/.test(i.getAttribute('src') || '')) i.remove(); });
    box.querySelectorAll('input').forEach(i => { if (i.getAttribute('type') !== 'checkbox') i.remove(); });
    box.querySelectorAll('span').forEach(s => s.replaceWith(...s.childNodes));
    box.querySelectorAll('div').forEach(d => { if (!d.querySelector('p,div,ul,ol,table,h1,h2,h3,pre,blockquote,details,aside,hr')) { const p = document.createElement('p'); p.append(...d.childNodes); d.replaceWith(p); } else d.replaceWith(...d.childNodes); });
    const hasBlock = box.querySelector('p,ul,ol,table,h1,h2,h3,pre,blockquote,details,aside,hr,a.nt-link');
    if (!hasBlock) { document.execCommand('insertHTML', false, box.innerHTML); mark(); return; }
    // loose text between blocks becomes paragraphs
    [...box.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const p = document.createElement('p'); n.replaceWith(p); p.appendChild(n); } else if (n.nodeType === 3) n.remove(); else if (/^(B|STRONG|I|EM|U|S|A|CODE|BR)$/.test(n.nodeName) && !n.classList.contains('nt-link')) { const p = document.createElement('p'); n.replaceWith(p); p.appendChild(n); } });
    const s = getSelection(); if (s.rangeCount && !s.isCollapsed) s.getRangeAt(0).deleteContents();
    let anchor = b ? (b.nodeName === 'LI' ? b.closest('ul,ol') : b) : null; while (anchor && anchor.parentNode && !isBox(anchor.parentNode) && !/^(DETAILS|ASIDE|BLOCKQUOTE)$/.test(anchor.parentNode.nodeName)) anchor = anchor.parentNode;
    const nodes = [...box.children]; let last = null;
    if (!anchor) { nodes.forEach(n => { body.appendChild(n); last = n; }); }
    else { last = anchor; nodes.forEach(n => { last.after(n); last = n; }); if (anchor === b && isBlank(b) && /^(P|DIV)$/.test(b.nodeName)) b.remove(); }
    prep(); if (last) { if (/^(TABLE|HR|DETAILS|ASIDE|PRE)$/.test(last.nodeName) || last.matches('a.nt-link')) { if (!last.nextElementSibling) last.after(newP()); caretStart(last.nextElementSibling); } else caretEnd(last); }
    mark(); snap();
  });
  on(body, 'focusin', () => { const b = cur(); if (b) { const c = b.closest('td,th'); if (c) lastCell = c; } });
  const onSel = () => { const s = getSelection(); if (s.rangeCount && body.contains(s.anchorNode)) { const b = inner(s.anchorNode); const c = b && b.closest('td,th'); if (c) lastCell = c; } selBar(); tbShow(); };
  on(document, 'selectionchange', onSel);
  on(page, 'mousemove', moveHd);
  on(page, 'mouseleave', () => { if (bm.hidden && !dragB) { hd.hidden = true; cp.hidden = true; } });
  on(document, 'mousedown', e => { if (!bm.hidden && !bm.contains(e.target) && !hd.contains(e.target) && !tb.contains(e.target)) bm.hidden = true; if (!menu.hidden && !menu.contains(e.target) && !body.contains(e.target)) { menu.hidden = true; slash = null; } });
  on(window, 'scroll', () => { if (coarse()) return; menu.hidden = true; bar.hidden = true; bm.hidden = true; }, { passive: true });
  // click in the empty space under the page: keep writing there, like Notion
  on(page, 'click', e => { if (e.target !== page) return; const r = body.getBoundingClientRect(); if (e.clientY < r.bottom) return; let l = body.lastElementChild; if (!l || !/^(P|DIV)$/.test(l.nodeName) || !isBlank(l)) { l = newP(); body.appendChild(l); mark(); } caretStart(l); });
  const vis = () => { if (document.visibilityState === 'hidden') save(); };
  on(document, 'visibilitychange', vis);
  on(window, 'beforeunload', () => { save(); });

  return {
    save, undo, redo, toToggles: allToToggles,
    focus: () => { const f = body.firstElementChild; body.focus(); if (f && !f.matches('a.nt-link,hr,table,.nt-board')) caretStart(f); },
    dirty: () => dirty,
    destroy: () => { const p = save(); dead = true; clearTimeout(hist.t); off.forEach(f => f()); [menu, bar, bm, tb, hd, line, cp].forEach(x => x.remove()); body.contentEditable = 'false'; return p; },
  };
}
