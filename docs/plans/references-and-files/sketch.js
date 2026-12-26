// References and files as two places, and any view in a side: a sketch, as the owner decided it on 2026-12-26. Nothing here
// is of the program.
//
// A side is told by a small object: `{ kind: 'doc', id, part }`, `{ kind: 'refs', at, sel, view }`, `{ kind: 'files', at, sel,
// view }`, `{ kind: 'tabs', tab }` or `{ kind: 'surface', id }`. `open` has the one rule for where a thing opens. What is
// drawn is drawn whole after each change; what is written in the text is kept as it is written.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clean = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] ?? ''}</svg>`;
const sign = (act, n, label, more = '') => `<button class="sign ${more.includes('|on') ? 'on' : ''}" data-act="${act}" title="${label}" aria-label="${label}" ${more.replace('|on', '')}>${icon(n)}</button>`;

function read(what, other) {
  try {
    return { ...other, ...JSON.parse(localStorage.getItem('references-and-files:' + what)) };
  } catch {
    return other;
  }
}
function keep(what, v) {
  try {
    localStorage.setItem('references-and-files:' + what, JSON.stringify(v));
  } catch {}
}

let M, S;

function begin() {
  M = MATERIAL();
  S = {
    sides: [{ kind: 'doc', id: 'bread', part: null }],
    focus: 0,
    split: 0.5,
    list: 'docs',
    listShown: true,
    listWidth: 240,
    open: { d1: true, d2: true, c1: true, k3: true, bread: false },
    pane: null,
    scope: 'used',
    paneQ: '',
    paneSel: null,
    listQ: '',
    refs: { kind: 'refs', at: null, sel: null, view: null, q: '' },
    files: { kind: 'files', at: null, sel: null, view: null, q: '', small: false },
    naming: null,
    lastDoc: 'bread',
    /** What the sides showed as the start screen came. */
    left: null,
  };
}

// ---- what is known of the material ----

const short = (r) => `${r.who.split(',')[0]}${r.who.includes(' and ') ? ' and ' + r.who.split(' ').at(-1) : ''} ${r.year}`;
const workOf = (f) => Object.entries(M.refs).find(([, r]) => r.files.includes(f));
const fileName = (f) => (workOf(f) ? short(workOf(f)[1]) : M.files[f].name);
const under = (list, id) => [id, ...list.filter((c) => c.up === id).flatMap((c) => under(list, c.id))];
const refsIn = (at) => (at ? new Set(under(M.collections, at).flatMap((c) => M.collections.find((x) => x.id === c).refs)) : new Set(Object.keys(M.refs)));
const kindOf = (f) => (TYPES.some(([k]) => k === f.kind) ? f.kind : 'other');
const filesIn = (at) => Object.keys(M.files).filter((f) => !at || (at.startsWith('type:') ? kindOf(M.files[f]) === at.slice(5) : M.files[f].folder === at));
const citedIn = (r) => Object.entries(M.docs).flatMap(([id, d]) => d.parts.filter((p) => p.text.join().includes(`data-ref="${r}"`)).map((p) => [id, p]));
const usedIn = (f) => Object.entries(M.docs).flatMap(([id, d]) => d.parts.filter((p) => p.text.join().includes(`data-img="${f}"`)).map((p) => [id, p]));
const sizeOf = (f) => (f.size < 1 ? `${Math.round(f.size * 1000)} kB` : `${f.size} MB`);
const nameOfPlace = (kind, at) => (!at ? (kind === 'refs' ? 'References' : 'Files') : at.startsWith('type:') ? TYPES.find(([k]) => k === at.slice(5))[1] : (kind === 'refs' ? M.collections : M.fileFolders).find((c) => c.id === at).name);
const placesTo = (kind, at) => {
  if (!at || at.startsWith('type:')) return at ? [at] : [];
  const list = kind === 'refs' ? M.collections : M.fileFolders;
  const one = list.find((c) => c.id === at);
  return [...placesTo(kind, one.up), at];
};
const shownRefs = (s) => Object.keys(M.refs).filter((r) => refsIn(s.at).has(r) && has(Object.values(M.refs[r]).flat().join(' ') + JSON.stringify(M.refs[r].more), s.q));
const shownFiles = (s) => filesIn(s.at).filter((f) => has(M.files[f].name + ' ' + (workOf(f)?.[1].who ?? '') + ' ' + (workOf(f)?.[1].title ?? ''), s.q));
const plain = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
function has(text, q) {
  return plain(q ?? '').split(/\s+/).every((w) => plain(text).includes(w));
}
function drawn([a, b, c], seed = 0) {
  return `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice"><rect width="120" height="80" fill="${c}"/><rect y="${44 + (seed % 9)}" width="120" height="40" fill="${a}"/><circle cx="${30 + ((seed * 17) % 60)}" cy="${26 + (seed % 7)}" r="${12 + (seed % 6)}" fill="${b}" opacity=".85"/></svg>`;
}
const pictureOf = (f) => (M.files[f].look ? drawn(M.files[f].look, +f.slice(1)) : icon(TYPES.find(([k]) => k === kindOf(M.files[f]))[2]));

// ---- where a thing opens ----

/** What a side is for: something one works in, the references, the files, or the files of a document in tabs. */
const group = (s) => (['refs', 'files', 'tabs'].includes(s.kind) ? s.kind : 'work');
const isList = (s) => s.kind === 'refs' || s.kind === 'files';
const docNow = () => {
  const s = [S.sides[S.focus], ...S.sides].find((x) => x?.kind === 'doc');
  return s?.id ?? null;
};

/** A document that goes from its side remembers where it was, and what stood beside it. */
function leave(i) {
  const s = S.sides[i];
  const other = S.sides[1 - i];
  if (s?.kind === 'doc') M.docs[s.id].was = { part: s.part, beside: other && group(other) !== 'work' ? other : null };
}
/** A list that has come beside something one works in stands at the left of it, and has the focus. */
function toLeft(i) {
  if (S.sides.length < 2 || !i || !isList(S.sides[i]) || group(S.sides[0]) !== 'work') return i;
  S.sides.reverse();
  S.split = 1 - S.split;
  return 0;
}

/**
 * The one rule. A thing opens in the side that has its kind, the one with the focus first. Where none has: a document takes the
 * side with the focus; references and files leave the text, and take the other side, which is made where there is one side, and
 * is the one at the left. `here` is a side that was asked for.
 */
