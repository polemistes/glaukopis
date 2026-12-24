// How one works with the pages: a sketch to try. Nothing here is of the program.
//
// This is the window: what is selected, what is drawn, the pointer and the keys. A thing is told by a small object,
// `{ k: 'box', p: page, b: box }`, with what it is in as `up`. The other files: `documents.js` has the projects that one
// tries it with, `elements.js` their trees, `setting.js` makes pages of them, `doing.js` has what can be done with what,
// `settings.js` what can be said of it, and `writing.js` is for writing on the pages.

const $ = (s, r = document) => r.querySelector(s);
const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] ?? ''}</svg>`;
const clean = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** What the browser remembers of how one sees the pages, and of the wishes that are ticked. */
function kept_(what, other) {
  try {
    return JSON.parse(localStorage.getItem(what)) ?? other;
  } catch {
    return other;
  }
}
function keep(what, v) {
  try {
    localStorage.setItem(what, JSON.stringify(v));
  } catch {}
}

const DOCS = {};
for (const [name, [, make]] of Object.entries(DOCUMENTS)) DOCS[name] = { doc: make(), past: [], next: [] };

const S = {
  at: 'novel', sel: [], scope: 'one', since: new Map(), hover: null, clip: null, adding: null, drag: null, guides: [],
  first: 'box', drop: null, zoom: {}, flash: null, menu: null, find: '', tying: null, goingOn: null, wrote: null, into: null, naming: null, folded: new Set(), lines: kept_('lines', false),
};
let set = [];
let scale = 1;
const now = () => DOCS[S.at];
/** The project that is open, and the design of the document that is seen of it. */
const P = () => now().doc;
const D = () => P().docs[P().doc];

// ---- what is there ----

const same = (a, b) => {
  const bare = ({ up, near, ...o }) => JSON.stringify(o, Object.keys(o).sort());
  return !!a && !!b && bare(a) === bare(b) && (!a.make || same(a.up, b.up));
};
const pathOf = (ref) => (ref?.up ? [...pathOf(ref.up), ref] : ref ? [ref] : []);
const pageNo = (p) => set.findIndex((one) => one.id === p);
const holding = (ref) => pathOf(ref).findLast((r) => r.k === 'box');
const pageOf = (ref) => pathOf(ref).find((r) => r.k === 'page');
const boxSet = (ref) => set[pageNo(ref.p)]?.boxes.find((one) => one.b.id === ref.b);
const boxNow = (ref) => boxSet(ref)?.b;

/** Every piece that is set, with the page and the box it stands in. */
function* pieces() {
  for (const page of set)
    for (const one of page.boxes) {
      const inside = function* (items) {
        for (const item of items) {
          yield { page, one, item };
          if (item.cap) yield* inside(item.cap);
          if (item.rows) for (const c of item.rows.flat()) yield* inside(c.items);
        }
      };
      yield* inside(one.items);
      yield* inside(one.edges ?? []);
    }
}

/** What a box is called, by what it contains. */
function nameOfBox(b) {
  if (!b) return '';
  const what = contentOf(b);
  if (what === 'home') return blockOf(b.home)?.type === 'table' ? 'Table' : 'Image';
  return { text: 'Text box', words: 'Text box', image: 'Image', line: 'Line' }[what] ?? (b.bg || b.border ? 'Shape' : 'Box');
}
const nameWithin = (b) => (b.text && el(b.text) ? nameOfEl(el(b.text)) : '');
/** What the names in a text are called: by the first level of the document, or just headings where it has none. */
const levelName = () => (levelsNow()[0] ? `${levelsNow()[0]} name` : 'Heading');
function nameOf(ref) {
  // Where nothing is selected it is what is typeset, by its name.
  if (!ref) return nameOfEl(el(P().doc));
  const heads = { name: levelName(), caption: 'Caption' };
  switch (ref.k) {
    case 'page': return pg(ref.p)?.blank ? 'Blank page' : `Page ${D().first + pageNo(ref.p)}`;
    case 'box': return nameOfBox(boxNow(ref));
    case 'text': {
      if (ref.make) return nameOf(ref.up);
      const p = paraOf(ref.i);
      return p && !span(ref).none ? 'Words' : p && ROOT.get(p.id)?.title === p ? 'Heading' : (heads[p?.s] ?? 'Paragraph');
    }
    case 'pic': return 'Image';
    case 'table': return 'Table';
    case 'cell': return 'Cell';
  }
}

// ---- what is under the pointer: one list from front to back, one rule for a click ----

const turned = (b, x, y, way = -1) => {
  if (!b.turn) return { x, y };
  const a = (way * b.turn * Math.PI) / 180;
  const [cx, cy] = [b.x + b.w / 2, b.y + b.h / 2];
  const [dx, dy] = [x - cx, y - cy];
  return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) };
};
const inside = (q, r, by = 0) => q.x >= r.x - by && q.x <= r.x + r.w + by && q.y >= r.y - by && q.y <= r.y + r.h + by;

/** What is at a point among what is set in a box. An image or a table that is fixed on the page is the box itself. */
function inItems(items, q, up, self = null) {
  for (const item of items) {
    if (item.type === 'image') {
      const pic = item.block.id === self ? up : { k: 'pic', i: item.block.id, up };
      const own = pic === up ? [] : [pic];
      if (inside(q, item)) return own;
      const cap = inItems(item.cap, q, pic);
      if (cap.length) return [...own, ...cap];
    } else if (item.type === 'table') {
      const table = item.block.id === self ? up : { k: 'table', i: item.block.id, up };
      const own = table === up ? [] : [table];
      const cap = inItems(item.cap, q, table);
      if (cap.length) return [...own, ...cap];
      if (!inside(q, item)) continue;
      for (const [r, cells] of item.rows.entries())
        for (const one of cells) {
          if (!inside(q, one)) continue;
          const cell = { k: 'cell', i: item.block.id, r, c: one.c, up: table };
          const n = one.cell.t.length;
          const words = inItems(one.items, q, cell);
          return [...own, cell, ...(words.length ? words : [{ k: 'text', i: one.cell.id, a: n, j: one.cell.id, b: n, up: cell }])];
        }
      return own;
    } else
      for (const line of item.lines) {
        if (q.y < line.y || q.y > line.y + line.h || q.x < line.x - 4 || q.x > line.x + line.w + 4) continue;
        const at = offsetIn(line, q.x);
        return [{ k: 'text', i: item.p.id, a: at, j: item.p.id, b: at, up }];
      }
  }
  return [];
}

/** All that is at a point, from front to back, each with the way into it; what shows something there before what does not. */
function stackAt(n, x, y) {
  const page = { k: 'page', p: set[n].id };
  const [shows, bare] = [[], []];
  for (const one of [...set[n].boxes].reverse()) {
    const { b, what } = one;
    const q = turned(b, x, y);
    if (!inside(q, b, what === 'line' ? 4 / scale : 0)) continue;
    if (b.round && ((q.x - b.x) / b.w - 0.5) ** 2 + ((q.y - b.y) / b.h - 0.5) ** 2 > 0.25) continue;
    const ref = { k: 'box', p: set[n].id, b: b.id, up: page };
    const within = [one.edges ?? [], one.items].map((items) => inItems(items, q, ref, b.home)).find((way) => way.length) ?? [];
    const way = [ref, ...(within.length ? within : besideWords(n, x, y, one, ref))];
    if (within.length || b.bg || ['image', 'line', 'home'].includes(what)) shows.push(way);
    else if (way.length > 1 && !way[1].make) bare.push(way);
    else bare.push([ref, ...way.slice(1)]);
  }
  return [...shows, ...bare, [page]];
}

/** The cursor where a box is pressed beside its words, or in one that has none yet. */
function besideWords(n, x, y, { b, what, items, run }, ref) {
  if (!['text', 'words', null].includes(what)) return [];
  const here = new Set(items.filter((i) => i.lines).map((i) => i.p.id));
  const at = here.size && caretNear(n, x, y, (i) => here.has(i));
  if (at) return [{ k: 'text', i: at.i, a: at.at, j: at.i, b: at.at, up: ref, near: true }];
  // Words that say nothing on this page, or that are not written yet.
  const first = what === 'words' && textOf(el(b.text)).find((p) => p.type === 'para');
  if (first) return [{ k: 'text', i: first.id, a: 0, j: first.id, b: 0, up: ref, near: true }];
  // A text that has ended before this box is written on where it ends.
  const last = what === 'text' && run?.blocks.findLast((p) => p.type === 'para');
  if (last) {
    const end = { i: last.id, at: last.t.length };
    const on = placeOf(end);
    return [{ k: 'text', i: end.i, a: end.at, j: end.i, b: end.at, up: on ? boxRef(on.pg.id, on.one.b.id) : ref, near: true }];
  }
  return what === null || !run?.blocks.length ? [{ k: 'text', make: true, near: true, up: ref }] : [];
}

/** The box whose edge is at a point, where nothing in front covers it. */
function edgeAt(n, x, y) {
  for (const one of [...set[n].boxes].reverse()) {
    const { b } = one;
    const q = turned(b, x, y);
    const near = Math.min(5 / scale, Math.min(b.w, b.h) / 4);
    if (!inside(q, b, near)) continue;
    const deep = Math.min(q.x - b.x, b.x + b.w - q.x, q.y - b.y, b.y + b.h - q.y);
    if (deep < near) return { k: 'box', p: set[n].id, b: b.id, up: { k: 'page', p: set[n].id } };
    if (b.bg || ['image', 'home'].includes(one.what)) return null;
  }
  return null;
}

/** What a click takes of a way in: the first by what is chosen above the window, or a step further in than what is selected. */
function further(way) {
  const words = way.findIndex((r) => ['text', 'cell', 'pic'].includes(r.k) && !r.near);
  const least = S.first === 'box' || words < 0 ? 0 : words;
  if (S.sel.length !== 1) return way[least];
  const before = pathOf(S.sel[0]);
  const shared = way.findLastIndex((r) => before.some((b) => same(b, r)));
  return way[Math.min(way.length - 1, Math.max(least, shared + 1))];
}
function wouldTake(n, x, y) {
  const edge = edgeAt(n, x, y);
  // In a box that is taken, or written in, a press is for its text, up to its edge.
  const mine = edge && S.sel.length === 1 && same(holding(S.sel[0]), edge) && boxNow(edge);
  return edge && !(mine && inside(turned(mine, x, y), mine)) ? edge : further(stackAt(n, x, y)[0]);
}

/** Where a thing stands: on each page it is on, with what it is turned about. */
function standsAt(ref) {
  const out = [];
  if (!ref) return out;
  if (ref.k === 'page') {
    const n = pageNo(ref.p);
    return n < 0 ? [] : [{ n, x: 0, y: 0, w: D().w, h: D().h }];
  }
  if (ref.k === 'box') {
    const b = boxNow(ref);
    return b ? [{ n: pageNo(ref.p), x: b.x, y: b.y, w: b.w, h: b.h, about: b }] : [];
  }
  if (ref.make) return [caretRect(ref)].filter(Boolean);
  if (ref.k === 'text' && (!paraOf(ref.i) || !paraOf(ref.j))) return out;
  const over = ref.k === 'text' ? span(ref) : null;
  const on = ref.k === 'text' ? onlyOn(ref) : null;
  if (over?.none) return [caretRect(ref)].filter(Boolean);
  for (const { page, one, item } of pieces()) {
    const put = (r) => out.push({ n: page.n, x: r.x, y: r.y, w: r.w, h: r.h, about: one.b });
    if (ref.k === 'pic' && item.type === 'image' && item.block.id === ref.i) put({ ...item, h: item.all });
    if (ref.k === 'table' && item.type === 'table' && item.block.id === ref.i) put({ ...item, y: item.y - (item.all - item.h), h: item.all });
    if (ref.k === 'cell' && item.type === 'table' && item.block.id === ref.i) put(item.rows[ref.r][ref.c]);
    if (item.type !== 'para' || (on && page.id !== on)) continue;
    if (!over?.ids.includes(item.p.id)) continue;
    const [a, b] = [item.p.id === over.from.i ? over.from.at : 0, item.p.id === over.to.i ? over.to.at : item.p.t.length];
    for (const line of item.lines) {
      const lit = line.words.filter((w) => w.at + w.t.length >= a && w.at <= b);
      if (!lit.length) continue;
      const [first, last] = [lit[0], lit.at(-1)];
      const x = first.x + reach(first, Math.max(0, a - first.at));
      put({ x, y: line.y, w: Math.max(last.x + reach(last, Math.min(last.t.length, b - last.at)) - x, 2), h: line.h });
    }
  }
  return out;
}

// ---- changing ----

let row = null;
let lastKey = null;
let lastTime = 0;
function keepBefore(key) {
  if (key && key === lastKey && Date.now() - lastTime < 900) return void (lastTime = Date.now());
  [lastKey, lastTime] = [key ?? null, Date.now()];
  now().past.push(JSON.stringify({ doc: P(), sel: S.sel }));
  now().next = [];
}
function change(fn, key) {
  keepBefore(key);
  fn();
  // A new document whose pages were changed keeps them when another type is chosen.
  if (D().fresh && !S.typing && S.told?.of === P().doc && pagesTold() !== S.told.pages) delete D().fresh;
  set = setPages(D());
  draw();
}
const pagesTold = () => JSON.stringify([D().row, D().master, D().margins, D().w, D().h]).replace(/"(id|text)":"[^"]*"/g, '');
function step(from, to) {
  if (!now()[from].length) return;
  now()[to].push(JSON.stringify({ doc: P(), sel: S.sel }));
  const was = JSON.parse(now()[from].pop());
  now().doc = was.doc;
  lastKey = null;
  S.follow = true;
  S.wrote = null;
  set = setPages(D());
  S.sel = writing() || was.sel.some(isText) ? was.sel : S.sel;
  S.sel = S.sel.filter((r) => standsAt(r).length);
  draw();
}

// ---- selecting ----

/** What follows the text may be on another page than it was: the same thing where it is now. */
const whereNow = (ref) => {
  if (ref.k === 'text' && ref.up) return ref.up.k === 'box' && !boxNow(ref.up) ? { ...ref, up: whereNow(ref.up) } : ref;
  if (ref.k !== 'box') return ref;
  // An image or a table of a text is in its text box, also where it has a place of its own.
  const there = boxNow(ref);
  if (there?.home) {
    const run = set.runs.get(rootOf(elementOf(there.home)).id);
    const box = run?.boxes.find((at) => at.pg.id === ref.p);
    return box ? { ...ref, up: boxRef(ref.p, box.one.b.id) } : ref;
  }
  if (there) return ref;
  const page = set.find((one) => one.boxes.some((at) => at.b.id === ref.b && ['text', 'home'].includes(at.b.from)));
  return page ? boxRef(page.id, ref.b) : ref;
};
function take(refs) {
  if (isText(refs[0]) && !writing()) S.entered = Date.now();
  if (isText(refs[0])) S.follow = true;
  lastKey = null;
  S.goal = undefined;
  S.sel = refs;
  [S.scope, S.since] = [refs.length === 1 ? scopeAtFirst(refs[0]?.make ? refs[0].up : refs[0]) : 'one', new Map()];
  S.menu = null;
  draw();
}
function show(p) {
  // The page may be one that is not drawn yet.
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(`.page[data-n="${pageNo(p)}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'instant' })));
  draw();
}
/** Goes to an element: to the document it is in, and there to the box it is in or to where it begins. */
function goToElement(i) {
  S.menu = null;
  goTo(i);
  set = setPages(D());
  const e = el(i);
  take([]);
  if (!e) return;
  const own = set.flatMap((page) => page.boxes.map((one) => ({ page, one }))).find(({ one }) => ['text', 'image'].includes(one.what) && one.b.text === i);
  if (own && !(D().row.length && own.one.b.fill && i === P().doc)) take([boxRef(own.page.id, own.one.b.id)]);
  const at = own ? own.page.n : [e.title, ...e.blocks].map((p) => placeOf({ i: p.id, at: 0 })).find(Boolean)?.n;
  if (at !== undefined) show(set[at].id);
}

