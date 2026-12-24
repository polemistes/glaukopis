// The elements of the sketch's projects: one tree, of which each document typesets one element. The name of an element is
// a paragraph, so that it is written in where it is printed. What is typeset of a tree is a design, kept by the element.

const el = (i) => P().els.find((e) => e.id === i);
const under = (i) => P().els.filter((e) => e.in === i);
/** An element and those it stands in, from it and up. */
const upFrom = (e) => (e ? [e, ...upFrom(el(e.in))] : []);
const isUnder = (e, over) => upFrom(e).some((one) => one.id === over.id);
const nameOfEl = (e) => shownWords(e?.title.t ?? '') || 'Untitled';
/** The top has the name of the element that is typeset, until it is given one of its own. */
const nameOfTop = () => P().name || nameOfEl(P().els.find((e) => P().docs[e.id]?.marked) ?? P().els[0]);

/** All that is in an element, in the order it is read: of the element a box contains, its name only where that is printed. */
const textOf = (e, top = true) =>
  e.pic ? [] : [...(!top || e.heading ? [e.title] : []), ...e.blocks, ...under(e.id).flatMap((c) => textOf(c, false))];

/** The paragraphs of a piece of text: itself, the words under an image, the cells of a table. */
const parasIn = (b) => (b.type === 'para' ? [b] : b.type === 'table' ? b.rows.flat() : b.caption ? [b.caption] : []);
const allParas = () => P().els.flatMap((e) => [e.title, ...e.blocks.flatMap(parasIn)]);

/** The words that boxes have of their own, as a page number: they are in no element, and the same wherever the box comes again. */
function* ownWords() {
  const of = function* (one) {
    for (const b of [...(one?.boxes ?? []), ...Object.values(one?.over ?? {})])
      for (const said of [b, ...(b.ones ?? []).map((o) => o.said)]) if (said.paras) yield said.paras;
  };
  const pages = function* (list) {
    for (const p of list ?? []) {
      for (const one of [p, p.like, ...Object.values(p.copies ?? {})]) yield* of(one);
      yield* pages(p.inserts);
    }
  };
  yield* of({ boxes: P().loose });
  for (const d of [D(), ...Object.values(P().docs).filter((one) => one !== D())]) {
    yield* of({ boxes: d.master });
    yield* pages(d.row);
  }
  yield* pages(P().loosePages);
  for (const e of P().els) yield* pages(e.row);
}
/** The same boxes once more, with words of their own, telling of each other as those did. */
const unmarked = ({ begin, stop, last, ones, instead, ...b }) => b;
const boxesAnew = (list) => {
  const made = list.map((b) => ({ ...unmarked(wordsAnew(clone(b))), id: id('b') }));
  for (const b of made) tellAnew(b.paras, (of) => made[list.findIndex((one) => one.id === of)]?.id ?? of);
  return made;
};
const wordsAnew = (b) => (b.paras ? { ...b, paras: b.paras.map((p) => ({ ...clone(p), id: id('p') })) } : b);

/** Fields as they are told in a list or a name, and read again. */
const shownWords = (t) => Object.entries(FIELD).reduce((out, [f, c]) => out.replaceAll(c, `[${FIELDS[f]}]`), t);
const readWords = (t) => Object.entries(FIELD).reduce((out, [f, c]) => out.replaceAll(`[${FIELDS[f]}]`, c), t);
/** The fields of a paragraph: which, at which letter, and the text box that it was told to tell about. */
function fieldsAt(p) {
  const out = [];
  for (let at = 0; at < p.t.length; at++) {
    const f = Object.keys(FIELD).find((one) => FIELD[one] === p.t[at]);
    if (f) out.push({ f, at, of: p.m?.find((m) => m.f && m.a === at)?.f.of ?? null });
  }
  return out;
}
/** Fields that tell about text boxes tell about others: those that were made of them. */
const tellAnew = (paras, to) => (paras ?? []).forEach((p) => (p.m ?? []).forEach((m) => m.f?.of && (m.f.of = to(m.f.of))));
const fieldsIn = (t) => Object.keys(FIELD).filter((f) => t.includes(FIELD[f]));

/** Where a piece of text or a paragraph is: its element, and what stands in that; or the words of a box (`list`). */
function found(i) {
  for (const e of P().els) {
    if (e.title.id === i) return { e, b: e.title, p: e.title };
    for (const b of e.blocks) {
      if (b.id === i) return { e, b, p: b.type === 'para' ? b : null };
      const p = b.type === 'para' ? null : parasIn(b).find((one) => one.id === i);
      if (p) return { e, b, p };
    }
  }
  for (const list of ownWords()) {
    const p = list.find((one) => one.id === i);
    if (p) return { b: p, p, list };
  }
  return null;
}
const blockOf = (i) => found(i)?.b;
const paraOf = (i) => found(i)?.p;
const elementOf = (i) => found(i)?.e;

/** The element whose text a paragraph is read in: the one that a box contains. */
const rootOf = (e) => upFrom(e).find((one) => set.boxed?.has(one.id)) ?? e;
/** What a paragraph stands among, from the first to the last; none for the words of a cell or a caption. */
function listOf(i) {
  const at = found(i);
  return at?.list ?? (at && at.b.id === i ? textOf(rootOf(at.e)) : null);
}

