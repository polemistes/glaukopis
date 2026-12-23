// The three documents of the sketch, and the wishes it is tried by. Lengths are in points.
const MM = 72 / 25.4;
let made = 0;
const id = (what) => `${what}${++made}`;
const para = (s, t, o = {}) => ({ type: 'para', id: id('p'), s, t, o });
const box = (kind, x, y, w, h, more = {}) => ({
  id: id('b'), kind, x, y, w, h, z: 1, turn: 0, wrap: 'none', away: 9, inset: 0, paras: [], ...more,
});

const text = (font, size, lead, more = {}) => ({
  font, size, lead, align: 'left', colour: '#1f2528', indent: 0, before: 0, after: 0, bold: false, italic: false, ...more,
});

function novel() {
  const serif = 'Libertinus Serif';
  const [w, h] = [148 * MM, 210 * MM];
  const pic = { type: 'picture', id: id('f'), src: 'owl', w: 0.42, ratio: 1.25, caption: para('caption', 'The owl at the bow') };
  return {
    type: 'Novel', w, h, facing: true, first: 1, bg: '#ffffff',
    styles: {
      body: text(serif, 10.5, 1.12, { align: 'justify', indent: 14 }),
      first: text(serif, 10.5, 1.12, { align: 'justify', like: 'body' }),
      name: text(serif, 27, 1.15, { align: 'center', before: 60, after: 34, newPage: true }),
      caption: text(serif, 9, 1.25, { align: 'center', italic: true }),
      head: text(serif, 9, 1.2, { align: 'center', italic: true }),
      number: text(serif, 10, 1.2, { align: 'center' }),
      free: text(serif, 12, 1.3),
    },
    master: [
      box('main', 11 * MM, 13 * MM, w - 21 * MM, h - 29 * MM, { id: 'main', z: 0, cols: 1, gap: 14 }),
      box('words', 11 * MM, 6.5 * MM, w - 21 * MM, 12, { id: 'head', z: 0, paras: [para('head', 'Farthest North')] }),
      box('words', 11 * MM, h - 12.5 * MM, w - 21 * MM, 13, { id: 'number', z: 0, paras: [para('number', '{page}')] }),
    ],
    pages: [],
    flow: [
      para('name', 'September'), para('first', NANSEN[0]), para('body', NANSEN[1]), para('body', NANSEN[2]),
      pic, para('body', NANSEN[3]), para('body', NANSEN[4].split('Here follows')[0]), para('body', NANSEN[6]),
      para('name', 'October'), para('first', NANSEN[7]), para('body', NANSEN[8]), para('body', NANSEN[9]),
      para('body', NANSEN[10]), para('body', NANSEN[11]), para('body', NANSEN[12]),
    ],
    elements: [{ name: 'Dedication', paras: [para('free', 'To her who christened the ship and had the courage to wait')] }],
  };
}

function poster() {
  const [serif, sans] = ['Libertinus Serif', 'Libertinus Sans'];
  const [w, h] = [297 * MM, 420 * MM];
  return {
    type: 'Poster', w, h, facing: false, first: 1, bg: '#ffffff',
    styles: {
      title: text(serif, 118, 1, { bold: true, align: 'center' }),
      under: text(sans, 34, 1.2, { align: 'center' }),
      when: text(sans, 42, 1.2, { bold: true, align: 'center' }),
      body: text(sans, 25, 1.35, { align: 'center' }),
      sign: text(sans, 27, 1.1, { bold: true, align: 'center', colour: '#ffffff' }),
      free: text(sans, 28, 1.3),
    },
    master: [], flow: [],
    pages: [{
      id: id('page'), over: {}, boxes: [
        box('words', 60, 70, w - 120, 125, { z: 1, paras: [para('title', 'Night Owls')] }),
        box('words', 60, 196, w - 120, 44, { z: 6, paras: [para('under', 'An evening walk in the forest')] }),
        box('shape', 150, 300, 560, 610, { z: 2, bg: '#dcd8cf' }),
        box('picture', 196, 158, 450, 620, { z: 3, src: 'owl' }),
        box('words', 60, 930, w - 120, 54, { z: 4, paras: [para('when', 'Saturday 16 January at 19')] }),
        box('line', 300, 1000, w - 600, 2, { z: 4, bg: '#1f2528' }),
        box('words', 120, 1020, w - 240, 110, { z: 4, paras: [para('body', 'We meet at the old mill. Bring a torch and warm clothes, and something hot to drink.')] }),
        box('shape', 650, 660, 118, 118, { z: 5, bg: '#b9832a', round: true, inset: 8, paras: [para('sign', 'Free')] }),
      ],
    }],
    elements: [{ name: 'The way there', paras: [para('free', 'Bus 12 stops at the mill.')] }],
  };
}

