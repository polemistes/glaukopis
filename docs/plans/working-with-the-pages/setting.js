// Sets the text of the sketch's pages, simply, so that it moves when something on a page is moved.
// The program does this far better; nothing here is used by it.
const pen = document.createElement('canvas').getContext('2d');
const widths = new Map();
const fontOf = (s, k = 1) => `${s.italic ? 'italic ' : ''}${s.bold ? 700 : 400} ${s.size * k}px "${s.font}"`;
function wide(word, s) {
  const key = `${s.italic ? 1 : 0}${s.bold ? 1 : 0}${s.font}|${word}`;
  let one = widths.get(key);
  if (one === undefined) {
    pen.font = fontOf({ ...s, size: 100 });
    widths.set(key, (one = pen.measureText(word).width / 100));
  }
  return one * s.size;
}


const isLeft = (doc, n) => doc.facing && n % 2 === (doc.firstLeft ? 0 : 1);
/** Whether a page is the first of two that face each other: the one at the left, or at the right where the spine of the book is there. */
const opens = (doc, n) => doc.facing && isLeft(doc, n) === (doc.spine !== 'right');

/** The element that each paragraph on the pages is read in. */
let ROOT = new Map();
function styleOf(doc, p) {
  const root = ROOT.get(p.id);
  const title = root?.title === p;
  const own = doc.styles[title ? 'title' : p.s] ?? doc.styles.free;
  const { font, size, lead } = doc.styles.body;
  const s = own.like ? { ...doc.styles[own.like], indent: own.indent } : own.of ? { ...own, font, size, lead } : { ...own };
  // The type that is set on an element holds in its box.
  if (root?.type && root.id !== P().doc) Object.assign(s, { font: TYPES[root.type].font, align: title || p.s === 'name' ? TYPES[root.type].name : TYPES[root.type].align });
  return { ...s, ...p.o };
}

// ---- the boxes of a page ----

const NOTHING = { over: {}, boxes: [] };
/** What is said of one page alone: of the page itself, or of one of those that came of it. */
const saidOf = (pg) => (pg.k ? (pg.src.copies?.[pg.k] ?? NOTHING) : pg.src);
/** What is said of a page and of all that come of it. */
const alikeOf = (pg) => pg.src.like ?? NOTHING;
const groundOf = (doc, pg) => saidOf(pg).bg ?? alikeOf(pg).bg ?? doc.bg;
const hasOwn = (said) => !!said && (said.boxes.length > 0 || !!said.bg || !!said.margins || Object.values(said.over ?? {}).some((o) => Object.keys(o).length));
const marginsOf = (doc, pg) => ({ ...doc.margins, ...(pg && alikeOf(pg).margins), ...(pg && saidOf(pg).margins) });
/** The room within the margins. */
function roomOf(doc, pg) {
  const m = marginsOf(doc, pg);
  const [l, r] = isLeft(doc, pg.n) ? [m.outer, m.inner] : [m.inner, m.outer];
  return { x: l, y: m.top, w: doc.w - l - r, h: doc.h - m.top - m.foot };
}
/** Whether what comes again on this page stands the other way round there, since the page is on the other side. */
const mirrored = (doc, pg) => doc.facing && pg.mirror && isLeft(doc, pg.n) !== !!pg.src.left;
/** What a box shows: a text that goes on, one that is the same on each page (`words`), an image, or nothing; or it is an image or a table of a text, or a line. */
function contentOf(b) {
  if (b.home) return 'home';
  if (b.kind === 'line') return 'line';
  const e = b.text && el(b.text);
  return e ? (isImage(e) ? 'image' : b.each ? 'words' : 'text') : null;
}
/** A text goes through its boxes as they stand, from the top and from the left, where nothing else is said. */
function textOrder(a, b) {
  if (a.text === b.text && (a.seq || b.seq)) return (a.seq ?? 99) - (b.seq ?? 99);
  const beside = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > Math.min(a.h, b.h) / 2;
  return beside ? a.x - b.x : a.y - b.y;
}
/** Whether the page of a mark has come: the one that its text is on, or the one at its place in the row. */
const reached = (m, pg, marks) => (m.follow ? marks.has(m.id) && pg.n >= marks.get(m.id) : pg.k >= m.k);
const isOn = (m, pg, marks) => (m.follow ? marks.get(m.id) === pg.n : pg.k === m.k);
/**
 * Which of the boxes that come again are on a page. `came.begun` has the page that each began on, `came.over` the last one
 * it may be on: after its last box, where it was taken out from there on, or where another has come instead of it.
 */
