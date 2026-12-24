// What can be done with what is on a page. `DO` is all there is to do, `CAN` the table of what can be done with what:
// the panel, the menu of a right click and the search all read it.

const pg = (p) => set[pageNo(p)];
const boxRef = (p, b) => ({ k: 'box', p, b, up: { k: 'page', p } });
const spliced = (list, one) => list.splice(list.indexOf(one), 1);

// ---- where a box is kept, and what is said of it ----

/**
 * The box itself and what it belongs to: a page alone, those that come again and are alike (`like`), all pages (`master`),
 * the text that it follows (`text`), or the text that it is an image or a table of (`home`).
 */
function keptBox(ref) {
  const page = pg(ref.p);
  if (!page) return null;
  const is = (b) => b.id === ref.b;
  const loose = P().loose.find(is);
  if (loose) return { b: loose, from: 'text', list: P().loose };
  const block = P().els.flatMap((e) => e.blocks).find((b) => b.fixed && is(b.fixed));
  if (block) return { b: block.fixed, from: 'home', block };
  const list = page.k ? page.src.copies?.[page.k]?.boxes : null;
  if (list?.some(is)) return { b: list.find(is), from: 'page', list };
  const own = page.src.boxes.find(is);
  if (own) return { b: own, from: page.alike && !own.alone ? 'like' : 'page', list: page.src.boxes };
  const all = D().master.find(is);
  return all ? { b: all, from: 'master', list: D().master } : null;
}
/** What is said of one page alone, to be written to. */
function saidHere(page) {
  if (!page.k) return (page.src.over ??= {}), page.src;
  page.src.copies ??= {};
  return (page.src.copies[page.k] ??= { over: {}, boxes: [] });
}
/** Every page of the writer's own, those among the ones that come again too. */
function* pageLists(list) {
  yield list;
  for (const p of list) if (p.inserts?.length) yield* pageLists(p.inserts);
}
const allLists = () => [...pageLists(D().row), ...P().els.flatMap((e) => (e.row ? [...pageLists(e.row)] : [])), ...pageLists(P().loosePages)];
const listWith = (src) => allLists().find((list) => list.includes(src));
const overs = (src) => [src, ...(src.like ? [src.like] : []), ...Object.values(src.copies ?? {})];
const saidOfAlike = (page) => (page.src.like ??= { over: {}, boxes: [] });

/** Whether a box that comes on many pages stands the other way round on this one. */
const turnsOn = (from, page) => (from === 'master' ? isLeft(D(), page.n) : from === 'like' && mirrored(D(), page));
const canMirror = (ref) => {
  const b = boxNow(ref);
  return !!b && D().facing && !b.fill && (b.from === 'master' || (b.from === 'like' && !pg(ref.p).both));
};
/** At the same place on every page, or mirrored on those at the other side; on the page one is at it stays where it is. */
function mirror(ref, on) {
  const { b, from } = keptBox(ref);
  const turned_ = (o) => 'x' in o && (o.x = D().w - o.x - (o.w ?? b.w));
  for (const page of set) {
    const o = page.blank ? null : saidOf(page).over?.[b.id];
    if (o && page.src.boxes && (from === 'master' || page.src === pg(ref.p).src) && turnsOn(from, page)) turned_(o);
  }
  for (const one of b.ones ?? []) if (set.marks.has(one.id) && turnsOn(from, set[set.marks.get(one.id)])) turned_(one.said);
  if (turnsOn(from, pg(ref.p))) turned_(b);
  b.same = !on;
}
/**
 * What tells on which page something is said of a box that comes on many: the page where the text beside it is, so that
 * it goes along when that text comes to another; or, where there is no other text, the one at its place in the row.
 */
