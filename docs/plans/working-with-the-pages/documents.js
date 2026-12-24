// The projects of the sketch, and the wishes it is tried by. Lengths are in points.
const MM = 72 / 25.4;
let made = 0;
const id = (what) => `${what}${++made}`;
const para = (s, t, o = {}) => ({ type: 'para', id: id('p'), s, t, o });
/** What stands in a text and says something of the page: each is one letter of the text, and shown as what it says. */
const FIELD = { page: '\uE001', pages: '\uE002', title: '\uE003', next: '\uE004', previous: '\uE005', author: '\uE006', name1: '\uE007', name2: '\uE008', name3: '\uE009', count: '\uE00A' };
const FIELDS = { page: 'Page number', pages: 'Number of pages', title: 'Title', author: 'Author', next: 'Page of the next box', previous: 'Page of the previous box', count: 'Count' };
/**
 * And the name of what a page stands in, for each level that the document has, by what the document calls it: a chapter,
 * an act, an article. No level is known by its name here; it is how deep an element stands.
 */
const LEVELS = ['name1', 'name2', 'name3'];
LEVELS.forEach((f, k) => Object.defineProperty(FIELDS, f, { enumerable: true, get: () => `${levelsNow()[k] ?? `Level ${k + 1}`} name` }));
/** A box: a place, that shows an element (`text`), or nothing. With `each` it is the same on each of its pages, and does not go on. */
const box = (x, y, w, h, more = {}) => ({ id: id('b'), x, y, w, h, z: 1, turn: 0, wrap: 'none', away: 9, inset: 0, cols: 1, gap: 14, ...more });
const element = (id, name, blocks = [], more = {}) => ({ id, in: null, title: para('name', name), blocks, heading: false, type: null, ...more });
const sheet = (boxes, more = {}) => ({ id: id('page'), over: {}, boxes, ...more });
const image = (w, ratio, caption, more = {}) => ({ type: 'image', id: id('f'), src: 'owl', w, ratio, at: 'center', wrap: 'over', caption: para('caption', caption), ...more });

const text = (font, size, lead, more = {}) => ({
  font, size, lead, align: 'left', colour: '#1f2528', indent: 0, before: 0, after: 0, bold: false, italic: false, ...more,
});
/** The line that a box prints at its foot where its text goes on on another page, or over it where it comes from one. */
const goesLine = (f) => [para('goes', `${f === 'next' ? 'Continued on page' : 'Continued from page'} ${FIELD[f]}`)];
/** A long paragraph in shorter ones, parted between sentences. */
function parted(t, words = 120) {
  const out = [''];
  for (const s of t.match(/[^.!?]+[.!?]+[’”)]*\s*/g) ?? [t]) {
    if (out.at(-1) && `${out.at(-1)}${s}`.split(' ').length > words) out.push('');
    out[out.length - 1] += s;
  }
  return out.map((one) => one.trim());
}
const running = (...ts) => ts.flatMap((t) => parted(t)).map((t, i) => para(i ? 'body' : 'first', t));

const pageSizes = (sizes) => ({ name: 'Page size', options: Object.fromEntries(Object.entries(sizes).map(([name, [w, h]]) => [name, { w: w * MM, h: h * MM }])) });
/**
 * What a document type gives: its page, what it calls its levels, its words over and under, its text, and the caption that an
 * image or a table begins with. Any type but the poster has a page that repeats, with a box for the text.
 */