function comeAgain(pg, marks, came) {
  const those = pg.src.boxes.filter((b) => !b.alone);
  if (!pg.alike) return those.filter((b) => !b.begin);
  const end = (i, n) => came.over.has(i) || came.over.set(i, n);
  for (const b of those) if (!came.begun.has(b.id) && (!b.begin || reached(b.begin, pg, marks))) came.begun.set(b.id, pg.n);
  for (const b of those) {
    if (b.instead && came.begun.has(b.id)) end(b.instead, came.begun.get(b.id) - 1);
    if (b.stop && reached(b.stop, pg, marks)) end(b.id, pg.n - 1);
  }
  return those.filter((b) => came.begun.has(b.id) && !(pg.n > (came.over.get(b.id) ?? Infinity)));
}
/** The last box of something: of a text it is the last of all that come again with that text, and those after it on the page go. */
function endHere(pg, marks, came, here) {
  let out = here;
  for (const last of here.filter((b) => pg.alike && b.last && isOn(b.last, pg, marks))) {
    const end = (b) => came.over.has(b.id) || came.over.set(b.id, pg.n);
    end(last);
    if (contentOf(last) !== 'text') continue;
    pg.src.boxes.filter((b) => b.text === last.text && came.begun.has(b.id)).forEach(end);
    out = out.filter((b) => b.text !== last.text || b === last || textOrder(b, last) < 0);
  }
  return out;
}
function boxesOf(doc, pg, pins, marks, came, told) {
  const said = saidOf(pg);
  pg.gaps = [];
  const at = (b, from, turn = false) => {
    const own = from === 'like' ? (b.ones ?? []).filter((o) => o.follow && marks.get(o.id) === pg.n) : [];
    const r = { ...b, ...alikeOf(pg).over?.[b.id], ...said.over?.[b.id], ...Object.assign({}, ...own.map((o) => o.said)), from };
    if (r.gone && from === 'like') pg.gaps.push(b);
    if (r.fill) Object.assign(r, roomOf(doc, pg));
    else if (turn && !r.same) r.x = doc.w - r.x - r.w;
    return r;
  };
  const all = [
    ...doc.master.map((b) => at(b, 'master', isLeft(doc, pg.n))),
    ...(pg.k ? [] : pg.src.boxes.filter((b) => b.alone).map((b) => at(b, 'page'))),
    ...endHere(pg, marks, came, comeAgain(pg, marks, came).map((b) => (pg.alike ? at(b, 'like', mirrored(doc, pg)) : at(b, 'page')))),
    ...(pg.k ? said.boxes.map((b) => at(b, 'page')) : []),
  ];
  const own = pins.filter((p) => p.n === pg.n);
  all.push(...own.filter((p) => !p.block).map((p) => ({ ...p.b, from: 'text' })), ...own.filter((p) => p.block).map((p) => fixedBox(doc, p, own, pg, told)));
  return all.filter((b) => !b.gone).sort((a, b) => a.z - b.z);
}
/** An image or a table that has a place of its own on the page of its text: at the top, at the foot, or where it was dragged. */
function fixedBox(doc, pin, beside, pg, told) {
  const { block, region: R } = pin;
  const f = block.fixed;
  const w = Math.max(f.w, 10);
  const item = figure(doc, block, 0, w, (...of) => fieldSays(told, pg, null, ...of));
  const h = item.all;
  let { x, y } = f;
  if (f.spot !== 'free') {
    const room = w <= R.w + 1 ? R : R.whole;
    x = room.x + (room.w - w) * { left: 0, center: 0.5, right: 1 }[block.at ?? 'center'];
    const before = beside.slice(0, beside.indexOf(pin)).filter((p) => p.block?.fixed.spot === f.spot && p.box && p.box.x < x + w && p.box.x + p.box.w > x);
    const taken = before.reduce((sum, p) => sum + p.box.h + f.away, 0);
    y = f.spot === 'top' ? R.whole.y + taken : R.whole.y + R.whole.h - h - taken;
  }
  return (pin.box = { ...f, x, y, w, h, from: 'home', home: block.id, item });
}

/** The upright square about a box that is turned. */
function around(b) {
  if (!b.turn) return b;
  const a = (b.turn * Math.PI) / 180;
  const [c, s] = [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
  const [w, h] = [b.w * c + b.h * s, b.w * s + b.h * c];
  return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h };
}

// ---- a text poured into the places it is given, one after another ----

/** What is free of a column between two heights. */
function free(R, y0, y1) {
  let out = [[R.x, R.x + R.w]];
  let foot = Infinity;
  for (const o of R.obs ?? []) {
    if (o.y >= y1 || o.y + o.h <= y0) continue;
    const [a, b] = o.whole ? [-1e9, 1e9] : [o.x, o.x + o.w];
    if (b <= R.x || a >= R.x + R.w) continue;
    foot = Math.min(foot, o.y + o.h);
    out = out.flatMap(([c, d]) => [[c, Math.min(d, a)], [Math.max(c, b), d]].filter(([e, f]) => f > e));
  }
  return { free: out.filter(([a, b]) => b - a >= Math.min(46, R.w - 1)), foot };
}
/** How far down something of a width and a height has to go to stand clear of what is there. */
function clear(R, x, w, from, h) {
  for (let k = 0; k < 20; k++) {
    const hit = (R.obs ?? []).find((o) => o.y < from + h && o.y + o.h > from && (o.whole || (o.x < x + w - 1 && o.x + o.w > x + 1)));
    if (!hit) break;
    from = hit.y + hit.h;
  }
  return from;
}