// ---- drawing the window ----

function rowsOf(doc) {
  const n = set.length;
  if (!doc.facing) return set.map((_, i) => [i]);
  const out = opens(doc, 0) || !n ? [] : [[-1, 0]];
  for (let i = out.length; i < n; i += 2) out.push([i, i + 1 < n ? i + 1 : -1]);
  return doc.spine === 'right' ? out.map((two) => two.reverse()) : out;
}
/**
 * What stands under a page on the desk: its number, by which it is selected. The pages that the text makes hang together
 * on one line with the one that repeats; a page of the writer's own has a grip that it is moved by.
 */
function tabOf(page) {
  const { n } = page;
  const beside = (k) => page.run && set[k]?.run === page.run;
  const line = page.run ? `<i class="${beside(n - 1) ? 'before' : ''} ${beside(n + 1) ? 'after' : ''}"></i>` : '';
  return `<div class="tab ${page.auto ? 'made' : 'laid'}" data-tab="${n}">${line}<span>${page.auto ? '' : icon('grip-vertical')}${page.label}${page.alike && !page.auto ? icon('repeat') : ''}</span></div>`;
}
let shape = '';
let waiting = false;
function draw() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => ((waiting = false), paint()));
}
function paint() {
  // An element that was written in and is left has its name of its first words.
  const e = writing() && !writing().make ? elementOf(writing().i) : null;
  if (S.wrote && S.wrote !== e?.id) nameByWords(el(S.wrote));
  S.wrote = e?.id ?? null;
  set = setPages(D());
  if (D().fresh) S.told = { of: P().doc, pages: pagesTold() };
  const doc = D();
  const view = $('#pages');
  const across = doc.facing ? 2 : 1;
  const fit = Math.min((view.clientWidth - 70) / (across * doc.w), (view.clientHeight - 74) / doc.h);
  scale = S.zoom[S.at] ?? fit;
  const want = `${S.at}|${P().doc}|${doc.facing}|${doc.firstLeft}|${doc.spine}|${set.map((p) => [p.id, p.auto, p.run, p.alike, p.label]).join()}|${scale.toFixed(4)}|${doc.w}|${doc.h}`;
  if (want !== shape) {
    shape = want;
    const size = `width:${doc.w * scale}px;height:${doc.h * scale}px`;
    const cell = (n) =>
      n < 0 ? `<div style="${size}"></div>`
      : set[n].blank ? `<div class="stand"><div class="blank" style="${size}"></div><div class="tab"></div></div>`
      : `<div class="stand"><div class="page" data-n="${n}" style="${size}"><canvas></canvas><div class="over"></div></div>${tabOf(set[n])}</div>`;
    $('#sheet').innerHTML = rowsOf(doc).map((r) => `<div class="row">${r.map(cell).join('')}</div>`).join('');
  }
  S.sel = S.sel.map(whereNow).filter((r) => standsAt(r).length);
  // What one was asked to press for is no more, as where one went to another document.
  if (S.goingOn && !boxNow(S.goingOn)) S.goingOn = S.into = null;
  if (S.tying && !placeOf(S.tying)) S.tying = null;
  drawPages();
  drawOver();
  drawTree();
  drawPanel();
  drawPile();
  placePen();
  drawTop();
  drawMenu();
  placeAsk();
}
/** What one is asked to press is said at the box that it is about, or at the edge of the view where that is out of sight. */
function placeAsk() {
  const ask = $('#tying');
  if (ask.hidden) return;
  const ref = S.goingOn;
  // What is changed in the whole has no place of its own: it is said at the top of the view.
  if (S.changing) return void Object.assign(ask.style, { left: `${($('#stage').clientWidth - ask.offsetWidth) / 2}px`, top: '10px' });
  const word = S.tying && placeOf(S.tying);
  const r = ref ? around(boxNow(ref)) : word && { x: word.line.x, y: word.line.y, w: 0, h: word.line.h };
  const page = r && pageEl(ref ? pageNo(ref.p) : word.n)?.getBoundingClientRect();
  if (!page) return;
  const view = $('#stage').getBoundingClientRect();
  const [top, foot] = [page.top + r.y * scale - view.top, page.top + (r.y + r.h) * scale - view.top];
  const y = top - ask.offsetHeight - 9 > 6 ? top - ask.offsetHeight - 9 : foot + 9;
  ask.style.left = `${Math.max(8, Math.min(page.left + r.x * scale - view.left, view.width - ask.offsetWidth - 24))}px`;
  ask.style.top = `${Math.max(8, Math.min(y, view.height - ask.offsetHeight - 14))}px`;
}
function drawPages() {
  const view = $('#pages').getBoundingClientRect();
  for (const el of document.querySelectorAll('.page')) {
    const r = el.getBoundingClientRect();
    if (r.bottom < view.top - 200 || r.top > view.bottom + 200) continue;
    // Between a change and its drawing the pages on the screen may be others than those there are.
    const n = Number(el.dataset.n);
    if (set[n] && !set[n].blank) drawPage($('canvas', el), D(), set[n], scale);
  }
}
const styleAt = ({ x, y, w, h, about }) => {
  const turn = about?.turn ? `transform:rotate(${about.turn}deg);transform-origin:${(about.x + about.w / 2 - x) * scale}px ${(about.y + about.h / 2 - y) * scale}px;` : '';
  return `left:${x * scale}px;top:${y * scale}px;width:${w * scale}px;height:${h * scale}px;${turn}`;
};
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
/** On something low or narrow the handles in the middle of its sides would hide what stands there. */
const roomFor = (at) => HANDLES.filter((h) => (!['n', 's'].includes(h) || at.h * scale > 38) && (!['e', 'w'].includes(h) || at.w * scale > 38));
function drawOver() {
  // Something was changed, and is drawn whole in a moment.
  if (waiting) return;
  const on = new Map();
  const put = (n, html) => on.set(n, (on.get(n) ?? '') + html);
  for (const page of set)
    for (const { b, what, items, full } of page.boxes) {
      if (['text', 'words', null].includes(what) && !items.some((i) => !i.lines || i.lines.some((l) => l.words.some((w) => w.t))) && !b.bg && !b.border) put(page.n, `<i class="empty" style="${styleAt({ ...b, about: b })}"></i>`);
      if (full) put(page.n, `<i class="full" data-on="${b.id}" style="${styleAt({ x: b.x + b.w, y: b.y + b.h, w: 0, h: 0, about: b })}">${icon('plus')}</i>`);
    }
  if (S.hover && !S.drag && !S.adding && !S.sel.some((r) => same(r, S.hover))) for (const at of standsAt(S.hover)) put(at.n, `<i class="would${S.hover.k === 'page' ? ' whole' : ''}" style="${styleAt(at)}"></i>`);
  for (const ref of S.sel)
    for (const at of standsAt(ref)) {
      const what = ref.k === 'box' ? boxSet(ref).what : ref.k;
      const line = what === 'line';
      const table = what === 'table' || (what === 'home' && blockOf(boxNow(ref).home)?.type === 'table');
      const sized = S.sel.length === 1 && ['box', 'pic', 'table'].includes(ref.k);
      const handles = sized ? (table ? ['e', 'w'] : ['pic', 'home'].includes(what) ? ['nw', 'ne', 'se', 'sw'] : line ? (at.w > at.h ? ['e', 'w'] : ['n', 's']) : roomFor(at)).map((h) => `<b class="h ${h}" data-h="${h}"></b>`).join('') : '';
      if (ref.k === 'text' && !at.w) put(at.n, `<i class="cursor" style="${styleAt(at)}"></i>`);
      else put(at.n, `<i class="taken of-${ref.k}" style="${styleAt(at)}">${handles}</i>`);
    }
  if (writing()) {
    const box = holding(S.sel[0]);
    for (const at of box ? standsAt(box) : []) put(at.n, `<i class="written" style="${styleAt(at)}"></i>`);
    // What stands there as a field is seen to be one while one writes, and most the one that the cursor is at.
    const field_ = fieldHere();
    for (const { page, one, item } of box ? pieces() : [])
      if (page.id === box.p && one.b.id === box.b && item.lines)
        for (const line of item.lines) for (const word of line.words) {
          let [x, letter] = [word.x, word.at];
          for (const piece of word.pieces) {
            if (piece.shown) put(page.n, `<i class="field-in${field_ && item.p === field_.p && letter === field_.at ? ' on' : ''}" style="${styleAt({ x, y: line.y, w: piece.w, h: line.h, about: one.b })}"></i>`);
            x += piece.w;
            letter += piece.t.length;
          }
        }
  }
  // The boxes that a text goes through, in their order.
  const through = S.sel.length === 1 && S.sel[0].k === 'box' ? goesThrough(S.sel[0]) : [];
  if (through.length > 1)
    through.forEach(({ pg: page, one: { b } }, k) => put(page.n, `<i class="through" style="${styleAt({ ...b, about: b })}"></i><i class="count" style="${styleAt({ x: b.x, y: b.y, w: 0, h: 0, about: b })}">${k + 1}</i>`));
  // Where in the text it is that something stands with the text; and the words that are tied.
  for (const ref of S.sel.length === 1 ? S.sel : []) {
    const kept = ref.k === 'box' && !['like', 'master'].includes(boxNow(ref)?.from) && keptBox(ref);
    const at = kept?.block ? textBeside(kept.block)[sideOf(kept.block)] : kept ? kept.b.follow : ref.k === 'page' ? pg(ref.p).src.follow : null;
    const spot = at && placeOf(at) && caretRect({ j: at.i, b: at.at });
    if (spot) put(spot.n, `<i class="anchor" style="${styleAt(spot)}"></i><i class="anchor-sign" style="${styleAt({ ...spot, x: placeOf(at).line.from })}">${icon('anchor')}</i>`);
  }
  const tied = (at, more = '') => {
    const p = paraOf(at.i);
    const [a, b] = p ? wordAt(p.t, at.at) : [0, 0];
    for (const spot of b > a ? standsAt({ k: 'text', i: at.i, a, j: at.i, b }) : []) put(spot.n, `<i class="tied${more}" style="${styleAt(spot)}"></i>`);
  };
  const within = S.sel.length === 1 && holding(S.sel[0]) && boxNow(holding(S.sel[0]))?.text;
  for (const { a, b } of D().ties ?? []) if (S.tying || [a, b].some((one) => ROOT.get(one.i)?.id === within)) tied(a), tied(b);
  if (S.tying) tied(S.tying, ' first');
  if (S.goingOn) for (const at of standsAt(S.goingOn)) put(at.n, `<i class="through" style="${styleAt(at)}"></i>`);
  if (S.into) for (const at of S.into.box ? standsAt(S.into.box) : [S.into.at]) put(at.n, `<i class="coming" style="${styleAt(at)}"></i>`);
  const table = S.sel.length === 1 && tableOf(S.sel[0]);
  if (table)
    for (const { page, item } of pieces())
      if (item.type === 'table' && item.block.id === table)
        item.rows[0].slice(0, -1).forEach((c) => put(page.n, `<b class="col" data-c="${c.c}" style="left:${(c.x + c.w) * scale}px;top:${item.y * scale}px;height:${item.h * scale}px"></b>`));
  for (const g of S.guides) put(g.n, `<u style="${g.x === undefined ? `left:0;right:0;height:1px;top:${g.y * scale}px` : `top:0;bottom:0;width:1px;left:${g.x * scale}px`}"></u>`);
  if (S.adding?.at) put(S.adding.at.n, `<i class="coming ${S.adding.kind}" style="${styleAt(S.adding.at)}"></i>`);
  for (const el of document.querySelectorAll('.page')) {
    const html = on.get(Number(el.dataset.n)) ?? '';
    const over = $('.over', el);
    if (over.innerHTML !== html) over.innerHTML = html;
  }
  $('#sheet').classList.toggle('adding', !!S.adding || !!S.goingOn);
  // A text never goes back: the pages before are out of reach while one says where it goes on.
  for (const el of document.querySelectorAll('.page')) el.classList.toggle('past', !!S.goingOn && Number(el.dataset.n) < pageNo(S.goingOn.p));
  drawThrough(S.lines && through[0]?.one.run ? through : []);
  const taken = S.sel.filter((r) => r.k === 'page').map((r) => pageNo(r.p));
  for (const el of document.querySelectorAll('.tab')) {
    const n = Number(el.dataset.tab);
    el.classList.toggle('on', taken.includes(n));
    el.parentElement.classList.toggle('drop-before', S.drop?.beside === n && !S.drop.after);
    el.parentElement.classList.toggle('drop-after', S.drop?.beside === n && !!S.drop.after);
  }
}

