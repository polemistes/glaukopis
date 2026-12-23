// How one works with the pages: a sketch to try. Nothing here is of the program.
//
// `CAN` is the table of what can be done with what; the panel, the menu of a right click and the search
// all read it. A thing is told by a small object, `{ k: 'box', p: page, b: box }`, with what it is in as `up`.

const $ = (s, r = document) => r.querySelector(s);
const clone = (o) => JSON.parse(JSON.stringify(o));
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] ?? ''}</svg>`;
const clean = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const DOCS = {};
for (const [name, [, make]] of Object.entries(DOCUMENTS)) DOCS[name] = { doc: make(), past: [], next: [] };

const S = {
  at: 'novel', sel: [], scope: 'one', since: new Map(), hover: null, clip: null, adding: null, drag: null, guides: [],
  first: 'box', drop: null, zoom: {}, flash: null, menu: null, find: '',
};
let set = [];
let scale = 1;
const now = () => DOCS[S.at];
const D = () => now().doc;

// ---- what is there ----

const same = (a, b) => {
  const bare = ({ up, near, make, ...o }) => JSON.stringify(o, Object.keys(o).sort());
  return !!a && !!b && bare(a) === bare(b);
};
const pathOf = (ref) => (ref?.up ? [...pathOf(ref.up), ref] : ref ? [ref] : []);
const pageNo = (p) => D().pages.findIndex((one) => one.id === p);
const holding = (ref) => pathOf(ref).findLast((r) => r.k === 'box');
const pageOf = (ref) => pathOf(ref).find((r) => r.k === 'page');
const boxSet = (ref) => set[pageNo(ref.p)]?.boxes.find((one) => one.b.id === ref.b);
const boxNow = (ref) => boxSet(ref)?.b;
const ownBox = (ref) => D().pages[pageNo(ref.p)]?.boxes.find((b) => b.id === ref.b);
const blockOf = (i) => D().flow.find((b) => b.id === i) ?? allBoxes().flatMap((b) => b.paras).find((b) => b.id === i);
const allBoxes = () => [...D().master, ...D().pages.flatMap((p) => p.boxes)];
const allParas = () => {
  const of = (b) => (b.type === 'para' ? [b] : b.type === 'table' ? b.rows.flat() : b.caption ? [b.caption] : []);
  return [...D().flow.flatMap(of), ...allBoxes().flatMap((b) => [...b.paras.flatMap(of), ...(b.caption ? [b.caption] : [])])];
};
const paraOf = (i) => allParas().find((p) => p.id === i);
const isSmall = (id) => id === 'head' || id === 'number';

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
    }
}

function nameOf(ref) {
  if (!ref) return 'Document';
  const heads = { name: S.at === 'novel' ? 'Chapter name' : 'Heading', caption: 'Caption', title: 'Paragraph' };
  switch (ref.k) {
    case 'page': return `Page ${D().first + pageNo(ref.p)}`;
    case 'box': {
      const b = boxNow(ref);
      if (!b) return '';
      if (b.home) return blockOf(b.home)?.type === 'table' ? 'Table' : 'Picture';
      return { main: 'Main text', head: 'Header', number: 'Page number' }[b.id] ?? { words: 'Text box', shape: 'Shape', picture: 'Picture', line: 'Line' }[b.kind];
    }
    case 'text': return paraOf(ref.i) && !span(ref).none ? 'Words' : (heads[paraOf(ref.i)?.s] ?? 'Paragraph');
    case 'pic': return 'Picture';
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

function inItems(items, q, up) {
  for (const item of items) {
    if (item.type === 'picture') {
      const pic = { k: 'pic', i: item.block.id, up };
      if (inside(q, item)) return [pic];
      const cap = inItems(item.cap, q, pic);
      if (cap.length) return [pic, ...cap];
    } else if (item.type === 'table') {
      if (!inside(q, item)) continue;
      const table = { k: 'table', i: item.block.id, up };
      for (const [r, cells] of item.rows.entries())
        for (const one of cells) {
          if (!inside(q, one)) continue;
          const cell = { k: 'cell', i: item.block.id, r, c: one.c, up: table };
          const n = one.cell.t.length;
          const words = inItems(one.items, q, cell);
          return [table, cell, ...(words.length ? words : [{ k: 'text', i: one.cell.id, a: n, j: one.cell.id, b: n, up: cell }])];
        }
      return [table];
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
    const { b } = one;
    const q = turned(b, x, y);
    if (!inside(q, b, b.kind === 'line' ? 4 / scale : 0)) continue;
    if (b.round && ((q.x - b.x) / b.w - 0.5) ** 2 + ((q.y - b.y) / b.h - 0.5) ** 2 > 0.25) continue;
    const ref = { k: 'box', p: set[n].id, b: b.id, up: page };
    const within = inItems(one.items, q, ref);
    // The page number and the head are the program's own words, and are not written in.
    const way = [ref, ...(isSmall(b.id) || b.holds ? [] : within.length ? within : besideWords(n, x, y, b, ref))];
    if (within.length || b.bg || b.kind === 'picture' || b.kind === 'line') shows.push(way);
    else if (way.length > 1 && !way[1].make) bare.push(way);
    else bare.push([ref]);
  }
  return [...shows, ...bare, [page]];
}

/** The cursor where a box is pressed beside its words, or in one that has none yet. */
function besideWords(n, x, y, b, ref) {
  if (b.home || !['main', 'words', 'shape'].includes(b.kind)) return [];
  const all = b.kind === 'main' ? D().flow : b.paras;
  const at = caretNear(n, x, y, (i) => all.some((p) => p.id === i));
  if (at) return [{ k: 'text', i: at.i, a: at.at, j: at.i, b: at.at, up: ref, near: b.kind !== 'main' }];
  return b.kind !== 'main' && !b.paras.length ? [{ k: 'text', make: true, near: true, up: ref }] : [];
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
    if (b.bg || b.kind === 'picture') return null;
  }
  return null;
}

/** What a click takes of a way in: the first by what is chosen above the window, or a step further in than what is selected. */
function further(way) {
  const words = way.findIndex((r) => ['text', 'cell', 'pic'].includes(r.k) && !r.near);
  const small = way[0].k === 'box' && isSmall(way[0].b);
  const least = S.first === 'box' || small || words < 0 ? 0 : words;
  if (S.sel.length !== 1) return way[least];
  const before = pathOf(S.sel[0]);
  const shared = way.findLastIndex((r) => before.some((b) => same(b, r)));
  return way[Math.min(way.length - 1, Math.max(least, shared + 1))];
}
const wouldTake = (n, x, y) => edgeAt(n, x, y) ?? further(stackAt(n, x, y)[0]);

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
  if (ref.k === 'text' && (ref.make || !paraOf(ref.i) || !paraOf(ref.j))) return out;
  const over = ref.k === 'text' ? span(ref) : null;
  if (over?.none) return [caretRect(ref)].filter(Boolean);
  for (const { page, one, item } of pieces()) {
    const put = (r) => out.push({ n: page.n, x: r.x, y: r.y, w: r.w, h: r.h, about: one.b });
    if (ref.k === 'pic' && item.type === 'picture' && item.block.id === ref.i) put({ ...item, h: item.all });
    if (ref.k === 'table' && item.type === 'table' && item.block.id === ref.i) put(item);
    if (ref.k === 'cell' && item.type === 'table' && item.block.id === ref.i) put(item.rows[ref.r][ref.c]);
    if (item.type !== 'para') continue;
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
  now().past.push(JSON.stringify({ doc: D(), sel: S.sel }));
  now().next = [];
}
function change(fn, key) {
  keepBefore(key);
  fn();
  draw();
}
function step(from, to) {
  if (!now()[from].length) return;
  now()[to].push(JSON.stringify({ doc: D(), sel: S.sel }));
  const was = JSON.parse(now()[from].pop());
  now().doc = was.doc;
  lastKey = null;
  S.follow = true;
  set = setPages(D());
  S.sel = writing() || was.sel.some(isText) ? was.sel : S.sel;
  S.sel = S.sel.filter((r) => standsAt(r).length);
  draw();
}

/** What is said of a box: of this page alone, or of all pages that have it. */
function sayOfBox(ref, said, scope = S.scope) {
  const n = pageNo(ref.p);
  const own = ownBox(ref);
  if (own) return void Object.assign(own, said);
  const master = D().master.find((m) => m.id === ref.b);
  if (!master) return;
  const to = { ...said };
  if (isLeft(D(), n) && ('x' in to || 'w' in to)) {
    const b = { ...boxesOf(D(), n).find((one) => one.id === ref.b), ...said };
    to.x = D().w - b.x - b.w;
  }
  if (scope === 'one') return void (D().pages[n].over[ref.b] = { ...D().pages[n].over[ref.b], ...to });
  Object.assign(master, to);
  for (const p of D().pages) for (const k of Object.keys(to)) delete p.over[ref.b]?.[k];
}
/** Something said where it applies; remembered, so that it goes along where it is to apply to more. */
function say(id, apply) {
  S.since.set(id, () => apply('all'));
  apply(S.scope);
}
function setScope(to) {
  const ref = S.sel[0];
  change(() => {
    const own = ref?.k === 'box' && ownBox(ref);
    if (to === 'all' && own) {
      const page = D().pages[pageNo(ref.p)];
      page.boxes = page.boxes.filter((b) => b !== own);
      D().master.push(isLeft(D(), pageNo(ref.p)) ? { ...own, x: D().w - own.x - own.w } : own);
    } else if (to !== 'one' && S.scope === 'one') for (const again of S.since.values()) again();
    S.scope = to;
  });
}

const scopesOf = (ref) => {
  if (!ref) return null;
  if (ref.k === 'page' || ref.k === 'box') return D().pages.length < 2 ? null : [['one', 'This page'], ['all', 'All pages']];
  if (ref.k === 'cell') return [['one', 'Cell'], ['row', 'Row'], ['col', 'Column']];
  if (ref.k === 'text') {
    const p = paraOf(ref.i);
    if (!p || !span(ref).none) return null;
    const all = { body: 'All text', first: 'All text', name: S.at === 'novel' ? 'All chapter names' : 'All headings', caption: 'All captions' }[p?.s];
    return all ? [['one', nameOf(ref) === 'Paragraph' ? 'This paragraph' : 'This one'], ['all', all]] : null;
  }
  return null;
};

/** What is said of a paragraph, of it alone or of all of its kind. */
function sayOfPara(i, said, scope) {
  const p = paraOf(i);
  if (!p) return;
  if (scope !== 'all') return void Object.assign(p.o, said);
  const kind = D().styles[p.s].like ?? p.s;
  Object.assign(D().styles[kind], said);
  for (const one of allParas()) if ((D().styles[one.s].like ?? one.s) === kind) for (const k of Object.keys(said)) delete one.o[k];
}

// ---- what can be done: the table ----

const DO = {
  add: { name: 'Add page', icon: 'file-plus', run: addPage, can: () => true },
  copy: { name: 'Copy', icon: 'copy', keys: 'Ctrl+C', run: copy, can: () => S.sel.length > 0 },
  paste: { name: 'Paste', icon: 'clipboard-paste', keys: 'Ctrl+V', run: paste, can: () => !!S.clip },
  delete: { name: 'Delete', icon: 'trash-2', keys: 'Delete', run: remove, can: canRemove },
  front: { name: 'Bring to front', icon: 'bring-to-front', run: () => order(1), can: () => canOrder(1) },
  back: { name: 'Send to back', icon: 'send-to-back', run: () => order(-1), can: () => canOrder(-1) },
  earlier: { name: 'Move earlier', icon: 'arrow-left', run: () => movePage(-1), can: () => canMovePage(-1) },
  later: { name: 'Move later', icon: 'arrow-right', run: () => movePage(1), can: () => canMovePage(1) },
};
const CAN = {
  doc: ['add', 'paste'],
  page: ['add', 'copy', 'paste', 'delete', 'earlier', 'later'],
  box: ['copy', 'paste', 'delete', 'front', 'back'],
  several: ['copy', 'paste', 'delete', 'front', 'back'],
  pic: ['copy', 'paste', 'delete'],
  table: ['copy', 'paste', 'delete'],
  cell: [], text: [],
};
const kindNow = () => (S.sel.length > 1 ? 'several' : (S.sel[0]?.k ?? 'doc'));
const boxesTaken = () => S.sel.filter((r) => r.k === 'box' && boxNow(r));

/** The page that something is put on: that of what is selected, or the one in view. */
function pageHere() {
  const p = pageOf(S.sel[0]);
  if (p && pageNo(p.p) >= 0) return pageNo(p.p);
  const view = $('#pages').getBoundingClientRect();
  const middle = view.top + view.height / 2;
  let [best, least] = [0, Infinity];
  for (const el of document.querySelectorAll('.page')) {
    const r = el.getBoundingClientRect();
    const off = r.top > middle ? r.top - middle : r.bottom < middle ? middle - r.bottom : 0;
    if (off < least) [best, least] = [Number(el.dataset.n), off];
  }
  return best;
}

function addPage() {
  const n = D().pages.length ? pageHere() : -1;
  const made = { id: id('page'), boxes: [], over: { main: { gone: true }, head: { gone: true } } };
  change(() => D().pages.splice(n + 1, 0, made));
  take([{ k: 'page', p: made.id }]);
  show(made.id);
}
function asBox(ref) {
  if (ref.k === 'box') return { ...clone(boxNow(ref)), master: undefined, home: undefined };
  const at = standsAt(ref)[0];
  const block = clone(blockOf(ref.i));
  return block.type === 'table'
    ? box('words', at.x, at.y, at.w, at.h, { paras: [block], wrap: 'round' })
    : box('picture', at.x, at.y, at.w, at.h, { src: block.src, caption: block.caption, wrap: 'round' });
}
function copy() {
  const ref = S.sel[0];
  if (!ref) return;
  if (ref.k === 'page') S.clip = { page: clone(D().pages[pageNo(ref.p)]), auto: D().pages[pageNo(ref.p)].auto };
  else {
    const those = S.sel.filter((r) => ['box', 'pic', 'table'].includes(r.k));
    if (!those.length) return;
    S.clip = { boxes: those.map(asBox), from: pageOf(ref).p, times: 0, of: S.at };
  }
  draw();
}
const anew = (b) => ({ ...clone(b), id: id('b'), paras: b.paras.map(anewBlock), ...(b.caption ? { caption: anewBlock(b.caption) } : {}) });
const anewBlock = (p) => (p.type === 'table' ? { ...clone(p), id: id('f'), rows: p.rows.map((r) => r.map(anewBlock)) } : { ...clone(p), id: id('p') });
function paste() {
  if (!S.clip) return;
  const n = pageHere();
  if (S.clip.page) {
    const made = { ...clone(S.clip.page), id: id('page'), auto: undefined };
    made.boxes = made.boxes.map(anew);
    if (S.clip.auto) made.over.main = { gone: true };
    change(() => D().pages.splice(n + 1, 0, made));
    take([{ k: 'page', p: made.id }]);
    return show(made.id);
  }
  const page = D().pages[n];
  const by = page.id === S.clip.from ? D().w * 0.045 * ++S.clip.times : 0;
  for (const b of S.clip.boxes) for (const p of b.paras) if (p.s && !D().styles[p.s]) p.s = 'free';
  const top = Math.max(1, ...set[n].boxes.map((one) => one.b.z)) + 1;
  const made = S.clip.boxes.map((b, i) => ({ ...anew(b), x: Math.min(b.x + by, D().w - 20), y: Math.min(b.y + by, D().h - 20), z: top + i }));
  change(() => page.boxes.push(...made));
  take(made.map((b) => ({ k: 'box', p: page.id, b: b.id, up: { k: 'page', p: page.id } })));
}
function canRemove() {
  if (!S.sel.length) return false;
  return S.sel.every((ref) => {
    if (ref.k === 'page') return D().pages.length > 1 && !D().pages[pageNo(ref.p)]?.auto;
    // A text page is there because of its text, and has no page without it.
    if (ref.b === 'main') return S.scope !== 'all' && !D().pages[pageNo(ref.p)]?.auto;
    return ['box', 'pic', 'table'].includes(ref.k);
  });
}
function remove() {
  if (!canRemove()) return;
  const those = S.sel;
  change(() => {
    for (const ref of those) {
      if (ref.k === 'page') D().pages.splice(pageNo(ref.p), 1);
      // A picture is what is deleted, also out of the text; of a box with words, the box.
      else if (ref.k !== 'box') D().flow = D().flow.filter((b) => b.id !== ref.i);
      else if (ownBox(ref)) {
        const page = D().pages[pageNo(ref.p)];
        const gone = ownBox(ref);
        if (gone.home) D().flow = D().flow.filter((b) => b.id !== gone.home);
        page.boxes = page.boxes.filter((b) => b !== gone);
      } else sayOfBox(ref, { gone: true });
    }
    S.sel = [];
  });
}
const others = (ref) => (set[pageNo(ref.p)]?.boxes ?? []).filter((one) => !S.sel.some((r) => r.b === one.b.id)).map((one) => one.b.z);
const canOrder = (way) => boxesTaken().some((ref) => (way > 0 ? Math.max(...others(ref)) >= boxNow(ref).z : Math.min(...others(ref)) <= boxNow(ref).z));
function order(way) {
  if (!canOrder(way)) return;
  change(() => {
    const those = boxesTaken().sort((a, b) => boxNow(a).z - boxNow(b).z);
    those.forEach((ref, i) => {
      const z = way > 0 ? Math.max(...others(ref)) + 1 + i : Math.min(...others(ref)) - those.length + i;
      say('z', (scope) => sayOfBox(ref, { z }, scope));
    });
  });
}
const canMovePage = (way) => {
  const n = S.sel[0]?.k === 'page' ? pageNo(S.sel[0].p) : -1;
  return n >= 0 && !D().pages[n].auto && !!D().pages[n + way];
};
function movePage(way) {
  if (!canMovePage(way)) return;
  const { p } = S.sel[0];
  change(() => {
    const n = pageNo(p);
    const [one] = D().pages.splice(n, 1);
    D().pages.splice(n + way, 0, one);
  });
  show(p);
}

// ---- settings: what a thing has, once each ----

const FONTS = ['Libertinus Serif', 'Libertinus Sans', 'Inter'].map((f) => [f, f]);
const COLOURS = ['#1f2528', '#ffffff', '#b0412f', '#b9832a', '#f3d675', '#4b7a4a', '#3f7174', '#1f3a5f', '#dcd8cf'];
const ALIGN = ['start', 'center', 'end', 'justify'].map((a, i) => [['left', 'center', 'right', 'justify'][i], `text-align-${a}`]);
const mm = (get, put, label, id, more = {}) => ({ id, label, type: 'num', unit: 'mm', step: 1, get: () => get() / MM, set: (v) => put(v * MM), ...more });

function textFields(get, put, all = true) {
  const f = (id, label, type, more = {}) => ({ id, label, type, get: () => get()[id], set: (v) => put({ [id]: v }), ...more });
  return [
    f('font', 'Font', 'select', { options: FONTS }),
    f('size', 'Size', 'num', { unit: 'pt', step: 0.5, least: 2 }),
    f('colour', 'Colour', 'colour'),
    { id: 'bi', label: 'Style', type: 'toggles', options: [['bold', 'bold'], ['italic', 'italic']], get: () => get(), set: (k) => put({ [k]: !get()[k] }) },
    ...(all
      ? [f('align', 'Alignment', 'icons', { options: ALIGN }), f('lead', 'Line spacing', 'num', { step: 0.05, least: 0.5 })]
      : []),
  ];
}
function marginFields(n, scope) {
  const ref = { k: 'box', p: D().pages[n]?.id, b: 'main' };
  const b = () => boxesOf(D(), n).find((one) => one.id === 'main') ?? { x: 0, y: 0, w: 1, h: 1 };
  if (!D().master.some((m) => m.id === 'main') || n < 0) return [];
  const left = isLeft(D(), n);
  const put = (id, said) => (v) => scope(id, (sc) => sayOfBox(ref, said(v), sc));
  const [atLeft, atRight] = [
    [() => b().x, (v) => ({ x: v, w: b().x + b().w - v })],
    [() => D().w - b().x - b().w, (v) => ({ x: b().x, w: D().w - v - b().x })],
  ];
  const [inner, outer] = left ? [atRight, atLeft] : [atLeft, atRight];
  return [
    mm(inner[0], put('inner', inner[1]), 'Inner', 'inner'), mm(outer[0], put('outer', outer[1]), 'Outer', 'outer'),
    mm(() => b().y, put('top', (v) => ({ y: v, h: b().y + b().h - v })), 'Top', 'top'),
    mm(() => D().h - b().y - b().h, put('foot', (v) => ({ h: D().h - v - b().y })), 'Bottom', 'foot'),
  ];
}
const shownField = (n, b, label, scope) =>
  D().master.some((m) => m.id === b)
    ? [{
        id: `shown-${b}`, label, type: 'switch', get: () => !({ ...D().master.find((m) => m.id === b), ...D().pages[n]?.over[b] }).gone,
        set: (v) => scope(`shown-${b}`, (sc) => sayOfBox({ k: 'box', p: D().pages[n].id, b }, { gone: !v }, sc)),
      }]
    : [];

const TYPES = {
  Novel: { font: 'Libertinus Serif', align: 'justify', name: 'center' },
  'Academic book': { font: 'Libertinus Serif', align: 'justify', name: 'left' },
  Report: { font: 'Libertinus Sans', align: 'left', name: 'left' },
  Magazine: { font: 'Libertinus Serif', align: 'left', name: 'left' },
  Poster: { font: 'Libertinus Sans', align: 'center', name: 'center' },
};

function groupsOf(ref) {
  const doc = D();
  if (!ref) {
    const n = Math.max(0, pageHere());
    const all = (_, apply) => apply('all');
    const style = (s) => [() => doc.styles[s], (said) => allParas().filter((p) => (doc.styles[p.s].like ?? p.s) === s).forEach((p) => Object.keys(said).forEach((k) => delete p.o[k])) ?? Object.assign(doc.styles[s], said)];
    return [
      ['', [{
        id: 'type', label: 'Document type', type: 'select', options: Object.keys(TYPES).map((t) => [t, t]), get: () => doc.type,
        set: (t) => {
          doc.type = t;
          if (doc.styles.body) Object.assign(doc.styles.body, { font: TYPES[t].font, align: TYPES[t].align });
          for (const s of ['name', 'title', 'under']) if (doc.styles[s]) Object.assign(doc.styles[s], { font: TYPES[t].font, align: TYPES[t].name });
        },
      }]],
      ['Text', textFields(...style('body')).filter((f) => ['font', 'size', 'align', 'lead'].includes(f.id))],
      ...(doc.styles.name ? [[S.at === 'novel' ? 'Chapter names' : 'Headings', textFields(...style('name')).filter((f) => ['font', 'size', 'colour', 'align'].includes(f.id)).map((f) => ({ ...f, id: `name-${f.id}` }))]] : []),
      ['Pages', [
        mm(() => doc.w, (v) => (doc.w = Math.max(v, 40)), 'Width', 'page-w', { step: 5 }), mm(() => doc.h, (v) => (doc.h = Math.max(v, 40)), 'Height', 'page-h', { step: 5 }),
        { id: 'bg', label: 'Background', type: 'colour', get: () => doc.bg, set: (v) => { doc.bg = v ?? '#ffffff'; doc.pages.forEach((p) => delete p.bg); } },
        ...shownField(n, 'head', 'Header', all), ...shownField(n, 'number', 'Page number', all),
      ]],
      ...(marginFields(n, all).length ? [['Margins', marginFields(n, all)]] : []),
    ];
  }
  if (ref.k === 'page') {
    const n = pageNo(ref.p);
    const page = doc.pages[n];
    return [
      ['', [
        { id: 'bg', label: 'Background', type: 'colour', get: () => page.bg ?? doc.bg, set: (v) => say('bg', (sc) => {
          if (sc === 'all') (doc.bg = v ?? '#ffffff'), doc.pages.forEach((p) => delete p.bg);
          else page.bg = v ?? '#ffffff';
        }) },
        ...shownField(n, 'head', 'Header', say), ...shownField(n, 'number', 'Page number', say),
      ]],
      ...(marginFields(n, say).length && !page.over.main?.gone ? [['Margins', marginFields(n, say)]] : []),
    ];
  }
  if (ref.k === 'box') return boxGroups(ref);
  if (ref.k === 'text') {
    const some = !span(ref).none;
    const get = () => styleOf(doc, paraOf(ref.i));
    const each = (said, sc) => (some ? marked(S.sel[0]).forEach(([p]) => sayOfPara(p.id, said, 'one')) : sayOfPara(ref.i, said, sc));
    const put = (said) => say(Object.keys(said)[0], (sc) => each(said, sc));
    const pt = (id, label) => ({ id, label, type: 'num', unit: 'pt', step: 1, get: () => get()[id], set: (v) => put({ [id]: v }) });
    // Of the words that are marked, or else of the paragraph that the cursor is in.
    const letters = some ? textFields(() => lookAt(S.sel[0]), (said) => sayOfMarked(S.sel[0], said), false) : textFields(get, put, false);
    const whole = textFields(get, put).filter((f) => ['align', 'lead'].includes(f.id));
    return [['', letters], ['Paragraph', [...whole, pt('before', 'Space before'), pt('after', 'Space after'), mm(() => get().indent, (v) => put({ indent: v }), 'Indent', 'indent')]]];
  }
  const block = blockOf(ref.i);
  if (!block) return [];
  const position = {
    id: 'position', label: '', type: 'choice', options: [['text', 'In the text'], ['page', 'On the page']], get: () => 'text',
    set: (v) => v === 'page' && S.sel.splice(0, 1, placeOnPage(ref)),
  };
  if (ref.k === 'pic') {
    const at = () => standsAt(ref)[0]?.w ?? 0;
    return [['Position', [position]], ['', [mm(at, (v) => (block.w = Math.min(1, Math.max(0.1, (block.w * v * MM) / MM / (at() || 1)))), 'Width', 'w', { step: 2 })]]];
  }
  if (ref.k === 'table') {
    const cells = () => block.rows.flat();
    return [['Position', [position]], ['Text', textFields(() => styleOf(doc, cells()[0]), (said) => cells().forEach((c) => Object.assign(c.o, said))).filter((f) => ['font', 'size', 'align'].includes(f.id))]];
  }
  const cells = (sc) => (sc === 'row' ? block.rows[ref.r] : sc === 'col' ? block.rows.map((r) => r[ref.c]) : [block.rows[ref.r][ref.c]]);
  const cell = cells('one')[0];
  const put = (id, fn) => {
    S.since.set(id, () => cells(S.scope).forEach(fn));
    cells(S.scope).forEach(fn);
  };
  return [['', [
    { id: 'bg', label: 'Background', type: 'colour', none: true, get: () => cell.bg, set: (v) => put('bg', (c) => (c.bg = v)) },
    mm(() => standsAt(ref)[0]?.w ?? 0, (v) => sizeColumn(block, ref.c, v / (standsAt(ref.up)[0]?.w || 1)), 'Column width', 'col', { step: 2 }),
    ...textFields(() => styleOf(doc, cell), (said) => put(Object.keys(said)[0], (c) => Object.assign(c.o, said))),
  ]]];
}

function sizeColumn(block, c, share) {
  const beside = c + 1 < block.cols.length ? c + 1 : c - 1;
  const both = block.cols[c] + block.cols[beside];
  block.cols[c] = Math.max(0.08, Math.min(both - 0.08, share));
  block.cols[beside] = both - block.cols[c];
}

function boxGroups(ref) {
  const b = boxNow(ref);
  if (!b) return [];
  const doc = D();
  const put = (id, said) => say(id, (sc) => sayOfBox(ref, said, sc));
  const f = (id, label, type, more = {}) => ({ id, label, type, get: () => boxNow(ref)[id], set: (v) => put(id, { [id]: v }), ...more });
  const place = [
    mm(() => boxNow(ref).x, (v) => put('x', { x: v }), 'Left', 'x'), mm(() => boxNow(ref).y, (v) => put('y', { y: v }), 'Top', 'y'),
    mm(() => boxNow(ref).w, (v) => put('w', { w: Math.max(v, 1) }), 'Width', 'w'), mm(() => boxNow(ref).h, (v) => put('h', { h: Math.max(v, 0.3) }), 'Height', 'h'),
  ];
  const look = [f('bg', 'Background', 'colour', { none: true }), f('border', 'Border', 'num', { unit: 'pt', step: 0.5, get: () => boxNow(ref).border ?? 0 })];
  if (b.id === 'main')
    return [
      ['Margins', marginFields(pageNo(ref.p), say)],
      ['', [f('cols', 'Columns', 'num', { step: 1, least: 1, most: 5, whole: true }), mm(() => boxNow(ref).gap, (v) => put('gap', { gap: v }), 'Between columns', 'gap'), mm(() => boxNow(ref).inset, (v) => put('inset', { inset: v }), 'Room inside', 'inset')]],
      ['Look', look],
    ];
  const out = [];
  if (b.home)
    out.push(['Position', [{
      id: 'position', label: '', type: 'choice', options: [['text', 'In the text'], ['page', 'On the page']], get: () => 'page',
      set: (v) => v === 'text' && S.sel.splice(0, 1, backInText(ref)),
    }]]);
  if (b.kind === 'words' && !isSmall(b.id) && !b.home) {
    const holds = () => (b.holds === 'number' ? 'number' : b.paras.length ? 'own' : '');
    const own = b.paras.length ? [['own', b.paras[0].t === '' ? 'Own text' : `“${b.paras[0].t?.split(' ').slice(0, 3).join(' ') ?? 'Table'}…”`]] : [];
    out.push(['', [{
      id: 'holds', label: 'Contains', type: 'select', get: holds,
      options: [['', 'Nothing'], ...own, ['number', 'Page number'], ...doc.elements.map((e, i) => [`e${i}`, e.name])],
      set: (v) => put('holds', { holds: v === 'number' ? v : undefined, paras: v[0] === 'e' ? doc.elements[v.slice(1)].paras.map(anewBlock) : v === 'own' ? b.paras : [] }),
    }]]);
  }
  const paras = b.paras.filter((p) => p.type === 'para');
  if (paras.length) {
    const get = () => styleOf(doc, ownBox(ref)?.paras[0] ?? boxNow(ref).paras[0]);
    out.push(['Text', textFields(get, (said) => (ownBox(ref) ?? doc.master.find((m) => m.id === ref.b)).paras.forEach((p) => p.o && Object.assign(p.o, said)))]);
  }
  out.push(['Place', [...place, f('turn', 'Rotation', 'num', { unit: '°', step: 15 })]]);
  if (!isSmall(b.id))
    out.push(['Text wrap', [
      f('wrap', '', 'choice', { options: [['none', 'None'], ['round', 'Around'], ['over', 'Above and below']] }),
      ...(b.wrap === 'none' ? [] : [mm(() => boxNow(ref).away, (v) => put('away', { away: v }), 'Distance', 'away')]),
    ]]);
  if (b.kind === 'line') out.push(['Look', [f('bg', 'Colour', 'colour')]]);
  else out.push(['Look', [...look, f('round', 'Shape', 'choice', { options: [[false, 'Square'], [true, 'Round']], get: () => !!boxNow(ref).round }), ...(b.kind === 'picture' ? [] : [mm(() => boxNow(ref).inset, (v) => put('inset', { inset: v }), 'Room inside', 'inset')])]]);
  return out;
}

/** A picture or a table out of its text, to a place of its own. */
function placeOnPage(ref) {
  const at = standsAt(ref)[0];
  const block = blockOf(ref.i);
  const page = D().pages[at.n];
  block.placed = true;
  const top = Math.max(0, ...set[at.n].boxes.map((one) => one.b.z)) + 1;
  const more = { home: block.id, z: top, wrap: 'round' };
  const made = block.type === 'table'
    ? box('words', at.x, at.y, at.w, at.h, { ...more, paras: [block] })
    : box('picture', at.x, at.y, at.w, at.h, { ...more, src: block.src, caption: block.caption });
  page.boxes.push(made);
  return { k: 'box', p: page.id, b: made.id, up: { k: 'page', p: page.id } };
}
function backInText(ref) {
  const b = ownBox(ref);
  const page = D().pages[pageNo(ref.p)];
  page.boxes = page.boxes.filter((one) => one !== b);
  const block = D().flow.find((one) => one.id === b.home);
  delete block.placed;
  return { k: block.type === 'table' ? 'table' : 'pic', i: block.id, up: { k: 'box', p: page.id, b: 'main', up: { k: 'page', p: page.id } } };
}

// ---- selecting ----

function take(refs) {
  if (isText(refs[0]) && !writing()) S.entered = Date.now();
  lastKey = null;
  S.goal = undefined;
  S.sel = refs;
  [S.scope, S.since] = ['one', new Map()];
  S.menu = null;
  draw();
}
function show(p) {
  const el = document.querySelector(`.page[data-n="${pageNo(p)}"]`);
  el?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  draw();
}

// ---- the search ----

const kinds = (...k) => k;
const FIND = [
  ...Object.entries({
    add: 'new insert extra', copy: 'duplicate again same', paste: 'insert', delete: 'remove take away trash gone', front: 'over above layer order hidden forward',
    back: 'behind under below layer order backward', earlier: 'order before first move', later: 'order after move',
  }).map(([act, words]) => ({ label: DO[act].name, words, act, of: act === 'add' ? 'Document' : ['earlier', 'later'].includes(act) ? 'Page' : ['front', 'back'].includes(act) ? 'Box, picture' : 'Box, picture, page' })),
  { label: 'Document type', words: 'template kind novel report', f: 'type', k: kinds('doc'), of: 'Document' },
  ...[['Text', 'text'], ['Text box', 'box']].flatMap(([of, k]) => [
    { label: 'Font', words: 'letters typeface', f: 'font', k: [k], of }, { label: 'Size', words: 'larger smaller letters big small', f: 'size', k: [k], of }, { label: 'Colour', words: 'color red', f: 'colour', k: [k], of },
  ]),
  { label: 'Text', words: 'font size letters body larger smaller', f: 'size', k: kinds('doc'), of: 'Document' },
  { label: 'Line spacing', words: 'leading lines distance close room between', f: 'lead', k: kinds('text', 'doc'), of: 'Paragraph, document' },
  { label: 'Alignment', words: 'left right centre center justify middle', f: 'align', k: kinds('text', 'doc', 'cell'), of: 'Paragraph, document' },
  { label: 'Chapter names', words: 'headings titles size', f: 'name-size', k: kinds('doc'), of: 'Document', only: 'novel' },
  { label: 'Headings', words: 'titles size', f: 'name-size', k: kinds('doc'), of: 'Document', only: 'magazine' },
  { label: 'Margins', words: 'edge edges room side near inner outer top bottom', f: 'inner', k: kinds('page', 'box', 'doc'), of: 'Document, page' },
  { label: 'Page number', words: 'numbers folio', f: 'shown-number', k: kinds('page', 'doc'), of: 'Document, page' },
  { label: 'Header', words: 'running head top', f: 'shown-head', k: kinds('page', 'doc'), of: 'Document, page' },
  { label: 'Page size', words: 'paper format width height a4', f: 'page-w', k: kinds('doc'), of: 'Document' },
  { label: 'Background', words: 'colour color ground fill dark sheet paper', f: 'bg', k: kinds('box', 'page', 'cell', 'doc'), of: 'Document, page, box, cell' },
  { label: 'Border', words: 'frame line edge', f: 'border', k: kinds('box'), of: 'Box' },
  { label: 'Shape', words: 'round circle square', f: 'round', k: kinds('box'), of: 'Box, picture' },
  { label: 'Rotation', words: 'turn turned angle rotate', f: 'turn', k: kinds('box'), of: 'Box, picture' },
  { label: 'Text wrap', words: 'around round text flow hide hides over', f: 'wrap', k: kinds('box'), of: 'Box, picture' },
  { label: 'Position', words: 'move foot place text page anchor', f: 'position', k: kinds('pic', 'table', 'box'), of: 'Picture, table' },
  { label: 'Width', words: 'size wide larger smaller', f: 'w', k: kinds('box', 'pic'), of: 'Box, picture' },
  { label: 'Column width', words: 'table column wider', f: 'col', k: kinds('cell'), of: 'Cell' },
  { label: 'Columns', words: 'text column number', f: 'cols', k: kinds('box'), of: 'Main text' },
  { label: 'Room inside', words: 'padding inset', f: 'inset', k: kinds('box'), of: 'Box' },
  { label: 'Contains', words: 'element content text', f: 'holds', k: kinds('box'), of: 'Text box' },
  ...[['Text box', 'words', 'type'], ['Picture', 'picture', 'image'], ['Line', 'line', 'slash'], ['Shape', 'shape', 'shapes']].map(([label, add]) => ({ label: `Add ${label.toLowerCase()}`, words: 'new insert box image circle', add, of: 'Page' })),
];
/** Where a setting that was found is: at what is selected, at what that is in, or of the document; nowhere, and it is grey. */
function whereOf(found) {
  if (found.add) return { ref: null };
  if (found.act) return CAN[kindNow()].includes(found.act) && DO[found.act].can() ? { ref: S.sel[0] } : null;
  const has = (ref) => groupsOf(ref).some(([, fields]) => fields.some((f) => f.id === found.f));
  const way = S.sel.length === 1 ? pathOf(S.sel[0]).reverse() : [];
  const ref = way.find((r) => found.k.includes(r.k) && has(r));
  if (ref) return { ref };
  return found.k.includes('doc') && has(null) ? { ref: null } : null;
}
const foundNow = () => {
  const words = S.find.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hit = (f) => words.every((w) => `${f.label} ${f.words} ${f.of}`.toLowerCase().split(/[\s,]+/).some((one) => one.startsWith(w)));
  const first = (f) => (f.label.toLowerCase().split(' ').some((one) => one.startsWith(words[0])) ? 0 : 1);
  return FIND.filter((f) => (!f.only || f.only === S.at) && hit(f)).sort((a, b) => first(a) - first(b)).slice(0, 9);
};
function go(found) {
  const at = whereOf(found);
  if (!at) return;
  S.find = '';
  $('#find').value = '';
  $('#find').blur();
  if (found.add) return startAdding(found.add);
  if (found.act) return DO[found.act].run();
  if (!same(at.ref, S.sel[0]) || !at.ref) take(at.ref ? [at.ref] : []);
  S.flash = found.f;
  draw();
}

// ---- drawing the window ----

function rowsOf(doc) {
  const n = doc.pages.length;
  if (!doc.facing) return doc.pages.map((_, i) => [i]);
  const out = doc.firstLeft ? [] : [[-1, 0]];
  for (let i = doc.firstLeft ? 0 : 1; i < n; i += 2) out.push(i + 1 < n ? [i, i + 1] : [i, -1]);
  return out;
}
/**
 * What stands under a page on the desk: its number, by which it is selected. The pages that the text makes hang together
 * on one line, in the order of the text; one of the writer's own stands by itself, with a grip that it is moved by.
 */
function tabOf(doc, n) {
  const own = !doc.pages[n].auto;
  const beside = (k) => doc.pages[k] && doc.pages[k].auto;
  const line = own ? '' : `<i class="${n && beside(n - 1) ? 'before' : ''} ${beside(n + 1) ? 'after' : ''}"></i>`;
  return `<div class="tab ${own ? 'laid' : 'made'}" data-tab="${n}">${line}<span>${own ? icon('grip-vertical') : ''}${doc.first + n}</span></div>`;
}
let shape = '';
let waiting = false;
function draw() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => ((waiting = false), paint()));
}
function paint() {
  set = setPages(D());
  const doc = D();
  const view = $('#pages');
  const across = doc.facing ? 2 : 1;
  const fit = Math.min((view.clientWidth - 70) / (across * doc.w), S.at === 'novel' ? 1.5 : (view.clientHeight - 74) / doc.h);
  scale = S.zoom[S.at] ?? fit;
  const want = `${S.at}|${doc.pages.map((p) => p.id + !!p.auto).join()}|${scale.toFixed(4)}|${doc.w}|${doc.h}`;
  if (want !== shape) {
    shape = want;
    const size = `width:${doc.w * scale}px;height:${doc.h * scale}px`;
    const cell = (n) => (n < 0 ? `<div style="${size}"></div>` : `<div class="stand"><div class="page" data-n="${n}" style="${size}"><canvas></canvas><div class="over"></div></div>${tabOf(doc, n)}</div>`);
    $('#sheet').innerHTML = rowsOf(doc).map((r) => `<div class="row">${r.map(cell).join('')}</div>`).join('');
  }
  S.sel = S.sel.filter((r) => standsAt(r).length);
  drawPages();
  drawOver();
  drawPanel();
  drawPile();
  placePen();
  drawTop();
  drawMenu();
}
function drawPages() {
  const view = $('#pages').getBoundingClientRect();
  for (const el of document.querySelectorAll('.page')) {
    const r = el.getBoundingClientRect();
    if (r.bottom < view.top - 200 || r.top > view.bottom + 200) continue;
    // Between a change and its drawing the pages on the screen may be others than those there are.
    const n = Number(el.dataset.n);
    if (set[n] && D().pages[n]) drawPage($('canvas', el), D(), set[n], scale);
  }
}
const styleAt = ({ x, y, w, h, about }) => {
  const turn = about?.turn ? `transform:rotate(${about.turn}deg);transform-origin:${(about.x + about.w / 2 - x) * scale}px ${(about.y + about.h / 2 - y) * scale}px;` : '';
  return `left:${x * scale}px;top:${y * scale}px;width:${w * scale}px;height:${h * scale}px;${turn}`;
};
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
function drawOver() {
  const on = new Map();
  const put = (n, html) => on.set(n, (on.get(n) ?? '') + html);
  for (const page of set)
    for (const { b } of page.boxes)
      if (b.kind === 'words' && !b.paras.some((p) => p.t !== '') && !b.holds && !b.bg && !b.border) put(page.n, `<i class="empty" style="${styleAt({ ...b, about: b })}"></i>`);
  if (S.hover && !S.drag && !S.adding && !S.sel.some((r) => same(r, S.hover))) for (const at of standsAt(S.hover)) put(at.n, `<i class="would${S.hover.k === 'page' ? ' whole' : ''}" style="${styleAt(at)}"></i>`);
  for (const ref of S.sel)
    for (const at of standsAt(ref)) {
      const sized = S.sel.length === 1 && (ref.k === 'box' || ref.k === 'pic') && !(ref.k === 'box' && isSmall(ref.b));
      const line = ref.k === 'box' && boxNow(ref).kind === 'line';
      const handles = sized ? (ref.k === 'pic' ? ['nw', 'ne', 'se', 'sw'] : line ? (at.w > at.h ? ['e', 'w'] : ['n', 's']) : HANDLES).map((h) => `<b class="h ${h}" data-h="${h}"></b>`).join('') : '';
      if (ref.k === 'text' && !at.w) put(at.n, `<i class="cursor" style="${styleAt(at)}"></i>`);
      else put(at.n, `<i class="taken of-${ref.k}" style="${styleAt(at)}">${handles}</i>`);
    }
  if (writing()) {
    const box = holding(S.sel[0]);
    for (const at of box ? standsAt(box) : []) put(at.n, `<i class="written" style="${styleAt(at)}"></i>`);
  }
  const table = S.sel.length === 1 && pathOf(S.sel[0]).find((r) => r.k === 'table');
  if (table)
    for (const { page, item } of pieces())
      if (item.type === 'table' && item.block.id === table.i)
        item.rows[0].slice(0, -1).forEach((c) => put(page.n, `<b class="col" data-c="${c.c}" style="left:${(c.x + c.w) * scale}px;top:${item.y * scale}px;height:${item.h * scale}px"></b>`));
  for (const g of S.guides) put(g.n, `<u style="${g.x === undefined ? `left:0;right:0;height:1px;top:${g.y * scale}px` : `top:0;bottom:0;width:1px;left:${g.x * scale}px`}"></u>`);
  if (S.adding?.at) put(S.adding.at.n, `<i class="coming ${S.adding.kind}" style="${styleAt(S.adding.at)}"></i>`);
  for (const el of document.querySelectorAll('.page')) {
    const html = on.get(Number(el.dataset.n)) ?? '';
    const over = $('.over', el);
    if (over.innerHTML !== html) over.innerHTML = html;
  }
  $('#sheet').classList.toggle('adding', !!S.adding);
  const taken = S.sel.filter((r) => r.k === 'page').map((r) => pageNo(r.p));
  for (const el of document.querySelectorAll('.tab')) {
    const n = Number(el.dataset.tab);
    el.classList.toggle('on', taken.includes(n));
    el.parentElement.classList.toggle('drop-before', S.drop?.beside === n && !S.drop.after);
    el.parentElement.classList.toggle('drop-after', S.drop?.beside === n && !!S.drop.after);
  }
}

const show1 = (v) => String(Math.round(v * 100) / 100);
function fieldHtml(f) {
  const v = f.get();
  const flash = S.flash === f.id ? ' flash' : '';
  const label = f.label ? `<span>${clean(f.label)}</span>` : '';
  const row = (inner, more = '') => `<div class="field${flash}${more}" data-f="${f.id}">${label}${inner}</div>`;
  switch (f.type) {
    case 'num': return row(`<span class="num"><input inputmode="decimal" value="${show1(f.unit === 'mm' ? Math.round(v * 10) / 10 : v)}" aria-label="${clean(f.label)}">${f.unit ? `<em>${f.unit}</em>` : ''}<button data-by="-1" tabindex="-1">${icon('minus')}</button><button data-by="1" tabindex="-1">${icon('plus')}</button></span>`);
    case 'select': return row(`<span class="sel"><select aria-label="${clean(f.label)}">${f.options.map(([k, t]) => `<option value="${clean(k)}"${k === v ? ' selected' : ''}>${clean(t)}</option>`).join('')}</select>${icon('chevron-down')}</span>`);
    case 'choice': return row(`<span class="choice">${f.options.map(([k, t], i) => `<button data-o="${i}" class="${k === v ? 'on' : ''}">${clean(t)}</button>`).join('')}</span>`, f.label ? '' : ' wide');
    case 'icons': return row(`<span class="choice icons">${f.options.map(([k, n], i) => `<button data-o="${i}" class="${k === v ? 'on' : ''}" aria-label="${k}">${icon(n)}</button>`).join('')}</span>`);
    case 'toggles': return row(`<span class="choice icons">${f.options.map(([k, n], i) => `<button data-o="${i}" class="${v[k] ? 'on' : ''}" aria-label="${k}">${icon(n)}</button>`).join('')}</span>`);
    case 'switch': return row(`<button class="switch${v ? ' on' : ''}" role="switch" aria-checked="${!!v}" aria-label="${clean(f.label)}"><i></i></button>`);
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
  return scopes ? `<div class="scope"><span>Applies to</span><span class="choice">${scopes.map(([k, t]) => `<button data-scope="${k}" class="${S.scope === k ? 'on' : ''}">${clean(t)}</button>`).join('')}</span></div>` : '';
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
  if (!page || row?.to) return;
  const all = [...page.boxes].reverse();
  const on = S.sel.map((r) => holding(r)?.b);
  const html = all.map(({ b }) => `<button data-row="${b.id}" class="${on.includes(b.id) ? 'on' : ''}"><canvas width="52" height="52"></canvas><span>${clean(nameOf(pileRef(b.id)))}${wordsIn(pileRef(b.id))}</span></button>`).join('');
  const box = $('#pile div');
  $('#pile h3 em').textContent = nameOf({ k: 'page', p: page.id });
  if (html !== pile) {
    box.innerHTML = pile = html;
    $('.on', box)?.scrollIntoView({ block: 'nearest' });
  }
  // A small picture of each, so that several of one kind are told apart.
  [...box.children].forEach((el, i) => {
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
  change(() => all.reverse().forEach((one, z) => sayOfBox(pileRef(one), { z }, 'one')));
}

function drawPanel() {
  const panel = $('#panel');
  if (panel.hidden) return;
  const on = panel.contains(document.activeElement) ? document.activeElement : null;
  if (S.drag && on) on.blur();
  const back = on?.closest('[data-f]')?.dataset.f;
  const top = panel.scrollTop;
  const groups = S.sel.length > 1 ? [] : groupsOf(S.sel[0]);
  shownFields = new Map(groups.flatMap(([, fs]) => fs.map((f) => [f.id, f])));
  const acts = actionsHtml();
  panel.innerHTML = `<header><nav>${pathHtml()}</nav><h2>${clean(titleNow())}${S.sel.length === 1 && S.sel[0].k === 'page' ? `<small>${D().pages[pageNo(S.sel[0].p)]?.auto ? 'Text page' : 'Layout page'}</small>` : ''}</h2></header>
    ${acts ? `<div class="acts">${acts}</div>` : ''}${scopeHtml(S.sel[0])}
    ${groups.map(([name, fs]) => `<section>${name ? `<h3>${clean(name)}</h3>` : ''}${fs.map(fieldHtml).join('')}</section>`).join('')}`;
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
  $('#where').textContent = `${D().first + pageHere()}`;
  $('#name').textContent = { novel: 'Farthest North', poster: 'Night Owls', magazine: 'The Fram' }[S.at];
  const list = $('#found');
  const found = foundNow();
  list.hidden = !S.find.trim() || document.activeElement !== $('#find');
  list.innerHTML = found.length
    ? found.map((f, i) => `<button data-found="${FIND.indexOf(f)}" class="${i === (S.active ?? 0) ? 'at' : ''}"${whereOf(f) ? '' : ' disabled'}><span>${clean(f.label)}</span><em>${clean(f.of)}</em></button>`).join('')
    : '<p>No matches</p>';
}
function drawMenu() {
  const menu = $('#menu');
  menu.hidden = !S.menu;
  if (!S.menu) return;
  const acts = S.menu.add
    ? [['words', 'Text box', 'type'], ['picture', 'Picture', 'image'], ['line', 'Line', 'slash'], ['shape', 'Shape', 'shapes'], null, ['page', 'Page', 'file-plus']]
        .map((a) => (a ? `<button data-add="${a[0]}">${icon(a[2])}<span>${a[1]}</span></button>` : '<hr>')).join('')
    : CAN[kindNow()].map((a) => `<button data-act="${a}"${DO[a].can() ? '' : ' disabled'}>${icon(DO[a].icon)}<span>${DO[a].name}</span><em>${DO[a].keys ?? ''}</em></button>`).join('');
  const under = S.menu.under ?? [];
  const list = under.length > 1 ? `${acts ? '<hr>' : ''}<h4>Select</h4>${under.map((r, i) => `<button data-under="${i}" class="${S.sel.some((s) => same(s, r)) ? 'on' : ''}"><span>${clean(nameOf(r))}${wordsIn(r)}</span></button>`).join('')}` : '';
  menu.innerHTML = acts + list;
  if (!menu.innerHTML) return void (menu.hidden = true);
  menu.style.left = `${Math.min(S.menu.x, innerWidth - menu.offsetWidth - 8)}px`;
  menu.style.top = `${Math.min(S.menu.y, innerHeight - menu.offsetHeight - 8)}px`;
}
const wordsIn = (r) => {
  const t = r.k === 'box' && !isSmall(r.b) && r.b !== 'main' ? boxNow(r)?.paras[0]?.t : null;
  return t ? ` <q>${clean(t.split(' ').slice(0, 4).join(' '))}</q>` : '';
};

// ---- the pointer ----

function pointAt(event, within = null) {
  const el = within ?? document.elementsFromPoint(event.clientX, event.clientY).find((e) => e.classList?.contains('page'));
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { n: Number(el.dataset.n), x: (event.clientX - r.left) / scale, y: (event.clientY - r.top) / scale };
}
const movable = (ref) => ref && (ref.k === 'box' || ref.k === 'pic' || ref.k === 'table');
const holds = (ref, at) => standsAt(ref).some((r) => r.n === at.n && inside(turned(r.about?.turn ? r.about : { ...r, turn: 0 }, at.x, at.y), r));

function startAdding(kind) {
  if (kind === 'page') return addPage();
  S.sel = [];
  S.menu = null;
  S.adding = { kind, at: null };
  draw();
}
const SIZES = { words: [60, 40], picture: [45, 60], line: [60, 0.5], shape: [35, 35] };
function comingAt(at, from) {
  const k = S.at === 'poster' ? 2 : 1;
  const [w, h] = SIZES[S.adding.kind].map((v) => v * MM * k);
  if (!from) return { n: at.n, x: at.x - w / 2, y: at.y - h / 2, w, h };
  if (at.n !== from.n) return S.adding.at;
  const [dx, dy] = [Math.abs(at.x - from.x), Math.abs(at.y - from.y)];
  if (Math.max(dx, dy) * scale < 5) return comingAt(from);
  const r = { n: at.n, x: Math.min(at.x, from.x), y: Math.min(at.y, from.y), w: Math.max(dx, 3), h: Math.max(dy, 3) };
  if (S.adding.kind === 'line') return dx > dy ? { ...r, y: from.y, h: h } : { ...r, x: from.x, w: h };
  return r;
}
function add() {
  const { kind, at } = S.adding;
  const page = D().pages[at.n];
  const z = Math.max(0, ...set[at.n].boxes.map((one) => one.b.z)) + 1;
  const more = { words: {}, picture: { src: 'owl' }, line: { bg: '#1f2528' }, shape: { bg: '#dcd8cf' } }[kind];
  const made = box(kind, at.x, at.y, at.w, at.h, { z, wrap: S.at === 'poster' ? 'none' : 'round', ...more });
  S.adding = null;
  change(() => page.boxes.push(made), 'added');
  const ref = { k: 'box', p: page.id, b: made.id, up: { k: 'page', p: page.id } };
  // A text box is written in at once.
  if (kind !== 'words') return take([ref]);
  let text;
  change(() => (text = writeNew(ref)), 'added');
  take([text]);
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
    const page = { k: 'page', p: D().pages[Number(tab.dataset.tab)].id };
    return void (S.drag = { what: D().pages[Number(tab.dataset.tab)].auto ? 'more-none' : 'page', ref: page, would: page, ...from });
  }
  if (S.adding) return at && (S.drag = { what: 'add', ...from, sat: true });
  const handle = event.target.closest?.('[data-h]');
  if (handle) return void (S.drag = { what: 'size', h: handle.dataset.h, ref: S.sel[0], was: standsAt(S.sel[0])[0], ...from });
  const col = event.target.closest?.('[data-c]');
  if (col) return void (S.drag = { what: 'col', c: Number(col.dataset.c), ...from });
  if (!at) return void (S.drag = { what: 'around', ...from });
  const on = S.sel.find((r) => holds(r, at));
  const would = wouldTake(at.n, at.x, at.y);
  const near = writing() && isText(would) && !would.make && listOf(would.i) === listOf(writing().i);
  if (event.shiftKey && near) return moveCursor({ i: would.i, at: would.a }, true);
  if (event.shiftKey) return void (S.drag = { what: 'more', ref: movable(would) ? would : (pathOf(would).findLast((r) => movable(r) && r.b !== 'main') ?? would), ...from });
  if (on && movable(on) && on.b !== 'main') return void (S.drag = { what: 'move', refs: S.sel, would, ...from });
  // The side of the running text is dragged at once, and so is a picture in it.
  if (would.k === 'box' && would.b === 'main' && edgeAt(at.n, at.x, at.y)) {
    const b = boxNow(would);
    const off = { w: Math.abs(at.x - b.x), e: Math.abs(at.x - b.x - b.w), n: Math.abs(at.y - b.y), s: Math.abs(at.y - b.y - b.h) };
    const h = Object.keys(off).reduce((x, y) => (off[y] < off[x] ? y : x));
    return void (S.drag = { what: 'size', h, ref: would, refs: [would], fresh: true, would, was: standsAt(would)[0], ...from });
  }
  const pic = stackAt(at.n, at.x, at.y)[0].find((r) => r.k === 'pic');
  if (pic) return void (S.drag = { what: 'move', refs: [pic], fresh: true, would, ...from });
  // What is no text is moved at once; a drag over words selects them; from anywhere else it draws round things.
  if (movable(would) && would.b !== 'main') return void (S.drag = { what: 'move', refs: [would], fresh: true, would, ...from });
  const word = stackAt(at.n, at.x, at.y)[0].find((r) => r.k === 'text' && !r.make && (!r.near || writing()));
  S.drag = word ? { what: 'words', word, would, ...from } : { what: 'around', would, ...from };
});

function snapTo(rect, n, edges, skip) {
  const within = 5 / scale;
  const [xs, ys] = [[0, D().w / 2, D().w], [0, D().h / 2, D().h]];
  for (const { b } of set[n].boxes) {
    if (skip.includes(b.id)) continue;
    const r = around(b);
    xs.push(r.x, r.x + r.w / 2, r.x + r.w);
    ys.push(r.y, r.y + r.h / 2, r.y + r.h);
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
  if (d.fresh) (S.sel = d.refs), (S.scope = 'one'), (S.since = new Map());
  if (['move', 'size', 'col'].includes(d.what)) keepBefore();
  if (d.what === 'move') {
    d.refs = d.refs.filter(movable).map((ref) => {
      if (ref.k === 'box') return ref;
      const made = placeOnPage(ref);
      return made;
    });
    S.sel = d.refs;
    set = setPages(D());
    d.was = d.refs.map((ref) => ({ ...clone(boxNow(ref)) }));
  }
  return true;
}
$('#pages').addEventListener('pointermove', (event) => {
  const d = S.drag;
  const at = pointAt(event);
  if (S.adding && at) S.adding.at = comingAt(at, d?.at);
  if (!d) {
    if (S.adding) return drawOver();
    const hover = at ? wouldTake(at.n, at.x, at.y) : null;
    const big = event.target.closest?.('[data-h], [data-c]');
    if (isText(hover)) return ($('#sheet').style.cursor = 'text'), S.hover && ((S.hover = null), drawOver());
    $('#sheet').style.cursor = big ? '' : at && S.sel.some((r) => movable(r) && r.b !== 'main' && holds(r, at)) ? 'move' : hover?.k === 'text' ? 'text' : 'default';
    if (same(hover, S.hover) || (!hover && !S.hover)) return;
    S.hover = big ? null : hover;
    return drawOver();
  }
  if (d.what === 'add') return drawOver();
  const [dx, dy] = [(event.clientX - d.cx) / scale, (event.clientY - d.cy) / scale];
  if (!d.moves && Math.hypot(dx, dy) * scale < 4) return;
  if (d.what === 'more' || d.what === 'more-none') return;
  if (d.what === 'page') {
    d.moves = true;
    S.sel = [d.ref];
    S.drop = dropAt(event);
    document.body.classList.add('dragging');
    return draw();
  }
  begin(d);
  if (d.what === 'move') moveTo(d, dx, dy, at);
  else if (d.what === 'size') sizeTo(d, dx, dy, event);
  else if (d.what === 'col') {
    const ref = pathOf(S.sel[0]).find((r) => r.k === 'table');
    const block = blockOf(ref.i);
    const item = [...pieces()].find((p) => p.item.type === 'table' && p.item.block.id === ref.i)?.item;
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
      const el = document.querySelector(`.page[data-n="${page.n}"]`).getBoundingClientRect();
      return page.boxes.filter(({ b }) => b.id !== 'main').filter(({ b }) => {
        const r = around(b);
        const [l, t] = [el.left + r.x * scale, el.top + r.y * scale];
        return l < x1 && l + r.w * scale > x0 && t < y1 && t + r.h * scale > y0;
      }).map(({ b }) => ({ k: 'box', p: page.id, b: b.id, up: { k: 'page', p: page.id } }));
    });
    [S.scope, S.since] = ['one', new Map()];
  }
  draw();
});

function moveTo(d, dx, dy, at) {
  const single = d.refs.length === 1;
  d.refs.forEach((ref, i) => {
    const was = d.was[i];
    let to = { x: was.x + dx, y: was.y + dy, w: was.w, h: was.h };
    let n = pageNo(ref.p);
    // A box of its own page goes to the page the pointer is over.
    if (single && at && at.n !== pageNo(d.home ?? ref.p) && ownBox(ref)) {
      const own = ownBox(ref);
      const page = D().pages[at.n];
      D().pages[n].boxes = D().pages[n].boxes.filter((b) => b !== own);
      page.boxes.push(own);
      d.grab ??= { x: d.at.x - was.x, y: d.at.y - was.y };
      d.refs[0] = { k: 'box', p: page.id, b: own.id, up: { k: 'page', p: page.id } };
      S.sel = d.refs;
      d.home = page.id;
      set = setPages(D());
      [n, ref] = [at.n, d.refs[0]];
    }
    if (d.grab && at) to = { ...to, x: at.x - d.grab.x, y: at.y - d.grab.y };
    if (single) {
      const by = snapTo(around({ ...was, ...to }), n, ALL, [ref.b]);
      (to.x += by.x), (to.y += by.y);
    }
    const said = { x: to.x, y: to.y, w: to.w };
    if (single) say('place', (sc) => sayOfBox(ref, said, sc));
    else sayOfBox(ref, said);
  });
}
function sizeTo(d, dx, dy, event) {
  const { was, h, ref } = d;
  if (ref.k === 'pic') {
    const block = blockOf(ref.i);
    d.share ??= block.w;
    const by = h.includes('w') ? -dx : dx;
    block.w = Math.min(1, Math.max(0.1, d.share * (1 + (2 * by) / was.w)));
    return;
  }
  const b = was.about;
  const a = ((b.turn || 0) * Math.PI) / 180;
  let [lx, ly] = [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)];
  const [e, w, s, n] = ['e', 'w', 's', 'n'].map((c) => h.includes(c));
  const picture = b.kind === 'picture' && h.length === 2 && !event.shiftKey;
  if (!b.turn && !picture) {
    const moved = { x: b.x + (w ? lx : 0), y: b.y + (n ? ly : 0), w: b.w + (e ? lx : 0) - (w ? lx : 0), h: b.h + (s ? ly : 0) - (n ? ly : 0) };
    const by = snapTo(moved, pageNo(ref.p), { x: (r) => (e ? [r.x + r.w] : w ? [r.x] : []), y: (r) => (s ? [r.y + r.h] : n ? [r.y] : []) }, [ref.b]);
    (lx += by.x), (ly += by.y);
  }
  let [nw, nh] = [b.w + (e ? lx : w ? -lx : 0), b.h + (s ? ly : n ? -ly : 0)];
  const least = b.kind === 'line' ? 0.3 : 8;
  if (picture) {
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
    if (off < least) [best, least] = [{ beside: Number(el.dataset.n), after: x > r.left + r.width / 2 }, off];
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
    const n = pageNo(d.ref.p);
    const to = drop.beside + (drop.after ? 1 : 0);
    if (to === n || to === n + 1) return draw();
    change(() => {
      const [one] = D().pages.splice(n, 1);
      D().pages.splice(to > n ? to - 1 : to, 0, one);
    });
    return show(d.ref.p);
  }
  S.drag = null;
  S.guides = [];
  $('#round').hidden = true;
  if (!d) return;
  if (d.what === 'add') return S.adding?.at ? add() : draw();
  if (d.moves) return draw();
  if (d.what === 'more') {
    const has = S.sel.some((r) => same(r, d.ref));
    const kept = S.sel.filter((r) => r.k === 'box' || r.k === 'pic' || r.k === 'table');
    return take(has ? S.sel.filter((r) => !same(r, d.ref)) : movable(d.ref) ? [...kept, d.ref] : [d.ref]);
  }
  if ((d.what === 'size' && !d.fresh) || d.what === 'col') return draw();
  if (d.would && same(d.would, S.sel[0]) && S.sel.length === 1) return draw();
  if (d.would?.make) {
    let made;
    change(() => (made = writeNew(d.would.up)));
    return take([made]);
  }
  take(d.would ? [d.would] : []);
}
// A double click in words that the cursor is in already marks the word.
$('#pages').addEventListener('dblclick', () => {
  if (!writing() || Date.now() - S.entered < 700) return;
  markWord(writing());
  draw();
});
$('#pages').addEventListener('pointerup', letGo);
$('#pages').addEventListener('pointercancel', letGo);
$('#pages').addEventListener('pointerleave', () => S.hover && ((S.hover = null), drawOver()));
$('#pages').addEventListener('scroll', () => (drawPages(), drawPile(), ($('#where').textContent = `${D().first + pageHere()}`)));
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
  if (!S.sel.some((r) => holds(r, at) && r.k !== 'page')) take([wouldTake(at.n, at.x, at.y)]);
  // Of each thing at the point that by which it is moved or deleted, and the words of the one in front.
  const inner = stack[0].filter((r) => ['pic', 'table', 'cell'].includes(r.k)).reverse();
  S.menu = { x: event.clientX, y: event.clientY, under: [...inner, ...stack.map((way) => way[0])] };
  draw();
});
const zoomBy = (k) => ((S.zoom[S.at] = Math.max(0.2, Math.min(4, scale * k))), draw());

// ---- buttons, fields and keys ----

$('#pile').addEventListener('pointerdown', (event) => {
  const el = event.target.closest('[data-row]');
  if (el && event.button === 0) row = { b: el.dataset.row, y: event.clientY, to: null };
});
$('#pile').addEventListener('pointermove', (event) => {
  const over = event.target.closest('[data-row]');
  if (!row) {
    const ref = over ? pileRef(over.dataset.row) : null;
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
  document.body.classList.remove('dragging');
  pile = '';
  if (!to) return take([pileRef(b)]);
  const page = set[pageHere()].id;
  if (to.b !== b) putInPile(b, to.b, to.after);
  take([{ k: 'box', p: page, b, up: { k: 'page', p: page } }]);
});
$('#pile').addEventListener('pointerleave', () => S.hover && ((S.hover = null), drawOver()));

function useField(f, value) {
  change(() => f.set(value), `${f.id}|${JSON.stringify(S.sel[0] ?? null)}|${S.scope}`);
}
const written = (t) => {
  const v = parseFloat(String(t).replace(',', '.'));
  return Number.isFinite(v) ? v : null;
};
const kept = (f, v) => Math.min(f.most ?? 1e6, Math.max(f.least ?? -1e6, f.whole ? Math.round(v) : Math.round(v * 100) / 100));
document.addEventListener('click', (event) => {
  const b = event.target.closest('button');
  if (!event.target.closest('#menu') && !event.target.closest('#add') && S.menu && event.button === 0) (S.menu = null), draw();
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.act) return (S.menu = null), DO[d.act].run();
  if (d.add) return startAdding(d.add);
  if (d.under) return take([S.menu.under[Number(d.under)]]);
  if (d.way) return take([[null, ...pathOf(S.sel[0])][Number(d.way)]].filter(Boolean));
  if (d.scope) return setScope(d.scope);
  if (d.found) return go(FIND[Number(d.found)]);
  if (d.doc) return (S.at = d.doc), (S.sel = []), (S.adding = null), (S.hover = null), ($('#pages').scrollTop = 0), drawWishes(), take([]);
  if (d.first) return (S.first = d.first), take([]);
  const f = shownFields.get(b.closest('[data-f]')?.dataset.f);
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
    case 'again': return (DOCS[S.at] = { doc: DOCUMENTS[S.at][1](), past: [], next: [] }), take([]);
    case 'fold-pile': return $('#pile').classList.toggle('folded');
    case 'fold': return $('#wishes').classList.toggle('folded'), (shape = ''), draw();
  }
});
/** What is written in a field is taken when it is done with: by Enter, or by going from it. */
function takeWritten(el) {
  const f = shownFields.get(el.closest('[data-f]')?.dataset.f);
  if (f?.type !== 'num' || el.value === el.defaultValue) return;
  const v = written(el.value);
  el.defaultValue = el.value;
  if (v === null) draw();
  else useField(f, kept(f, v));
}
document.addEventListener('focusout', (event) => event.target.matches?.('.num input') && takeWritten(event.target));
document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.dataset.wish) return keepWishes();
  const f = shownFields.get(el.closest('[data-f]')?.dataset.f);
  if (!f) return;
  if (f.type === 'num') return takeWritten(el);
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
  const field = event.target.closest?.('input, select');
  if (field && event.target.closest('[data-f]')) {
    const f = shownFields.get(event.target.closest('[data-f]').dataset.f);
    if (f?.type === 'num' && (key === 'ArrowUp' || key === 'ArrowDown')) {
      event.preventDefault();
      return useField(f, kept(f, (written(field.value) ?? f.get()) + (key === 'ArrowUp' ? f.step : -f.step)));
    }
    if (key === 'Enter') return takeWritten(field), field.blur();
    if (key === 'Escape' && f?.type === 'num') field.value = field.defaultValue;
    if (key !== 'Escape' && !(event.ctrlKey && key.toLowerCase() === 'z')) return;
    field.blur();
  }
  if (event.isComposing || textKey(event)) return;
  const ctrl = event.ctrlKey || event.metaKey;
  const low = key.toLowerCase();
  if (ctrl && low === 'z') return event.preventDefault(), event.shiftKey ? step('next', 'past') : step('past', 'next');
  if (ctrl && low === 'y') return event.preventDefault(), step('next', 'past');
  if (ctrl && low === 'c') return copy();
  if (ctrl && low === 'v') return paste();
  if (ctrl && low === 'a') {
    event.preventDefault();
    const n = pageHere();
    return take(set[n].boxes.filter(({ b }) => b.id !== 'main' && !isSmall(b.id)).map(({ b }) => ({ k: 'box', p: set[n].id, b: b.id, up: { k: 'page', p: set[n].id } })));
  }
  if (ctrl) return;
  if (key === 'Delete' || key === 'Backspace') return event.preventDefault(), remove();
  if (key === 'Escape') {
    if (S.menu) return (S.menu = null), draw();
    if (S.adding) return (S.adding = null), (S.drag = null), draw();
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
        const b = boxesOf(D(), pageNo(ref.p)).find((one) => one.id === ref.b);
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

let ticked = {};
try {
  ticked = JSON.parse(localStorage.getItem('wishes') ?? '{}');
} catch {}
function keepWishes() {
  for (const el of document.querySelectorAll('[data-wish]')) ticked[el.dataset.wish] = el.checked;
  try {
    localStorage.setItem('wishes', JSON.stringify(ticked));
  } catch {}
}
function drawWishes() {
  let from = 1;
  for (const name of Object.keys(WISHES)) {
    if (name === S.at) break;
    from += WISHES[name].length;
  }
  $('#wishes ol').innerHTML = WISHES[S.at].map((w, i) => `<li><label><input type="checkbox" data-wish="${from + i}"${ticked[from + i] ? ' checked' : ''}><b>${from + i}</b><span>${clean(w)}</span></label></li>`).join('');
}

window.addEventListener('resize', () => ((shape = ''), draw()));
const owl = new Image();
owl.src = 'owl.jpg';
PICTURES.owl = owl;
drawWishes();
Promise.all([
  owl.decode().catch(() => {}),
  ...['', 'bold ', 'italic ', 'italic bold '].map((s) => document.fonts.load(`${s}20px "Libertinus Serif"`)),
  ...['', 'bold ', 'italic '].map((s) => document.fonts.load(`${s}20px "Libertinus Sans"`)),
  document.fonts.load('20px Inter'),
]).then(paint);
window.sketch = { S, D, pages: () => set, standsAt, scale: () => scale, take, paint };