function open(spec, { beside = false, here } = {}) {
  let i;
  let come = false;
  S.left = null;
  // A document that is opened again comes as it was left, with what stood beside it, where no other text is in view.
  const was = spec.kind === 'doc' && !S.sides.some((s) => s.kind === 'doc' && s.id === spec.id) && M.docs[spec.id].was;
  if (was && !spec.part) spec.part = was.part;
  if (was?.beside && !beside && here === undefined && !S.sides.some((s) => group(s) === 'work')) {
    const there = S.sides.find((s) => group(s) === group(was.beside)) ?? was.beside;
    S.sides = isList(there) ? [there, spec] : [spec, there];
    S.focus = S.sides.indexOf(spec);
    S.lastDoc = spec.id;
    return draw();
  }
  const other = () => {
    if (S.sides.length < 2) return S.sides.length;
    return 1 - S.focus;
  };
  if (!S.sides.length) i = 0;
  else if (here !== undefined) i = here;
  else if (beside) {
    i = other();
    come = true;
  } else {
    const g = group(spec);
    i = group(S.sides[S.focus]) === g ? S.focus : S.sides.findIndex((s) => group(s) === g);
    if (i < 0) {
      i = g === 'work' || group(S.sides[S.focus]) !== 'work' ? S.focus : other();
      come = true;
    }
  }
  if (S.sides[i]?.id !== spec.id) leave(i);
  // References and files take each other's place where that stands: the writer may have switched the sides.
  if (S.sides[i] && isList(S.sides[i])) come = false;
  S.sides[i] = spec;
  S.focus = come ? toLeft(i) : i;
  if (spec.kind === 'doc') S.lastDoc = spec.id;
  if (spec.kind === 'refs' || spec.kind === 'files') S[spec.kind] = spec;
  draw();
}
/** The references or the files as they are to be shown at a place: with the search and the look of the side that has them. */
const atPlace = (kind, at, side) => ({ ...(side ?? [S.sides[S.focus], ...S.sides].find((s) => s?.kind === kind) ?? S[kind]), at, sel: null, view: null });
const openPlace = (kind, at, how) => open(atPlace(kind, at, how?.beside ? S[kind] : null), how);
const openDoc = (id, part = null, how) => open({ kind: 'doc', id, part }, how);

/** The files in tabs that stand beside the document in view; with none, those of the document one was last in. */
const tabsNow = () => (M.tabs[docNow() ?? S.lastDoc] ??= []);
function toTabs(f) {
  if (!tabsNow().includes(f)) tabsNow().push(f);
}

/** A file read from a list: in the list's place, or, where the side is wide, in that of what is said of it. */
function readFile(i, f) {
  if (!['pdf', 'image'].includes(M.files[f].kind)) return say('Opens in another program');
  const s = S.sides[i];
  s.view = f;
  if (s.kind === 'files') s.sel = f;
  S.focus = i;
  draw();
}

function closeSide(i) {
  leave(i);
  S.sides.splice(i, 1);
  S.focus = 0;
  draw();
}

// ---- drawing ----

function draw() {
  const scrolls = new Map($$('[data-scroll]').map((e) => [e.dataset.scroll, e.scrollTop]));
  const at = document.activeElement?.dataset?.key;
  const cursor = document.activeElement?.selectionStart;
  drawList();
  drawTop();
  $('#sides').innerHTML = S.sides.length
    ? S.sides.map((s, i) => `${i ? '<div class="divider" data-divide="split"></div>' : ''}<section class="side" data-side="${i}" style="flex:${S.sides.length < 2 ? 1 : i ? 1 - S.split : S.split} 1 0">${sideHtml(s, i)}</section>`).join('')
    : `<div id="start"><div>Nothing is open</div><div class="acts"><button data-act="doc" data-id="${S.lastDoc}">${icon('book')}${clean(M.docs[S.lastDoc].name)}</button><button data-act="place" data-kind="refs">${icon('library-big')}References</button><button data-act="place" data-kind="files">${icon('file-stack')}Files</button></div></div>`;
  drawPane();
  align();
  for (const e of $$('[data-scroll]')) if (scrolls.has(e.dataset.scroll)) e.scrollTop = scrolls.get(e.dataset.scroll);
  const field = at && !S.naming && $(`[data-key="${at}"]`);
  if (field) {
    field.focus({ preventScroll: true });
    try {
      field.setSelectionRange(cursor, cursor);
    } catch {}
  }
}

/** The parting in the top row stands over the line between the sides. */
function align() {
  const [a, b] = $$('#cells .cell');
  if (!b) return;
  a.style.flex = `0 0 ${$('#sides .side').getBoundingClientRect().right - a.getBoundingClientRect().left}px`;
  b.style.flex = '1 1 0';
}
addEventListener('resize', align);

const threeHtml = (now, act) =>
  `<div class="three">${[['docs', 'Documents', 'book'], ['refs', 'References', 'library-big'], ['files', 'Files', 'file-stack']].map(([k, name, i]) => `<button class="${k === now ? 'on' : ''}" data-act="${act}" data-v="${k}" title="${name}">${S.listWidth < 224 && k !== now ? icon(i) : name}</button>`).join('')}</div>`;

function drawList() {
  const el = $('#list');
  el.hidden = !S.listShown;
  el.nextElementSibling.hidden = !S.listShown;
  if (!S.listShown) return;
  el.style.width = S.listWidth + 'px';
  el.innerHTML = `<div class="head">${sign('home', 'house', 'Start screen')}${sign('list', 'panel-left', 'List', '|on')}<span class="grow"></span>${S.list === 'docs' ? sign('nothing', 'plus', 'New') : ''}</div>${threeHtml(S.list, 'which')}<div class="rows" data-scroll="list-${S.list}">${rowsHtml(S.list)}</div>`;
  const naming = $('.item input', el);
  if (naming) {
    naming.focus();
    naming.select();
  }
}

const twisty = (id, any) => `<button class="fold ${S.open[id] ? 'open' : ''} ${any ? '' : 'none'}" data-act="fold" data-id="${id}" tabindex="-1" aria-label="Fold">${icon('chevron-right')}</button>`;
const showing = (test) => (S.sides.some(test) ? 'on' : '');