/** A line from the foot of each box of a text to the top of the next. */
function drawThrough(through) {
  let svg = $('#through');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'through';
    $('#sheet').append(svg);
  }
  const sheet_ = $('#sheet').getBoundingClientRect();
  const at = ({ pg: page, one: { b } }, end) => {
    const r = document.querySelector(`.page[data-n="${page.n}"]`)?.getBoundingClientRect();
    return r && [r.left - sheet_.left + (b.x + (end ? b.w : 0)) * scale, r.top - sheet_.top + (b.y + (end ? b.h : 0)) * scale];
  };
  const lines = through.slice(1).map((next, k) => {
    const last = through[k];
    const [from, to] = [at(last, true), at(next, false)];
    return from && to ? `<path d="M${from} L${to}" marker-end="url(#arrow)"/><circle cx="${from[0]}" cy="${from[1]}" r="3.5"/>` : '';
  }).join('');
  const html = lines && `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z"/></marker></defs>${lines}`;
  if (svg.innerHTML !== html) svg.innerHTML = html;
}

/** The table that is selected, or that what is selected is in. */
const tableOf = (ref) => {
  for (const r of pathOf(ref).reverse()) {
    if (r.k === 'table' || r.k === 'cell') return r.i;
    const home = r.k === 'box' && boxNow(r)?.home;
    if (home && blockOf(home)?.type === 'table') return home;
  }
  return null;
};

// ---- the tree at the left ----

const pageOfElement = (e) => {
  const boxed = set.find((page) => page.boxes.some((one) => ['text', 'image', 'words'].includes(one.what) && one.b.text === e.id));
  return boxed?.label ?? [e.title, ...e.blocks].map((p) => placeOf({ i: p.id, at: 0 })).find(Boolean)?.pg.label;
};
let tree = '';
function drawTree() {
  if (S.naming) return;
  const mine = S.sel.length === 1 && (isText(S.sel[0]) && !S.sel[0].make && listOf(S.sel[0].i) ? elementOf(S.sel[0].i)?.id : boxNow(holding(S.sel[0]) ?? {})?.text);
  const on = mine || P().at;
  const seen = (e) => e.id === P().doc || pageOfElement(e) !== undefined || under(e.id).some(seen);
  const rows = (e, deep) => {
    const at = pageOfElement(e);
    const [doc, all] = [P().docs[e.id] && !P().docs[e.id].off, under(e.id)];
    const mark = `${on === e.id ? 'on' : ''}${e.in ? '' : ' top'}${seen(e) ? '' : ' off'}${e.title.t ? '' : ' unnamed'}${S.folded.has(e.id) ? ' folded' : ''}`;
    const fold = all.length && e.in ? `<i data-fold="${e.id}">${icon('chevron-down')}</i>` : '<i></i>';
    return `<button data-el="${e.id}" class="${mark}" style="padding-left:${2 + deep * 13}px">${fold}${doc ? icon('file-text') : isImage(e) ? icon('image') : ''}<span>${clean(nameOfEl(e))}</span><em>${at ?? ''}</em></button>${S.folded.has(e.id) ? '' : all.map((c) => rows(c, deep + 1)).join('')}`;
  };
  const html = rows(topElement(), 0);
  if (html !== tree) $('#tree div').innerHTML = tree = html;
}
/** The name written where it stands in the tree. */
function rename(i) {
  const button = $(`#tree [data-el="${i}"]`);
  if (!button) return;
  S.menu = null;
  S.naming = { i };
  const input = document.createElement('input');
  input.value = el(i).title.t;
  $('span', button).replaceWith(input);
  input.focus();
  input.select();
  drawMenu();
}
function named(input, keep) {
  if (!S.naming) return;
  const { i } = S.naming;
  S.naming = null;
  tree = '';
  const t = input.value.trim();
  if (keep && t && t !== el(i).title.t) change(() => (el(i).title.t = t));
  draw();
}
/** An element is typeset, with pages of its own; or no longer, and they are kept until it is again. The top always is. */
function typesetFrom(i) {
  S.menu = null;
  const design_ = P().docs[i];
  change(() => {
    if (design_ && !design_.off) (design_.off = true), goTo(P().at);
    else typeset(i);
  });
  take([]);
}