/** An image with its caption under it, or a table with it over it, set to a width, with its top at nought. */
function figure(doc, block, x, w, says) {
  if (block.type === 'image') {
    const h = w * block.ratio;
    const cap = [];
    const under = block.caption ? pourIn(doc, [block.caption], { x, y: 0, w, h: 1e9, items: cap, says }) : 0;
    for (const c of cap) shift(c, h + 5);
    return { type: 'image', block, x, y: 0, w, h, all: h + 5 + under, cap };
  }
  const [rows, cap] = [[], []];
  const over = block.caption ? pourIn(doc, [block.caption], { x, y: 0, w, h: 1e9, items: cap, says }) + 4 : 0;
  let top = over;
  for (const row of block.rows) {
    let left = x;
    const cells = row.map((cell, c) => {
      const wide = block.cols[c] * w;
      const items = [];
      const h = pourIn(doc, [cell], { x: left + 4, y: top + 3, w: wide - 8, h: 1e9, items, says }) - top + 3;
      const one = { cell, c, x: left, y: top, w: wide, items, h };
      left += wide;
      return one;
    });
    const high = Math.max(...cells.map((c) => c.h));
    for (const c of cells) c.h = high;
    rows.push(cells);
    top += high;
  }
  return { type: 'table', block, x, y: over, w, h: top - over, all: top, rows, cap };
}
function shift(item, by) {
  item.y += by;
  for (const line of item.lines ?? []) (line.y += by), (line.base += by);
  for (const c of item.cap ?? []) shift(c, by);
  for (const c of item.rows?.flat() ?? []) (c.y += by), c.items.forEach((one) => shift(one, by));
}

let stirred = 0;
/**
 * Pours pieces of text. It stops where it needs a place, is given one, and goes on; it ends when all is set, and gives
 * how far down it came. `run.head` is the piece that it has come to, `run.gaps` the room that ties ask for.
 */
function* pour(doc, blocks, run = {}) {
  const waiting = [];
  const tried = new Map();
  let R = yield;
  let y = R.y;
  // What tells that a page has taken some of the text; the words under an image and in a table are set to be measured too.
  const stir = () => R.page !== undefined && stirred++;
  const last = () => R.y + R.h + 0.5;
  function* next() {
    R = yield;
    y = R.y;
    for (const block of waiting.splice(0)) yield* put(block);
  }
  function* turnPage() {
    const was = R.page;
    while (R.page === was) yield* next();
  }
  function* put(block) {
    run.head = block;
    if (block.type === 'para') return yield* words(block);
    const sized = (k) => {
      const w = Math.min(1, block.w ?? 1) * R.w * k;
      const x = R.x + (R.w - w) * { left: 0, center: 0.5, right: 1 }[block.at ?? 'center'];
      const item = figure(doc, block, x, w, R.says);
      const from = clear(R, x, w, y > R.y ? y + 7 : y, item.all);
      return { w, x, item, from, fits: from + item.all <= last() };
    };
    let one = sized(1);
    if (!one.fits && one.from > R.y + 0.1) {
      // It waits for the next place. Where something stands in its way there too, as an image that is on every page, it is
      // made smaller to the room there is, and does not wait for ever.
      const times = y === R.y ? (tried.get(block) ?? 0) + 1 : 0;
      if (times) tried.set(block, times);
      let k = 1;
      if (block.type === 'image') while (times && !one.fits && k > (times > 2 ? 0.1 : 0.5)) one = sized((k -= 0.05));
      if (!one.fits && times < 3) return void waiting.push(block);
      if (!one.fits) one = { ...sized(1), from: y };
    }
    const { w, x, item, from } = one;
    shift(item, from);
    R.items.push(item);
    stir();
    const away = block.away ?? 9;
    if (block.wrap === 'round') R.obs = [...(R.obs ?? []), { x: x - away, y: from - 2, w: w + 2 * away, h: item.all + away }];
    else y = from + item.all + 9;
  }
  function* words(p) {
    const s = styleOf(doc, p);
    const lh = s.size * s.lead;
    const fields = fieldsAt(p);
    // Nothing is printed of a paragraph that tells where a text goes on where it does not; where one writes in it there is a question mark.
    const here = fields.length && writing()?.j === p.id;
    const says = ({ f, at }) => String(R.says?.(f, p, at) ?? '') || (here ? '?' : '');
    if (fields.some(({ f }) => ['next', 'previous'].includes(f)) && fields.every((f) => !says(f))) return;
    const parts = () => {
      let at = 0;
      return p.t.split(' ').map((t) => {
        const own = (p.m ?? []).filter((m) => m.a < at + t.length && m.b > at);
        const signs = fields.length ? [...t].flatMap((c, k) => (fields.some((f) => f.at === at + k) ? [k, k + 1] : [])) : [];
        const cuts = [...new Set([0, t.length, ...signs, ...own.flatMap((m) => [m.a - at, m.b - at])])].filter((c) => c >= 0 && c <= t.length).sort((a, b) => a - b);
        const pieces = cuts.slice(1).map((c, k) => {
          const st = Object.assign({ ...s }, ...own.filter((m) => m.a - at <= cuts[k] && m.b - at >= c).map((m) => m.s));
          const letters = t.slice(cuts[k], c);
          const field = fields.find((f) => f.at === at + cuts[k] && c === cuts[k] + 1);
          const shown = field ? says(field) : letters;
          return { t: letters, st, w: wide(shown, st), ...(field && { shown }) };
        });
        const tok = { t, at, pieces, w: pieces.reduce((w, one) => w + one.w, 0) };
        at += t.length + 1;
        return tok;
      });
    };
    let toks = parts();
    const space = wide(' ', s);
    const gaps = (run.gaps?.get(p.id) ?? []).map((g) => ({ ...g }));
    const named = s.newPage && ROOT.get(p.id)?.title !== p;
    if (named && !(y === R.y && R.first)) yield* turnPage();
    if (y > R.y || named) y += s.before;
    let [i, first, item] = [0, true, null];
    while (i < toks.length) {
      if (y + lh * 0.9 > last()) {
        yield* next();
        // What a field says may be another on this page.
        if (fields.length) toks = parts();
        item = null;
        continue;
      }
      const { free: f, foot } = free(R, y, y + lh);
      if (!f.length) {
        y = foot === Infinity ? last() + 1 : Math.max(foot, y + 1);
        continue;
      }
      const fits = (from, to, whole) => {
        let [j, long] = [i, 0];
        while (j < toks.length) {
          const add = toks[j].w + (j > i ? space : 0);
          if (long + add > to - from && (j > i || !whole)) break;
          long += add;
          j++;
        }
        return [j, long];
      };
      // A word that is tied waits for the other: further down, or on a later page.
      const [upTo] = fits(f[0][0] + (first ? s.indent : 0), f[0][1], true);
      const gap = gaps.find((g) => toks[i].at <= g.at && (upTo >= toks.length || g.at < toks[upTo].at));
      if (gap) {
        gaps.splice(gaps.indexOf(gap), 1);
        for (let k = 0; k < (gap.pages ?? 0); k++) yield* turnPage();
        if (gap.pages) item = null;
        y += gap.by ?? 0;
        continue;
      }
      for (const [a, b] of f) {
        if (i >= toks.length) break;
        const from = a + (first ? s.indent : 0);
        const room = b - from;
        const [j, long] = fits(from, b, b - a >= R.w - 1);
        if (j === i) continue;
        const [n, end] = [j - i, j === toks.length];
        let space_ = space;
        let x = from;
        if (s.align === 'justify' && !end && n > 1 && (room - long) / (n - 1) < s.size) space_ += (room - long) / (n - 1);
        if (s.align === 'center') x += Math.max(0, (room - long) / 2);
        if (s.align === 'right') x += room - long;
        const line = { x, y, h: lh, from: a, to: b, base: y + lh / 2 + s.size * 0.31, words: [] };
        for (const tok of toks.slice(i, j)) {
          line.words.push({ ...tok, x });
          x += tok.w + space_;
        }
        line.w = x - space_ - line.x;
        if (!item) R.items.push((item = { type: 'para', p, s, lines: [], x: R.x, y, w: R.w, h: 0, region: R }));
        item.lines.push(line);
        stir();
        item.h = y + lh - item.y;
        i = j;
        first = false;
      }
      y += lh;
    }
    y += s.after;
  }

  for (const block of blocks) yield* put(block);
  while (waiting.length) yield* next();
  return y;
}
/** Pieces poured into one place that is high enough; gives how far down they came. */
function pourIn(doc, blocks, R) {
  const run = pour(doc, blocks);
  run.next();
  const { done, value } = run.next(R);
  return done ? value : R.y + R.h;
}