const CAPTIONS = { image: `Figure ${FIELD.count}.`, table: `Table ${FIELD.count}.`, equation: `(${FIELD.count})` };
const TYPES = {
  Plain: { font: 'Libertinus Serif', align: 'left', name: 'left', levels: [] },
  Novel: { font: 'Libertinus Serif', align: 'justify', name: 'center', levels: ['Chapter'], choices: [pageSizes({ A5: [148, 210], '129 × 198 mm': [129, 198], '6 × 9 in': [152.4, 228.6] }), { name: 'Text', options: { Justified: { 'styles/body/align': 'justify' }, Left: { 'styles/body/align': 'left' } } }] },
  'Academic book': { font: 'Libertinus Serif', align: 'justify', name: 'left', levels: ['Chapter', 'Section'], captions: CAPTIONS },
  Report: { font: 'Libertinus Sans', align: 'left', name: 'left', levels: ['Section', 'Subsection'], captions: CAPTIONS, choices: [pageSizes({ A4: [210, 297], Letter: [215.9, 279.4] })] },
  Magazine: { font: 'Libertinus Serif', align: 'left', name: 'left', levels: ['Article', 'Section'] },
  Poster: { font: 'Libertinus Sans', align: 'center', name: 'center', levels: ['Section'] },
};
/** The choices that a type has, made as a writer makes them: each option says what is otherwise, by the way to it in the design. */
const choicesOf = (type) => (TYPES[type].choices ?? []).map(({ name, options }) => ({ id: id('c'), name, options: Object.entries(options).map(([o, said]) => ({ id: id('o'), name: o, said: Object.fromEntries(Object.entries(said).map(([at, v]) => [at.replaceAll('/', '\u0001'), JSON.stringify(v)])) })) }));
function design(type, of) {
  if (TYPES[type].own) return ownDesign(type, of);
  const [serif, sans] = ['Libertinus Serif', 'Libertinus Sans'];
  const { font, align, name } = TYPES[type];
  const [w, h] = { Plain: [210, 297], Novel: [148, 210], 'Academic book': [160, 240], Report: [210, 297], Magazine: [210, 280], Poster: [297, 420] }[type].map((v) => v * MM);
  const size = { Plain: 11, Novel: 10.5, 'Academic book': 10.5, Report: 11, Magazine: 11, Poster: 25 }[type];
  const lead = { Novel: 1.12, Magazine: 1.27, Poster: 1.35 }[type] ?? 1.25;
  const k = size / 10.5;
  const styles = {
    body: text(font, size, lead, { align, indent: type === 'Poster' ? 0 : 14 }),
    first: { like: 'body', indent: 0 },
    free: text(font, size, lead, { of: 'body' }),
    name: text(font, type === 'Magazine' ? 15 : 27, 1.15, { align: name, ...(type === 'Magazine' ? { font: sans, bold: true, before: 12, after: 3 } : { before: 60, after: 34, newPage: true }) }),
    title: text(type === 'Magazine' ? sans : font, 20 * k, 1.12, { align: name, bold: type === 'Magazine', after: 7 * k }),
    caption: text(type === 'Magazine' ? sans : font, 9 * Math.min(k, 1.6), 1.25, { align: name, italic: type !== 'Magazine' }),
    goes: text(font, 9 * Math.min(k, 1.6), 1.25, { align: 'right', italic: true }),
    cell: text(sans, 9.5, 1.25), cellHead: text(sans, 9.5, 1.25, { bold: true }),
    head: text(font, 9, 1.2, { align: 'center', italic: true }),
    number: text(font, 10, 1.2, { align: 'center' }),
  };
  const book = { Plain: [25, 25, 25, 25], Novel: [11, 10, 13, 16], 'Academic book': [20, 16, 20, 22], Report: [25, 25, 24, 26], Magazine: [17, 17, 19, 20], Poster: [20, 20, 20, 20] }[type].map((v) => v * MM);
  const [inner, outer, top, foot] = book;
  // What the type needs for its boxes: elements, that go under the typeset one in Boxes.
  const made = [];
  const words = (id_, y, name, s, t) => {
    made.push(element(id('e'), name, [para(s, t)], { by: type }));
    return box(inner, y, w - inner - outer, 13, { id: id_, z: 0, text: made.at(-1).id, each: true });
  };
  const poster = type === 'Poster';
  return {
    made, type, levels: [...TYPES[type].levels], captions: { ...TYPES[type].captions }, choices: choicesOf(type), w, h, facing: !['Poster', 'Report'].includes(type), spine: 'left', first: 1, bg: '#ffffff', styles, ties: [],
    margins: { inner, outer, top, foot },
    master: poster || type === 'Plain' ? [] : [...(type === 'Magazine' ? [] : [words('head', top / 2, 'Header', 'head', FIELD.title)]), words('number', h - foot * 0.78, 'Page number', 'number', FIELD.page)],
    row: [poster ? sheet([]) : sheet([box(0, 0, 0, 0, { z: 0, fill: true, text: of, cols: type === 'Magazine' ? 3 : 1 })], { repeat: 'one', left: false })],
  };
}
/** What an element says, to tell whether it was written in. */
const toldIn = (e) => [e.title, ...e.blocks].map((b) => b.t ?? b.type).join('|');
/** The design of a typeset element, with the elements that its document type made put in Boxes. */
function settle(p, of, plan) {
  const { made, ...design_ } = plan;
  for (const e of made) {
    p.els.push(Object.assign(e, { in: boxesOfElement(p, of).id }));
    e.was = toldIn(e);
  }
  p.docs[of] = design_;
}
/** The element under a typeset one that has the elements of its boxes: it is not printed, and is made when it is needed. */
function boxesOfElement(p, of) {
  const there = p.els.find((e) => e.in === of && e.holder);
  if (there) return there;
  p.els.push(element(id('e'), 'Boxes', [], { in: of, holder: true, out: true }));
  return p.els.at(-1);
}
/** A project: its elements, of which the first is the top, that is typeset; and those that stand in its Boxes. */
function project(els, plan, inBoxes = []) {
  const of = els[0].id;
  const p = { els, docs: {}, doc: of, at: of, loose: [], loosePages: [] };
  for (const e of els.slice(1)) e.in ??= of;
  settle(p, of, plan);
  for (const e of inBoxes) p.els.push(Object.assign(e, { in: boxesOfElement(p, of).id }));
  return p;
}
/** An image as the only thing in an element, as an image box shows it. */
const imageElement = (id_, name = 'owl') => element(id_, name, [{ ...image(1, 4 / 3, ''), caption: null }], { counts: 'on' });