/** The rows of one of the three lists: at the left, and under the chevron of a path. */
function rowsHtml(which) {
  if (which === 'docs') {
    const doc = (id, deep) => {
      const d = M.docs[id];
      const parts = d.parts.filter((p) => p.name);
      const row = `<div class="item ${showing((s) => s.kind === 'doc' && s.id === id && !s.part)}" data-act="doc" data-id="${id}" data-menu="doc" style="padding-left:${8 + deep * 14}px">${twisty(id, parts.length)}${icon('book')}<span class="cut">${clean(d.name)}</span></div>`;
      return row + (S.open[id] ? parts.map((p) => `<div class="item ${showing((s) => s.kind === 'doc' && s.id === id && s.part === p.id)}" data-act="doc" data-id="${id}" data-part="${p.id}" data-menu="doc" style="padding-left:${40 + deep * 14}px"><span class="cut">${clean(p.name)}</span></div>`).join('') : '');
    };
    const q = S.listQ;
    const found = (ids) => ids.filter((id) => has(M.docs[id].name + JSON.stringify(M.docs[id].parts), q));
    return `<label class="find">${icon('search')}<input data-key="list" data-in="listQ" placeholder="Search" value="${clean(q)}"></label>
      <div class="item" data-act="fold" data-id="inbox">${twisty('inbox', true)}${icon('inbox')}<span>Inbox</span><em>${M.inbox.length}</em></div>${S.open.inbox || q ? found(M.inbox).map((id) => doc(id, 1)).join('') : ''}
      ${M.folders.map((f) => `<div class="item" data-act="fold" data-id="${f.id}">${twisty(f.id, true)}${icon('folder')}<span class="cut">${f.name}</span></div>${S.open[f.id] || q ? found(f.docs).map((id) => doc(id, 1)).join('') : ''}`).join('')}
      <div class="over-line">Surfaces</div>${Object.entries(M.surfaces).map(([id, s]) => `<div class="item ${showing((x) => x.kind === 'surface')}" data-act="surface" data-id="${id}" data-menu="surface">${icon('layout-dashboard')}<span class="cut">${s.name}</span></div>`).join('')}`;
  }
  const refs = which === 'refs';
  const list = refs ? M.collections : M.fileFolders;
  const count = (id) => (refs ? refsIn(id).size : under(list, id).flatMap((k) => filesIn(k)).length);
  const place = (id, name, i, n, deep = 0, fold = '') =>
    `<div class="item ${showing((s) => s.kind === which && s.at === id)}" data-act="place" data-kind="${which}" data-at="${id ?? ''}" data-menu="${id && !id.startsWith('type:') ? 'place' : 'all'}" ${id && !id.startsWith('type:') ? `data-drop="${refs ? 'ref' : 'file'}" data-drag="place"` : ''} style="padding-left:${8 + deep * 14}px">${fold}${icon(i)}<span class="cut">${clean(name)}</span><em>${n}</em></div>`;
  const naming = (deep) => `<div class="item" style="padding-left:${26 + deep * 14}px">${icon('folder')}<input data-key="naming" value="${clean(S.naming.name ?? '')}" placeholder="Name"></div>`;
  const tree = (up, deep) =>
    list
      .filter((c) => c.up === up)
      .map((c) => (S.naming?.id === c.id ? naming(deep) : place(c.id, c.name, 'folder', count(c.id), deep, twisty(c.id, list.some((x) => x.up === c.id)))) + (S.open[c.id] ? tree(c.id, deep + 1) : ''))
      .join('') + (S.naming && !S.naming.id && S.naming.which === which && S.naming.up === up ? naming(deep) : '');
  return `${refs ? place(null, 'All references', 'library-big', Object.keys(M.refs).length) : place(null, 'All files', 'files', Object.keys(M.files).length) + TYPES.map(([k, name, i]) => place('type:' + k, name, i, filesIn('type:' + k).length)).join('')}
    <div class="over-line">${refs ? 'Collections' : 'Folders'}${sign('new-place', 'plus', refs ? 'New collection' : 'New folder', `data-kind="${which}"`)}</div>${tree(null, 0)}`;
}

function drawTop() {
  const two = S.sides.length > 1;
  const cell = (s, i) =>
    `<div class="cell ${i === S.focus ? 'on' : ''} ${two ? 'two' : ''}" data-side="${i}" style="flex:${two ? (i ? 1 - S.split : S.split) : 1} 1 0"><div class="path">${pathHtml(s, i)}</div>${two ? '' : sign('split', 'columns-2', 'Split view')}${sign('close', 'x', 'Close')}</div>`;
  $('#top').innerHTML = `${S.listShown ? '' : `<div class="start">${sign('home', 'house', 'Start screen')}${sign('list', 'panel-left', 'List')}</div>`}<div id="cells">${S.sides.map(cell).join(`<div class="join"><button data-act="split" title="Split view" aria-label="Split view">${icon('columns-2')}</button></div>`)}</div><div class="end">${sign('nothing', 'keyboard', 'Keys')}${sign('nothing', 'settings', 'Settings')}</div>`;
}

function pathHtml(s, i) {
  const crumbs = [];
  if (s.kind === 'doc') {
    const d = M.docs[s.id];
    crumbs.push([d.name, `data-act="doc" data-id="${s.id}"`]);
    if (s.part) crumbs.push([d.parts.find((p) => p.id === s.part).name, '']);
  } else if (s.kind === 'surface') crumbs.push([M.surfaces[s.id].name, '']);
  else if (s.kind === 'tabs') crumbs.push([s.tab ? M.files[s.tab].name : 'Files', '']);
  else {
    crumbs.push([nameOfPlace(s.kind, null), `data-act="place-here" data-kind="${s.kind}" data-at=""`]);
    for (const at of placesTo(s.kind, s.at)) crumbs.push([nameOfPlace(s.kind, at), `data-act="place-here" data-kind="${s.kind}" data-at="${at}"`]);
    if (s.view) crumbs.push([s.kind === 'refs' ? short(M.refs[s.sel]) : M.files[s.view].name, '']);
  }
  return `<button class="sign" data-act="all" title="All" aria-label="All">${icon('chevron-down')}</button>${crumbs.map(([name, act], n) => `${n ? '<s>›</s>' : ''}<button class="cut ${n === crumbs.length - 1 ? 'last' : ''}" ${act}>${clean(name)}</button>`).join('')}`;
}

function sideHtml(s, i) {
  if (s.kind === 'doc') return docHtml(s, i);
  if (s.kind === 'surface') return `<div class="bar"><button class="main" data-act="nothing">${icon('plus')}<span>Card</span></button></div><div class="ground">${M.surfaces[s.id].cards.map(([t, x, y]) => `<div class="card" style="left:${x}px;top:${y}px">${t}</div>`).join('')}</div>`;
  if (s.kind === 'tabs') return tabsHtml(s) + (s.tab ? readerHtml(s.tab, false) : '');
  return libHtml(s, i);
}