/** An element can be put in a box where nothing of it is in one, and it stands in no text that is. */
const isFree = (e) => !P().els.some((one) => set.boxed?.has(one.id) && (isUnder(e, one) || isUnder(one, e)));

const newElement = (name, blocks, more = {}) => {
  const made = { id: id('e'), in: el(P().newIn) ? P().newIn : null, title: para('name', name), blocks, heading: false, type: null, ...more };
  P().els.push(made);
  return made;
};
/** One that was given no name is called by its first words, once it is left. */
function nameByWords(e) {
  if (!e || e.title.t || e.pic) return;
  const words = e.blocks.map((b) => (b.type === 'para' ? b.t.replace(/[\uE001-\uE005]/g, '').trim() : '')).find(Boolean)?.split(/\s+/) ?? [];
  const short = words.slice(0, 5).join(' ').replace(/[.,;:!?–—-]+$/, '');
  if (short) e.title.t = short;
}

// ---- what stands at a place in the text: boxes and pages that follow it, and words that are tied ----

/** All boxes that are kept with a page, of every document. */
function* pageBoxes(list = [...Object.values(P().docs).flatMap((d) => d.row), ...P().loosePages, ...P().els.flatMap((e) => e.row ?? [])]) {
  for (const p of list) {
    yield* p.boxes;
    yield* pageBoxes(p.inserts ?? []);
  }
}
/** What tells of pages for a box that comes on many: where it begins, where it is the last, and what is another on one of them. */
const marksOf = (b) => [b.begin, b.stop, b.last, ...(b.ones ?? [])].filter(Boolean);
const places = () => [
  ...[...P().loose, ...P().loosePages, ...[...pageBoxes()].flatMap(marksOf)].map((b) => b.follow).filter(Boolean),
  ...Object.values(P().docs).flatMap((d) => (d.ties ?? []).flatMap((t) => [t.a, t.b])),
];
const placesIn = (p) => places().filter((a) => a.i === p.id);

function removeBlock(b, to = null) {
  const { e, list } = found(b.id);
  if (list) return void list.splice(list.indexOf(b), 1);
  if (b === e.title) return dissolve(e);
  const k = e.blocks.indexOf(b);
  const into = to ?? [...e.blocks.slice(0, k).reverse(), ...e.blocks.slice(k + 1), e.title].find((one) => one.type === 'para' && one !== b);
  for (const a of placesIn(b)) (a.i = into.id), (a.at = Math.min(a.at, into.t.length));
  e.blocks.splice(k, 1);
}
/** An element whose name is taken out of the text: what is in it goes to the one before. */
function dissolve(e) {
  const list = listOf(e.title.id);
  const before = list[list.indexOf(e.title) - 1];
  if (!before) return;
  const to = elementOf(before.id);
  to.blocks.push(...e.blocks);
  for (const c of under(e.id)) c.in = to.id;
  for (const a of placesIn(e.title)) a.i = before.id;
  P().els.splice(P().els.indexOf(e), 1);
}
function putAfter(p, made) {
  const { e, list } = found(p.id);
  if (list) list.splice(list.indexOf(p) + 1, 0, made);
  else if (p === e.title) e.blocks.unshift(made);
  else e.blocks.splice(e.blocks.indexOf(p) + 1, 0, made);
}

// ---- which document one sees ----

/** The nearest document at an element or over it; where there is none, the element by itself. */
function goTo(i) {
  const p = P();
  p.at = i;
  const own = i && upFrom(el(i)).find((e) => p.docs[e.id]?.marked);
  const marked = Object.keys(p.docs).filter((d) => p.docs[d].marked && el(d));
  const to = own?.id ?? (i || (marked.includes(p.seen) ? p.seen : marked[0]) || p.els[0].id);
  p.docs[to] ??= byItself(to);
  if (p.docs[to].marked) p.seen = to;
  p.doc = to;
}
/** The pages of an element that is no document: as those of the document there is, with nothing of its own on them. */
function byItself(i) {
  const like = P().docs[P().seen] ?? Object.values(P().docs)[0];
  const { styles, margins, master, w, h, facing, bg } = clone(like);
  const first = clone(like.row.find((p) => p.repeat) ?? { boxes: [] });
  const look = first.boxes.find((b) => b.fill) ?? {};
  return {
    marked: false, type: el(i).type ?? like.type, w, h, facing, bg, styles, margins, master: master.map(wordsAnew), first: 1, ties: [],
    row: [{ id: id('page'), over: {}, repeat: 'one', left: false, boxes: [box(0, 0, 0, 0, { z: 0, fill: true, text: i, cols: look.cols ?? 1 })] }],
  };
}
/** The first page or fixed box that is added makes the element a document. */
const marks = () => {
  D().marked = true;
  P().seen = P().doc;
};
/** The pages go along to another element: what a box contained of the one is now the other. */
function movePages(from, to) {
  const p = P();
  const design = (p.docs[to] = p.docs[from]);
  delete p.docs[from];
  const swap = (b) => b.text === from && (b.text = to);
  const all = (pages) => pages.forEach((page) => {
    page.boxes.forEach(swap);
    Object.values(page.over ?? {}).forEach(swap);
    Object.values(page.copies ?? {}).forEach((c) => (c.boxes.forEach(swap), Object.values(c.over).forEach(swap)));
    all(page.inserts ?? []);
  });
  all(design.row);
  P().els.forEach((e) => all(e.row ?? []));
  design.master.forEach(swap);
}