const show1 = (v) => String(Math.round(v * 100) / 100);
function fieldHtml(f) {
  const v = f.get();
  const flash = S.flash === f.id ? ' flash' : '';
  const label = f.label ? `<span>${clean(f.label)}</span>` : '';
  const off = f.off ? ' disabled' : '';
  // What is done with what a field stands for, right beside it.
  const tools = f.tools ? `<span class="tools">${f.tools.map(([k, mark, on, no]) => `<button data-tool="${k}" class="${on ? 'on' : ''}" aria-label="${k}"${no ? ' disabled' : ''}>${icon(mark)}</button>`).join('')}</span>` : '';
  const row = (inner, more = '') => `<div class="field${flash}${more}${f.off ? ' off' : ''}" data-f="${f.id}">${label}${tools ? `<span class="with">${inner}${tools}</span>` : inner}</div>`;
  const option = ([k, t, no]) => `<option value="${clean(k)}"${k === v ? ' selected' : ''}${no ? ' disabled' : ''}>${clean(t)}</option>`;
  switch (f.type) {
    case 'num': return row(`<span class="num"><input inputmode="decimal" value="${show1(f.unit === 'mm' ? Math.round(v * 10) / 10 : v)}" aria-label="${clean(f.label)}"${off}>${f.unit ? `<em>${f.unit}</em>` : ''}<button data-by="-1" tabindex="-1"${off}>${icon('minus')}</button><button data-by="1" tabindex="-1"${off}>${icon('plus')}</button></span>`);
    case 'buttons': return row(`<span class="buttons">${f.options.map(([k, t, mark, no], i) => `<button data-o="${i}"${no || f.off ? ' disabled' : ''}>${icon(mark)}<span>${clean(t)}</span></button>`).join('')}</span>`, ' under');
    case 'text': return row(`<input class="line" value="${clean(v)}" aria-label="${clean(f.label)}" autocomplete="off" spellcheck="false"${off}>`, f.full ? ' under' : '');
    case 'select': return row(`<span class="sel"><select aria-label="${clean(f.label)}"${off}>${f.options.map((o) => (o.group ? (o.options.length ? `<optgroup label="${clean(o.group)}">${o.options.map(option).join('')}</optgroup>` : '') : option(o))).join('')}</select>${icon('chevron-down')}</span>`, f.full ? ' under' : '');
    case 'menu': return row(`<button class="list" data-types aria-label="${clean(f.label)}"${off}><span>${clean(v)}</span>${icon('chevron-down')}</button>`);
    case 'choice': return row(`<span class="choice">${f.options.map(([k, t, no], i) => `<button data-o="${i}" class="${k === v ? 'on' : ''}"${no || f.off ? ' disabled' : ''}>${clean(t)}</button>`).join('')}</span>`, f.label && f.label.length < 12 && f.options.length < 3 ? '' : f.label ? ' under' : ' wide');
    case 'icons': return row(`<span class="choice icons">${f.options.map(([k, n], i) => `<button data-o="${i}" class="${k === v ? 'on' : ''}" aria-label="${k}">${icon(n)}</button>`).join('')}</span>`);
    case 'toggles': return row(`<span class="choice icons">${f.options.map(([k, n], i) => `<button data-o="${i}" class="${v[k] ? 'on' : ''}" aria-label="${k}">${icon(n)}</button>`).join('')}</span>`);
    case 'switch': return row(`<button class="switch${v ? ' on' : ''}" role="switch" aria-checked="${!!v}" aria-label="${clean(f.label)}"${off}><i></i></button>`);
    case 'colour': {
      const own = v && !COLOURS.includes(v);
      return row(`<span class="colours">${f.none ? `<button data-colour="" class="no${v ? '' : ' on'}" aria-label="None"></button>` : ''}${COLOURS.map((c) => `<button data-colour="${c}" class="${c === v ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('')}<label class="own${own ? ' on' : ''}" style="${own ? `background:${v}` : ''}"><input type="color" value="${v || '#888888'}"></label></span>`, ' high');
    }
  }
}
let shownFields = new Map();
const actionsHtml = () =>
  CAN[kindNow()].map((a) => `<button data-act="${a}"${DO[a].can() ? '' : ' disabled'}>${icon(DO[a].icon)}<span>${DO[a].name}</span></button>`).join('');
const pathHtml = () => {
  if (S.sel.length > 1) return '';
  const way = [null, ...pathOf(S.sel[0])];
  return way.slice(0, -1).map((r, i) => `<button data-way="${i}">${clean(nameOf(r))}</button><s>›</s>`).join('');
};
const scopeHtml = (ref) => {
  const scopes = S.sel.length === 1 && scopesOf(ref);
  return scopes ? `<div class="scope"><span>Applies to</span><span class="choice">${scopes.map(([k, t, no]) => `<button data-scope="${k}" class="${S.scope === k ? 'on' : ''}"${no ? ' disabled' : ''}>${clean(t)}</button>`).join('')}</span></div>` : '';
};
const titleNow = () => (S.sel.length > 1 ? `${S.sel.length} selected` : nameOf(S.sel[0]));

/**
 * All that is on a page, in the one pile that it lies in, from front to back: the page of what is selected, or the one
 * in view. The list is the same whatever is selected there, which is marked. A line of it selects a thing, however well
 * hidden, and dragged up or down it brings that further to the front or back.
 */
const pileRef = (b) => ({ k: 'box', p: set[pageHere()].id, b, up: { k: 'page', p: set[pageHere()].id } });
let pile = '';
function drawPile() {
  const page = set[pageHere()];
  $('#pile').hidden = !page;
  if (!page || row?.to) return;
  const all = [...page.boxes].reverse();
  const on = S.sel.map((r) => holding(r)?.b);
  const html = all.map(({ b }) => `<button data-row="${b.id}" class="${on.includes(b.id) ? 'on' : ''}"><canvas width="52" height="52"></canvas><span>${clean(nameOf(pileRef(b.id)))}${wordsIn(pileRef(b.id))}</span></button>`).join('')
    + (page.gaps ?? []).map((b) => `<button data-gap="${b.id}" class="gap"><i></i><span>${clean(nameOfBox(b))} <q>${clean(nameWithin(b))}</q></span><em>Put back</em></button>`).join('');
  const box = $('#pile div');
  $('#pile h3 em').textContent = nameOf({ k: 'page', p: page.id });
  if (html !== pile) {
    box.innerHTML = pile = html;
    $('.on', box)?.scrollIntoView({ block: 'nearest' });
  }
  // A small image of each, so that several of one kind are told apart.
  [...box.querySelectorAll('[data-row]')].forEach((el, i) => {
    const c = $('canvas', el).getContext('2d');
    const r = around(all[i].b);
    const k = 48 / Math.max(r.w, r.h, 1);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 52, 52);
    c.setTransform(k, 0, 0, k, 26 - (r.x + r.w / 2) * k, 26 - (r.y + r.h / 2) * k);
    drawBox(c, all[i]);
  });
}
/** A thing put right before or after another, from front to back. */
function putInPile(b, beside, after) {
  const all = [...set[pageHere()].boxes].reverse().map((one) => one.b.id).filter((one) => one !== b);
  all.splice(all.indexOf(beside) + (after ? 1 : 0), 0, b);
  change(() => all.reverse().forEach((one, z) => boxNow(pileRef(one)).z !== z && sayOfBox(pileRef(one), { z }, 'one')));
}

/**
 * The panel drawn anew. Where it has the same fields as before they stay, and only what they show is changed: so a press
 * on one of them is not lost while what was written in another is taken.
 */
function renew(panel, html) {
  const next = document.createElement('div');
  next.innerHTML = html;
  const fieldsOf = (one) => [...one.querySelectorAll('[data-f]')].map((f) => f.dataset.f).join();
  if (fieldsOf(next) !== fieldsOf(panel)) return void (panel.innerHTML = html);
  const alike = (a, b) => {
    if (a.nodeType === 3) return void (a.data !== b.data && (a.data = b.data));
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    const [old, fresh] = [[...a.childNodes], [...b.childNodes]];
    fresh.forEach((one, k) => {
      if (!old[k]) a.append(one);
      else if (old[k].nodeName === one.nodeName) alike(old[k], one);
      else old[k].replaceWith(one);
    });
    old.slice(fresh.length).forEach((one) => one.remove());
    // What is being written is not touched.
    if (a.nodeName === 'INPUT' && !(a === document.activeElement && a.value !== a.told)) a.value = a.told = b.value;
    if (a.nodeName === 'SELECT') a.value = b.value;
  };
  alike(panel, Object.assign(next, { id: panel.id }));
}
/** How much of a text has no room, at the last of its boxes. */
const leftOver = () => {
  const box = S.sel.length === 1 && holding(S.sel[0]);
  const full = box && boxSet(box)?.full;
  return full ? `<p class="left">${full} ${full === 1 ? 'line' : 'lines'} left over</p>` : '';
};
function drawPanel() {
  const panel = $('#panel');
  if (panel.hidden) return;
  const on = panel.contains(document.activeElement) ? document.activeElement : null;
  if (S.drag && on) on.blur();
  const back = on?.closest('[data-f]')?.dataset.f;
  const top = panel.scrollTop;
  const groups = S.sel.length > 1 ? (boxesTaken().length ? [['', [centreField(boxesTaken())]]] : []) : groupsOf(S.sel[0]);
  shownFields = new Map(groups.flatMap(([, fs]) => fs.map((f) => [f.id, f])));
  const acts = actionsHtml();
  const html = `<header><nav>${pathHtml()}</nav><h2>${clean(titleNow())}</h2>${leftOver()}</header>
    ${acts ? `<div class="acts">${acts}</div>` : ''}${scopeHtml(S.sel[0])}
    ${groups.map(([name, fs]) => `<section>${name ? `<h3>${clean(name)}</h3>` : ''}${fs.map(fieldHtml).join('')}</section>`).join('')}`;
  renew(panel, html);
  panel.scrollTop = top;
  if (S.flash) {
    const el = $(`[data-f="${S.flash}"]`, panel);
    el?.scrollIntoView({ block: 'nearest' });
    $('input:not([type=color]), select', el ?? panel)?.focus?.({ preventScroll: true });
    setTimeout(() => (S.flash = null), 60);
  } else if (back) $(`[data-f="${back}"] :is(input, select)`, panel)?.focus({ preventScroll: true });
}