function docHtml(s) {
  const d = M.docs[s.id];
  const parts = s.part ? d.parts.filter((p) => p.id === s.part) : d.parts;
  const filled = (t) =>
    t
      .replace(/<cite data-ref="(\w+)"><\/cite>/g, (_, r) => `<cite data-ref="${r}" data-act="cite" contenteditable="false">${short(M.refs[r])}</cite>`)
      .replace(/<figure data-img="(\w+)"><\/figure>/g, (_, f) => `<figure data-img="${f}" contenteditable="false">${pictureOf(f)}</figure>`);
  return `<div class="bar"><span class="modes"><button disabled>Diagram</button><button class="on">Text</button><button disabled>Pages</button></span><span class="grow"></span>${sign('pane', 'panel-right', 'Document', S.pane ? '|on' : '')}</div>
    <div class="text" data-scroll="doc-${s.id}-${s.part}" data-drop="ref file" data-doc="${s.id}"><div>${s.part ? '' : `<h1>${clean(d.name)}</h1>`}${parts.map((p) => `${p.name ? `<h2>${clean(p.name)}</h2>` : ''}${p.text.map((t, n) => `<p contenteditable="true" spellcheck="false" data-part="${p.id}" data-n="${n}">${filled(t)}</p>`).join('')}`).join('')}</div></div>`;
}

const tabsHtml = (s) =>
  `<div class="tabs">${tabsNow()
    .map((f) => `<button class="${s.kind === 'tabs' && s.tab === f ? 'on' : ''}" data-act="tab" data-id="${f}"><span class="cut">${clean(fileName(f))}</span><span class="x" data-act="close-tab" data-id="${f}" title="Close">${icon('x')}</span></button>`)
    .join('')}${sign('nothing', 'plus', 'Add a file')}</div>`;

function readerHtml(f, inList) {
  const file = M.files[f];
  const work = workOf(f)?.[1];
  const lines = (n, seed) => Array.from({ length: n }, (_, k) => `<i style="width:${k % 7 === 6 ? 42 : 93 + ((k * seed) % 7)}%"></i>`).join('');
  return `<div class="reader"><div class="bar">${inList ? `<button class="back" data-act="unread">${icon('arrow-left')}Back</button>` : ''}<span class="cut grow">${file.kind === 'pdf' ? `Page 1 of ${file.pages}` : ''}</span>${inList ? sign('to-tabs', 'panel-right', 'Add to the document’s tabs', `data-id="${f}" ${tabsNow().includes(f) ? 'disabled' : ''}`) : ''}</div>
    <div class="sheets" data-scroll="file-${f}">${file.kind === 'pdf' ? [1, 2, 3].map((n) => `<div class="sheet">${n < 2 ? `<h4>${clean(work?.title ?? file.name)}</h4>` : ''}${lines(26, n * 3)}</div>`).join('') : pictureOf(f)}</div></div>`;
}

function libHtml(s, i) {
  const refs = s.kind === 'refs';
  const ids = refs ? shownRefs(s) : shownFiles(s);
  const chosen = s.sel && (refs ? M.refs : M.files)[s.sel];
  const name = nameOfPlace(s.kind, s.at);
  const rows = ids.length
    ? ids.map((id) => (refs ? refRow(id, s.sel, `data-drop="file" data-give="${id}"`) : fileRow(id, s))).join('')
    : `<div class="nothing">${s.q ? 'Nothing found' : refs ? 'Nothing in this collection yet' : 'Nothing in this folder yet'}</div>`;
  return `<div class="bar"><label class="find">${icon('search')}<input data-key="q${i}" data-in="q" data-i="${i}" placeholder="${s.at ? `Search in ${clean(name)}` : 'Search'}" value="${clean(s.q)}"></label>${sign('nothing', 'list-filter', 'Filter')}${sign('nothing', 'arrow-down-up', 'Sort')}${refs ? '' : sign('small', s.small ? 'list' : 'layout-grid', s.small ? 'List' : 'Thumbnails')}<button class="main" data-act="nothing">${icon('plus')}<span>${refs ? 'New reference' : 'Add files…'}</span></button></div>
    <div class="lib ${chosen ? 'chosen' : ''} ${s.view ? 'reading' : ''}"><div class="entries ${s.small && !refs ? 'small' : ''}" tabindex="0" data-key="entries${i}" data-scroll="entries-${s.kind}-${s.at}">${rows}</div>${s.view ? readerHtml(s.view, true) : chosen ? `<div class="about" data-scroll="about-${s.sel}" ${refs ? `data-drop="file" data-give="${s.sel}"` : ''}>${refs ? aboutRef(s.sel) : aboutFile(s.sel)}</div>` : ''}</div>`;
}

const refRow = (id, sel, more = '') => {
  const r = M.refs[id];
  return `<div class="entry ${sel === id ? 'on' : ''}" data-act="pick" data-id="${id}" data-drag="ref" data-menu="ref" ${more}><b class="cut">${clean(r.title)}</b>${r.files.length ? icon('paperclip') : '<span></span>'}<small class="cut">${clean(r.who)} · ${r.year}</small></div>`;
};
const fileRow = (id, s) => {
  const f = M.files[id];
  const work = workOf(id);
  if (s.small) return `<div class="entry file-small ${s.sel === id ? 'on' : ''}" data-act="pick" data-id="${id}" data-drag="file" data-menu="file"><div class="thumb">${pictureOf(id)}</div><b class="cut" style="display:block">${clean(fileName(id))}</b></div>`;
  return `<div class="entry file ${s.sel === id ? 'on' : ''}" data-act="pick" data-id="${id}" data-drag="file" data-menu="file">${icon(TYPES.find(([k]) => k === kindOf(f))[2])}<b class="cut">${clean(f.name)}</b><small class="cut of">${work ? clean(short(work[1])) : ''}</small><small>${sizeOf(f)}</small></div>`;
};

const placesLinks = (list) => list.map(([id, p]) => `<button class="link" data-act="doc" data-id="${id}" data-part="${p.id}">${icon('book')}<span class="cut">${clean(M.docs[id].name)}${p.name ? ` › ${clean(p.name)}` : ''}</span></button>`).join('');

function aboutRef(id) {
  const r = M.refs[id];
  const within = M.collections.filter((c) => c.refs.includes(id));
  const cited = citedIn(id);
  return `<h2>${clean(r.title)}</h2><p class="who">${clean(r.who)} · ${r.year}</p>
    <div class="acts"><button data-act="to-collection" data-id="${id}">${icon('folder-plus')}Add to collection</button><button data-act="nothing">${icon('square-pen')}Edit</button><button data-act="copy">${icon('copy')}Copy</button></div>
    <h3>Files</h3>${r.files.map((f) => `<button class="link" data-act="view" data-id="${f}" data-menu="file">${icon('file-text')}<span class="cut">${clean(M.files[f].name)}</span></button>`).join('') || '<div>None</div>'}
    <h3>Notes</h3><textarea data-note="${id}" data-key="note">${clean(r.notes)}</textarea>
    <h3>Cited in</h3>${placesLinks(cited) || '<div>Not cited in any document</div>'}
    <h3>Details</h3><dl><dt>Type</dt><dd>${r.type}</dd>${Object.entries(r.more).map(([k, v]) => `<dt>${k}</dt><dd>${clean(v)}</dd>`).join('')}<dt>Collections</dt><dd>${within.map((c) => clean(c.name)).join(', ') || 'None'}</dd></dl>`;
}