function markAt(page, b) {
  const near = textNear(page.n, b.x, b.y, b.text);
  return { id: id('m'), ...(near ? { follow: { i: near.i, at: near.at } } : { k: page.k }) };
}
const isHere = (m, page) => (m.follow ? (set.marks.has(m.id) ? set.marks.get(m.id) === page.n : m.on === page.id) : m.k === page.k);
/** What is said of a box that comes on many pages on this one alone, to be read, or to be written to. */
function oneHere(ref, make = false) {
  const { b } = keptBox(ref);
  const page = pg(ref.p);
  const own = b.ones?.find((o) => isHere(o, page))?.said ?? saidOf(page).over?.[b.id];
  if (own || !make) return own ?? null;
  const at = markAt(page, boxNow(ref));
  if (!at.follow) return (saidHere(page).over[b.id] = {});
  const one = { ...at, on: page.id, said: {} };
  (b.ones ??= []).push(one);
  return one.said;
}
const tidy = (b) => {
  if (b.ones) b.ones = b.ones.filter((o) => Object.keys(o.said).length);
};
/** Whether what is said on this page follows its text, or stays at this place in the row. */
const marksHere = (ref) => {
  const { b } = keptBox(ref);
  const page = pg(ref.p);
  return [...marksOf(b).filter((m) => isHere(m, page)), ...(Object.keys(saidOf(page).over?.[b.id] ?? {}).length ? [{ k: page.k }] : [])];
};
function marksFollow(ref, on, at = boxNow(ref)) {
  const { b } = keptBox(ref);
  const page = pg(ref.p);
  const near = on && textNear(page.n, at.x, at.y, at.text);
  if (on && !near) return;
  const follow = near && { i: near.i, at: near.at };
  for (const m of [b.begin, b.stop, b.last].filter((one) => one && isHere(one, page))) {
    delete m[on ? 'k' : 'follow'];
    Object.assign(m, on ? { follow } : { k: page.k });
  }
  const over = saidOf(page).over;
  if (on && over?.[b.id]) {
    (b.ones ??= []).push({ id: id('m'), follow, on: page.id, said: over[b.id] });
    delete over[b.id];
  } else if (!on)
    for (const o of (b.ones ?? []).filter((one) => isHere(one, page))) {
      Object.assign((saidHere(page).over[b.id] ??= {}), o.said);
      spliced(b.ones, o);
    }
}
/** The pages that a box is on, of those that come again. */
const pagesWith = (i) => set.filter((page) => page.boxes.some((one) => one.b.id === i));
/** From this page on it is another box, that comes instead: with what was said of this page, and what was said of later ones. */
function partFromHere(ref) {
  const { b, list } = keptBox(ref);
  const page = pg(ref.p);
  const own = oneHere(ref);
  const made = { ...wordsAnew(clone(b)), ...clone(own ?? {}), id: id('b'), begin: markAt(page, boxNow(ref)), instead: b.id };
  const n = (m) => (m.follow ? (set.marks.get(m.id) ?? -1) : (set.find((one) => one.src === page.src && one.k === m.k)?.n ?? Infinity));
  for (const key of ['stop', 'last']) if (b[key]) delete (n(b[key]) >= page.n ? b : made)[key];
  made.ones = (made.ones ?? []).filter((o) => n(o) > page.n);
  b.ones = (b.ones ?? []).filter((o) => n(o) < page.n);
  for (const [k, c] of Object.entries(page.src.copies ?? {})) {
    if (!c.over?.[b.id] || Number(k) < page.k) continue;
    if (Number(k) > page.k) c.over[made.id] = c.over[b.id];
    delete c.over[b.id];
  }
  for (const o of list) if (o.instead === b.id) o.instead = made.id;
  list.push(made);
  return made;
}
/** It begins where the one before it did, and that one goes; or on the first of the pages. */
function fromTheStart(ref) {
  const { b, list } = keptBox(ref);
  const before = list.find((o) => o.id === b.instead);
  delete b.begin;
  delete b.instead;
  if (!before) return;
  if (before.begin) b.begin = before.begin;
  if (before.instead) b.instead = before.instead;
  spliced(list, before);
}
const beginsHere = (ref) => !!keptBox(ref).b.begin && pagesWith(ref.b)[0]?.id === ref.p;
const endsHere = (ref) => {
  const { b } = keptBox(ref);
  return (!!b.last && isHere(b.last, pg(ref.p))) || (!!b.stop && pagesWith(b.id).at(-1)?.id === ref.p);
};
function setLast(ref, on) {
  const { b, list } = keptBox(ref);
  delete b.stop;
  // Of the boxes that a text comes again in one is the last.
  for (const o of list) if (o === b || (b.text && o.text === b.text && contentOf(b) === 'text')) delete o.last;
  if (on) b.last = markAt(pg(ref.p), boxNow(ref));
}
/** A box that was taken out on one page is put back. */
function putBack(page, i) {
  const b = page.src.boxes.find((one) => one.id === i);
  for (const said of [saidOf(page).over?.[i], ...(b.ones ?? []).filter((o) => isHere(o, page)).map((o) => o.said)]) if (said) delete said.gone;
  tidy(b);
}

/**
 * What is said applies to this page alone until more is chosen. But where there is only the one page yet it is of the box
 * itself, so that the pages that come of it are as this one is, and none comes to have again what was taken out here.
 */
function scopeAtFirst(ref) {
  const page = ref && pg(ref.p);
  if (!page) return 'one';
  if (ref.k === 'page') return page.alike && set.length === 1 ? 'like' : 'one';
  if (ref.k !== 'box') return 'one';
  const from = boxNow(ref)?.from;
  return (from === 'master' && set.length === 1) || (from === 'like' && !page.k && pagesWith(ref.b).length === 1) ? 'all' : 'one';
}
const scopeNow = (ref) => (S.sel.length > 1 && S.scope === 'one' ? scopeAtFirst(ref) : S.scope);
/** Something said of a box: of this page alone, or of all pages that have it. */
function sayOfBox(ref, said, scope = scopeNow(ref)) {
  const kept = keptBox(ref);
  if (!kept) return;
  const { b, from, block } = kept;
  const page = pg(ref.p);
  const here = boxNow(ref);
  const to = { ...said };
  const placed = ['x', 'y', 'w', 'h'].some((c) => c in said);
  if (from === 'home') {
    if ('x' in to || 'y' in to) Object.assign(to, { x: here.x, y: here.y, spot: 'free' }, said);
    delete to.h;
    return void Object.assign(block.fixed, to);
  }
  if (placed && here?.fill) Object.assign(to, { x: here.x, y: here.y, w: here.w, h: here.h, fill: false }, said);
  const turn = !here?.same && turnsOn(from, page);
  if (turn && ('x' in to || 'w' in to)) {
    const r = { ...here, ...to };
    to.x = D().w - r.x - r.w;
  }
  const forget = (srcs) => {
    for (const one of srcs) for (const k of Object.keys(to)) {
      if (!one.over?.[b.id]) continue;
      delete one.over[b.id][k];
      if (!Object.keys(one.over[b.id]).length) delete one.over[b.id];
    }
  };
  if (from === 'like' && scope === 'one') return void Object.assign(oneHere(ref, true), to);
  if (from === 'master' && scope === 'one') {
    const { over } = saidHere(page);
    return void (over[b.id] = { ...over[b.id], ...to });
  }
  if (from === 'master' && scope === 'like') {
    const { over } = saidOfAlike(page);
    forget([page.src, ...Object.values(page.src.copies ?? {})]);
    return void (over[b.id] = { ...over[b.id], ...to });
  }
  Object.assign(b, to);
  for (const o of b.ones ?? []) for (const k of Object.keys(to)) delete o.said[k];
  tidy(b);
  forget(from === 'master' ? allLists().flat().flatMap(overs) : from === 'like' ? overs(page.src) : [page.src]);
}
/** Something said where it applies; remembered, so that it goes along where it is to apply to more. */
function say(id, apply) {
  S.since.set(id, apply);
  apply(S.scope);
}
const WIDER = { one: 0, on: 1, like: 1, row: 1, col: 1, all: 2 };
function setScope(to) {
  // In a new box that nothing is written in yet it is the box that it is said of.
  const ref = S.sel[0]?.make ? S.sel[0].up : S.sel[0];
  change(() => {
    const kept = ref?.k === 'box' && keptBox(ref);
    if (to !== 'one' && ['page', 'text'].includes(kept?.from)) {
      if (!pg(ref.p).alike) comesAgain(ref);
      const page = pg(ref.p);
      const { b, list } = keptBox(ref);
      const from = to === 'on' && page.k ? markAt(page, boxNow(ref)) : null;
      spliced(list, b);
      delete b.alone;
      delete b.follow;
      if (from) b.begin = from;
      if (mirrored(D(), page)) b.x = D().w - b.x - b.w;
      page.src.boxes.push(b);
    } else if (kept?.from === 'like' && to === 'on' && pagesWith(ref.b)[0]?.id !== ref.p) {
      const up = boxRef(ref.p, partFromHere(ref).id);
      S.sel = [S.sel[0].make ? { ...S.sel[0], up } : up];
    } else if (kept?.from === 'like' && to === 'all' && S.scope === 'on') fromTheStart(ref);
    else if (WIDER[to] > WIDER[S.scope]) for (const again of S.since.values()) again(to === 'on' ? 'all' : to);
    S.scope = to;
  });
}
/**
 * A page that does not repeat has none like it. Where a box on it is to be on every page like it, the page repeats from
 * now on: together with the one it faces, where that repeats already. What else is on it stays on this page alone.
 */