// ---- the pages ----

const MOST = 80;
/** Where a letter stands on the pages. */
function placeOf({ i, at }, pages = set) {
  for (const pg of pages)
    for (const one of pg.boxes)
      for (const item of one.items) {
        if (item.type !== 'para' || item.p.id !== i) continue;
        const line = item.lines.find((l) => at <= l.words.at(-1).at + l.words.at(-1).t.length && at >= l.words[0].at);
        if (line) return { n: pg.n, pg, one, item, line };
      }
  return null;
}

/** The row of pages once: what follows the text stands on the pages that `pins` say, and ties have the room of `gaps`. */
function layOnce(doc, pins, gaps, told, marks) {
  const came = { begun: new Map(), over: new Map() };
  const out = [];
  const runs = new Map();
  const loose = new Set();
  let inRun = null;
  let units = 0;
  const runOf = (e) => {
    if (runs.has(e.id)) return runs.get(e.id);
    const all = textOf(e);
    for (const b of all) for (const p of parasIn(b)) ROOT.set(p.id, e);
    const blocks = all.filter((b) => !b.fixed);
    const run = { e, blocks, gaps, boxes: [], done: !blocks.length };
    run.gen = pour(doc, blocks, run);
    run.gen.next();
    runs.set(e.id, run);
    return run;
  };

  function open(src, k, more = {}) {
    const pg = { n: out.length, id: k ? `${src.id}+${k}` : src.id, src, k, run: inRun, unit: units, needed: true, ...more };
    pg.label = doc.first + pg.n;
    pg.auto = k > 0 || !!pg.chapter;
    out.push(pg);
    const boxes = boxesOf(doc, pg, pins, marks, came, told);
    pg.boxes = boxes.map((b) => ({ b, items: b.home ? [(shift(b.item, b.y), moveTo_(b.item, b.x), b.item)] : [], what: contentOf(b) }));
    const about = (own) => (own.turn ? [] : boxes.filter((b) => b.id !== own.id && b.wrap !== 'none').map((b) => {
      const a = around(b);
      return { x: a.x - b.away, y: a.y - b.away, w: a.w + 2 * b.away, h: a.h + 2 * b.away, whole: b.wrap === 'over' };
    }));
    const texts = pg.boxes.filter((one) => one.what === 'text').sort((a, b) => textOrder(a.b, b.b));
    for (const one of texts) {
      const { b } = one;
      const run = (one.run = runOf(el(b.text)));
      const whole = { x: b.x + b.inset, y: b.y + b.inset, w: Math.max(b.w - 2 * b.inset, 10), h: b.h - 2 * b.inset };
      const says = (...of) => fieldSays(told, pg, b, ...of);
      const goes = told.boxes.get(`${pg.id}|${b.id}`);
      one.edges = [];
      for (const [key, shown] of [['head', b.showHead], ['foot', b.showFoot]]) {
        if (!shown || !b[key] || !goes?.[key]) continue;
        const items = [];
        const high = pourIn(doc, b[key], { x: whole.x, y: 0, w: whole.w, h: 1e9, items, says });
        items.forEach((i) => shift(i, key === 'head' ? whole.y : whole.y + whole.h - high));
        one.edges.push(...items);
        whole.h = Math.max(whole.h - high - 4, 1);
        if (key === 'head') whole.y += high + 4;
      }
      const cols = b.cols ?? 1;
      const wide = Math.max((whole.w - b.gap * (cols - 1)) / cols, 10);
      const first = !run.boxes.some((at) => at.pg === pg);
      const obs = about(b);
      for (let c = 0; c < cols && !run.done; c++)
        run.done = run.gen.next({ x: whole.x + c * (wide + b.gap), y: whole.y, w: wide, h: whole.h, obs, items: one.items, page: pg.n, first: first && !c, whole, says }).done;
      run.boxes.push({ pg, one, had: one.items.length > 0 });
      // In a round shape the words stand in the middle of it.
      const foot = Math.max(...one.items.map((i) => i.y + (i.all ?? i.h)));
      if (b.round && one.items.length) one.items.forEach((i) => shift(i, Math.max(0, (whole.y + whole.h - foot) / 2)));
    }
    return pg;
  }

  const textsOf = (src) => [...src.boxes.filter((b) => !b.alone), ...doc.master].filter((b) => contentOf(b) === 'text').map((b) => b.text);
  /** The chapter that a text has come to, where that has pages of its own. */
  function chapterOf(run) {
    const head = run.done ? null : (run.head ?? run.blocks[0]);
    const e = head && elementOf(head.id);
    return e?.row && e !== run.e ? { e, src: head === e.title ? e.row[0] : e.row[1] } : null;
  }
  function follow(from) {
    for (const p of P().loosePages) {
      if (loose.has(p) || !placeOf(p.follow, out.slice(from))) continue;
      loose.add(p);
      row([p]);
    }
  }
  /** A page of the row, with those that come of it and those that are put among them; tells how many of the row it was. */
  function lay(L, beside) {
    const both = doc.facing && L.repeat === 'both' && !!beside;
    const srcs = both ? [L, beside] : [L];
    const outer = inRun;
    if (L.repeat) inRun ??= L.id;
    const lead = both || !L.repeat ? null : textsOf(L).map((i) => runOf(el(i)))[0];
    const count = new Map();
    let chapter = null;
    const among = (src, k) => row((src.inserts ?? []).filter((p) => p.after === k));
    // What was changed or put after a page that the text no longer comes to stands after the last one.
    const rest = (those, again) => {
      const from = count.get(those[0]) ?? 0;
      const own = (k) => again && those.some((src) => hasOwn(src.copies?.[k]));
      const ks = new Set([...those.flatMap((src) => Object.keys(src.copies ?? {}).map(Number).filter(own)), ...(those[0].inserts ?? []).map((p) => p.after)]);
      for (const k of [...ks].filter((one) => one >= from).sort((a, b) => a - b)) {
        if (own(k)) units++, those.forEach((src) => open(src, k, { needed: false, alike: true, mirror: !both, both }));
        among(those[0], k);
      }
    };
    const unit = () => {
      units++;
      // Two that face each other stand before one, also where a page was put between them.
      if (both && !opens(doc, out.length)) out.push({ n: out.length, id: `blank${out.length}`, blank: true, auto: true, boxes: [], src: NOTHING, k: 0, run: inRun, unit: units });
      const from = out.length;
      const own = lead && chapterOf(lead);
      if (chapter && own?.e !== chapter) chapter.row.forEach((src) => rest([src], !!src.again));
      chapter = own?.e ?? null;
      const those = own ? [own.src] : srcs;
      const ks = those.map((src) => {
        const k = count.get(src) ?? 0;
        count.set(src, k + 1);
        open(src, k, own ? { chapter: own.e.id, alike: !!src.again, mirror: true } : { alike: !!L.repeat, mirror: !!L.repeat && !both, both });
        return k;
      });
      follow(from);
      among(those[0], ks[0]);
    };
    unit();
    if (L.repeat) {
      const runs_ = [...new Set(srcs.flatMap(textsOf))].map((i) => runOf(el(i)));
      // A text makes pages for as long as it has more, and a box that comes again to put it in. One that is to begin
      // at a place in the row is waited for; one that begins where a text is comes with that text.
      const later = (b) => b.begin?.k !== undefined && !came.begun.has(b.id);
      const comes = (run) => [...srcs.flatMap((src) => src.boxes), ...doc.master].some((b) => !b.alone && b.text === run.e.id && !came.over.has(b.id) && (!b.begin || came.begun.has(b.id) || later(b)));
      const more = (run) => !run.done && comes(run);
      let [still, upTo] = [0, 0];
      while (out.length < MOST && still < 3 && runs_.some(more)) {
        const was = stirred;
        const n = out.length;
        unit();
        if (was !== stirred || srcs.some((src) => src.boxes.some(later))) still = 0;
        else if (!still++) upTo = n;
      }
      // Pages that take nothing of the text, since something covers all its room, are not made: that is told at the box.
      if (still === 3) {
        out.length = upTo;
        for (const run of runs.values()) run.boxes = run.boxes.filter((at) => at.pg.n < upTo);
        for (const src of srcs) count.set(src, Math.max(1, count.get(src) - still));
      }
      if (chapter) chapter.row.forEach((src) => rest([src], !!src.again));
    }
    rest(srcs, !!L.repeat);
    inRun = outer;
    return srcs.length;
  }
  function row(list) {
    for (let i = 0; i < list.length; ) i += lay(list[i], list[i + 1]);
  }
  row(doc.row);
  return Object.assign(out, { runs, came });
}