function magazine() {
  const [serif, sans] = ['Libertinus Serif', 'Libertinus Sans'];
  const [w, h] = [210 * MM, 280 * MM];
  const [m, top] = [17 * MM, 19 * MM];
  const cell = (t, s = 'cell') => ({ ...para(s, t), bg: null });
  const table = {
    type: 'table', id: id('f'), cols: [0.22, 0.4, 0.38],
    rows: [
      [cell('Day', 'cellHead'), cell('What was done', 'cellHead'), cell('Frost', 'cellHead')],
      [cell('30 September'), cell('The ship was warped into better ice'), cell('12.6°')],
      [cell('3 October'), cell('Wind from the north-west'), cell('16°')],
      [cell('4 October'), cell('Soundings to 800 fathoms'), cell('14°')],
    ],
  };
  const pic = { type: 'picture', id: id('f'), src: 'owl', w: 1, ratio: 0.8, caption: para('caption', 'One of the ship’s company') };
  const page = (boxes, over = {}) => ({ id: id('page'), boxes, over });
  return {
    type: 'Magazine', w, h, facing: true, firstLeft: true, first: 12, bg: '#ffffff',
    styles: {
      body: text(serif, 11, 1.27, { indent: 11 }),
      first: text(serif, 11, 1.27, { like: 'body' }),
      name: text(sans, 15, 1.2, { bold: true, before: 12, after: 3 }),
      title: text(sans, 50, 1, { bold: true }),
      quote: text(sans, 17, 1.25, { bold: true }),
      side: text(sans, 10, 1.2, { bold: true, align: 'center', colour: '#3f7174' }),
      caption: text(sans, 9, 1.3, { colour: '#4b555a' }),
      cell: text(sans, 9.5, 1.25), cellHead: text(sans, 9.5, 1.25, { bold: true }),
      number: text(sans, 10, 1.2, { align: 'center' }),
      free: text(sans, 13, 1.3),
    },
    master: [
      box('main', m, top, w - 2 * m, h - top - 20 * MM, { id: 'main', z: 0, cols: 3, gap: 15 }),
      box('words', m, h - 14 * MM, w - 2 * m, 14, { id: 'number', z: 0, paras: [para('number', '{page}')] }),
    ],
    pages: [
      page([
        box('words', m, top, w - 2 * m, 54, { z: 1, paras: [para('title', 'A bear at the tent')] }),
        box('words', -54, 210, 150, 14, { z: 1, turn: -90, paras: [para('side', 'FARTHEST NORTH')] }),
      ], { main: { y: top + 68, h: h - top - 20 * MM - 68 } }),
      page([
        box('words', 232, 205, 190, 118, { z: 2, bg: '#f3d675', inset: 13, paras: [para('quote', 'What sort of insect can that be?')] }),
      ]),
    ],
    flow: [
      para('first', NANSEN[8]), para('body', NANSEN[9]), pic, para('body', NANSEN[10]), para('body', NANSEN[11]),
      para('body', NANSEN[12]), para('name', 'The dogs are let loose'), para('first', NANSEN[3]), table,
      para('body', NANSEN[13]), para('name', 'Sandhoppers'), para('first', NANSEN[1]), para('body', NANSEN[2]),
      para('body', NANSEN[14]), para('body', NANSEN[15]), para('body', NANSEN[6]),
    ],
    elements: [{ name: 'The cook', paras: [para('free', 'Nordahl was cook that day.')] }],
  };
}

const DOCUMENTS = { novel: ['Novel', novel], poster: ['Poster', poster], magazine: ['Magazine', magazine] };

const WISHES = {
  novel: [
    'The text goes too near the edges of the pages.',
    'The names of the chapters are too large.',
    'There should be no number on the first page.',
    'The picture should stand at the foot of the page.',
    'The lines stand too close together.',
    'The second page should come before the first.',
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
    'The yellow box should stand on the other page too.',
  ],
};