function novel() {
  const pic = image(0.42, 1.25, 'The owl at the bow');
  const [n0, n1, ...rest] = running(...NANSEN.slice(0, 4), NANSEN[4].split('Here follows')[0], NANSEN[6]);
  return project([
    element('novel', 'Farthest North'),
    element('september', 'September', [n0, n1, ...rest.slice(0, 4), pic, ...rest.slice(4)], { in: 'novel' }),
    element('october', 'October', running(...NANSEN.slice(7, 13)), { in: 'novel' }),
  ], { ...design('Novel', 'novel'), author: 'Fridtjof Nansen' }, [element('dedication', 'Dedication', [para('free', 'To her who christened the ship and had the courage to wait')])]);
}

function poster() {
  const plan = design('Poster', 'poster');
  const { w } = plan;
  const sans = 'Libertinus Sans';
  Object.assign(plan.styles, {
    big: text('Libertinus Serif', 118, 1, { bold: true, align: 'center' }),
    under: text(sans, 34, 1.2, { align: 'center' }),
    when: text(sans, 42, 1.2, { bold: true, align: 'center' }),
    sign: text(sans, 27, 1.1, { bold: true, align: 'center', colour: '#ffffff' }),
  });
  const of = (id, s, t, name = t.split(' ').slice(0, 5).join(' ').replace(/\.$/, '')) => element(id, name, [para(s, t)], { in: 'poster' });
  plan.row = [sheet([
    box(60, 70, w - 120, 125, { text: 'big' }),
    box(60, 196, w - 120, 44, { z: 6, text: 'under' }),
    box(150, 300, 560, 610, { z: 2, bg: '#dcd8cf' }),
    box(196, 158, 450, 620, { z: 3, text: 'owl' }),
    box(60, 930, w - 120, 54, { z: 4, text: 'when' }),
    box(300, 1000, w - 600, 2, { z: 4, kind: 'line', bg: '#1f2528' }),
    box(120, 1020, w - 240, 110, { z: 4, text: 'body' }),
    box(650, 660, 118, 118, { z: 5, bg: '#b9832a', round: true, inset: 8, text: 'free' }),
  ])];
  return project([
    element('poster', 'Night Owls'),
    of('big', 'big', 'Night Owls', 'Name'), of('under', 'under', 'An evening walk in the forest'),
    imageElement('owl'),
    of('when', 'when', 'Saturday 16 January at 19'),
    of('body', 'body', 'We meet at the old mill. Bring a torch and warm clothes, and something hot to drink.'),
    of('free', 'sign', 'Free'),
  ], plan, [element('way', 'The way there', [para('body', 'Bus 12 stops at the mill.')])]);
}

