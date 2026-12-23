// Writing on the pages of the sketch. What is marked, or where the cursor stands, is a thing that is selected as any
// other: `{ k: 'text', i, a, j, b }`, from the letter `a` of the paragraph `i` to the letter `b` of `j`, the cursor last.
const pen_ = document.getElementById('pen');
const isText = (ref) => ref?.k === 'text';
const writing = () => (S.sel.length === 1 && isText(S.sel[0]) ? S.sel[0] : null);
const caretOf = (ref) => ({ i: ref.j, at: ref.b });

/** The paragraphs, pictures and tables that a paragraph stands among; none for the words of a cell or a caption. */
const listOf = (i) => [D().flow, ...allBoxes().map((b) => b.paras)].find((list) => list.some((b) => b.id === i)) ?? null;
/** What is marked, from its first letter to its last, with the paragraphs it goes through. */
function span({ i, a, j, b }) {
  const ids = (listOf(i) ?? [paraOf(i)]).filter((one) => one.type === 'para').map((one) => one.id);
  const [x, y] = [ids.indexOf(i), ids.indexOf(j)];
  const turn = x > y || (x === y && a > b);
  const [from, to] = turn ? [{ i: j, at: b }, { i, at: a }] : [{ i, at: a }, { i: j, at: b }];
  return { from, to, ids: ids.slice(Math.min(x, y), Math.max(x, y) + 1), none: i === j && a === b };
}
/** Each paragraph that is marked, with from which letter to which. */
const marked = (ref) => {
  const { from, to, ids } = span(ref);
  return ids.map((i) => [paraOf(i), i === from.i ? from.at : 0, i === to.i ? to.at : paraOf(i).t.length]);
};

// ---- between letters and places on the page ----

/** How far into a word so many of its letters reach. */
function reach(word, letters) {
  let [x, left] = [0, letters];
  for (const piece of word.pieces) {
    if (left <= 0) break;
    x += wide(piece.t.slice(0, left), piece.st);
    left -= piece.t.length;
  }
  return x;
}
function offsetIn(line, x) {
  let [best, least] = [line.words[0]?.at ?? 0, Infinity];
  for (const word of line.words)
    for (let k = 0; k <= word.t.length; k++) {
      const off = Math.abs(word.x + reach(word, k) - x);
      if (off < least) [best, least] = [word.at + k, off];
    }
  return best;
}
/** The place between letters that is nearest to a point of a page, among the paragraphs that are asked for. */
function caretNear(n, x, y, wanted) {
  let [best, least] = [null, Infinity];
  for (const { page, one, item } of pieces()) {
    if (page.n !== n || item.type !== 'para' || !wanted(item.p.id)) continue;
    const q = turned(one.b, x, y);
    for (const line of item.lines) {
      const [dx, dy] = [Math.max(line.from - q.x, 0, q.x - line.to), Math.max(line.y - q.y, 0, q.y - line.y - line.h)];
      const off = dx + dy * 3;
      if (off < least) [best, least] = [{ i: item.p.id, at: offsetIn(line, q.x) }, off];
    }
  }
  return best;
}
const lineAt = (i, at) => {
  for (const { page, one, item } of pieces()) {
    if (item.type !== 'para' || item.p.id !== i) continue;
    for (const line of item.lines) {
      const last = line.words.at(-1);
      if (at >= line.words[0].at && at <= last.at + last.t.length) return { page, one, item, line };
    }
  }
  return null;
};
/** Where the cursor stands: at the foot of its box where what is written has no room there. */
function caretRect(ref) {
  const { i, at } = caretOf(ref);
  const found = lineAt(i, at);
  if (found) {
    const { page, one, line } = found;
    const word = line.words.findLast((w) => at >= w.at) ?? line.words[0];
    return { n: page.n, x: word.x + reach(word, at - word.at), y: line.y, w: 0, h: line.h, about: one.b };
  }
  const box = paraOf(i) && pathOf(ref).findLast((r) => r.k === 'box');
  const b = box && boxNow(box);
  return b ? { n: pageNo(box.p), x: b.x + b.inset, y: b.y + b.h - 10, w: 0, h: 10, about: b } : null;
}

// ---- changing the words ----

