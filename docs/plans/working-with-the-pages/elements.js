// The elements of the sketch's projects: one tree, of which each document typesets one element. The name of an element is
// a paragraph, so that it is written in where it is printed. What is typeset of a tree is a design, kept by the element.

const el = (i) => P().els.find((e) => e.id === i);
const under = (i) => P().els.filter((e) => e.in === i);
/** An element and those it stands in, from it and up. */
const upFrom = (e) => (e ? [e, ...upFrom(el(e.in))] : []);
const isUnder = (e, over) => upFrom(e).some((one) => one.id === over.id);
const nameOfEl = (e) => e?.title.t || 'Untitled';
/** The top has the name of the element that is typeset, until it is given one of its own. */
const nameOfTop = () => P().name || nameOfEl(P().els.find((e) => P().docs[e.id]?.marked) ?? P().els[0]);

/** All that is in an element, in the order it is read: of the element a box contains, its name only where that is printed. */
const textOf = (e, top = true) =>
  e.pic ? [] : [...(!top || e.heading ? [e.title] : []), ...e.blocks, ...under(e.id).flatMap((c) => textOf(c, false))];

/** The paragraphs of a piece of text: itself, the words under a picture, the cells of a table. */
const parasIn = (b) => (b.type === 'para' ? [b] : b.type === 'table' ? b.rows.flat() : b.caption ? [b.caption] : []);
const allParas = () => P().els.flatMap((e) => [e.title, ...e.blocks.flatMap(parasIn)]);

/** Where a piece of text or a paragraph is: its element, and what stands in that. */
function found(i) {
  for (const e of P().els) {
    if (e.title.id === i) return { e, b: e.title, p: e.title };
    for (const b of e.blocks) {
      if (b.id === i) return { e, b, p: b.type === 'para' ? b : null };
      const p = b.type === 'para' ? null : parasIn(b).find((one) => one.id === i);
      if (p) return { e, b, p };
    }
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
  return at && at.b.id === i ? textOf(rootOf(at.e)) : null;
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
  const words = e.blocks.find((b) => b.type === 'para' && b.t.trim())?.t.trim().split(/\s+/) ?? [];
  const short = words.slice(0, 5).join(' ').replace(/[.,;:!?–—-]+$/, '');
  if (short) e.title.t = short;
}

// ---- what stands at a place in the text: boxes and pages that follow it, and words that are tied ----

const places = () => [
  ...[...P().loose, ...P().loosePages].map((b) => b.follow),
  ...Object.values(P().docs).flatMap((d) => (d.ties ?? []).flatMap((t) => [t.a, t.b])),
];
const placesIn = (p) => places().filter((a) => a.i === p.id);

function removeBlock(b, to = null) {
  const { e } = found(b.id);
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
  const { e } = found(p.id);
  if (p === e.title) e.blocks.unshift(made);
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
    marked: false, type: el(i).type ?? like.type, w, h, facing, bg, styles, margins, master, first: 1, ties: [],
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