function magazine() {
  const plan = design('Magazine', 'magazine');
  const { w, h } = plan;
  const sans = 'Libertinus Sans';
  const [m, top, foot] = [17 * MM, 19 * MM, h - 20 * MM];
  Object.assign(plan, { firstLeft: true, first: 12 });
  Object.assign(plan.styles, {
    quote: text(sans, 17, 1.25, { bold: true }),
    side: text(sans, 10, 1.2, { bold: true, align: 'center', colour: '#3f7174' }),
    goes: text(sans, 9.5, 1.2, { align: 'right', italic: true, colour: '#4b555a' }),
    advert: text(sans, 21, 1.3, { align: 'center' }),
  });
  const cell = (t, s = 'cell') => ({ ...para(s, t), bg: null });
  const table = {
    type: 'table', id: id('f'), cols: [0.22, 0.4, 0.38], w: 1, at: 'center', wrap: 'over',
    rows: [
      [cell('Day', 'cellHead'), cell('What was done', 'cellHead'), cell('Frost', 'cellHead')],
      [cell('30 September'), cell('The ship was warped into better ice'), cell('12.6°')],
      [cell('3 October'), cell('Wind from the north-west'), cell('16°')],
      [cell('4 October'), cell('Soundings to 800 fathoms'), cell('14°')],
    ],
  };
  const [b0, ...bear] = running(...NANSEN.slice(8, 13));
  const [d0, d1, ...dogs] = running(NANSEN[3], NANSEN[13], NANSEN[6], NANSEN[7], NANSEN[14]);
  const wide = w - 2 * m;
  const three = { cols: 3, gap: 15 };
  const bearBox = box(m, top + 66, wide, 354, { ...three, text: 'bear', showFoot: true, foot: goesLine('next') });
  const bearOn = box(m, top, wide, 270, { ...three, text: 'bear', showHead: true, head: goesLine('previous') });
  plan.row = [
    sheet([
      box(m, top, wide, 60, { text: 'bear' }), bearBox,
      box(m, top + 440, wide, 150, { ...three, text: 'cook' }),
      box(-54, 210, 150, 14, { turn: -90, text: 'side' }),
    ]),
    sheet([
      box(0, 0, 0, 0, { z: 0, fill: true, ...three, text: 'dogs' }),
      box(232, 265, 190, 74, { z: 2, bg: '#f3d675', inset: 13, text: 'quote' }),
    ]),
    sheet([box(m, top, wide, foot - top, { bg: '#e4ecec', inset: 40, text: 'advert' }), box(m + 130, top + 250, wide - 260, 300, { z: 2, text: 'photo' })]),
    sheet([
      bearOn,
      box(m, top + 300, wide, foot - top - 300, { ...three, text: 'hoppers' }),
    ]),
  ];
  const own = { in: 'magazine', heading: true };
  const bears = element('bear', 'A bear at the tent', [b0, ...bear.slice(0, 2), image(1, 0.8, 'One of the ship’s company'), ...bear.slice(2)], own);
  bears.title.o = { size: 50, lead: 1 };
  return project([
    element('magazine', 'The Fram, no. 3'), bears,
    element('dogs', 'The dogs are let loose', [d0, d1, table, ...dogs], own),
    element('cook', 'A birthday', running(NANSEN[4], NANSEN[5], NANSEN[0].split('No forms')[0]), own),
    element('hoppers', 'Sandhoppers', running(NANSEN[1], NANSEN[2], NANSEN[15]), own),
    element('letters', 'Letters', [para('free', 'Write to us before the end of the month.')]),
  ], plan, [
    element('quote', 'What sort of insect', [para('quote', 'What sort of insect can that be?')]),
    element('side', 'Farthest North', [para('side', 'FARTHEST NORTH')]),
    element('advert', 'Advertisement', [para('advert', 'Coats and caps of wolfskin, made to measure. Møller’s, by the harbour.')]),
    imageElement('photo'),
  ]);
}