function comesAgain(ref) {
  const page = pg(ref.p);
  for (const b of page.src.boxes) if (b.id !== ref.b) b.alone = true;
  const beside = facingPage(page);
  setRepeat(page, beside?.src.repeat ? 'both' : 'one');
  set = setPages(D());
}
/** Whether the text of a box that comes on every page can be the same on each: where it is whole in the first of them. */
function canBeSame(ref) {
  const { run } = boxSet(ref);
  return !!run && run.boxes.filter((at) => at.had).length < 2 && !run.boxes.at(-1).one.full;
}
const scopesOf = (ref) => {
  if (!ref) return null;
  if (ref.make) return scopesOf(ref.up);
  // Those that come again are fewer than all where the row has other pages too.
  const pagesOf = (page) => (set.length < 2 || page.blank ? null : [['one', 'This page'], ...(page.alike && set.some((one) => !one.blank && one.src !== page.src) ? [['like', 'Every page like this']] : []), ['all', 'All pages']]);
  if (ref.k === 'page') return pagesOf(pg(ref.p));
  if (ref.k === 'box') {
    const from = boxNow(ref)?.from;
    if (from === 'master') return pagesOf(pg(ref.p));
    const page = pg(ref.p);
    // The page that a chapter or the like opens with comes once.
    const once = !!page.chapter && !page.alike;
    return from !== 'home' ? [['one', 'This page'], ['on', 'From here on', once], ['all', 'Every page like this', once]] : null;
  }
  if (ref.k === 'cell') return [['one', 'Cell'], ['row', 'Row'], ['col', 'Column']];
  if (ref.k === 'text' && !ref.make) {
    const p = paraOf(ref.i);
    if (!p || !span(ref).none || ROOT.get(p.id)?.title === p) return null;
    const all = { body: 'All text', first: 'All text', name: `All ${levelName().toLowerCase()}s`, caption: 'All captions' }[p.s];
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
  for (const one of allParas()) if ((D().styles[one.s]?.like ?? one.s) === kind) for (const k of Object.keys(said)) delete one.o[k];
}

// ---- following the text, or fixed ----

/** The place in the text of a page that is nearest to a point; not in the text of a box that is asked about itself. */
function textNear(n, x, y, except = null) {
  const those = new Set([...(set.runs ?? new Map()).values()].filter((run) => run.e.id !== except).flatMap((run) => run.blocks.filter((b) => b.type === 'para' && b.t).map((b) => b.id)));
  return those.size ? caretNear(n, x, y, (i) => those.has(i)) : null;
}
function follows(ref, on) {
  const { b, list } = keptBox(ref);
  if (on) {
    b.follow = textNear(pageNo(ref.p), b.x, b.y, b.text);
    spliced(list, b);
    P().loose.push(b);
  } else {
    spliced(list, b);
    fixOn(b, pg(ref.p));
  }
}
function fixOn(b, page) {
  delete b.follow;
  if (page.alike && !page.k) b.alone = true;
  saidHere(page).boxes.push(b);
}
/** A box that is new on a page: it follows the text where there is text to follow, and is otherwise fixed. */
function putOn(b, n, fixed = false) {
  // What an option of a choice has is of the pages, and follows no text.
  const near = fixed || S.changing ? null : textNear(n, b.x, b.y, b.text);
  if (!near) return fixOn(b, set[n]);
  b.follow = { i: near.i, at: near.at };
  P().loose.push(b);
}
const topOf = (n) => Math.max(0, ...set[n].boxes.map((one) => one.b.z)) + 1;

// ---- images and tables of a text ----

const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** The text that a square of a page is drawn on, if any. */
function textUnder(n, r) {
  const on = set[n].boxes.filter((one) => one.what === 'text' && one.items.some((i) => i.lines) && !one.b.turn && overlap(one.b, r) > 0);
  return on.reduce((a, b) => (!a || overlap(b.b, r) > overlap(a.b, r) ? b : a), null);
}
/** An image or a table fixed where it is drawn, in the text there: after what ends on the page, so that it stays on it. */
function fixInText(block, n, r, one) {
  const ps = one.items.filter((i) => i.type === 'para' && i.p.type === 'para' && one.run.blocks.includes(i.p) && elementOf(i.p.id).title !== i.p);
  const off = (i) => Math.abs(i.y + i.h - r.y) + (i.x > r.x + r.w || i.x + i.w < r.x ? 60 : 0);
  const nearest = (list) => list.reduce((a, b) => (!a || off(b) < off(a) ? b : a), null);
  const ends = nearest(ps.filter((i) => placeOf({ i: i.p.id, at: i.p.t.length })?.n === n));
  const starts = nearest(ps.filter((i) => placeOf({ i: i.p.id, at: 0 })?.n === n));
  const at = ends ?? starts ?? nearest(ps);
  if (!at) return null;
  const { e } = found(at.p.id);
  e.blocks.splice(e.blocks.indexOf(at.p) + (at === ends || !starts ? 1 : 0), 0, block);
  block.fixed = { id: id('b'), x: r.x, y: r.y, w: r.w, z: topOf(n), wrap: 'round', away: 9, spot: 'free', side: at === ends || !starts ? 'before' : 'after' };
  return boxRef(set[n].id, block.fixed.id);
}
/** From where it is written to a place of its own on the page it is on, or back. */
function fixFigure(ref, spot = 'free') {
  const block = blockOf(ref.i);
  const at = standsAt(ref)[0];
  const beside = textBeside(block);
  const on = (side) => beside[side] && placeOf(beside[side])?.n === at.n;
  const side = on('before') ? 'before' : on('after') ? 'after' : beside.before ? 'before' : 'after';
  block.fixed = { id: id('b'), x: at.x, y: at.y, w: at.w, z: topOf(at.n), wrap: block.wrap === 'round' ? 'round' : (block.wrap ?? 'over'), away: block.away ?? 9, spot, side };
  return boxRef(set[at.n].id, block.fixed.id);
}
function backInText(ref) {
  const { block } = keptBox(ref);
  const one = set.runs.get(rootOf(elementOf(block.id)).id)?.boxes[0]?.one.b;
  const wide = one ? (one.w - 2 * one.inset - one.gap * (one.cols - 1)) / one.cols : D().w;
  block.w = Math.min(1, block.fixed.w / wide);
  if (block.fixed.wrap !== 'none') block.wrap = block.fixed.wrap;
  delete block.fixed;
  return { k: block.type === 'table' ? 'table' : 'pic', i: block.id, up: pathOf(ref)[0] };
}

// ---- pages ----

const srcOf = (i) => allLists().flat().find((p) => p.id === i);
/** The page that repeats, of those that a page hangs together with. */
const runOfPage = (page) => (page?.run ? srcOf(page.run) : null);
const mateOf = (L) => {
  const list = listWith(L);
  return L.repeat === 'both' ? list[list.indexOf(L) + 1] : null;
};
const nameOfRun = (L) => nameOfEl(el(L.boxes.find((b) => b.text && el(b.text) && !isImage(el(b.text)))?.text) ?? el(P().doc));

/** Puts pages before or after another: in the row, or among those that come again. */
function putBeside(those, page, after, exact = false) {
  const L = runOfPage(page);
  const whole = those.some((p) => p.repeat);
  const into = (list, k, like = {}) => {
    for (const p of those) {
      for (const key of ['after', 'follow']) if (like[key] === undefined) delete p[key];
        else p[key] = clone(like[key]);
    }
    list.splice(k, 0, ...those);
  };
  const among = (host, k, last) => {
    host.inserts ??= [];
    const at = last ? host.inserts.findLastIndex((p) => p.after <= k) + 1 : host.inserts.findIndex((p) => p.after >= k);
    into(host.inserts, at < 0 ? host.inserts.length : at, { after: k });
  };
  if (!page) return into(D().row, D().row.length);
  const inRun = set.filter((one) => L && one.run === L.id);
  const besideRun = (step) => {
    const list = listWith(L);
    into(list, step ? list.indexOf(L) + (mateOf(L) ? 2 : 1) : list.indexOf(L), L);
  };
  const host = (one) => (one.both ? (one.src.repeat ? one.src : set[one.n - 1].src) : one.src);
  const comes = (one) => one.alike || one.chapter;
  if (!after) {
    if (L && (whole || page === inRun[0])) return besideRun(0);
    if (!L || !comes(page)) {
      const list = listWith(page.src);
      return into(list, list.indexOf(page.src), page.src);
    }
    const before = set[page.n - 1];
    if (!comes(before)) {
      const list = listWith(before.src);
      return into(list, list.indexOf(before.src) + 1, before.src);
    }
    return among(host(before), before.k, true);
  }
  if (L && (whole || (page === inRun.at(-1) && !exact))) return besideRun(1);
  if (L && comes(page)) return among(host(page), page.k, false);
  const list = listWith(page.src);
  into(list, list.indexOf(page.src) + 1, page.src);
}
/** Whether a page is added after this page, or after all that hang together with it. */
const asksWhere = () => !!runningPage(set[pageHere()]);
/** The page that repeats, where it has a text that makes pages, or has made some. */
function runningPage(page) {
  const L = runOfPage(page);
  const texts = L && [L, mateOf(L)].some((src) => src?.boxes.some((b) => !b.alone && contentOf(b) === 'text'));
  return L && (texts || set.filter((one) => one.run === L.id).length > (L.repeat === 'both' ? 2 : 1)) ? L : null;
}
/** Pages put among those that repeat two by two are two as well, so that the two keep facing each other: the other one is empty. */
const withMate = (made, page) => (runOfPage(page)?.repeat === 'both' ? [made, sheet([])] : [made]);
function addPage(where) {
  const page = set[pageHere()];
  // It has what the document type puts on all pages, as the number; where there is no type, nothing.
  const made = sheet([]);
  change(() => {
    // After a page that repeats with no text on it there is nothing to stand among: the new one is the next in the row.
    if (where === 'run' || (page && runOfPage(page) && !runningPage(page))) {
      const L = runOfPage(page);
      const list = listWith(L);
      if (L.after !== undefined) made.after = L.after;
      if (L.follow) made.follow = clone(L.follow);
      list.splice(list.indexOf(L) + (mateOf(L) ? 2 : 1), 0, made);
    } else putBeside(withMate(made, page), page, true, true);
  });
  take([{ k: 'page', p: made.id }]);
  show(made.id);
}
const laid = (page) => !!page && !page.auto && !page.blank;
/** The pages that are moved with a page: itself, or both that repeat together. */
const together = (page) => {
  if (!page.both) return [page.src];
  const L = runOfPage(page);
  return [L, mateOf(L)];
};
/** Where the pages of a page end and begin that go with it when it is moved. */
const spanOf = (page) => {
  const those = page.alike ? set.filter((one) => one.run === page.run && page.run) : [page];
  return [those[0].n, those.at(-1).n];
};
/** Of two that repeat together, the other one, where a page is moved to its side. */
const swapsWith = (page, way) => (page.both && opens(D(), page.n) === way > 0 ? set[page.n + way] : null);
/** The two change sides, with all that is said of each. */
function swap(page) {
  const [first, second] = together(page);
  const list = listWith(first);
  change(() => {
    const { repeat, inserts, after, follow } = first;
    for (const key of ['repeat', 'inserts', 'after', 'follow']) delete first[key];
    Object.assign(second, clone({ repeat, inserts, after, follow }));
    list.splice(list.indexOf(first), 2, second, first);
  });
  show(page.id);
}
const canMovePage = (way) => {
  const page = S.sel[0]?.k === 'page' ? pg(S.sel[0].p) : null;
  if (!laid(page)) return false;
  if (swapsWith(page, way)) return true;
  const [from, to] = spanOf(page);
  return !!set[way < 0 ? from - 1 : to + 1];
};
function dropPage(page, beside, after) {
  const those = together(page);
  const [from, to] = spanOf(page);
  if (beside.n >= from && beside.n <= to) return;
  change(() => {
    const followed = those[0].follow;
    const list = listWith(those[0]);
    list.splice(list.indexOf(those[0]), those.length);
    putBeside(those, beside, after);
    // A page that follows the text follows the text where it is now.
    if (!followed || those[0].follow) return;
    set = setPages(D());
    pageFollows(set[pageNo(those[0].id)], true);
  });
  show(page.id);
}
function movePage(way) {
  if (!canMovePage(way)) return;
  const page = pg(S.sel[0].p);
  if (swapsWith(page, way)) return swap(page);
  const [from, to] = spanOf(page);
  let next = set[way < 0 ? from - 1 : to + 1];
  while (next?.blank) next = set[next.n + way];
  if (next) dropPage(page, next, way > 0);
}
/** The last of the text before a page, that the page can follow. */
function textBefore(page) {
  for (let n = page.n - 1; n >= 0; n--) {
    const last = set[n].boxes.flatMap((one) => (one.what === 'text' ? one.items.filter((i) => i.type === 'para') : [])).at(-1);
    if (last) return { i: last.p.id, at: last.lines.at(-1).words.at(-1).at };
  }
  return null;
}
function pageFollows(page, on) {
  const { src } = page;
  const before = set[page.n - 1];
  if (on) {
    const at = textBefore(page);
    if (!at) return;
    spliced(listWith(src), src);
    delete src.after;
    src.follow = at;
    P().loosePages.push(src);
  } else {
    spliced(listWith(src), src);
    putBeside([src], before, true, true);
  }
}
function setRepeat(page, to) {
  const L = page.both ? runOfPage(page) : page.src;
  // It is the page that repeats, with all that is on it: what was said of it alone holds for all that come of it.
  const whole = (src) => {
    const { over = {}, bg, margins } = src;
    src.like = { ...src.like, boxes: [], over: { ...src.like?.over, ...over }, ...(bg && { bg }), ...(margins && { margins: { ...src.like?.margins, ...margins } }) };
    src.over = {};
    delete src.bg;
    delete src.margins;
  };
  if (to !== 'both') {
    if (to && !page.alike) whole(L);
    return void (L.repeat = to || undefined, (L.left = isLeft(D(), page.n)));
  }
  if (page.both) return;
  const at = opens(D(), page.n) ? page.n : page.n - 1;
  const [first, second] = [set[at].src, set[at + 1].src];
  // One that stood among the pages of the first is now the other of the two.
  if (first.inserts?.includes(second)) {
    spliced(first.inserts, second);
    delete second.after;
    const row = listWith(first);
    row.splice(row.indexOf(first) + 1, 0, second);
  }
  if (!first.repeat) whole(first);
  if (!second.repeat) whole(second);
  delete second.repeat;
  first.repeat = 'both';
}
/** The page beside this one, that it can repeat together with. */
function facingPage(page) {
  if (!D().facing || !laid(page)) return null;
  const other = set[page.n + (opens(D(), page.n) ? 1 : -1)];
  if (page.both) return other;
  const list = listWith(page.src);
  // One that was put right after the page that repeats faces it as well.
  const right = (a, b) => a.inserts?.[0] === b && b.after === 0;
  if (laid(other) && (right(page.src, other.src) || right(other.src, page.src))) return other;
  return laid(other) && Math.abs(list.indexOf(other.src) - list.indexOf(page.src)) === 1 && list.includes(other.src) ? other : null;
}
/** The chapter that begins on a page, or else goes on there, in a text that makes pages. */
function chapterOn(page) {
  if (page.chapter) return el(page.chapter);
  if (!page.alike || page.both) return null;
  const ps = page.boxes.flatMap((one) => (one.what === 'text' ? one.items.filter((i) => i.type === 'para') : [])).map((i) => ({ p: i.p, e: elementOf(i.p.id) }));
  const at = ps.find(({ p, e }) => e.title === p && e !== ROOT.get(p.id)) ?? ps.find(({ p, e }) => e !== ROOT.get(p.id));
  return at?.e ?? null;
}
function ownPages(e, page, on) {
  if (!on) return void delete e.row;
  const like = (more) => sheet(boxesAnew(page.src.boxes.filter((b) => !b.alone && page.boxes.some((one) => one.b.id === b.id))), { left: page.src.left, ...(page.src.like && { like: { ...clone(page.src.like), over: {} } }), ...more });
  e.row = [like({}), like({ again: true })];
}

// ---- the actions ----

const DO = {
  add: { name: 'Add page', icon: 'file-plus', run: (from) => (asksWhere() ? askWhere(from) : addPage('page')), can: () => true },
  cut: { name: 'Cut', icon: 'scissors', keys: 'Ctrl+X', run: () => (copy(true), remove()), can: () => canRemove() && canCopy() },
  copy: { name: 'Copy', icon: 'copy', keys: 'Ctrl+C', run: () => copy(), can: () => canCopy() },
  paste: { name: 'Paste', icon: 'clipboard-paste', keys: 'Ctrl+V', run: paste, can: () => !!S.clip && (S.clip.page || set.length > 0) },
  delete: { name: 'Delete', icon: 'trash-2', keys: 'Delete', run: remove, can: canRemove },
  front: { name: 'Bring to front', icon: 'bring-to-front', run: () => order(1), can: () => canOrder(1) },
  back: { name: 'Send to back', icon: 'send-to-back', run: () => order(-1), can: () => canOrder(-1) },
  earlier: { name: 'Move earlier', icon: 'arrow-left', run: () => movePage(-1), can: () => canMovePage(-1) },
  later: { name: 'Move later', icon: 'arrow-right', run: () => movePage(1), can: () => canMovePage(1) },
  captions: { name: 'Add captions', icon: 'captions', run: () => change(addCaptions), can: () => lackCaptions().length > 0 },
  goOn: { name: 'Go on in another box', icon: 'corner-down-right', run: () => goOnFromHere(), can: () => !!boxToGoOn() },
  field: { name: 'Field', icon: 'brackets', run: (from) => askField(from), can: () => !!writing() },
  tie: { name: 'Tie', icon: 'link', run: () => startTie(), can: canTie },
  untie: { name: 'Untie', icon: 'unlink', run: untie, can: () => !!tieHere() },
};
const CAN = {
  doc: ['add', 'paste', 'captions'],
  page: ['add', 'copy', 'paste', 'delete', 'earlier', 'later'],
  box: ['cut', 'copy', 'paste', 'delete', 'front', 'back', 'goOn'],
  make: ['field', 'cut', 'copy', 'paste', 'delete', 'front', 'back'],
  several: ['cut', 'copy', 'paste', 'delete', 'front', 'back'],
  pic: ['cut', 'copy', 'paste', 'delete'],
  table: ['cut', 'copy', 'paste', 'delete'],
  text: ['field', 'tie', 'untie'],
  cell: [],
};
const kindNow = () => (S.sel.length > 1 ? 'several' : S.sel[0]?.make ? 'make' : (S.sel[0]?.k ?? 'doc'));
/** What is selected; where the cursor is in a box that is still empty, that box. */
const taken = () => S.sel.map((r) => (r.make ? r.up : r));
const boxesTaken = () => taken().filter((r) => r.k === 'box' && boxNow(r));

// ---- fields, and a text that goes on in another box ----

function askField(from) {
  const r = from?.getBoundingClientRect?.() ?? { left: innerWidth / 2, bottom: innerHeight / 3 };
  S.menu = { fields: true, x: r.left, y: r.bottom + 4 };
  draw();
}
/** A field put in where the cursor is. It says something of the place that it stands at. */
function putField(f) {
  S.menu = null;
  if (writing()) writeIn(FIELD[f]);
  else draw();
}
/** The field that is marked, or that the cursor stands at. */
function fieldHere(ref = writing()) {
  if (!ref || ref.make) return null;
  const { from, to, none } = span(ref);
  const p = paraOf(from.i);
  const all = fieldsAt(p);
  const one = none ? (all.find((x) => x.at === from.at - 1) ?? all.find((x) => x.at === from.at)) : from.i === to.i && to.at === from.at + 1 ? all.find((x) => x.at === from.at) : null;
  return one ? { ...one, p } : null;
}
/** The box with a text that is selected, or that the cursor is in. */
const boxToGoOn = () => {
  const ref = S.sel.length === 1 && holding(S.sel[0]);
  return ref && boxSet(ref)?.what === 'text' ? ref : null;
};
function goOnFromHere(ref = boxToGoOn()) {
  if (!ref) return;
  Object.assign(S, { goingOn: ref, sel: [ref], menu: null, tying: null, adding: null });
  draw();
}
/** Whether a text can go on in the box at a point: in one that is empty or one it goes through already, and never on a page before. */
function boxToGoOnIn(at) {
  const from = S.goingOn;
  if (at.n < pageNo(from.p)) return null;
  const text = boxNow(from).text;
  return stackAt(at.n, at.x, at.y).map((way) => way[0]).find((r) => r.k === 'box' && r.b !== from.b && (boxSet(r).what === null || boxNow(r).text === text)) ?? null;
}
/** The text goes on: in the box that was pressed, or in a new one that was drawn. */
function goOnIn(at, drawn) {
  const from = S.goingOn;
  let ref = drawn ? null : boxToGoOnIn(at);
  if (!ref && (!drawn || at.n < pageNo(from.p))) return;
  S.goingOn = null;
  if (ref) take([ref]);
  change(() => {
    if (!ref) {
      const b = box(drawn.x, drawn.y, drawn.w, drawn.h, { z: topOf(at.n), wrap: 'round', text: boxNow(from).text });
      putOn(b, at.n);
      set = setPages(D());
      ref = boxRef(set[at.n].id, b.id);
    }
    goOnFrom(ref, `${from.p}|${from.b}`);
  });
  take([ref]);
}

// ---- words that are tied, in two texts that go through boxes of their own ----

const textsHere = () => [...(set.runs?.values() ?? [])];
function wordHere() {
  const ref = writing();
  const p = ref && !ref.make && paraOf(ref.i);
  if (!p || !listOf(ref.i) || !elementOf(ref.i)) return null;
  const { from } = span(ref);
  const word = wordAt(paraOf(from.i).t, from.at);
  return { i: from.i, at: word[0] };
}
function wordAt(t, at) {
  let [a, b] = [at, at];
  while (a > 0 && t[a - 1] !== ' ') a--;
  while (b < t.length && t[b] !== ' ') b++;
  return [a, b];
}
function tieHere() {
  const at = wordHere();
  return at && (D().ties ?? []).find((t) => [t.a, t.b].some((one) => one.i === at.i && one.at === at.at));
}
function canTie() {
  const at = wordHere();
  return !!at && !tieHere() && textsHere().length > 1;
}
function startTie() {
  S.tying = wordHere();
  S.menu = null;
  draw();
}
function tieTo({ i, at }) {
  const from = S.tying;
  const [one, other] = [ROOT.get(from.i), ROOT.get(i)];
  if (!other || one === other) return;
  const to = { i, at: wordAt(paraOf(i).t, at)[0] };
  S.tying = null;
  change(() => {
    D().ties.push({ a: from, b: to });
    const place = (a) => placeOf(a) ?? { n: 0, line: { y: 0 } };
    D().ties.sort((x, y) => place(x.a).n - place(y.a).n || place(x.a).line.y - place(y.a).line.y);
  });
}
function untie() {
  const tie = tieHere();
  if (tie) change(() => spliced(D().ties, tie));
}

// ---- copying ----

/** The page that something is put on: that of what is selected, or the one in view. */
function pageHere() {
  const p = pageOf(S.sel[0]);
  if (p && pageNo(p.p) >= 0) return pageNo(p.p);
  const view = $('#pages').getBoundingClientRect();
  const middle = view.top + view.height / 2;
  let [best, least] = [0, Infinity];
  for (const page of document.querySelectorAll('.page')) {
    const r = page.getBoundingClientRect();
    const off = r.top > middle ? r.top - middle : r.bottom < middle ? middle - r.bottom : 0;
    if (off < least) [best, least] = [Number(page.dataset.n), off];
  }
  return best;
}
const anewBlock = (p) => {
  const made = { ...clone(p), id: id('f') };
  if (p.type === 'table') made.rows = p.rows.map((r) => r.map(anewBlock));
  if (p.caption) made.caption = anewBlock(p.caption);
  delete made.fixed;
  return made;
};
const canCopy = () => taken().some((r) => ['page', 'box', 'pic', 'table'].includes(r.k) && !(r.k === 'page' && pg(r.p).blank));
/** A box with what it contains: a text that is whole in it is copied; one that goes through more boxes goes on in the copy. */
function boxCopy(one, cut) {
  const { from, follow, alone, item, home, seq, fill, begin, stop, last, ones, instead, ...b } = clone({ ...one.b, item: undefined });
  const e = b.text && el(b.text);
  const whole = e && (one.what !== 'text' || (one.run?.boxes.length === 1 && !one.full));
  return { b: { ...b, ...(fill && { fill }) }, fixed: from !== 'text', e: whole ? { ...clone(e), id: undefined, of: e.id } : null, cut };
}
function copy(cut = false) {
  const ref = taken()[0];
  if (!canCopy()) return;
  if (ref.k === 'page') {
    const page = pg(ref.p);
    S.clip = { page: page.boxes.filter((one) => !['master', 'home'].includes(one.b.from)).map((one) => boxCopy(one)), over: { ...clone(alikeOf(page).over ?? {}), ...clone(saidOf(page).over ?? {}) }, bg: saidOf(page).bg ?? alikeOf(page).bg, margins: clone({ ...alikeOf(page).margins, ...saidOf(page).margins }) };
  } else {
    const things = taken().filter((r) => ['box', 'pic', 'table'].includes(r.k)).map((r) => {
      const at = standsAt(r)[0];
      const block = r.k === 'box' ? (boxNow(r).home ? blockOf(boxNow(r).home) : null) : blockOf(r.i);
      return block ? { block: clone(block), at: { x: at.x, y: at.y, w: at.w, h: at.h } } : boxCopy(boxSet(r), cut);
    });
    S.clip = { things, from: pageOf(ref).p, times: cut ? -1 : 0 };
  }
  draw();
}
function madeOf({ b, e, cut }, shift = {}) {
  const made = { ...wordsAnew(clone(b)), ...shift, id: id('b') };
  if (e) {
    // What was cut is the same element again, where it is not in another box by now.
    const was = el(e.of);
    made.text = cut && was && isFree(was) ? was.id : (P().els.push({ ...clone(e), of: undefined, by: undefined, was: undefined, in: placeForNew(), id: id('e'), title: anewBlock(e.title), blocks: e.blocks.map(anewBlock) }), P().els.at(-1).id);
  }
  return made;
}
function paste() {
  if (!S.clip) return;
  if (S.clip.page) {
    const page = set[pageHere()];
    const made = sheet([], { over: clone(S.clip.over), bg: S.clip.bg, ...(S.clip.margins && { margins: clone(S.clip.margins) }) });
    change(() => {
      made.boxes = S.clip.page.map((one) => madeOf(one));
      made.over = Object.fromEntries(Object.entries(made.over).filter(([b]) => D().master.some((m) => m.id === b)).map(([b, said]) => [b, wordsAnew(said)]));
      putBeside(withMate(made, page), page, true, true);
    });
    take([{ k: 'page', p: made.id }]);
    return show(made.id);
  }
  const n = pageHere();
  const page = set[n];
  if (!page || page.blank) return;
  const by = page.id === S.clip.from ? D().w * 0.045 * ++S.clip.times : 0;
  const cursor = writing();
  const refs = [];
  change(() => {
    for (const one of S.clip.things) {
      if (!one.block) {
        const made = madeOf(one, { x: Math.min(one.b.x + by, D().w - 20), y: Math.min(one.b.y + by, D().h - 20), z: topOf(n) + refs.length });
        if (by) made.fill = false;
        delete made.seq;
        putOn(made, n, one.fixed);
        refs.push(boxRef(page.id, made.id));
      } else refs.push(pasteFigure(one, n, by, cursor));
    }
  });
  S.clip.things.forEach((one) => (one.cut = false));
  take(refs.filter(Boolean));
}
/** An image or a table: in the text where the cursor is, or fixed on the page it is pasted on. */
function pasteFigure({ block, at }, n, by, cursor) {
  const made = anewBlock(block);
  if (cursor && !cursor.make && listOf(cursor.j)) {
    const p = paraOf(cursor.j);
    if (block.fixed) made.w = Math.min(1, at.w / (placeOf({ i: cursor.j, at: cursor.b })?.item.w ?? at.w));
    putAfter(p, made);
    return { k: made.type === 'table' ? 'table' : 'pic', i: made.id, up: pathOf(cursor)[0] };
  }
  return putFigure(made, n, { ...at, x: at.x + by, y: at.y + by }) ?? null;
}
/** The text of a page that is nearest to a place on it. */
const textBesideOf = (n, r) => touching(r, set[n].boxes.filter((one) => one.what === 'text' && one.items.some((i) => i.lines) && !one.b.turn));
/**
 * An image or a table on a page: in the text that it is put on, or else in a box, with an element of its own. `way` says
 * which, where the writer has said it: `text` is then the nearest text of the page.
 */
function putFigure(block, n, r, way = null) {
  const on = way === 'box' ? null : (textUnder(n, r) ?? (way === 'text' ? boxSet({ p: set[n].id, b: textBesideOf(n, r) }) : null));
  const ref = on && fixInText(block, n, r, on);
  if (ref) return ref;
  // An image or a table in a box is counted with the rest, and not from 1.
  const e = block.type === 'table' ? newElement('Table', [block], { counts: 'on' }) : newElement(block.src, [{ ...block, w: 1 }], { counts: 'on' });
  const b = box(r.x, r.y, r.w, r.h, { z: topOf(n), text: e.id, wrap: 'round' });
  putOn(b, n);
  return boxRef(set[n].id, b.id);
}

// ---- deleting, and what lies over what ----

function canRemove() {
  if (!S.sel.length) return false;
  return taken().every((ref) => {
    if (ref.k === 'page') {
      const page = pg(ref.p);
      return !!page && !page.blank && !page.chapter && !(page.auto && page.needed);
    }
    if (ref.k !== 'box') return ['pic', 'table'].includes(ref.k);
    // A page that the text has made is there because of its text, and has no page without it.
    const page = pg(ref.p);
    const one = boxSet(ref);
    const other = page.boxes.some((at) => at.what === 'text' && at !== one && at.b.from === 'like');
    return !(one?.what === 'text' && one.b.from === 'like' && page.auto && page.needed && S.scope === 'one' && !other);
  });
}
function removePage(page) {
  if (page.auto) return void delete page.src.copies[page.k];
  const { src } = page;
  const list = listWith(src);
  const L = page.both ? runOfPage(page) : null;
  const k = list.indexOf(src);
  if (L) {
    const other = L === src ? list[k + 1] : L;
    delete L.repeat;
    Object.assign(other, { repeat: 'one', left: isLeft(D(), pageNo(other.id)) });
  }
  // The writer's own pages among those that go stay in the row.
  list.splice(k, 1, ...(src.inserts ?? []).map((p) => ({ ...p, after: src.after, follow: src.follow })));
}
function remove() {
  if (!canRemove()) return;
  const those = taken();
  change(() => {
    for (const ref of those) {
      if (ref.k === 'page') removePage(pg(ref.p));
      else if (ref.k !== 'box') removeBlock(blockOf(ref.i));
      else {
        const { b, from, list, block } = keptBox(ref) ?? {};
        // An image is what is deleted, also out of the text; of a box with an element, the box.
        if (from === 'home') removeBlock(block);
        else if (from === 'master' || (from === 'like' && scopeNow(ref) === 'one')) sayOfBox(ref, { gone: true });
        else if (b) {
          // From here on it is taken out: the one that it came instead of does not come back.
          const before = list.find((o) => b.instead && o.id === b.instead);
          if (before) before.stop = b.begin;
          for (const o of list) if (o.instead === b.id) delete o.instead;
          spliced(list, b);
        }
      }
    }
    S.sel = [];
  });
}
const others = (ref) => (pg(ref.p)?.boxes ?? []).filter((one) => !taken().some((r) => r.b === one.b.id)).map((one) => one.b.z);
const canOrder = (way) => boxesTaken().some((ref) => (way > 0 ? Math.max(...others(ref)) >= boxNow(ref).z : Math.min(...others(ref)) <= boxNow(ref).z));
function order(way) {
  if (!canOrder(way)) return;
  change(() => {
    const those = boxesTaken().sort((a, b) => boxNow(a).z - boxNow(b).z);
    those.forEach((ref, i) => {
      const z = way > 0 ? Math.max(...others(ref)) + 1 + i : Math.min(...others(ref)) - those.length + i;
      say(`z${i}`, (scope) => sayOfBox(ref, { z }, scope));
    });
  });
}