function aboutFile(id) {
  const f = M.files[id];
  const work = workOf(id);
  const can = ['pdf', 'image'].includes(f.kind);
  const into = docNow() ?? S.lastDoc;
  return `${can ? `<button class="big" data-act="view" data-id="${id}" title="View"><div class="thumb">${pictureOf(id)}</div></button>` : ''}<h2>${clean(f.name)}</h2><p class="who">${sizeOf(f)}${f.pages ? ` · ${f.pages} pages` : ''}</p>
    <div class="acts">${can ? `<button data-act="view" data-id="${id}">${icon('eye')}View</button><button data-act="to-tabs" data-id="${id}">${icon('panel-right')}Add to the tabs of ${clean(M.docs[into].name)}</button>` : `<button data-act="nothing">${icon('external-link')}Open in another program</button>`}<button data-act="move" data-id="${id}">${icon('folder-input')}Move…</button></div>
    <h3>Reference</h3>${work ? `<button class="link" data-act="ref" data-id="${work[0]}">${icon('library-big')}<span class="cut">${clean(work[1].title)}</span></button>` : `<div class="acts"><button data-act="assign" data-id="${id}">${icon('tag')}Assign to a reference…</button></div>`}
    <h3>Used in</h3>${placesLinks(usedIn(id)) || '<div>No document</div>'}`;
}

function drawPane() {
  const el = $('#pane');
  const doc = docNow();
  el.hidden = !S.pane || !doc;
  if (el.hidden) return;
  const refs = S.pane === 'refs';
  const all = S.scope === 'all';
  const text = JSON.stringify(M.docs[doc].parts);
  const ids = (refs ? Object.keys(M.refs) : filesIn('type:image')).filter((id) => (all || text.includes(`\\"${id}\\"`)) && has(refs ? M.refs[id].who + M.refs[id].title + M.refs[id].year : M.files[id].name, S.paneQ));
  el.innerHTML = `<div class="bar"><button class="kind ${refs ? 'on' : ''}" data-act="kind" data-v="refs" title="References">${icon('quote')}${refs ? 'References' : ''}</button><button class="kind ${refs ? '' : 'on'}" data-act="kind" data-v="images" title="Images">${icon('image')}${refs ? '' : 'Images'}</button><button class="kind" disabled>${icon('message-square')}</button><button class="kind" disabled>${icon('history')}</button><span class="grow"></span>${sign('pane', 'x', 'Close')}</div>
    <div class="of">Document <strong>${clean(M.docs[doc].name)}</strong></div>
    <div class="tools"><div class="modes"><button class="${all ? '' : 'on'}" data-act="scope" data-v="used">${refs ? 'Cited' : 'Used'}</button><button class="${all ? 'on' : ''}" data-act="scope" data-v="all">All</button></div><label class="find">${icon('search')}<input data-key="pane" data-in="paneQ" placeholder="Search" value="${clean(S.paneQ)}"></label></div>
    <div class="entries" data-scroll="pane-${S.pane}">${ids.map((id) => (refs ? refRow(id, S.paneSel).replace('data-act="pick"', 'data-act="pane-pick"') : `<div class="entry image ${S.paneSel === id ? 'on' : ''}" data-act="pane-pick" data-id="${id}" data-drag="file" data-menu="file"><div class="thumb">${pictureOf(id)}</div><b class="cut">${clean(M.files[id].name)}</b></div>`)).join('') || '<div class="nothing">None</div>'}</div>`;
}

// ---- menus ----

/** A menu at a place: each line is [icon, name, what it does], a line that cannot be done has nothing to do, null is a rule. */
function menu(x, y, lines) {
  const el = $('#menu');
  shut();
  el.innerHTML = lines.map((l, n) => (l === null ? '<hr>' : l.length === 1 ? `<h4>${clean(l[0])}</h4>` : `<button data-line="${n}" ${l[2] ? '' : 'disabled'} style="padding-left:${9 + (l[4] ?? 0) * 14}px">${icon(l[0])}<span class="cut">${clean(l[1])}</span>${l[3] ? `<em>${l[3]}</em>` : ''}</button>`)).join('');
  el.hidden = false;
  put(el, x, y);
  el.onclick = (e) => {
    const n = e.target.closest('[data-line]')?.dataset.line;
    if (n === undefined) return;
    shut();
    lines[n][2]();
  };
}
function put(el, x, y) {
  el.style.left = Math.max(8, Math.min(x, innerWidth - el.offsetWidth - 8)) + 'px';
  el.style.top = Math.max(8, Math.min(y, innerHeight - el.offsetHeight - 8)) + 'px';
}
function shut() {
  $('#menu').hidden = true;
  $('#over').hidden = true;
  S.overFor = null;
}
let told;
function say(words) {
  const el = $('#toast');
  el.textContent = words;
  el.hidden = false;
  clearTimeout(told);
  told = setTimeout(() => (el.hidden = true), 2600);
}
const newWindow = () => say('Opens in a window of its own');

function splitMenu(at) {
  const doc = docNow();
  const { left, bottom } = at.getBoundingClientRect();
  menu(left - 120, bottom + 6, [
    ['network', 'This as a diagram', null],
    ['book', 'Another document…', () => pickDoc(left - 120, bottom + 6)],
    ['library-big', 'References', () => open(S.refs, { beside: true })],
    ['file-stack', 'Files', () => open(S.files, { beside: true })],
    ['panel-right', 'The document’s tabs', doc && tabsNow().length ? () => showInTab(tabsNow()[0]) : null],
    ['layout-dashboard', 'A surface…', () => open({ kind: 'surface', id: 's1' }, { beside: true })],
    ...(S.sides.length > 1
      ? [
          null,
          ['arrow-left-right', 'Switch sides', () => {
            S.sides.reverse();
            S.split = 1 - S.split;
            S.focus = 1 - S.focus;
            draw();
          }],
          ['x', 'One at a time', () => closeSide(1 - S.focus)],
        ]
      : []),
  ]);
}
const pickDoc = (x, y) => menu(x, y, Object.entries(M.docs).map(([id, d]) => ['book', d.name, () => openDoc(id, null, { beside: true })]));