function drawTop() {
  for (const b of document.querySelectorAll('[data-doc]')) b.classList.toggle('on', b.dataset.doc === S.at);
  for (const b of document.querySelectorAll('[data-first]')) b.classList.toggle('on', b.dataset.first === S.first);
  $('#undo').disabled = !now().past.length;
  $('#redo').disabled = !now().next.length;
  $('#zoom').textContent = `${Math.round((scale / (96 / 72)) * 100)} %`;
  $('#where').textContent = set[pageHere()]?.label ?? '';
  $('#name').textContent = nameOfEl(topElement());
  $('#tying').hidden = !S.tying && !S.goingOn && !S.changing;
  $('#done').hidden = !S.changing;
  $('#untying').hidden = !!S.changing;
  $('#tying span').textContent = S.changing ? changingTold() : S.goingOn ? 'Press a box, or draw a new one' : 'Press a word in another text';
  const list = $('#found');
  const those = foundNow();
  list.hidden = !S.find.trim() || document.activeElement !== $('#find');
  list.innerHTML = those.length
    ? those.map((f, i) => `<button data-found="${FIND.indexOf(f)}" class="${i === (S.active ?? 0) ? 'at' : ''}"${whereOf(f) ? '' : ' disabled'}><span>${clean(f.label)}</span><em>${clean(f.of.replace('Document', short(nameOf(null))))}</em></button>`).join('')
    : '<p>No matches</p>';
}
/** The two places a page can be added at, where the page one is at hangs together with others. */
const wheres = () => {
  const L = runningPage(set[pageHere()]);
  return L ? [['page', 'After this page'], ['run', `After “${short(nameOfRun(L))}”`]] : [['page', 'After this page']];
};
function askWhere(from) {
  const r = from?.getBoundingClientRect?.() ?? { left: innerWidth / 2, bottom: innerHeight / 3 };
  S.menu = { where: true, x: r.left, y: r.bottom + 4 };
  draw();
}
function drawMenu() {
  const menu = $('#menu');
  menu.hidden = !S.menu;
  if (!S.menu) return;
  const item = (data, name, mark, more = '') => `<button ${data}>${mark ? icon(mark) : ''}<span>${clean(name)}</span>${more}</button>`;
  const places = () => wheres().map(([w, name]) => item(`data-where="${w}"`, name, 'file-plus')).join('');
  const act = (a) => (a === 'add' && asksWhere() ? `<h4>Add page</h4>${places()}<hr>` : `<button data-act="${a}"${DO[a].can() ? '' : ' disabled'}>${icon(DO[a].icon)}<span>${DO[a].name}</span><em>${DO[a].keys ?? ''}</em></button>`);
  let html;
  if (S.menu.where) html = places();
  else if (S.menu.fields) {
    html = fieldList().map(([f, name]) => item(`data-field="${f}"${saysHere(f) ? '' : ' disabled'}`, name)).join('');
  } else if (S.menu.types) {
    const type = ([t]) => item(`data-type="${clean(t)}"`, t, null, t === D().type ? '<em>✓</em>' : '');
    html = `${ownNames().length ? `<h4>Your own</h4>${ownNames().map(type).join('')}<hr>` : ''}${typeNames().map(type).join('')}`;
    // Said before the type is chosen, since the captions are by the type.
    html += `<hr>${item(`data-with${things().some((b) => !b.caption) ? '' : ' disabled'}`, 'Add captions', 'captions', S.captions ? '<em>✓</em>' : '')}${item('data-saving', 'Save as a type of your own…', 'plus')}`;
  } else if (S.menu.saving) {
    html = `<h4>Save as a type of your own</h4><div class="field"><input class="line" id="type-name" aria-label="Name" value="${clean(nameOfEl(topElement()))}"></div><div class="ask"><button data-save>Save</button></div>`;
  } else if (S.menu.add) {
    const no = set.length ? '' : ' disabled';
    const texts = set.some((page) => page.boxes.some((one) => one.what === 'text')) ? '' : ' disabled';
    const kinds_ = (list, off) => list.map(([a, name, mark]) => item(`data-add="${a}"${off}`, name, mark)).join('');
    html = kinds_([['words', 'Text box', 'type'], ['imagebox', 'Image box', 'image'], ['line', 'Line', 'slash'], ['shape', 'Shape', 'shapes']], no);
    html += `<hr><h4>In the text</h4>${kinds_([['image', 'Image', 'image']], texts)}${item(`data-add="field"${writing() ? '' : ' disabled'}`, 'Field', 'brackets')}`;
    html += asksWhere() ? `<hr><h4>Page</h4>${places()}` : `<hr>${item('data-where="page"', 'Page', 'file-plus')}`;
  } else if ('el' in S.menu) {
    const { el: i } = S.menu;
    const check = (on) => (on ? '<em>✓</em>' : '');
    html = [
      item(`data-tree="doc"${el(i).in ? '' : ' disabled'}`, 'Typeset from here', 'file-text', check(P().docs[i] && !P().docs[i].off)),
      item('data-tree="place"', 'New texts here', 'plus', check(placeSaid() === i)),
      item(`data-tree="out"${el(i).in ? '' : ' disabled'}`, 'Not printed', 'minus', check(el(i).out)),
      item('data-tree="name"', 'Rename', 'type'),
    ].join('');
  } else {
    html = CAN[kindNow()].map(act).join('');
    const those = S.menu.under ?? [];
    if (those.length > 1) html += `${html ? '<hr>' : ''}<h4>Select</h4>${those.map((r, i) => `<button data-under="${i}" class="${S.sel.some((s) => same(s, r)) ? 'on' : ''}"><span>${clean(nameOf(r))}${wordsIn(r)}</span></button>`).join('')}`;
  }
  menu.innerHTML = html;
  if (!html) return void (menu.hidden = true);
  menu.style.left = `${Math.min(S.menu.x, innerWidth - menu.offsetWidth - 8)}px`;
  menu.style.top = `${Math.min(S.menu.y, innerHeight - menu.offsetHeight - 8)}px`;
}
/** Where new elements are to go, as it is now, without making it. */
const placeSaid = () => D().newIn ?? under(P().doc).find((e) => e.holder)?.id ?? null;
/** Whether a field has something to say where one writes: where a text goes on it can only say in such a text. */
const saysHere = (f) => !['next', 'previous'].includes(f) || boxSet(holding(S.sel[0]) ?? {})?.what === 'text' || !!writing()?.make;
/** Which of several alike it is: by the name of its element, or its words as they stand on the page. */
const wordsIn = (r) => {
  const one = r.k === 'box' ? boxSet(r) : null;
  const printed = () => one.items.flatMap((i) => i.lines ?? []).flatMap((l) => l.words).map((w) => w.pieces.map((p) => p.shown ?? p.t).join('')).join(' ');
  const t = ['text', 'image'].includes(one?.what) || (one?.what === 'words' && !printed()) ? nameOfEl(el(one.b.text)) : one?.what === 'home' ? nameOfEl(elementOf(one.b.home)) : one?.what === 'words' ? `${nameOfEl(el(one.b.text))}: ${printed()}` : null;
  return t ? ` <q>${clean(t)}</q>` : '';
};

// ---- the pointer ----

function pointAt(event, within = null) {
  const el = within ?? document.elementsFromPoint(event.clientX, event.clientY).find((e) => e.classList?.contains('page'));
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { n: Number(el.dataset.n), x: (event.clientX - r.left) / scale, y: (event.clientY - r.top) / scale };
}
const movable = (ref) => ref && (ref.k === 'box' || ref.k === 'pic' || ref.k === 'table');
/** What the rest stands on, and is not drawn round with it: a box that fills the margins, the head and the number. */
const isGround = (b) => !!b.fill || b.from === 'master';
const holds = (ref, at) => standsAt(ref).some((r) => r.n === at.n && inside(turned(r.about?.turn ? r.about : { ...r, turn: 0 }, at.x, at.y), r));

function startAdding(kind) {
  S.sel = [];
  S.menu = null;
  S.adding = { kind, at: null };
  draw();
}
/**
 * What is drawn, from where it was begun: as large and of the form that one draws it. Of an image the program knows the
 * form, and keeps it; with Shift anything else is as wide as it is high.
 */
function comingAt(at, from, even) {
  const { kind } = S.adding;
  let [dx, dy] = [at.x - from.x, at.y - from.y];
  if (Math.hypot(dx, dy) * scale < 5) return null;
  if (kind === 'line') {
    const thick = 0.5 * MM;
    return Math.abs(dx) > Math.abs(dy) ? { n: from.n, x: Math.min(at.x, from.x), y: from.y, w: Math.abs(dx), h: thick } : { n: from.n, x: from.x, y: Math.min(at.y, from.y), w: thick, h: Math.abs(dy) };
  }
  const form = ['image', 'imagebox'].includes(kind) ? IMAGES.owl.naturalHeight / IMAGES.owl.naturalWidth : even ? 1 : 0;
  if (form) {
    const w = Math.max(Math.abs(dx), Math.abs(dy) / form);
    [dx, dy] = [dx < 0 ? -w : w, dy < 0 ? -w * form : w * form];
  }
  return { n: from.n, x: Math.min(from.x, from.x + dx), y: Math.min(from.y, from.y + dy), w: Math.max(Math.abs(dx), 3), h: Math.max(Math.abs(dy), 3) };
}
const pageEl = (n) => document.querySelector(`.page[data-n="${n}"]`);
function add() {
  const { kind, at } = S.adding;
  const { n } = at;
  S.adding = null;
  let ref;
  change(() => {
    // Which it is, the writer has said: one of the text there, or one in a box of its own.
    if (['image', 'imagebox'].includes(kind)) return void (ref = putFigure({ ...image(1, at.h / at.w, ''), caption: captionFor({ type: 'image' }) }, n, at, kind === 'image' ? 'text' : 'box'));
    const made = box(at.x, at.y, at.w, at.h, { z: topOf(n), wrap: 'round', ...{ words: {}, line: { kind: 'line', bg: '#1f2528' }, shape: { bg: '#dcd8cf' } }[kind] });
    putOn(made, n);
    ref = boxRef(set[n].id, made.id);
  });
  // A text box is written in at once.
  take([kind === 'words' ? { k: 'text', make: true, up: ref } : ref]);
}

$('#pages').addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  document.activeElement?.blur?.();
  S.menu = null;
  const at = pointAt(event);
  const view = $('#pages');
  view.setPointerCapture(event.pointerId);
  const from = { cx: event.clientX, cy: event.clientY, at };
  const tab = event.target.closest?.('[data-tab]');
  if (tab && !S.adding) {
    const at = set[Number(tab.dataset.tab)];
    const page = { k: 'page', p: at.id };
    return void (S.drag = { what: at.auto ? 'more-none' : 'page', ref: page, would: page, ...from });
  }
  if (S.adding) return at && (S.drag = { what: 'add', ...from, sat: true });
  const full = event.target.closest?.('[data-on]');
  if (full) return void (S.goingOn ? null : goOnFromHere(boxRef(set[Number(full.closest('.page').dataset.n)].id, full.dataset.on)));
  if (S.goingOn) return at && void (S.drag = { what: 'on', ...from });
  const handle = event.target.closest?.('[data-h]');
  if (handle) return void (S.drag = { what: 'size', h: handle.dataset.h, ref: S.sel[0], was: standsAt(S.sel[0])[0], ...from });
  const col = event.target.closest?.('[data-c]');
  if (col) return void (S.drag = { what: 'col', c: Number(col.dataset.c), ...from });
  if (!at) return void (S.drag = { what: 'around', ...from });
  if (S.tying) {
    const word = stackAt(at.n, at.x, at.y)[0].find((r) => r.k === 'text' && !r.make);
    if (word) tieTo({ i: word.i, at: word.a });
    return;
  }
  const on = S.sel.find((r) => holds(r, at));
  const would = wouldTake(at.n, at.x, at.y);
  const near = writing() && isText(would) && !would.make && !writing().make && ROOT.get(would.i) === ROOT.get(writing().i) && !!listOf(would.i) === !!listOf(writing().i);
  if (event.shiftKey && near) return moveCursor({ i: would.i, at: would.a }, true);
  // Shift takes more things, or, where what is pressed is dragged, moves it straight.
  if (event.shiftKey) return void (S.drag = { what: 'more', ref: movable(would) ? would : (pathOf(would).findLast(movable) ?? would), ...from });
  if (on && movable(on)) return void (S.drag = { what: 'move', refs: S.sel, would, ...from });
  // The side of a box that fills the margins is dragged at once, and so is an image in a text.
  if (would.k === 'box' && boxNow(would).fill && edgeAt(at.n, at.x, at.y)) {
    const b = boxNow(would);
    const off = { w: Math.abs(at.x - b.x), e: Math.abs(at.x - b.x - b.w), n: Math.abs(at.y - b.y), s: Math.abs(at.y - b.y - b.h) };
    const h = Object.keys(off).reduce((x, y) => (off[y] < off[x] ? y : x));
    return void (S.drag = { what: 'size', h, ref: would, refs: [would], fresh: true, would, was: standsAt(would)[0], ...from });
  }
  const pic = stackAt(at.n, at.x, at.y)[0].find((r) => r.k === 'pic');
  if (pic) return void (S.drag = { what: 'move', refs: [pic], fresh: true, would, ...from });
  // What is no text is moved at once; a drag over words selects them; from anywhere else it draws round things.
  if (movable(would)) return void (S.drag = { what: 'move', refs: [would], fresh: true, would, ...from });
  const word = stackAt(at.n, at.x, at.y)[0].find((r) => r.k === 'text' && !r.make && (!r.near || writing()));
  S.drag = word ? { what: 'words', word, would, ...from } : { what: 'around', would, ...from };
});