function moveTo_(item, by) {
  item.x += by;
  for (const line of item.lines ?? []) (line.x += by), (line.from += by), (line.to += by), line.words.forEach((w) => (w.x += by));
  for (const c of item.cap ?? []) moveTo_(c, by);
  for (const c of item.rows?.flat() ?? []) (c.x += by), c.items.forEach((one) => moveTo_(one, by));
}

/** The text before and after an image or a table, in the same element. */
function textBeside(block) {
  const { e } = found(block.id);
  const k = e.blocks.indexOf(block);
  const is = (b) => b.type === 'para';
  const [before, after] = [e.blocks.slice(0, k).findLast(is), e.blocks.slice(k + 1).find(is)];
  return { before: before && { i: before.id, at: before.t.length }, after: after && { i: after.id, at: 0 } };
}
const sideOf = (block, beside = textBeside(block)) => (beside[block.fixed.side] ? block.fixed.side : beside.before ? 'before' : 'after');

/** What a field says in a box of a page: of that page, or of the text that it stands in. */
function fieldSays(told, pg, b, f, p, at) {
  if (f === 'page') return pg.label;
  if (f === 'count') return told.counts?.get(`${p.id}|${at}`) ?? '';
  // One that has no name yet is not called Untitled on its pages.
  if (f === 'title') return shownWords(el(P().doc).title.t);
  if (f === 'author') return D().author ?? '';
  if (LEVELS.includes(f)) {
    // In a text it is what that stands in; in a header, which stands in none, what begins on the page or goes on there.
    const all = p && elementOf(p.id) ? upFrom(elementOf(p.id)) : [];
    const way = all.slice(0, all.findIndex((x) => x.id === P().doc)).reverse();
    const own = way.some((x) => x.out) ? null : way[LEVELS.indexOf(f)];
    return own ? shownWords(own.title.t) : (told.names?.get(`${pg.id}|${f}`) ?? '');
  }
  return f === 'pages' ? told.pages : (told.boxes.get(`${pg.id}|${b?.id}`)?.[f] ?? '');
}
/** What is known when all pages are laid: how many they are, and for each box of a text where that goes on and comes from. */
function toldBy(pages) {
  const boxes = new Map();
  for (const { boxes: all } of pages.runs.values())
    all.forEach((at, k) => {
      const other = (list) => (at.had ? list.find((one) => one.had)?.pg : null);
      const [next, previous] = [other(all.slice(k + 1)), other(all.slice(0, k).reverse())];
      // A line tells of another page, and not of a box beside this one.
      boxes.set(`${at.pg.id}|${at.one.b.id}`, { next: next?.label ?? '', previous: previous?.label ?? '', foot: !!next && next !== at.pg, head: !!previous && previous !== at.pg });
    });
  // For each level the element of it that begins on a page, or else the one that goes on there.
  const names = new Map();
  const asked = LEVELS.filter((f) => allParas().some((p) => p.t.includes(FIELD[f])));
  for (const pg of asked.length ? pages : []) {
    const those = pg.boxes.flatMap((one) => (one.what === 'text' ? one.items.filter((i) => i.lines).map((i) => {
      const e = elementOf(i.p.id);
      // From the typeset element and down to the one that the paragraph is in.
      const way = upFrom(e).slice(0, upFrom(e).findIndex((x) => x.id === P().doc)).reverse();
      return { way: way.some((x) => x.out) ? [] : way, begins: e.title === i.p || (e === one.run.e && one.run.boxes[0].pg === pg && one.items[0] === i) };
    }) : []));
    for (const f of asked) {
      const k = LEVELS.indexOf(f);
      const at = those.find((x) => x.begins && x.way.length === k + 1) ?? those.find((x) => x.way[k]);
      if (at) names.set(`${pg.id}|${f}`, shownWords(at.way[k].title.t));
    }
  }
  const told = { pages: pages.length, boxes, names };
  return Object.assign(told, { counts: countsOf(pages, told) });
}
/**
 * The number of each *Count*: how many there have been by now with the same before them in their paragraph, as it is shown.
 * So what is written before it is its label, whatever that is; with the number of a chapter before it, it begins again in each.
 * A text in a box of its own is counted by itself, unless the box says otherwise; what is counted together comes in the order
 * of the pages, and what is in one text in the order of that.
 */