function treeLines(list, up, deep, done) {
  return list.filter((c) => c.up === up).flatMap((c) => [['folder', c.name, done(c), '', deep], ...treeLines(list, c.id, deep + 1, done)]);
}
function toCollection(ref, id) {
  const c = M.collections.find((x) => x.id === id);
  const had = c.refs.includes(ref);
  if (!had) c.refs.push(ref);
  say(had ? `Already in “${c.name}”` : `Added to “${c.name}”`);
  draw();
}
function toFolder(f, id) {
  M.files[f].folder = id;
  say(`Moved to “${nameOfPlace('files', id)}”`);
  draw();
}
function showRef(id, how) {
  open({ ...S.refs, at: null, q: '', view: null, sel: id }, how);
  $('.entry.on')?.scrollIntoView({ block: 'nearest' });
}

const MENUS = {
  doc: ({ id, part }) => [
    ['book', 'Open', () => openDoc(id, part)],
    ['columns-2', 'Open beside', S.sides.length ? () => openDoc(id, part, { beside: true }) : null],
    ['external-link', 'Open in new window', newWindow],
  ],
  surface: ({ id }) => [
    ['layout-dashboard', 'Open', () => open({ kind: 'surface', id })],
    ['columns-2', 'Open beside', S.sides.length ? () => open({ kind: 'surface', id }, { beside: true }) : null],
    ['external-link', 'Open in new window', newWindow],
  ],
  all: ({ kind, at }) => [
    ['folder', 'Open', () => openPlace(kind, at || null)],
    ['columns-2', 'Open beside', S.sides.length ? () => openPlace(kind, at || null, { beside: true }) : null],
    ['external-link', 'Open in new window', newWindow],
  ],
  place: (d) => [
    ...MENUS.all(d),
    null,
    ['folder-plus', d.kind === 'refs' ? 'New collection inside' : 'New folder inside', () => name({ which: d.kind, up: d.at })],
    ['square-pen', 'Rename', () => name({ which: d.kind, id: d.at, name: nameOfPlace(d.kind, d.at) })],
    ['trash-2', 'Delete', () => removePlace(d.kind, d.at)],
  ],
  ref: ({ id }) => [
    ['file-text', 'Show the file', M.refs[id].files.length ? () => showInTab(M.refs[id].files[0]) : null],
    ['folder-plus', 'Add to collection…', () => chooseCollection(id)],
    ['copy', 'Copy', () => say('Copied')],
    ['trash-2', 'Delete', null],
  ],
  file: ({ id }) => [
    ['eye', 'View', () => showIn(id)],
    ['panel-right', 'Add to the document’s tabs', ['pdf', 'image'].includes(M.files[id].kind) ? () => intoTabs(id) : null],
    ['external-link', 'Open in another program', () => say('Opens in another program')],
    null,
    ['tag', 'Assign to a reference…', () => assign(id)],
    ['folder-input', 'Move…', () => chooseFolder(id)],
    ['trash-2', 'Remove', null],
  ],
};
let menuAt = [200, 200];
const chooseCollection = (ref) => menu(...menuAt, treeLines(M.collections, null, 0, (c) => () => toCollection(ref, c.id)));
const chooseFolder = (f) => menu(...menuAt, treeLines(M.fileFolders, null, 0, (c) => () => toFolder(f, c.id)));
const assign = (f) =>
  menu(...menuAt, Object.entries(M.refs).map(([id, r]) => ['library-big', `${short(r)} · ${r.title}`, () => give(f, id)]));
/** A file is given to a reference; one that it belongs to already keeps it too. */
function give(f, id) {
  const r = M.refs[id];
  if (!r.files.includes(f)) r.files.push(f);
  say(`Belongs to ${short(r)}`);
  draw();
}
function showIn(f) {
  const i = S.sides.findIndex((s) => s.kind === 'files' || (s.kind === 'refs' && s.sel && M.refs[s.sel].files.includes(f)));
  if (i < 0) return showInTab(f);
  readFile(i, f);
}
/** A file shown from a text or from the document pane: in a tab beside the text, as today. */
function showInTab(f) {
  toTabs(f);
  const i = S.sides.findIndex((s) => group(s) !== 'work');
  if (i >= 0) {
    S.sides[i] = { kind: 'tabs', tab: f };
    S.focus = i;
    return draw();
  }
  const text = S.sides.findIndex((s) => group(s) === 'work');
  if (text >= 0) S.focus = text;
  open({ kind: 'tabs', tab: f }, { beside: S.sides.length > 0 });
}
function intoTabs(f) {
  const had = tabsNow().includes(f);
  toTabs(f);
  say(`${had ? 'Already among' : 'Added to'} the tabs of ${M.docs[docNow() ?? S.lastDoc].name}`);
  draw();
}
function name(asked) {
  S.list = asked.which;
  S.listShown = true;
  S.naming = asked;
  if (asked.up) S.open[asked.up] = true;
  shut();
  draw();
}
function named(value) {
  const asked = S.naming;
  if (!asked) return;
  S.naming = null;
  const list = asked.which === 'refs' ? M.collections : M.fileFolders;
  if (value.trim()) {
    if (asked.id) list.find((c) => c.id === asked.id).name = value.trim();
    else list.push({ id: 'n' + Date.now(), name: value.trim(), up: asked.up ?? null, refs: [] });
  }
  draw();
}
function removePlace(which, id) {
  const gone = new Set(under(which === 'refs' ? M.collections : M.fileFolders, id));
  if (which === 'refs') M.collections = M.collections.filter((c) => !gone.has(c.id));
  else {
    M.fileFolders = M.fileFolders.filter((c) => !gone.has(c.id));
    for (const f of Object.values(M.files)) if (gone.has(f.folder)) f.folder = null;
  }
  for (const s of [...S.sides, S.refs, S.files]) if (gone.has(s.at)) s.at = null;
  draw();
}

// ---- what is pressed ----