function snapTo(rect, n, edges, skip, was = null) {
  const within = 5 / scale;
  const [xs, ys] = [[0, D().w / 2, D().w], [0, D().h / 2, D().h]];
  for (const { b } of set[n].boxes) {
    if (skip.includes(b.id)) continue;
    const r = around(b);
    xs.push(r.x, r.x + r.w / 2, r.x + r.w);
    ys.push(r.y, r.y + r.h / 2, r.y + r.h);
  }
  // What is moved up or down keeps where it stood across, and the other way, unless it is taken well aside.
  if (was) {
    const [dx, dy] = [Math.abs(rect.x - was.x), Math.abs(rect.y - was.y)];
    if (dy > 3 * dx) return (S.guides = []), { x: was.x - rect.x, y: snapTo(rect, n, { ...edges, x: () => [] }, skip).y };
    if (dx > 3 * dy) return (S.guides = []), { y: was.y - rect.y, x: snapTo(rect, n, { ...edges, y: () => [] }, skip).x };
  }
  const best = (own, all) => {
    let out = null;
    for (const o of own) for (const a of all) if (Math.abs(a - o) < within && (!out || Math.abs(a - o) < Math.abs(out.by))) out = { by: a - o, at: a };
    return out;
  };
  const x = best(edges.x(rect), xs);
  const y = best(edges.y(rect), ys);
  S.guides = [...(x ? [{ n, x: x.at }] : []), ...(y ? [{ n, y: y.at }] : [])];
  return { x: x?.by ?? 0, y: y?.by ?? 0 };
}
const ALL = { x: (r) => [r.x, r.x + r.w / 2, r.x + r.w], y: (r) => [r.y, r.y + r.h / 2, r.y + r.h] };

function begin(d) {
  if (d.moves) return true;
  d.moves = true;
  if (d.fresh) (S.sel = d.refs), (S.scope = d.refs.length === 1 ? scopeAtFirst(d.refs[0]) : 'one'), (S.since = new Map());
  if (['move', 'size', 'col'].includes(d.what)) {
    keepBefore();
    delete D().fresh;
  }
  if (d.what === 'move') {
    // An image or a table of a text that is dragged is fixed where it is let go.
    d.refs = d.refs.filter((ref) => movable(ref) && (ref.k === 'box' || canFix(blockOf(ref.i)))).map((ref) => (ref.k === 'box' ? ref : fixFigure(ref)));
    set = setPages(D());
    S.sel = d.refs = d.refs.map(whereNow);
    d.was = d.refs.map((ref) => ({ ...boxNow(ref) }));
  }
  return true;
}
$('#pages').addEventListener('pointermove', (event) => {
  const d = S.drag;
  const at = pointAt(event);
  if (d) d.now = { x: event.clientX, y: event.clientY };
  // It is drawn on the page where it was begun, and may go past its edges.
  if (S.adding && d?.what === 'add') S.adding.at = comingAt(pointAt(event, pageEl(d.at.n)), d.at, event.shiftKey);
  if (!d) {
    if (S.adding) return;
    if (S.goingOn) {
      const on = at && boxToGoOnIn(at);
      S.into = on ? { box: on } : null;
      return drawOver();
    }
    const hover = at ? wouldTake(at.n, at.x, at.y) : null;
    const big = event.target.closest?.('[data-h], [data-c]');
    if (isText(hover)) return ($('#sheet').style.cursor = 'text'), S.hover && ((S.hover = null), drawOver());
    $('#sheet').style.cursor = big ? '' : at && S.sel.some((r) => movable(r) && holds(r, at)) ? 'move' : hover?.k === 'text' ? 'text' : 'default';
    if (same(hover, S.hover) || (!hover && !S.hover)) return;
    S.hover = big ? null : hover;
    return drawOver();
  }
  if (d.what === 'add') return drawOver();
  const [dx, dy] = [(event.clientX - d.cx) / scale, (event.clientY - d.cy) / scale];
  if (!d.moves && Math.hypot(dx, dy) * scale < 4) return;
  if (d.what === 'on') {
    if (d.at.n < pageNo(S.goingOn.p)) return;
    const to = pointAt(event, pageEl(d.at.n));
    S.into = { at: { n: d.at.n, x: Math.min(to.x, d.at.x), y: Math.min(to.y, d.at.y), w: Math.max(Math.abs(to.x - d.at.x), 8), h: Math.max(Math.abs(to.y - d.at.y), 8) } };
    return drawOver();
  }
  if (d.what === 'more' && movable(d.ref)) {
    const those = S.sel.filter(movable);
    Object.assign(d, { what: 'move', fresh: true, refs: those.some((r) => same(r, d.ref)) ? those : [...those, d.ref] });
  }
  if (d.what === 'more' || d.what === 'more-none') return;
  if (d.what === 'page') {
    d.moves = true;
    S.sel = [d.ref];
    S.drop = dropAt(event);
    document.body.classList.add('dragging');
    return draw();
  }
  begin(d);
  if (d.what === 'move') moveTo(d, dx, dy, at, event.shiftKey);
  else if (d.what === 'size') sizeTo(d, dx, dy, event);
  else if (d.what === 'col') {
    const block = blockOf(tableOf(S.sel[0]));
    const item = [...pieces()].find((p) => p.item.type === 'table' && p.item.block === block)?.item;
    d.share ??= block.cols[d.c];
    sizeColumn(block, d.c, d.share + dx / item.w);
  } else if (d.what === 'words') {
    const list = listOf(d.word.i) ?? [paraOf(d.word.i)];
    const to = at && caretNear(at.n, at.x, at.y, (i) => list.some((p) => p.id === i));
    if (to) S.sel = [{ k: 'text', i: d.word.i, a: d.word.a, j: to.i, b: to.at, up: d.word.up }];
  } else if (d.what === 'around') {
    const [x0, x1] = [Math.min(d.cx, event.clientX), Math.max(d.cx, event.clientX)];
    const [y0, y1] = [Math.min(d.cy, event.clientY), Math.max(d.cy, event.clientY)];
    Object.assign($('#round').style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
    $('#round').hidden = false;
    S.sel = set.flatMap((page) => {
      const el = document.querySelector(`.page[data-n="${page.n}"]`)?.getBoundingClientRect();
      return page.boxes.filter(({ b }) => el && !isGround(b)).filter(({ b }) => {
        const r = around(b);
        const [l, t] = [el.left + r.x * scale, el.top + r.y * scale];
        return l < x1 && l + r.w * scale > x0 && t < y1 && t + r.h * scale > y0;
      }).map(({ b }) => ({ k: 'box', p: page.id, b: b.id, up: { k: 'page', p: page.id } }));
    });
    [S.scope, S.since] = ['one', new Map()];
  }
  draw();
});

const canFix = (block) => Object.values(textBeside(block)).some(Boolean);
function moveTo(d, dx, dy, at, straight) {
  const single = d.refs.length === 1;
  if (straight) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0);
  if (!single) {
    // Several keep their places to each other: they are moved, and held straight, as one.
    const all = d.was.map(around);
    const [x, y] = [Math.min(...all.map((r) => r.x)), Math.min(...all.map((r) => r.y))];
    const whole = { x, y, w: Math.max(...all.map((r) => r.x + r.w)) - x, h: Math.max(...all.map((r) => r.y + r.h)) - y };
    const by = straight ? { x: 0, y: 0 } : snapTo({ ...whole, x: x + dx, y: y + dy }, pageNo(d.refs[0].p), ALL, d.refs.map((r) => r.b), whole);
    (dx += by.x), (dy += by.y);
  }
  d.refs.forEach((ref, i) => {
    const was = d.was[i];
    let to = { x: was.x + dx, y: was.y + dy, w: was.w, h: was.h };
    if (single && !straight && at && at.n !== pageNo(ref.p) && !set[at.n]?.blank) ref = toPage(d, ref, at);
    const n = pageNo(ref.p);
    if (d.crossed) to = { ...to, ...onPage(d, n) };
    if (single && !straight) {
      const by = snapTo(around({ ...was, ...to }), n, ALL, [ref.b], d.crossed ? null : around(was));
      (to.x += by.x), (to.y += by.y);
    }
    const said = { x: to.x, y: to.y, w: to.w };
    if (single) say('place', (sc) => sayOfBox(ref, said, sc));
    else sayOfBox(ref, said);
  });
}
/** Where on a page something that has come from another is, by where the pointer is over it. */
function onPage(d, n) {
  const page = document.querySelector(`.page[data-n="${n}"]`)?.getBoundingClientRect();
  return page ? { x: (d.now.x - page.left) / scale - d.at.x + d.was[0].x, y: (d.now.y - page.top) / scale - d.at.y + d.was[0].y } : {};
}
/** A box goes to the page that the pointer is over; an image of a text to that of the text before or after it, and no other. */
function toPage(d, ref, at) {
  const kept = keptBox(ref);
  if (!kept || ['like', 'master'].includes(kept.from)) return ref;
  if (kept.from === 'home') {
    const sides = set.sides.get(kept.block.id) ?? {};
    const side = ['before', 'after'].find((one) => sides[one] === at.n);
    if (!side) return ref;
    kept.b.side = side;
  } else {
    spliced(kept.list, kept.b);
    delete kept.b.follow;
    delete kept.b.alone;
    set = setPages(D());
    if (kept.from === 'text' && set[at.n]) putOn(kept.b, at.n);
    else fixOn(kept.b, set[at.n] ?? set.at(-1));
  }
  set = setPages(D());
  const home = set.find((page) => page.boxes.some((one) => one.b.id === ref.b)) ?? set[pageNo(ref.p)];
  d.crossed = true;
  d.refs[0] = boxRef(home.id, ref.b);
  S.sel = d.refs;
  return d.refs[0];
}
/** A box that follows the text follows the text where it is let go. */
function anchorAgain(d) {
  for (const ref of d.refs) {
    const kept = keptBox(ref);
    if (kept?.from !== 'text') continue;
    const n = pageNo(ref.p);
    spliced(P().loose, kept.b);
    set = setPages(D());
    const near = textNear(n, kept.b.x, kept.b.y, kept.b.text);
    if (near) kept.b.follow = { i: near.i, at: near.at };
    P().loose.push(kept.b);
    set = setPages(D());
  }
}
function sizeTo(d, dx, dy, event) {
  const { was, h, ref } = d;
  d.what_ ??= ref.k === 'box' ? boxSet(ref).what : ref.k;
  if (ref.k !== 'box') {
    const block = blockOf(ref.i);
    d.share ??= block.w ?? 1;
    const by = h.includes('w') ? -dx : dx;
    block.w = Math.min(1, Math.max(0.1, d.share * (1 + (2 * by) / was.w)));
    return;
  }
  const b = was.about;
  const a = ((b.turn || 0) * Math.PI) / 180;
  let [lx, ly] = [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)];
  const [e, w, s, n] = ['e', 'w', 's', 'n'].map((c) => h.includes(c));
  if (b.home) {
    const wide = Math.max(20, b.w + (w ? -lx : lx));
    const high = b.h * (blockOf(b.home).type === 'table' ? 1 : wide / b.w);
    if (blockOf(b.home).fixed.spot !== 'free') return void (blockOf(b.home).fixed.w = wide);
    return void sayOfBox(ref, { w: wide, x: w ? b.x + b.w - wide : b.x, y: n ? b.y + b.h - high : b.y });
  }
  const image = d.what_ === 'image' && h.length === 2 && !event.shiftKey;
  if (!b.turn && !image) {
    const moved = { x: b.x + (w ? lx : 0), y: b.y + (n ? ly : 0), w: b.w + (e ? lx : 0) - (w ? lx : 0), h: b.h + (s ? ly : 0) - (n ? ly : 0) };
    const by = snapTo(moved, pageNo(ref.p), { x: (r) => (e ? [r.x + r.w] : w ? [r.x] : []), y: (r) => (s ? [r.y + r.h] : n ? [r.y] : []) }, [ref.b]);
    (lx += by.x), (ly += by.y);
  }
  let [nw, nh] = [b.w + (e ? lx : w ? -lx : 0), b.h + (s ? ly : n ? -ly : 0)];
  const least = b.kind === 'line' ? 0.3 : 8;
  if (image) {
    const k = Math.max(nw / b.w, nh / b.h, 0.08);
    [nw, nh] = [b.w * k, b.h * k];
  }
  [nw, nh] = [Math.max(least, nw), Math.max(least, nh)];
  const [sx, sy] = [((e ? 1 : w ? -1 : 0) * (nw - b.w)) / 2, ((s ? 1 : n ? -1 : 0) * (nh - b.h)) / 2];
  const cx = b.x + b.w / 2 + sx * Math.cos(a) - sy * Math.sin(a);
  const cy = b.y + b.h / 2 + sx * Math.sin(a) + sy * Math.cos(a);
  const said = { x: cx - nw / 2, y: cy - nh / 2, w: nw, h: nh };
  say('place', (sc) => sayOfBox(ref, said, sc));
}
/** Where a page that is dragged would come: before or after the page nearest to the pointer. */
function dropAt(event) {
  let [best, least] = [null, Infinity];
  for (const el of document.querySelectorAll('.page')) {
    const r = el.getBoundingClientRect();
    const [x, y] = [event.clientX, event.clientY];
    const off = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom - 30));
    if (off < least) [best, least] = [{ beside: Number(el.dataset.n), after: x > r.left + r.width / 2 === !(D().facing && D().spine === 'right') }, off];
  }
  return best;
}
function letGo() {
  const d = S.drag;
  const drop = S.drop;
  S.drop = null;
  document.body.classList.remove('dragging');
  if (d?.what === 'page' && d.moves) {
    S.drag = null;
    const [page, beside] = [pg(d.ref.p), set[drop.beside]];
    if (page.both && beside.both && beside !== page && beside.k === 0 && beside.run === page.run) return drop.after === opens(D(), page.n) ? swap(page) : draw();
    const [first, last] = spanOf(page);
    const to = drop.beside + (drop.after ? 1 : 0);
    if (to >= first && to <= last + 1) return draw();
    return dropPage(page, beside, drop.after);
  }
  S.drag = null;
  S.guides = [];
  if (d?.what === 'on') {
    const drawn = S.into?.at;
    S.into = null;
    return goOnIn(d.at, drawn);
  }
  $('#round').hidden = true;
  if (!d) return;
  if (d.what === 'add') return S.adding?.at ? add() : draw();
  if (d.moves) {
    if (d.what === 'move') anchorAgain(d);
    return draw();
  }
  if (d.what === 'more') {
    const has = S.sel.some((r) => same(r, d.ref));
    const kept = S.sel.filter((r) => r.k === 'box' || r.k === 'pic' || r.k === 'table');
    return take(has ? S.sel.filter((r) => !same(r, d.ref)) : movable(d.ref) ? [...kept, d.ref] : [d.ref]);
  }
  if ((d.what === 'size' && !d.fresh) || d.what === 'col') return draw();
  if (d.would && same(d.would, S.sel[0]) && S.sel.length === 1) return draw();
  take(d.would ? [d.would] : []);
}
// A double click in words that the cursor is in already marks the word.
$('#pages').addEventListener('dblclick', () => {
  if (!writing() || writing().make || Date.now() - S.entered < 700) return;
  markWord(writing());
  draw();
});
$('#pages').addEventListener('pointerup', letGo);
$('#pages').addEventListener('pointercancel', letGo);
$('#pages').addEventListener('pointerleave', () => S.hover && ((S.hover = null), drawOver()));
$('#pages').addEventListener('scroll', () => (placeAsk(), drawPages(), drawPile(), ($('#where').textContent = set[pageHere()]?.label ?? '')));
$('#pages').addEventListener('wheel', (event) => {
  if (!event.ctrlKey) return;
  event.preventDefault();
  zoomBy(event.deltaY < 0 ? 1.1 : 1 / 1.1);
}, { passive: false });
$('#pages').addEventListener('contextmenu', (event) => {
  event.preventDefault();
  const at = pointAt(event);
  if (!at) return;
  const stack = stackAt(at.n, at.x, at.y);
  // The cursor is put where one presses in the text that one writes in; what is marked stays marked.
  const empty_ = writing()?.make && holds(holding(writing()), at);
  if (!empty_ && !S.sel.some((r) => holds(r, at) && r.k !== 'page')) take([wouldTake(at.n, at.x, at.y)]);
  // Of each thing at the point that by which it is moved or deleted, and the words of the one in front.
  const inner = stack[0].filter((r) => ['pic', 'table', 'cell'].includes(r.k)).reverse();
  S.menu = { x: event.clientX, y: event.clientY, under: [...inner, ...stack.map((way) => way[0])] };
  draw();
});
const zoomBy = (k) => ((S.zoom[S.at] = Math.max(0.2, Math.min(4, scale * k))), draw());

