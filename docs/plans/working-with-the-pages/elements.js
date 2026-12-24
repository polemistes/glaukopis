// The elements of the sketch's projects: one tree, of which any element can be typeset. The name of an element is a
// paragraph, so that it is written in where it is printed. What is typeset is a design, kept by the element.

const el = (i) => P().els.find((e) => e.id === i);
/** What stands under an element, with its Boxes last. */
const under = (i) => P().els.filter((e) => e.in === i).sort((a, b) => !!a.holder - !!b.holder);
const topElement = () => P().els.find((e) => !e.in);
/** An element and those it stands in, from it and up. */
const upFrom = (e) => (e ? [e, ...upFrom(el(e.in))] : []);
const nameOfEl = (e) => shownWords(e?.title.t ?? '') || 'Untitled';
/** Whether an element has an image and nothing else, which a box then shows as large as it is itself. */
const isImage = (e) => e.blocks.length === 1 && e.blocks[0].type === 'image' && !under(e.id).length;
/** Whether an element is a part of the text of another: what is not printed, and what stands under that, is not. */
function inText(e, over) {
  for (let one = e; one; one = el(one.in)) {
    if (one === over) return true;
    if (one.out) return false;
  }
  return false;
}

/** All that is in an element, in the order it is read: of the element a box contains, its name only where that is printed. */
const textOf = (e, top = true) => [...(!top || e.heading ? [e.title] : []), ...e.blocks, ...under(e.id).filter((c) => !c.out).flatMap((c) => textOf(c, false))];

/** The paragraphs of a piece of text: itself, the words under an image, the cells of a table. */
const parasIn = (b) => (b.type === 'para' ? [b] : [...(b.caption ? [b.caption] : []), ...(b.type === 'table' ? b.rows.flat() : [])]);
const allParas = () => P().els.flatMap((e) => [e.title, ...e.blocks.flatMap(parasIn)]);

/** The words around what the program works out for itself, which are in no element: the lines at the foot and the top of a box. */
const WORDS = ['foot', 'head'];
function* ownWords() {
  const of = function* (one) {
    for (const b of [...(one?.boxes ?? []), ...Object.values(one?.over ?? {})])
      for (const said of [b, ...(b.ones ?? []).map((o) => o.said)]) for (const key of WORDS) if (said[key]) yield said[key];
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
/** The same boxes once more, with lines of their own. */
const unmarked = ({ begin, stop, last, ones, instead, ...b }) => b;
const boxesAnew = (list) => list.map((b) => ({ ...unmarked(wordsAnew(clone(b))), id: id('b') }));
const wordsAnew = (b) => {
  const made = { ...b };
  for (const key of WORDS) if (b[key]) made[key] = b[key].map((p) => ({ ...clone(p), id: id('p') }));
  return made;
};

/** Fields as they are told in a list or a name, and read again. */
const shownWords = (t) => Object.entries(FIELD).reduce((out, [f, c]) => out.replaceAll(c, `[${FIELDS[f]}]`), t);
const readWords = (t) => Object.entries(FIELD).reduce((out, [f, c]) => out.replaceAll(`[${FIELDS[f]}]`, c), t);
/** The levels that the document has, by what it calls them; where it has none they are told by how deep they are. */
const levelsNow = () => D().levels ?? [];
/** The fields there are to choose among. */
const fieldList = () => Object.entries(FIELDS).filter(([f]) => !LEVELS.includes(f) || LEVELS.indexOf(f) < Math.max(levelsNow().length, 1));
/** The fields of a paragraph: which, and at which letter. */
function fieldsAt(p) {
  const out = [];
  for (let at = 0; at < p.t.length; at++) {
    const f = Object.keys(FIELD).find((one) => FIELD[one] === p.t[at]);
    if (f) out.push({ f, at });
  }
  return out;
}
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

// ---- captions, that the document type gives, and that are text as any other ----

/** All images and tables of what is typeset. */
const things = () => P().els.filter((e) => upFrom(e).some((one) => one.id === P().doc)).flatMap((e) => e.blocks.filter((b) => ['image', 'table'].includes(b.type)));
/** The caption that an image or a table begins with; none where the document says none for its sort. */
function captionFor(block) {
  const t = D().captions?.[block.type];
  return t ? para('caption', `${t} `) : null;
}
const lackCaptions = () => things().filter((b) => !b.caption && D().captions?.[b.type]);
const addCaptions = () => lackCaptions().forEach((b) => (b.caption = captionFor(b)));
/** Another document type is chosen: a caption that is as the old one gave it, and that nothing was written in, is as the new one gives it. */
function captionsAnew(old, all) {
  for (const b of things()) if (b.caption && old?.[b.type] && b.caption.t.trim() === old[b.type]) b.caption = captionFor(b);
  if (all) addCaptions();
}
/** Whether something is counted in a text. */
const counted = (e) => textOf(e).flatMap(parasIn).some((p) => p.t.includes(FIELD.count));

const blockOf = (i) => found(i)?.b;
const paraOf = (i) => found(i)?.p;
const elementOf = (i) => found(i)?.e;

/** The element whose text a paragraph is read in: the one that a box contains. */
const rootOf = (e) => upFrom(e).find((one) => set.boxed?.has(one.id) && inText(e, one)) ?? e;
/** What a paragraph stands among, from the first to the last; none for the words of a cell or a caption. */
function listOf(i) {
  const at = found(i);
  return at?.list ?? (at && at.b.id === i ? textOf(rootOf(at.e)) : null);
}

/** An element can be put in a box where nothing of its text is in one, and it is no part of a text that is. */
const isFree = (e, but = null) => !P().els.some((one) => one.id !== but && set.boxed?.has(one.id) && (inText(e, one) || inText(one, e)));

/** Where a new element goes: in Boxes, or where the writer has said. */
const placeForNew = () => (D().newIn && el(D().newIn) ? D().newIn : boxesOfElement(P(), P().doc).id);
const newElement = (name, blocks, more = {}) => {
  const made = { id: id('e'), in: placeForNew(), title: para('name', name), blocks, heading: false, type: null, ...more };
  P().els.push(made);
  return made;
};
/** One that was given no name is called by its first words, once it is left. */
function nameByWords(e) {
  if (!e || e.title.t) return;
  const words = e.blocks.map((b) => (b.type === 'para' ? b.t.replace(/[\uE001-\uE00A]/g, '').trim() : '')).find(Boolean)?.split(/\s+/) ?? [];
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

// ---- which pages one sees ----

/** The pages of the nearest typeset element at the one where one is or over it: the top always is typeset. */
function goTo(i) {
  const p = P();
  p.at = i;
  p.doc = upFrom(el(i)).find((e) => p.docs[e.id] && !p.docs[e.id].off).id;
}
/** An element is typeset: it gets pages of its own, as a plain document, or has again those that it had. */
function typeset(i) {
  if (P().docs[i]) delete P().docs[i].off;
  else settle(P(), i, { ...design('Plain', i), fresh: true });
  goTo(i);
}