function countsOf(pages, told) {
  const counts = new Map();
  if (!allParas().some((p) => p.t.includes(FIELD.count))) return counts;
  const texts = new Map();
  const seen = new Set();
  const inside = (items) => items.flatMap((i) => [...(i.p ? [i] : []), ...inside(i.cap ?? []), ...(i.rows ? i.rows.flat().flatMap((c) => inside(c.items)) : [])]);
  for (const pg of pages)
    for (const one of pg.boxes) {
      const { b } = one;
      const own = ['image', 'words'].includes(one.what) && el(b.text);
      const those = own ? textOf(own).flatMap(parasIn).map((p) => ({ p, y: b.y })) : inside(one.items).map((i) => ({ p: i.p, y: i.y }));
      for (const { p, y } of those) {
        const root = own || ROOT.get(p.id);
        if (seen.has(p.id) || !root || !p.t.includes(FIELD.count)) continue;
        seen.add(p.id);
        if (!texts.has(root)) texts.set(root, []);
        texts.get(root).push({ p, y, pg, b });
      }
    }
  const together = new Map();
  for (const [root, list] of texts) {
    const order = textOf(root).flatMap(parasIn);
    list.sort((a, b) => order.indexOf(a.p) - order.indexOf(b.p));
    const by = root.id === P().doc || root.counts === 'on' ? '' : root.id;
    together.set(by, [...(together.get(by) ?? []), list]);
  }
  for (const lists of together.values()) {
    const had = new Map();
    while (lists.some((list) => list.length)) {
      const next = lists.filter((list) => list.length).reduce((a, b) => (b[0].pg.n < a[0].pg.n || (b[0].pg.n === a[0].pg.n && b[0].y < a[0].y) ? b : a)).shift();
      const { p, pg, b } = next;
      for (const { f, at } of fieldsAt(p)) {
        if (f !== 'count') continue;
        const before = [...p.t.slice(0, at)].map((c, k) => (fieldsAt(p).some((one) => one.at === k) ? fieldSays({ ...told, counts }, pg, b, fieldsAt(p).find((one) => one.at === k).f, p, k) : c)).join('').replace(/\s+/g, ' ').trim();
        had.set(before, (had.get(before) ?? 0) + 1);
        counts.set(`${p.id}|${at}`, had.get(before));
      }
    }
  }
  return counts;
}
const sameTold = (a, b) => a.pages === b.pages && JSON.stringify([...(a.names ?? [])]) === JSON.stringify([...(b.names ?? [])]) && JSON.stringify([...(a.counts ?? [])]) === JSON.stringify([...(b.counts ?? [])]) && JSON.stringify([...a.boxes]) === JSON.stringify([...b.boxes]);