// ---- the tree: going to an element, and dragging it to a page ----

$('#tree').addEventListener('pointerdown', (event) => {
  const b = event.target.closest('[data-el]');
  if (!b || event.button !== 0 || S.naming) return;
  const fold = event.target.closest('[data-fold]')?.dataset.fold;
  if (fold) return S.folded.has(fold) ? S.folded.delete(fold) : S.folded.add(fold), draw();
  S.carry = { i: b.dataset.el || null, x: event.clientX, y: event.clientY };
});
$('#tree').addEventListener('dblclick', (event) => {
  const b = event.target.closest('[data-el]');
  if (b) rename(b.dataset.el || null);
});
$('#tree').addEventListener('contextmenu', (event) => {
  event.preventDefault();
  const b = event.target.closest('[data-el]');
  if (!b) return;
  S.menuAt = { x: event.clientX, y: event.clientY };
  S.menu = { el: b.dataset.el || null, ...S.menuAt };
  draw();
});
$('#tree').addEventListener('focusout', (event) => event.target.matches('input') && named(event.target, true));
window.addEventListener('pointermove', (event) => {
  const c = S.carry;
  if (!c || (!c.moves && Math.hypot(event.clientX - c.x, event.clientY - c.y) < 5)) return;
  c.moves = true;
  document.body.classList.add('dragging');
  const e = c.i && el(c.i);
  const at = pointAt(event);
  const no = !e || !isFree(e);
  document.body.classList.toggle('refused', no);
  S.into = null;
  if (at && !no) {
    // A box that has nothing in it takes the element; anywhere else a new box is made for it.
    const on = stackAt(at.n, at.x, at.y).map((way) => way[0]).find((r) => r.k === 'box' && boxSet(r).what === null);
    const w = Math.min(D().w * 0.42, 260);
    S.into = on ? { box: on } : { at: { n: at.n, x: at.x - w / 2, y: at.y - 10, w, h: isImage(e) ? w * 1.33 : highOf(e, w) } };
  }
  drawOver();
});
/** How high a box is to have room for an element. */
const highOf = (e, w) => Math.min(pourIn(D(), textOf(e), { x: 0, y: 0, w, h: 1e9, items: [], page: 0, first: true }) + 4, D().h * 0.7) || 40;
window.addEventListener('pointerup', () => {
  const c = S.carry;
  S.carry = null;
  if (!c) return;
  document.body.classList.remove('dragging', 'refused');
  if (!c.moves) return goToElement(c.i);
  const { into } = S;
  S.into = null;
  if (!into) return draw();
  let ref = into.box;
  if (ref) take([ref]);
  change(() => {
    if (ref) return sayOfBox(ref, { text: c.i }, 'one');
    const { n, x, y, w, h } = into.at;
    const b = box(x, y, w, h, { z: topOf(n), text: c.i, wrap: 'round' });
    putOn(b, n);
    ref = boxRef(set[n].id, b.id);
  });
  take([ref]);
});

// ---- buttons, fields and keys ----

$('#pile').addEventListener('pointerdown', (event) => {
  const el = event.target.closest('[data-row]');
  if (el && event.button === 0) row = { b: el.dataset.row, y: event.clientY, to: null };
});
$('#pile').addEventListener('pointermove', (event) => {
  const over = event.target.closest('[data-row]');
  if (!row) {
    const ref = over && set.length ? pileRef(over.dataset.row) : null;
    if (same(ref, S.hover) || (!ref && !S.hover)) return;
    S.hover = ref;
    return drawOver();
  }
  if (!row.to && Math.abs(event.clientY - row.y) < 4) return;
  document.body.classList.add('dragging');
  const all = [...document.querySelectorAll('[data-row]')];
  for (const el of all) el.classList.remove('over', 'under');
  const middle = (el) => el.getBoundingClientRect().top + el.offsetHeight / 2;
  const el = all.reduce((x, y) => (Math.abs(middle(y) - event.clientY) < Math.abs(middle(x) - event.clientY) ? y : x));
  row.to = { b: el.dataset.row, after: event.clientY > middle(el) };
  el.classList.add(row.to.after ? 'under' : 'over');
});
window.addEventListener('pointerup', () => {
  if (!row) return;
  const { b, to } = row;
  row = null;
  if (!set.length) return;
  document.body.classList.remove('dragging');
  pile = '';
  if (!to) return take([pileRef(b)]);
  const page = set[pageHere()].id;
  if (to.b !== b) putInPile(b, to.b, to.after);
  take([boxRef(page, b)]);
});
$('#pile').addEventListener('pointerleave', () => S.hover && ((S.hover = null), drawOver()));