function grow(p, at, by) {
  for (const m of p.m ?? []) {
    if (m.a >= at) (m.a += by), (m.b += by);
    else if (m.b >= at) m.b += by;
  }
}
function put(p, at, t) {
  grow(p, at, t.length);
  p.t = p.t.slice(0, at) + t + p.t.slice(at);
}
function takeOut(p, a, b) {
  const to = (v) => (v <= a ? v : v >= b ? v - (b - a) : a);
  p.m = (p.m ?? []).map((m) => ({ ...m, a: to(m.a), b: to(m.b) })).filter((m) => m.b > m.a);
  p.t = p.t.slice(0, a) + p.t.slice(b);
}
const at_ = (ref, i, at) => ({ k: 'text', i, a: at, j: i, b: at, up: ref.up });

/** Takes out what is marked, and gives where the cursor is then. */
function takeOutMarked(ref) {
  const { from, to, ids, none } = span(ref);
  if (none) return ref;
  if (from.i === to.i) takeOut(paraOf(from.i), from.at, to.at);
  else {
    const list = listOf(from.i);
    const [first, last] = [paraOf(from.i), paraOf(to.i)];
    takeOut(first, from.at, first.t.length);
    takeOut(last, 0, to.at);
    join(list, first, last);
    const gone = list.slice(list.indexOf(first) + 1).filter((b) => ids.includes(b.id));
    const upTo = Math.max(...gone.map((b) => list.indexOf(b)), 0);
    for (let k = upTo; k > list.indexOf(first); k--) if (!list[k].placed) list.splice(k, 1);
  }
  return at_(ref, from.i, from.at);
}
function join(list, first, second) {
  const n = first.t.length;
  first.m = [...(first.m ?? []), ...(second.m ?? []).map((m) => ({ ...m, a: m.a + n, b: m.b + n }))];
  first.t += second.t;
  const k = list.indexOf(second);
  if (k >= 0) list.splice(k, 1);
}
const NEXT = { name: 'first', first: 'body' };
function part(ref) {
  const list = listOf(ref.j);
  if (!list) return ref;
  const p = paraOf(ref.j);
  const [t, n] = [p.t, ref.b];
  const s = n < t.length ? (p.s === 'first' ? 'body' : p.s) : D().styles[NEXT[p.s]] ? NEXT[p.s] : p.s;
  const made = { type: 'para', id: id('p'), s, t: t.slice(n), o: s === p.s ? { ...p.o } : {}, m: (p.m ?? []).filter((m) => m.b > n).map((m) => ({ ...m, a: Math.max(0, m.a - n), b: m.b - n })) };
  takeOut(p, n, t.length);
  list.splice(list.indexOf(p) + 1, 0, made);
  return at_(ref, made.id, 0);
}

function write(fn, key) {
  S.follow = true;
  change(() => (S.sel = [fn(S.sel[0])]), key);
}
/** What is written or pasted: a new line begins a new paragraph. */
const writeIn = (t) =>
  write((ref) => {
    let to = takeOutMarked(ref);
    t.replaceAll('\r', '').split('\n').forEach((line, k) => {
      if (k) to = part(to);
      put(paraOf(to.j), to.b, line);
      to = at_(to, to.j, to.b + line.length);
    });
    return to;
  }, t.includes('\n') || t.length > 3 ? undefined : 'writing');