const ACTS = {
  nothing: () => {},
  /** The start screen, and from there back to what was in view. */
  home: () => {
    if (S.sides.length) {
      S.sides.forEach((_, i) => leave(i));
      S.left = { sides: S.sides, focus: S.focus };
      S.sides = [];
    } else if (S.left) {
      S.sides = S.left.sides;
      S.focus = S.left.focus;
    }
    draw();
  },
  list: () => {
    S.listShown = !S.listShown;
    draw();
  },
  which: ({ v }) => {
    S.list = v;
    S.naming = null;
    draw();
  },
  over: ({ v }) => drawOver(v),
  fold: ({ id }, e) => {
    S.open[id] = !S.open[id];
    if (e.target.closest('#over')) drawOver(S.overFor.which);
    else draw();
  },
  'new-place': ({ kind }) => name({ which: kind, up: null }),
  doc: ({ id, part }) => fromList((how) => openDoc(id, part ?? null, how)),
  surface: ({ id }) => fromList((how) => open({ kind: 'surface', id }, how)),
  place: ({ kind, at }) => fromList((how) => openPlace(kind, at || null, how)),
  'place-here': ({ kind, at }, e) => {
    const i = sideAt(e.target);
    const was = S.sides[i];
    const s = { ...atPlace(kind, at || null, was.kind === kind ? was : null), sel: was.kind === kind && at === (was.at ?? '') ? was.sel : null };
    S.sides[i] = S[kind] = s;
    S.focus = i;
    draw();
  },
  all: (_, e) => {
    const s = S.sides[sideAt(e.target)];
    const { left, bottom } = e.target.closest('button').getBoundingClientRect();
    shut();
    S.overFor = { i: sideAt(e.target), which: '' };
    drawOver(s.kind === 'refs' ? 'refs' : s.kind === 'files' || s.kind === 'tabs' ? 'files' : 'docs');
    put($('#over'), left, bottom + 6);
  },
  split: (_, e) => splitMenu(e.target.closest('button')),
  close: (_, e) => closeSide(sideAt(e.target)),
  pane: () => {
    S.pane = S.pane ? null : 'refs';
    draw();
  },
  kind: ({ v }) => {
    S.pane = v;
    S.paneSel = null;
    draw();
  },
  scope: ({ v }) => {
    S.scope = v;
    draw();
  },
  'pane-pick': ({ id }) => {
    S.paneSel = id;
    drawPane();
  },
  small: (_, e) => {
    const s = S.sides[sideAt(e.target)];
    s.small = !s.small;
    draw();
  },
  // The list is drawn anew between the two presses of a double one, so it is the count that tells.
  pick: ({ id }, e) => {
    const i = sideAt(e.target);
    pick(i, id);
    const f = S.sides[i].kind === 'files' ? id : M.refs[id].files[0];
    if (e.detail === 2 && f) readFile(i, f);
  },
  view: ({ id }, e) => readFile(sideAt(e.target), id),
  unread: (_, e) => unread(sideAt(e.target)),
  tab: ({ id }, e) => {
    S.sides[sideAt(e.target)] = { kind: 'tabs', tab: id };
    draw();
  },
  'close-tab': ({ id }, e) => {
    const i = sideAt(e.target);
    const tabs = tabsNow();
    tabs.splice(tabs.indexOf(id), 1);
    if (S.sides[i].tab === id) {
      if (tabs.length) S.sides[i] = { kind: 'tabs', tab: tabs[0] };
      else return closeSide(i);
    }
    draw();
  },
  'to-tabs': ({ id }) => intoTabs(id),
  copy: () => say('Copied'),
  cite: (_, e) => showRef(e.target.closest('[data-ref]').dataset.ref),
  ref: ({ id }) => showRef(id),
  'to-collection': ({ id }) => chooseCollection(id),
  move: ({ id }) => chooseFolder(id),
  assign: ({ id }) => assign(id),
};
const sideAt = (el) => +(el.closest('[data-side]')?.dataset.side ?? S.focus);

/** What is pressed in the list under the chevron of a path opens in that side; at the left, by the rule. */
function fromList(go) {
  if (!S.overFor) return go();
  const { i } = S.overFor;
  shut();
  go({ here: i });
}

function drawOver(which) {
  S.overFor.which = which;
  const el = $('#over');
  el.innerHTML = `${threeHtml(which, 'over')}<div class="rows">${rowsHtml(which)}</div>`;
  el.hidden = false;
}

function pick(i, id) {
  const s = S.sides[i];
  s.sel = id;
  // While a file is read beside the list, the next one that is chosen is read in its turn.
  if (s.view) s.view = s.kind === 'files' && ['pdf', 'image'].includes(M.files[id].kind) ? id : null;
  S.focus = i;
  draw();
  $(`[data-key="entries${i}"]`)?.focus({ preventScroll: true });
  $(`[data-side="${i}"] .entry.on`)?.scrollIntoView({ block: 'nearest' });
}
function unread(i) {
  S.sides[i].view = null;
  draw();
  $(`[data-key="entries${i}"]`)?.focus();
}

document.addEventListener('click', (e) => {
  if (dragged) return;
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const { left, bottom } = el.getBoundingClientRect();
  menuAt = [left, bottom + 4];
  const inOver = el.closest('#over');
  if (!inOver) shut();
  ACTS[el.dataset.act]?.(el.dataset, e);
});
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('input, textarea')) return;
  e.preventDefault();
  const el = e.target.closest('[data-menu]');
  if (!el) return shut();
  menuAt = [e.clientX, e.clientY];
  const d = { ...el.dataset };
  if (el.closest('.entries') && el.closest('#sides')) pick(sideAt(el), d.id);
  menu(e.clientX, e.clientY, MENUS[d.menu](d));
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.in === 'q') {
    const s = S.sides[+el.dataset.i];
    s.q = el.value;
    s.view = null;
    draw();
  } else if (el.dataset.in) {
    S[el.dataset.in] = el.value;
    draw();
  } else if (el.dataset.note) M.refs[el.dataset.note].notes = el.value;
  else if (el.matches('.text p')) writeDown(el);
});
/** What stands in a paragraph, kept with its citations and images as marks. */
function writeDown(p) {
  const copy = p.cloneNode(true);
  for (const c of $$('[data-ref]', copy)) c.outerHTML = `<cite data-ref="${c.dataset.ref}"></cite>`;
  for (const f of $$('[data-img]', copy)) f.outerHTML = `<figure data-img="${f.dataset.img}"></figure>`;
  const doc = M.docs[p.closest('.text').dataset.doc];
  doc.parts.find((x) => x.id === p.dataset.part).text[+p.dataset.n] = copy.innerHTML;
}
document.addEventListener('focusout', (e) => {
  if (e.target.dataset?.key === 'naming') named(e.target.value);
});