/** A text and its translation, on pages that face each other. */
function translation() {
  const plan = design('Novel', 'war');
  const { w, h } = plan;
  Object.assign(plan, { firstLeft: true, first: 2 });
  Object.assign(plan.margins, { inner: 15 * MM, outer: 13 * MM, top: 18 * MM, foot: 19 * MM });
  Object.assign(plan.styles.body, { size: 11, lead: 1.2 });
  for (const b of plan.master) Object.assign(b, { x: 15 * MM, w: w - 28 * MM, y: b.id === 'head' ? 9.5 * MM : h - 13 * MM });
  const room = () => box(0, 0, 0, 0, { z: 0, fill: true });
  plan.row = [sheet([{ ...room(), text: 'latin' }], { repeat: 'both' }), sheet([{ ...room(), text: 'english' }])];
  const [latin, english] = CAESAR.map((ts) => ts.map((t) => para('first', t)));
  for (const p of [...latin, ...english]) p.o = { after: 6 };
  const tie = (k, a, b) => ({ a: { i: latin[k].id, at: latin[k].t.indexOf(a) }, b: { i: english[k].id, at: english[k].t.indexOf(b) } });
  plan.ties = [
    tie(0, 'Eorum una', 'One part'), tie(1, 'Apud', 'Among'), tie(1, 'Pro multitudine', 'They thought'), tie(2, 'His rebus', 'Induced'),
    tie(3, 'Ea res', 'When this'), tie(3, 'Cum civitas', 'While the state'), tie(4, 'Post eius', 'After his'),
  ];
  return project([
    element('war', 'The Gallic War'),
    element('latin', 'De bello Gallico', latin, { in: 'war' }),
    element('english', 'The war in Gaul', english, { in: 'war' }),
  ], { ...plan, author: 'Julius Caesar' }, [element('note', 'Note', [para('free', 'The translation is that of W. A. McDevitte and W. S. Bohn, 1869.')])]);
}

/** A new project: a plain document, that is written in at once. */
const empty = () => project([element('new', '', [para('first', '')])], { ...design('Plain', 'new'), fresh: true });

const DOCUMENTS = { novel: ['Novel', novel], poster: ['Poster', poster], magazine: ['Magazine', magazine], translation: ['Translation', translation], empty: ['New', empty] };

const WISHES = {
  novel: [
    'The text goes too near the edges of the pages.',
    'The names of the chapters are too large.',
    'There should be no number on the first page.',
    'The image should stand at the foot of the page.',
    'The lines stand too close together.',
    'The dedication should have a page before the first.',
  ],
  poster: [
    'The owl hides a part of the title.',
    'The grey behind the owl should go.',
    'There should be three circles, not one.',
    'The title and the line under it should both stand a little higher.',
    'The title should bend in an arc.',
    'The whole sheet should be dark blue.',
  ],
  magazine: [
    'The yellow box hides some of the text.',
    'The first column of the table should be wider.',
    'The words at the side should not be turned.',
    'The page at the right should come first.',
    'One more page after these two.',
    'There is no room for all of the birthday.',
    'The yellow box should stand on the other page too.',
  ],
  translation: [
    'The translation should stand at the left.',
    'The owl should stand by the words about the Rhine.',
    'A page with an image after the first two.',
    'The translation should be smaller than the Latin.',
  ],
  empty: ['A page with the title alone, before the text.', 'Two columns.', 'An image at the top of every page.'],
};