/** The whole document set: for each page its boxes from back to front, each with what stands in it. */
function setPages(doc) {
  let told = { pages: 0, boxes: new Map() };
  for (let k = 0; ; k++) {
    const out = setOnce(doc, told);
    // Only where a text has such a field, or a box such a line, are the pages set again with what it says.
    const asked = out.told.counts.size > 0 || out.some((pg) => pg.boxes.some(({ b }) => b.showFoot || b.showHead)) || [...out.runs.values()].some((run) => run.blocks.some((b) => parasIn(b).some((p) => fieldsIn(p.t).some((f) => ['pages', 'next', 'previous', ...LEVELS].includes(f)))));
    if (!asked || k > 2 || sameTold(told, out.told)) return out;
    told = out.told;
  }
}
function setOnce(doc, told) {
  ROOT = new Map();
  const pins = [];
  const gaps = new Map();
  const marks = new Map();
  let out = layOnce(doc, pins, gaps, told, marks);
  const again = () => (out = layOnce(doc, pins, gaps, told, marks));

  // Words that are tied stand at the same height, on the same page or on pages that face each other: the first waits.
  const tie = () => {
    for (const { a, b } of doc.ties ?? [])
      for (let k = 0; k < 6; k++) {
        const [one, other] = [placeOf(a, out), placeOf(b, out)];
        if (!one || !other) break;
        const by = one.line.base - other.line.base;
        if (one.pg.unit === other.pg.unit && Math.abs(by) < 0.3) break;
        const before = one.pg.unit === other.pg.unit ? by < 0 : one.pg.unit < other.pg.unit;
        const at = before ? a : b;
        const list = gaps.get(at.i) ?? gaps.set(at.i, []).get(at.i);
        const gap = list.find((g) => g.at === at.at) ?? list[list.push({ at: at.at, by: 0, pages: 0 }) - 1];
        if (one.pg.unit === other.pg.unit) gap.by += Math.abs(by);
        else (gap.pages += Math.abs(one.pg.unit - other.pg.unit)), (gap.by = 0);
        again();
      }
  };
  tie();

  // What follows the text is put where its text is, one thing after another from the first page: so it stays there when
  // it pushes that text on.
  const sides = new Map();
  const texts = [...out.runs.values()].flatMap((run) => textOf(run.e)).filter((b) => b.fixed);
  const rows = [...doc.row, ...P().loosePages, ...P().els.flatMap((e) => e.row ?? [])];
  const wait = [...[...pageBoxes(rows)].filter((b) => !b.alone).flatMap(marksOf).filter((m) => m.follow).map((mark) => ({ mark, at: () => mark.follow })), ...P().loose.map((b) => ({ b, at: () => b.follow })), ...texts.map((block) => ({ block, at: () => textBeside(block)[sideOf(block)] }))];
  for (let k = 0; k < 150 && wait.length; k++) {
    const next = wait.map((w) => ({ w, on: w.at() && placeOf(w.at(), out) })).filter((one) => one.on);
    if (!next.length) break;
    const { w, on } = next.reduce((a, b) => (b.on.n < a.on.n || (b.on.n === a.on.n && b.on.line.y < a.on.line.y) ? b : a));
    wait.splice(wait.indexOf(w), 1);
    if (w.block) {
      const { before, after } = textBeside(w.block);
      sides.set(w.block.id, { before: before && placeOf(before, out)?.n, after: after && placeOf(after, out)?.n });
    }
    if (w.mark) marks.set(w.mark.id, on.n);
    else pins.push({ ...w, n: on.n, region: on.item.region });
    again();
  }
  if (pins.length || marks.size) tie();

  const now_ = toldBy(out);
  for (const pg of out)
    for (const one of pg.boxes) {
      const { b } = one;
      const says = (...of) => fieldSays(now_, pg, b, ...of);
      const e = b.text && el(b.text);
      if (one.what === 'image') {
        // The image is as large as its box, but for the room of its caption.
        const [{ src, caption }] = e.blocks;
        one.edges = [];
        const high = caption ? pourIn(doc, [caption], { x: b.x, y: 0, w: b.w, h: 1e9, items: one.edges, says }) : 0;
        one.edges.forEach((i) => shift(i, b.y + b.h - high));
        Object.assign(one, { src, high: b.h - (high ? high + 5 : 0) });
      }
      if (one.what !== 'words') continue;
      const blocks = textOf(e).filter((one_) => !one_.fixed);
      for (const block of blocks) for (const p of parasIn(block)) ROOT.set(p.id, e);
      const R = { x: b.x + b.inset, y: b.y + b.inset, w: Math.max(b.w - 2 * b.inset, 10), h: 1e9, items: one.items, first: true, says };
      const foot = pourIn(doc, blocks, R);
      if (b.round) one.items.forEach((i) => shift(i, Math.max(0, (b.h - 2 * b.inset - foot + R.y) / 2)));
      // Nothing is printed past the foot of the box.
      for (const i of one.items) {
        const those = (i.lines ?? []).filter((l) => l.y + l.h * 0.75 > b.y + b.h);
        if (those.length) (one.full = (one.full ?? 0) + those.length), (i.lines = i.lines.filter((l) => !those.includes(l)));
      }
      one.items = one.items.filter((i) => !i.lines || i.lines.length);
    }
  // A text that has no more room: how many lines are left over.
  for (const run of out.runs.values()) {
    const at = run.boxes.at(-1);
    if (run.done || !at) continue;
    const rest = [];
    const w = at.one.b.w / (at.one.b.cols ?? 1);
    for (let k = 1; k < 40 && !run.done; k++) run.done = run.gen.next({ x: 0, y: 0, w, h: 1e9, items: rest, page: -k, first: true }).done;
    at.one.full = rest.reduce((sum, i) => sum + (i.lines?.length ?? 0), 0) || 1;
  }
  const boxed = new Set(out.flatMap((pg) => pg.boxes.filter((one) => ['text', 'image', 'words'].includes(one.what)).map((one) => one.b.text)));
  return Object.assign(out, { sides, boxed, told: now_, marks });
}

