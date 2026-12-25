// What the sketch is tried with. The works, the people and the files are made up.

const MATERIAL = () => ({
  folders: [
    { id: 'd1', name: 'Books', docs: ['bread'] },
    { id: 'd2', name: 'Talks', docs: ['mills'] },
  ],
  inbox: ['note'],
  docs: {
    bread: {
      name: 'A year of bread',
      parts: [
        {
          id: 'flour',
          name: 'Flour',
          text: [
            'The miller’s year begins in September, when the new grain comes in and the old is not yet used up. For some weeks the two are ground together, and a baker who is not told will notice it in the dough before anyone says a word <cite data-ref="r1"></cite>.',
            'How finely a flour is ground decides how much water it will take. The tables that were printed for bakers in the last century give the figures for wheat and rye, but seldom say how the grain was kept <cite data-ref="r4"></cite>.',
          ],
        },
        {
          id: 'oven',
          name: 'The oven',
          text: [
            'An oven of brick keeps its heat for a day. The first loaves go in when the hand can be held inside for as long as it takes to say a short prayer, and the last, the thin ones, when it can be held there for as long as one likes.',
            '<figure data-img="f6"></figure>',
            'What the village shared was not the bread but the fire. Who came first was settled by lot, and the lists that are left show the same names in a new order every month <cite data-ref="r2"></cite>.',
          ],
        },
        {
          id: 'morning',
          name: 'Morning',
          text: [
            'At four the street is empty, and the light in the bakery is the only one. Those who have written of it were mostly on their way home.',
          ],
        },
      ],
    },
    mills: {
      name: 'Mills along the river',
      parts: [
        {
          id: 'wheels',
          name: 'Eleven wheels',
          text: [
            'Between the bridge and the sea there were once eleven mills. The survey names them all, and gives the width of each wheel <cite data-ref="r5"></cite>.',
          ],
        },
        {
          id: 'floods',
          name: 'The floods',
          text: ['Three of them went in one night. What was left was drawn the summer after.'],
        },
      ],
    },
    note: { name: 'Ask about the oven at Vik', parts: [{ id: 'ask', name: '', text: ['Is the oven at Vik still there? Someone at the market said that it was used until the seventies.'] }] },
  },
  surfaces: {
    s1: { name: 'Order of the chapters', cards: [['Flour', 40, 36], ['The oven', 240, 70], ['Morning', 130, 196], ['Something about salt?', 340, 220]] },
  },
  refs: {
    r1: { who: 'Aldén, Marit', year: 1987, title: 'The Miller’s Calendar', type: 'Book', more: { Publisher: 'Northern Press', Place: 'Bergen' }, files: ['f1'], notes: 'Chapter 2 on new and old grain ground together.' },
    r2: { who: 'Brandt, Jonas', year: 2004, title: 'Common Ovens: Fire and Turn-taking in Four Villages', type: 'Article', more: { Journal: 'Rural History Review', Volume: '31', Pages: '112–140' }, files: ['f2'], notes: '' },
    r3: { who: 'Castel, Irène', year: 1961, title: 'Le pain du matin', type: 'Book', more: { Publisher: 'Éditions du Quai', Place: 'Lyon' }, files: [], notes: '' },
    r4: { who: 'Dahl, Petra, and Owen Reeve', year: 1932, title: 'Tables for the Use of Bakers', type: 'Book', more: { Publisher: 'Reeve & Sons', Place: 'Leith' }, files: ['f3'], notes: '' },
    r5: { who: 'Ekman, Tor', year: 1899, title: 'A Survey of the Water Mills', type: 'Report', more: { Institution: 'The Water Board' }, files: [], notes: '' },
    r6: { who: 'Fonseca, Lídia', year: 2015, title: 'Rye, Wheat and the Price of Salt', type: 'Article', more: { Journal: 'Food and Trade', Volume: '8', Pages: '1–29' }, files: ['f4'], notes: '' },
    r7: { who: 'Grieve, Hannah', year: 1978, title: 'Songs of the Night Shift', type: 'Collection', more: { Publisher: 'Lantern Books', Place: 'Glasgow' }, files: [], notes: '' },
    r8: { who: 'Hollis, Edmund', year: 1954, title: 'Brick and Clay: On the Building of Ovens', type: 'Book', more: { Publisher: 'Mason House', Place: 'London' }, files: [], notes: '' },
    r9: { who: 'Ito, Kaede', year: 2019, title: 'Steam in the First Ten Minutes', type: 'Article', more: { Journal: 'Journal of Crust Studies', Volume: '2', Pages: '44–61' }, files: [], notes: '' },
  },
  collections: [
    { id: 'c1', name: 'Bread', up: null, refs: ['r3', 'r6', 'r9'] },
    { id: 'c2', name: 'Ovens', up: 'c1', refs: ['r2', 'r8'] },
    { id: 'c3', name: 'Grain and mills', up: null, refs: ['r1', 'r4', 'r5'] },
    { id: 'c4', name: 'To read', up: null, refs: ['r7', 'r9'] },
  ],
  files: {
    f1: { name: 'millers-calendar.pdf', kind: 'pdf', pages: 214, size: 18.2, folder: 'k1' },
    f2: { name: 'brandt 2004 ovens.pdf', kind: 'pdf', pages: 29, size: 1.4, folder: 'k1' },
    f3: { name: 'Tables_for_bakers_scan.pdf', kind: 'pdf', pages: 96, size: 41.7, folder: 'k2' },
    f4: { name: 'rye-wheat-salt.pdf', kind: 'pdf', pages: 30, size: 0.9, folder: 'k1' },
    f5: { name: 'scan0043.pdf', kind: 'pdf', pages: 12, size: 7.6, folder: 'k2' },
    f6: { name: 'oven at dawn.jpg', kind: 'image', size: 3.1, folder: 'k3', look: ['#c46a3a', '#30211c', '#f0c27a'] },
    f7: { name: 'mill from the bridge.jpg', kind: 'image', size: 2.8, folder: 'k4', look: ['#7f9fa3', '#3d4f3f', '#e8e2d2'] },
    f8: { name: 'the wheel.jpg', kind: 'image', size: 4.4, folder: 'k4', look: ['#5b6d77', '#2b2f33', '#c9b28a'] },
    f9: { name: 'river in flood.jpg', kind: 'image', size: 2.2, folder: 'k4', look: ['#8c7f6a', '#4a5a62', '#d9d3c4'] },
    f10: { name: 'loaves.jpg', kind: 'image', size: 1.9, folder: 'k3', look: ['#d9b27c', '#7a4a26', '#f6ead3'] },
    f11: { name: 'interview, Vik.docx', kind: 'text', size: 0.1, folder: null },
    f12: { name: 'Libertinus.otf', kind: 'font', size: 0.3, folder: null },
  },
  fileFolders: [
    { id: 'k1', name: 'Articles and books', up: null },
    { id: 'k2', name: 'Scans', up: null },
    { id: 'k3', name: 'Photographs', up: null },
    { id: 'k4', name: 'The mills', up: 'k3' },
  ],
  /** The files in tabs, by document. */
  tabs: { bread: [], mills: [], note: [] },
});

const TYPES = [
  ['image', 'Images', 'image'],
  ['pdf', 'PDFs', 'file-text'],
  ['text', 'Text files', 'pilcrow'],
  ['font', 'Fonts', 'type'],
  ['other', 'Other files', 'file'],
];

const WISHES = [
  'See what Brandt wrote of ovens, with my text still in view',
  'Cite that article in the last chapter',
  'Read the article itself, beside the text',
  'Get back to the list I came from',
  'See the references alone, with nothing else',
  'Get back to my text as it was',
  'Look through the photographs of the mills, one by one',
  'Put one of them in the text',
  'Have the PDF at hand the next time I open this document',
  'Put Castel among those I am to read',
  'Make a new collection inside another',
  'scan0043 belongs to Hollis 1954',
  'Find a file when I know only part of its name',
  'Put a file in another folder',
  'See where Aldén is cited, and go there',
  'Only the works that this document cites',
  'References on one side and files on the other',
  'More room for the text, without closing the references',
  'A surface beside the text',
  'Another collection, while the list at the left is hidden',
  'The references in a window of their own',
];