/** Backspace and Delete: a letter, or with Ctrl a word; at the end of a paragraph the next is joined to it, and a picture or a table that stands there goes. */
function rub(way, whole) {
  write((ref) => {
    if (!span(ref).none) return takeOutMarked(ref);
    const p = paraOf(ref.j);
    const to = way < 0 && !ref.b ? null : way > 0 && ref.b === p.t.length ? null : whole ? wordFrom(p.t, ref.b, way) : ref.b + way;
    if (to !== null) {
      takeOut(p, Math.min(to, ref.b), Math.max(to, ref.b));
      return at_(ref, ref.j, Math.min(to, ref.b));
    }
    const list = listOf(ref.j);
    if (!list) return ref;
    const beside = list.filter((b) => !b.placed);
    const other = beside[beside.indexOf(p) + way];
    if (!other) return ref;
    if (other.type !== 'para') return list.splice(list.indexOf(other), 1), ref;
    const [first, second] = way < 0 ? [other, p] : [p, other];
    const n = first.t.length;
    join(list, first, second);
    return at_(ref, first.id, n);
  }, 'rubbing');
}
function wordFrom(t, at, way) {
  const is = (c) => /[\p{L}\p{N}’']/u.test(c ?? '');
  let k = at;
  const next = () => (way < 0 ? t[k - 1] : t[k]);
  while (next() !== undefined && !is(next())) k += way;
  while (next() !== undefined && is(next())) k += way;
  return k;
}

// ---- moving the cursor ----

function sideways(ref, way, whole) {
  const p = paraOf(ref.j);
  if (way < 0 ? ref.b > 0 : ref.b < p.t.length) return { i: ref.j, at: whole ? wordFrom(p.t, ref.b, way) : ref.b + way };
  const ids = (listOf(ref.j) ?? [p]).filter((b) => b.type === 'para');
  const other = ids[ids.indexOf(p) + way];
  return other ? { i: other.id, at: way < 0 ? other.t.length : 0 } : { i: ref.j, at: ref.b };
}
/** The line over or under, in the order the text runs; the cursor keeps as far in as it was. */
function upright(ref, way) {
  const here = lineAt(ref.j, ref.b);
  if (!here) return { i: ref.j, at: ref.b };
  const list = listOf(ref.j)?.map((b) => b.id) ?? [ref.j];
  const lines = [...pieces()].filter(({ item }) => item.type === 'para' && list.includes(item.p.id)).flatMap(({ page, one, item }) => item.lines.map((line) => ({ page, one, item, line })));
  // The same box is on many pages where all have it.
  const own = lines.filter((l) => l.one.b.id === here.one.b.id && (l.one.b.id === 'main' || l.page === here.page));
  const k = own.findIndex((l) => l.line === here.line);
  S.goal ??= caretRect(ref).x - here.item.x;
  let to = null;
  const row = (l) => `${l.page.n}|${l.item.x}|${Math.round(l.line.y)}`;
  for (let m = k + way; own[m]; m += way) {
    if (row(own[m]) === row(here)) continue;
    if (to && row(own[m]) !== row(to)) break;
    const off = (l) => Math.max(l.line.from - l.item.x - S.goal, 0, S.goal - (l.line.to - l.item.x));
    if (!to || off(own[m]) < off(to)) to = own[m];
  }
  if (!to) return { i: ref.j, at: way < 0 ? 0 : paraOf(ref.j).t.length };
  return { i: to.item.p.id, at: offsetIn(to.line, to.item.x + S.goal) };
}
function toEnd(ref, way, all) {
  if (all) {
    const ps = (listOf(ref.j) ?? [paraOf(ref.j)]).filter((b) => b.type === 'para');
    const p = way < 0 ? ps[0] : ps.at(-1);
    return { i: p.id, at: way < 0 ? 0 : p.t.length };
  }
  const line = lineAt(ref.j, ref.b)?.line;
  if (!line) return { i: ref.j, at: ref.b };
  const last = line.words.at(-1);
  return { i: ref.j, at: way < 0 ? line.words[0].at : last.at + last.t.length };
}
function moveCursor({ i, at }, mark) {
  const ref = S.sel[0];
  lastKey = null;
  S.follow = true;
  S.sel = [mark ? { ...ref, j: i, b: at } : at_(ref, i, at)];
  draw();
}

/** A key while the cursor is in the words; tells whether it was for them. */
function textKey(event) {
  const ref = writing();
  if (!ref) return false;
  const { key, shiftKey: mark } = event;
  const ctrl = event.ctrlKey || event.metaKey;
  const way = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1, Home: -1, End: 1 }[key];
  if (way) {
    event.preventDefault();
    if (key === 'ArrowUp' || key === 'ArrowDown') return moveCursor(upright(ref, way), mark), true;
    S.goal = undefined;
    const { from, to, none } = span(ref);
    if (key === 'Home' || key === 'End') moveCursor(toEnd(ref, way, ctrl), mark);
    else if (!none && !mark) moveCursor(way < 0 ? from : to);
    else moveCursor(sideways(ref, way, ctrl), mark);
    return true;
  }
  S.goal = undefined;
  if (key === 'Enter') return event.preventDefault(), write((r) => part(takeOutMarked(r))), true;
  if (key === 'Backspace' || key === 'Delete') return event.preventDefault(), rub(key === 'Delete' ? 1 : -1, ctrl), true;
  if (key === 'Tab') return event.preventDefault(), true;
  if (key === 'Escape') return take([pathOf(ref).findLast((r) => r.k !== 'text')]), true;
  if (ctrl && key.toLowerCase() === 'a') {
    event.preventDefault();
    const [from, to] = [toEnd(ref, -1, true), toEnd(ref, 1, true)];
    S.sel = [{ ...ref, i: from.i, a: from.at, j: to.i, b: to.at }];
    return draw(), true;
  }
  if (ctrl && 'bi'.includes(key.toLowerCase())) {
    event.preventDefault();
    const what = key.toLowerCase() === 'b' ? 'bold' : 'italic';
    if (span(ref).none) markWord(ref);
    change(() => sayOfMarked(S.sel[0], { [what]: !lookAt(S.sel[0])[what] }));
    return true;
  }
  // The rest, but for what the window does itself, is written, or copied and pasted, by the field that has the keys.
  return !(ctrl && 'zy'.includes(key.toLowerCase()));
}
function markWord(ref) {
  const { t } = paraOf(ref.j);
  let [a, b] = [ref.b, ref.b];
  while (a > 0 && t[a - 1] !== ' ') a--;
  while (b < t.length && t[b] !== ' ') b++;
  while (b > a && /[.,;:!?)”’]/.test(t[b - 1])) b--;
  S.sel = [{ ...ref, i: ref.j, a, b }];
}