const IMAGES = {};
function drawItems(c, items) {
  for (const item of items) {
    if (item.type === 'image') {
      drawImage(c, item.block.src, item.x, item.y, item.w, item.h);
      drawItems(c, item.cap);
    } else if (item.type === 'table') {
      drawItems(c, item.cap);
      for (const cells of item.rows)
        for (const one of cells) {
          if (one.cell.bg) (c.fillStyle = one.cell.bg), c.fillRect(one.x, one.y, one.w, one.h);
          drawItems(c, one.items);
        }
      c.fillStyle = '#1f2528';
      const ys = [item.y, item.rows[1]?.[0].y ?? item.y, item.y + item.h];
      for (const y of ys) c.fillRect(item.x, y - 0.3, item.w, 0.6);
    } else
      for (const line of item.lines)
        for (const word of line.words) {
          let x = word.x;
          for (const piece of word.pieces) {
            c.font = fontOf(piece.st);
            c.fillStyle = piece.st.colour;
            c.fillText(piece.shown ?? piece.t, x, line.base);
            x += piece.w;
          }
        }
  }
}
function drawImage(c, src, x, y, w, h) {
  const img = IMAGES[src];
  if (!img?.naturalWidth || w <= 0 || h <= 0) return;
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const [sw, sh] = [w / k, h / k];
  c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}
function drawBox(c, { b, items, src, high, edges = [] }) {
  c.save();
  if (b.turn) {
    c.translate(b.x + b.w / 2, b.y + b.h / 2);
    c.rotate((b.turn * Math.PI) / 180);
    c.translate(-b.x - b.w / 2, -b.y - b.h / 2);
  }
  c.beginPath();
  if (b.round) c.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, 7);
  else c.rect(b.x, b.y, b.w, b.h);
  if (b.bg) (c.fillStyle = b.bg), c.fill();
  if (src) {
    c.save();
    if (b.round) c.clip();
    drawImage(c, src, b.x, b.y, b.w, high);
    c.restore();
  }
  if (b.border) (c.strokeStyle = b.borderColour ?? '#1f2528'), (c.lineWidth = b.border), c.stroke();
  drawItems(c, items);
  drawItems(c, edges);
  c.restore();
}
function drawPage(canvas, doc, page, scale) {
  const dots = window.devicePixelRatio || 1;
  const [w, h] = [Math.round(doc.w * scale * dots), Math.round(doc.h * scale * dots)];
  if (canvas.width !== w || canvas.height !== h) (canvas.width = w), (canvas.height = h);
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = groundOf(doc, page);
  c.fillRect(0, 0, w, h);
  c.setTransform(w / doc.w, 0, 0, h / doc.h, 0, 0);
  for (const one of page.boxes) drawBox(c, one);
}