document.addEventListener('keydown', (e) => {
  if (e.target.dataset?.key === 'naming') {
    if (e.key === 'Enter') named(e.target.value);
    if (e.key === 'Escape') {
      S.naming = null;
      draw();
    }
    return;
  }
  const ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && ['1', '2', '4'].includes(e.key)) {
    e.preventDefault();
    S.list = { 1: 'docs', 2: 'refs', 4: 'files' }[e.key];
    S.listShown = true;
    return draw();
  }
  if (ctrl && e.shiftKey && e.key.toLowerCase() === 'l') {
    e.preventDefault();
    return ACTS.list();
  }
  if (e.key === 'Escape') {
    if (!$('#menu').hidden || !$('#over').hidden) return shut();
    const s = S.sides[S.focus];
    if (s?.view) unread(S.focus);
    return;
  }
  const list = e.target.closest?.('#sides .entries');
  if (!list) return;
  const i = sideAt(list);
  const s = S.sides[i];
  const ids = $$('.entry', list).map((x) => x.dataset.id);
  const by = { ArrowDown: 1, ArrowRight: s.small ? 1 : 0, ArrowUp: -1, ArrowLeft: s.small ? -1 : 0 }[e.key];
  if (by) {
    e.preventDefault();
    pick(i, ids[Math.max(0, Math.min(ids.length - 1, ids.indexOf(s.sel) + by))]);
  } else if (e.key === 'Enter' && s.sel) {
    const f = s.kind === 'files' ? s.sel : M.refs[s.sel].files[0];
    if (f) readFile(i, f);
  }
});

// ---- dragging ----

let held = null;
let dragged = false;
document.addEventListener('pointerdown', (e) => {
  dragged = false;
  if (!e.target.closest('#menu, #over, [data-act="all"], [data-act="split"]')) shut();
  const side = e.target.closest('#sides [data-side]');
  if (side && +side.dataset.side !== S.focus) {
    S.focus = +side.dataset.side;
    if (S.sides[S.focus].kind === 'doc') S.lastDoc = S.sides[S.focus].id;
    drawTop();
    drawPane();
    align();
    for (const x of $$('.item')) if (x.dataset.act === 'doc') x.classList.toggle('on', !!showing((s) => s.kind === 'doc' && s.id === x.dataset.id && (s.part ?? undefined) === x.dataset.part));
  }
  if (e.button) return;
  const divide = e.target.closest('[data-divide]')?.dataset.divide;
  if (divide) {
    e.preventDefault();
    held = { divide };
    return;
  }
  const el = e.target.closest('[data-drag]');
  if (el && !e.target.closest('button, input')) held = { kind: el.dataset.drag, el, d: { ...el.dataset }, x: e.clientX, y: e.clientY, name: $('.cut', el)?.textContent ?? '' };
});
document.addEventListener('pointermove', (e) => {
  if (!held) return;
  if (held.divide) {
    if (held.divide === 'list') {
      S.listWidth = Math.max(170, Math.min(480, e.clientX - $('#list').getBoundingClientRect().left));
      drawList();
      align();
    } else {
      const { left, width } = $('#sides').getBoundingClientRect();
      S.split = Math.max(0.2, Math.min(0.8, (e.clientX - left) / width));
      $$('#sides .side').forEach((s, i) => (s.style.flexGrow = i ? 1 - S.split : S.split));
      align();
    }
    return;
  }
  if (!dragged && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 5) return;
  dragged = true;
  document.body.classList.add('dragging');
  const ghost = $('#ghost');
  ghost.hidden = false;
  ghost.textContent = held.name;
  ghost.style.left = e.clientX + 12 + 'px';
  ghost.style.top = e.clientY + 10 + 'px';
  $$('.drop').forEach((x) => x.classList.remove('drop'));
  $('#caret')?.remove();
  held.over = null;
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]');
  if (!over) return;
  const kind = held.kind === 'place' ? (held.d.kind === 'refs' ? 'ref' : 'file') : held.kind;
  if (!over.dataset.drop.split(' ').includes(kind)) return;
  if (over.matches('.text')) {
    if (held.kind === 'place' || (kind === 'file' && M.files[held.d.id].kind !== 'image')) return;
    const at = caretAt(e.clientX, e.clientY);
    if (!at) return;
    held.over = { at };
    const r = at.getBoundingClientRect();
    if (r.height) document.body.insertAdjacentHTML('beforeend', `<div id="caret" style="left:${r.left - 1}px;top:${r.top}px;height:${r.height}px"></div>`);
    return;
  }
  if (held.kind === 'place' && under(held.d.kind === 'refs' ? M.collections : M.fileFolders, held.d.at).includes(over.dataset.at)) return;
  over.classList.add('drop');
  held.over = over.dataset.give ? { give: over.dataset.give } : { place: over.dataset.at };
});
document.addEventListener('pointerup', () => {
  const was = held;
  held = null;
  if (!was || was.divide) return was && draw();
  document.body.classList.remove('dragging');
  $('#ghost').hidden = true;
  $('#caret')?.remove();
  $$('.drop').forEach((x) => x.classList.remove('drop'));
  if (!dragged) return;
  // The press that ends a drag is no click.
  setTimeout(() => (dragged = false));
  if (!was.over) return;
  if (was.over.give) return give(was.d.id, was.over.give);
  if (was.over.place) {
    if (was.kind === 'ref') return toCollection(was.d.id, was.over.place);
    if (was.kind === 'file') return toFolder(was.d.id, was.over.place);
    const list = was.d.kind === 'refs' ? M.collections : M.fileFolders;
    list.find((c) => c.id === was.d.at).up = was.over.place;
    S.open[was.over.place] = true;
    return draw();
  }
  const range = was.over.at;
  const p = (range.startContainer.closest ? range.startContainer : range.startContainer.parentElement).closest('p');
  if (!p) return;
  const mark = document.createElement(was.kind === 'ref' ? 'cite' : 'figure');
  mark.dataset[was.kind === 'ref' ? 'ref' : 'img'] = was.d.id;
  range.insertNode(mark);
  writeDown(p);
  draw();
});
function caretAt(x, y) {
  let range = null;
  if (document.caretPositionFromPoint) {
    const at = document.caretPositionFromPoint(x, y);
    if (at) {
      range = document.createRange();
      range.setStart(at.offsetNode, at.offset);
    }
  } else range = document.caretRangeFromPoint?.(x, y);
  const el = range && (range.startContainer.closest ? range.startContainer : range.startContainer.parentElement);
  return el?.closest('.text p') && !el.closest('cite, figure') ? range : null;
}

// ---- the sketch round the program ----

const ticked = read('wishes', {});
$('#wishes ol').innerHTML = WISHES.map((w, n) => `<li><label><input type="checkbox" data-wish="${n}" ${ticked[n] ? 'checked' : ''}><b>${n + 1}</b><span>${clean(w)}</span></label></li>`).join('');
$('#wishes').addEventListener('change', (e) => {
  ticked[e.target.dataset.wish] = e.target.checked;
  keep('wishes', ticked);
});
$('#fold').onclick = () => $('#wishes').classList.toggle('folded');
$('#again').onclick = () => {
  shut();
  begin();
  draw();
};
begin();
draw();