/** How the first letter that is marked looks. */
function lookAt(ref) {
  const { from } = span(ref);
  const p = paraOf(from.i);
  return Object.assign(styleOf(D(), p), ...(p.m ?? []).filter((m) => m.a <= from.at && m.b > from.at).map((m) => m.s));
}
const sayOfMarked = (ref, said) => marked(ref).forEach(([p, a, b]) => b > a && (p.m ??= []).push({ a, b, s: said }));

// ---- the field that has the keys: it stands at the cursor, so that accents and other ways of writing come right ----

let composing = false;
const written_ = () => {
  if (composing || !pen_.value || !writing()) return;
  const t = pen_.value;
  pen_.value = '';
  S.goal = undefined;
  writeIn(t);
};
pen_.addEventListener('compositionstart', () => (composing = true));
pen_.addEventListener('compositionend', () => ((composing = false), written_()));
pen_.addEventListener('input', written_);
const markedWords = () => marked(S.sel[0]).map(([p, a, b]) => p.t.slice(a, b)).join('\n');
for (const what of ['copy', 'cut'])
  pen_.addEventListener(what, (event) => {
    const ref = writing();
    if (!ref || span(ref).none) return;
    event.preventDefault();
    event.clipboardData.setData('text/plain', markedWords());
    if (what === 'cut') write(takeOutMarked);
  });
pen_.addEventListener('paste', (event) => {
  event.preventDefault();
  const t = event.clipboardData.getData('text/plain');
  if (t && writing()) writeIn(t);
});
function placePen() {
  const ref = writing();
  const at = ref && caretRect(ref);
  const other = document.activeElement?.matches?.('input, select');
  if (!at) return void (document.activeElement === pen_ && pen_.blur());
  const el = document.querySelector(`.page[data-n="${at.n}"]`)?.getBoundingClientRect();
  if (!el) return;
  const [x, y] = [el.left + at.x * scale, el.top + at.y * scale];
  pen_.style.left = `${x}px`;
  pen_.style.top = `${y}px`;
  if (!other && document.activeElement !== pen_) pen_.focus({ preventScroll: true });
  if (!S.follow) return;
  S.follow = false;
  const view = $('#pages');
  const r = view.getBoundingClientRect();
  const h = at.h * scale;
  if (y < r.top + 20) view.scrollTop -= r.top + 60 - y;
  else if (y + h > r.bottom - 20) view.scrollTop += y + h - r.bottom + 60;
}
/** Words of its own in a box that has none, with the cursor in them. */
function writeNew(ref) {
  const made = { type: 'para', id: id('p'), s: 'free', t: '', o: {}, m: [] };
  sayOfBox(ref, { paras: [made], holds: undefined });
  return { k: 'text', i: made.id, a: 0, j: made.id, b: 0, up: ref };
}