function useField(f, value) {
  if (f.off) return;
  if (f.go) return f.set(value);
  // To choose among what the type has changes nothing by hand: the pages are still those of the type.
  S.typing = f.id === 'type' || f.id.startsWith('choice-');
  change(() => f.set(value), `${f.id}|${JSON.stringify(S.sel[0] ?? null)}|${S.scope}`);
  S.typing = false;
}
const written = (t) => {
  const v = parseFloat(String(t).replace(',', '.'));
  return Number.isFinite(v) ? v : null;
};
const kept = (f, v) => Math.min(f.most ?? 1e6, Math.max(f.least ?? -1e6, f.whole ? Math.round(v) : Math.round(v * 100) / 100));
/** A project is opened. A new one opens in its element, to be written in at once. */
function openProject(name) {
  Object.assign(S, { at: name, sel: [], adding: null, hover: null, tying: null, goingOn: null, wrote: null, menu: null, changing: null, choice: null });
  $('#pages').scrollTop = 0;
  drawWishes();
  set = setPages(D());
  const e = el(P().doc);
  const first = name === 'empty' && !e.title.t && set[0]?.boxes.find((one) => one.what === 'text');
  if (!first) return take([]);
  const p = e.blocks[0];
  take([{ k: 'text', i: p.id, a: p.t.length, j: p.id, b: p.t.length, up: boxRef(set[0].id, first.b.id) }]);
}
document.addEventListener('click', (event) => {
  const b = event.target.closest('button');
  if (!event.target.closest('#menu') && !event.target.closest('#add') && S.menu && event.button === 0) (S.menu = null), draw();
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.act) return (S.menu = null), DO[d.act].run(b), draw();
  if (d.where) return (S.menu = null), addPage(d.where);
  if ('types' in d) {
    S.captions = false;
    const r = b.getBoundingClientRect();
    S.menu = { types: true, x: r.left, y: r.bottom + 4 };
    return draw();
  }
  if ('saving' in d) return (S.menu = { ...S.menu, types: false, saving: true }), draw(), void setTimeout(() => $('#type-name')?.select(), 40);
  if ('save' in d) {
    const name = $('#type-name').value.trim();
    if (!name) return;
    S.menu = null;
    return change(() => saveType(TYPES[name] && !TYPES[name].own ? `${name} 2` : name));
  }
  if ('with' in d) return (S.captions = !S.captions), draw();
  if (d.type) return (S.menu = null), useField(shownFields.get('type'), d.type), void (S.captions = false);
  if (d.field) return putField(d.field);
  if (d.add === 'field') return askField($('#add'));
  if (d.tree) {
    const { el: i } = S.menu;
    if (d.tree === 'doc') return typesetFrom(i);
    if (d.tree === 'name') return rename(i);
    S.menu = null;
    if (d.tree === 'out') return change(() => (el(i).out = !el(i).out));
    return change(() => (D().newIn = placeSaid() === i || el(i).holder ? null : i));
  }
  if (d.add) return startAdding(d.add);
  if (d.under) return take([S.menu.under[Number(d.under)]]);
  if (d.way) return take([[null, ...pathOf(S.sel[0])][Number(d.way)]].filter(Boolean));
  if (d.scope) return setScope(d.scope);
  if (d.gap) return set.length ? change(() => putBack(set[pageHere()], d.gap)) : undefined;
  if (d.found) return go(FIND[Number(d.found)]);
  if (d.doc) return openProject(d.doc);
  if (d.first) return (S.first = d.first), take([]);
  const f = shownFields.get(b.closest('[data-f]')?.dataset.f);
  if (f && d.tool) return f.tool(d.tool);
  if (f) {
    if (d.by) return useField(f, kept(f, f.get() + Number(d.by) * f.step));
    if (f.type === 'switch') return useField(f, !f.get());
    if ('colour' in d) return useField(f, d.colour || null);
    if (d.o) return useField(f, f.options[Number(d.o)][0]);
  }
  switch (b.id) {
    case 'add': {
      const r = b.getBoundingClientRect();
      S.menu = S.menu?.add ? null : { add: true, x: r.left, y: r.bottom + 4 };
      return draw();
    }
    case 'undo': return step('past', 'next');
    case 'redo': return step('next', 'past');
    case 'smaller': return zoomBy(1 / 1.15);
    case 'larger': return zoomBy(1.15);
    case 'zoom': return delete S.zoom[S.at], draw();
    case 'again': return (DOCS[S.at] = { doc: DOCUMENTS[S.at][1](), past: [], next: [] }), openProject(S.at);
    case 'done': return doneChanging();
    case 'untying': return (S.tying = S.goingOn = S.into = null), draw();
    case 'fold-pile': return $('#pile').classList.toggle('folded');
    case 'fold': return $('#wishes').classList.toggle('folded'), (shape = ''), draw();
  }
});
/** What is written in a field is taken when it is done with: by Enter, or by going from it. */
function takeWritten(el) {
  const f = shownFields.get(el.closest('[data-f]')?.dataset.f);
  if (!['num', 'text'].includes(f?.type) || el.value === (el.told ?? el.defaultValue)) return;
  el.told = el.value;
  if (f.type === 'text') return useField(f, el.value.trim());
  const v = written(el.value);
  if (v === null) draw();
  else useField(f, kept(f, v));
}
document.addEventListener('focusout', (event) => event.target.matches?.('.num input, input.line') && takeWritten(event.target));
document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.dataset.wish) return keepWishes();
  const f = shownFields.get(el.closest('[data-f]')?.dataset.f);
  if (!f) return;
  if (['num', 'text'].includes(f.type)) return takeWritten(el);
  useField(f, el.value);
});
document.addEventListener('keydown', (event) => {
  const { key } = event;
  if (event.target.id === 'find') {
    const found = foundNow();
    if (key === 'ArrowDown' || key === 'ArrowUp') (S.active = (((S.active ?? 0) + (key === 'ArrowDown' ? 1 : -1)) + found.length) % (found.length || 1)), event.preventDefault(), draw();
    if (key === 'Enter' && found[S.active ?? 0]) go(found[S.active ?? 0]);
    if (key === 'Escape') (S.find = event.target.value = ''), event.target.blur(), draw();
    return;
  }
  if (event.target.closest?.('#tree input')) {
    if (key === 'Enter' || key === 'Escape') event.preventDefault(), named(event.target, key === 'Enter');
    return;
  }
  const field = event.target.closest?.('input, select');
  if (field && event.target.closest('[data-f]')) {
    const f = shownFields.get(event.target.closest('[data-f]').dataset.f);
    if (f?.type === 'num' && (key === 'ArrowUp' || key === 'ArrowDown')) {
      event.preventDefault();
      field.told = field.value;
      return useField(f, kept(f, (written(field.value) ?? f.get()) + (key === 'ArrowUp' ? f.step : -f.step)));
    }
    if (key === 'Enter') return takeWritten(field), field.blur();
    if (key === 'Escape' && ['num', 'text'].includes(f?.type)) field.value = field.told ?? field.defaultValue;
    if (key !== 'Escape' && !(event.ctrlKey && key.toLowerCase() === 'z')) return;
    field.blur();
  }
  // A menu is closed first, and the cursor stays where it is.
  if (key === 'Escape' && S.menu) return event.preventDefault(), (S.menu = null), draw();
  if (event.isComposing || textKey(event)) return;
  const ctrl = event.ctrlKey || event.metaKey;
  const low = key.toLowerCase();
  if (ctrl && low === 'z') return event.preventDefault(), event.shiftKey ? step('next', 'past') : step('past', 'next');
  if (ctrl && low === 'y') return event.preventDefault(), step('next', 'past');
  if (ctrl && low === 'c') return copy();
  if (ctrl && low === 'x') return DO.cut.can() && DO.cut.run();
  if (ctrl && low === 'v') return paste();
  if (ctrl && low === 'a') {
    event.preventDefault();
    const n = pageHere();
    return take((set[n]?.boxes ?? []).filter(({ b }) => !isGround(b)).map(({ b }) => boxRef(set[n].id, b.id)));
  }
  if (ctrl) return;
  if (key === 'Delete' || key === 'Backspace') return event.preventDefault(), remove();
  if (key === 'Escape') {
    if (S.menu) return (S.menu = null), draw();
    if (S.adding) return (S.adding = null), (S.drag = null), draw();
    if (S.tying || S.goingOn) return (S.tying = S.goingOn = S.into = null), draw();
    if (S.sel.length) return take([]);
    return;
  }
  const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
  const those = boxesTaken();
  if (way && those.length) {
    event.preventDefault();
    const by = (event.shiftKey ? 5 : 0.5) * MM;
    change(() => {
      for (const ref of those) {
        const b = boxNow(ref);
        const said = { x: b.x + way[0] * by, y: b.y + way[1] * by, w: b.w };
        if (those.length === 1) say('place', (sc) => sayOfBox(ref, said, sc));
        else sayOfBox(ref, said);
      }
    }, 'arrows');
  } else if (way || key === 'PageDown' || key === 'PageUp') {
    event.preventDefault();
    const view = $('#pages');
    view.scrollTop += way ? way[1] * 60 : (key === 'PageDown' ? 0.9 : -0.9) * view.clientHeight;
  }
});
$('#find').addEventListener('input', (event) => ((S.find = event.target.value), (S.active = 0), drawTop()));
$('#find').addEventListener('focus', drawTop);
$('#find').addEventListener('blur', () => setTimeout(drawTop, 150));

// ---- the wishes ----

const ticked = kept_('wishes-2', {});
function keepWishes() {
  for (const one of document.querySelectorAll('[data-wish]')) ticked[one.dataset.wish] = one.checked;
  keep('wishes-2', ticked);
}
function drawWishes() {
  let from = 1;
  for (const name of Object.keys(WISHES)) {
    if (name === S.at) break;
    from += WISHES[name].length;
  }
  $('#wishes ol').innerHTML = WISHES[S.at].map((w, i) => `<li><label><input type="checkbox" data-wish="${S.at}${i}"${ticked[`${S.at}${i}`] ? ' checked' : ''}><b>${from + i}</b><span>${clean(w)}</span></label></li>`).join('');
}

window.addEventListener('resize', () => ((shape = ''), draw()));
const owl = new Image();
owl.src = 'owl.jpg';
IMAGES.owl = owl;
drawWishes();
Promise.all([
  owl.decode().catch(() => {}),
  ...['', 'bold ', 'italic ', 'italic bold '].map((s) => document.fonts.load(`${s}20px "Libertinus Serif"`)),
  ...['', 'bold ', 'italic '].map((s) => document.fonts.load(`${s}20px "Libertinus Sans"`)),
  document.fonts.load('20px Inter'),
]).then(paint);
window.sketch = { S, P, D, pages: () => set, standsAt, scale: () => scale, take, paint, change };
