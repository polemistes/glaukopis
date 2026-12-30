/**
 * A project that uses everything the Org form has, for the test that
 * writes it and reads it back; and a text made of nothing but words that
 * look like signs.
 */

import type { KindOfDesign } from '$lib/api/pages';
import type { Numbering, NumberSaid } from '$lib/api/numberings';
import type { Template } from '$lib/api/templates';
import type { Block, Inline, InlineLineMark, ParagraphBlock, TableCell } from '$lib/api/text';
import type { OrgElement, OrgProject } from './types';

type Marks = Record<string, Record<string, unknown> | true>;

export const t = (text: string, marks: Marks = {}): Inline => ({ kind: 'text', text, marks });
export const br: Inline = { kind: 'break' };
export const mark = (said: Omit<InlineLineMark, 'kind'>): InlineLineMark => ({
  kind: 'linemark',
  ...said,
});
/** A number of a numbering at a place. */
export const place = (numbering: string, said?: NumberSaid, marks?: Marks): Inline => ({
  ...{ kind: 'place', numbering },
  ...(said ? { said } : {}),
  ...(marks ? { marks } : {}),
});

export function p(
  content: Inline[],
  name = 'text',
  more: Partial<Pick<ParagraphBlock, 'indent' | 'numberings' | 'new' | 'done' | 'short'>> = {},
): ParagraphBlock {
  return {
    kind: 'paragraph',
    name,
    indent: more.indent ?? 0,
    ...(more.numberings ? { numberings: more.numberings } : {}),
    ...(more.new ? { new: true as const } : {}),
    ...(more.done ? { done: true as const } : {}),
    ...(more.short ? { short: more.short } : {}),
    content,
  };
}

const cell = (content: Block[], more: Partial<TableCell> = {}): TableCell => ({
  content,
  colspan: 1,
  rowspan: 1,
  header: false,
  ...more,
});

const lang = (tag: string) => ({ lang: { tag } });

/** Words that look like signs, of Org or of another way of writing, every one of them, in prose. */
export const TRAPS: string[] = [
  '@ Nurse',
  '> She weeps.',
  '\\@ Nurse',
  '\\> She weeps.',
  '@',
  '>',
  '* Not a headline',
  '** Nor this',
  '- Not an item',
  '+ Nor this',
  '-',
  '1. Not numbered',
  '2) Nor this',
  '#+TITLE: not a keyword',
  '#+END_QUOTE',
  '# not a comment',
  '| not | a table |',
  '+--+ not a grid',
  '+==+',
  ':PROPERTIES:',
  ': fixed width',
  ':END:',
  '-----',
  '*bold* /italic/ _under_ +struck+ ~code~ =verbatim=',
  'a*b*c and 2*3*4 and *, * and **',
  '[words]{sc} and [more]{title} and [x]{lang=de}',
  '[[https://example.org]] and [[fig:hull]] and [[id:x][n]]',
  '[cite:@nagy1979] and [cite/t:@west] and [fn::a note] and [fn:1]',
  '$x$ and $5 and 5$ and \\(y\\)',
  '{#1:1} and {45} and {-} and {| words} and {~}',
  '{{{title}}} and {{{count(i,x)}}} and [[count:x]]',
  '{@verse} and {@verse 17a shown} and [[id:x][@verse]] and {:lines 312 not-shown}',
  'not-shown',
  ':lines',
  '\\[ x \\]',
  '\\begin{equation} x \\end{equation}',
  '\\]',
  'a line that ends as a break \\\\',
  'back\\slash and \\alpha and \\\\ and \\* and \\\\\\',
  'ends with a backslash \\',
  'x^{2} and y_{3} and ^ and _',
  '  two spaces at the start',
  'two spaces at the end  ',
  'a :: b',
  '[@5] a counter',
  '[ ] a box',
  '[x] a box ticked',
  '[X] and so',
  '[-] a box partly ticked',
  '[ ]',
  'TODO in the text',
  '[#A] a priority',
  'C:\\path\\*\\file',
  '* * *',
  '[[[nested]]]',
  '[a]] and [[b] and ]{x}',
  ']{sc}',
  '[',
  '\t a tab first',
  'soup\t90 and\t',
  '@foot is not a place',
  'see [cite:prefix @key] here',
];

/** A paragraph of each trap, and the traps again as lines of one paragraph, of one verse, of a list, of a quotation. */
export function trapBlocks(): Block[] {
  const lines = (name: string, more = {}) =>
    p(
      TRAPS.flatMap((s, k) => (k ? [br, t(s)] : [t(s)])),
      name,
      more,
    );
  return [
    ...TRAPS.map((s) => p([t(s)])),
    lines('text'),
    lines('line'),
    lines('quote'),
    lines('item'),
    lines('numbered', { indent: 1 }),
    lines('todo'),
    lines('todo', { indent: 1, done: true }),
    ...TRAPS.map((s) => p([t(s)], 'item')),
    ...TRAPS.map((s) => p([t(s)], 'todo', { done: true })),
    lines('headword'),
    lines('gloss'),
    lines('epigraph'),
    ...TRAPS.map((s) => p([t(s)], 'speaker')),
    ...TRAPS.map((s) => p([t('x'), { kind: 'footnote', content: [t(s)] }])),
    ...TRAPS.map((s) => p([t(s, { em: true })])),
    ...TRAPS.map((s) => p([t('a '), t(s, { smallcaps: true }), t(' b')])),
    ...TRAPS.map((s) => p([mark({ margin: s }), t(s)], 'line')),
    ...TRAPS.map((s) => p([mark({ number: s })], 'line')),
    ...TRAPS.map((s) => p([mark({ numbers: { L: { number: s } } }), t('a')], 'line')),
    ...TRAPS.map((s) => p([t('a'), place('V', { number: s, shown: true }), t('b')])),
    // Words at the end of a line of verse that read as what is said of it.
    p([t('If only the Argo {45}'), br, t('{-}'), br, t('and {| words}')], 'line'),
  ];
}

/** The verse, with everything said of its lines, and speakers among the stanzas. */
const verse: Block[] = [
  p([t('Nurse, '), t('τροφός', lang('grc'))], 'speaker'),
  p(
    [
      mark({ number: '1' }),
      t('If only the '),
      t('Argo', { kind: { name: 'own-ship', lang: '' } }),
      t(' had never flown'),
      br,
      t('through the dark '),
      t('Clashing Rocks', { em: true }),
      br,
      mark({ number: '1234', indent: 1 }),
      t('to the land of Colchis,'),
      br,
      t('nor the pine been felled'),
      br,
      mark({ indent: 2 }),
      t('in the glens of Pelion.'),
    ],
    'line',
  ),
  p([t('She weeps.')], 'direction'),
  p(
    [
      mark({ margin: 'ia. trim.' }),
      t('had taken oars in hand'),
      br,
      mark({
        number: '567a',
        margin: 'a {braced} margin',
        indent: 3,
      }),
      t('for the men'),
      br,
      mark({ indent: 1 }),
      br,
      t('after an empty line'),
    ],
    'line',
  ),
  p(
    [
      t('A second stanza, '),
      t('Me.', { kind: { name: 'speaker', lang: '' } }),
      t(' and '),
      t('aside', { kind: { name: 'direction', lang: '' } }),
    ],
    'line',
  ),
  p([t('Chorus')], 'speaker'),
  p([t('Medea'), br, t('and Jason')], 'speaker'),
  p([t('after two speakers')], 'line'),
  p([t('Prose after it.')], 'text'),
  p([t('A quotation.')], 'quote'),
  p([t('Off stage.')], 'direction'),
  p([mark({ number: 'A' }), t('Given'), br, t('only')], 'line'),
  p([t('So it goes.')], 'line'),
  // A new run of verse.
  p([t('First run')], 'line'),
  p([t('Second run')], 'line', { new: true }),
  // Verse in another language, indented as an item was.
  p([t('Sing, goddess', lang('en')), br, t('the wrath', lang('en'))], 'line', { indent: 2 }),
  p([t('Only this is German', lang('de'))], 'line'),
  // A speaker who begins a new run.
  p([t('Jason')], 'speaker', { new: true }),
  // Among verse, with something said of them: a direction in another language, and a speaker set in, on two lines.
  p([t('Where is she?')], 'line'),
  p([t('Sie geht ab.', lang('de'))], 'direction'),
  p([t('Within.')], 'line'),
  p([t('Nurse'), br, t('and Children')], 'speaker', { indent: 1 }),
  p([t('Out here.')], 'line'),
  p([t('A song of a kind of our own.')], 'own-chant'),
  p([t('In two stanzas.')], 'own-chant'),
  p([t('And verse again.')], 'line'),
];

/** Every kind of paragraph and of words, every mark, every citation and note. */
const kinds: Block[] = [
  p([
    t('Every mark: '),
    t('italic', { em: true }),
    t(', '),
    t('bold', { strong: true }),
    t(', '),
    t('small capitals', { smallcaps: true }),
    t(', x'),
    t('2', { sup: true }),
    t(', H'),
    t('2', { sub: true }),
    t('O, '),
    t('struck', { strike: true }),
    t(', '),
    t('underlined', { underline: true }),
    t(', '),
    t('code', { code: true }),
    t(', '),
    t('a link', { link: { href: 'https://example.org/a_b?c=d' } }),
    t(', '),
    t('a link to a figure', { link: { href: 'fig:not-a-crossref' } }),
    t(', '),
    t('bold and italic', { strong: true, em: true }),
    t(', '),
    t('Hom', { em: true }),
    t('eric, '),
    t('λόγος', { kind: { name: 'foreign', lang: 'grc' } }),
    t(', '),
    t('Iliad', { kind: { name: 'title', lang: '' } }),
    t(', '),
    t('kleos', { kind: { name: 'term', lang: '' } }),
    t(', '),
    t('word', { kind: { name: 'mention', lang: '' } }),
    t(', '),
    t('marked', { ground: { value: '#ffe066' } }),
    t(', '),
    t('Titanic', { kind: { name: 'own-ship', lang: '' } }),
    t(', '),
    t('ein Wort', lang('de')),
    t(', '),
    t('mixed ', { strong: true }),
    t('nesting', { strong: true, em: true, smallcaps: true }),
    t(' here', { em: true }),
    t(', '),
    t('Nagy 1979, 73', {
      found: {
        id: 'f1',
        by: 'key',
        items: [{ key: 'nagy1979', locator: '73' }],
        mode: 'intext',
        left: false,
      },
    }),
    t(' and '),
    t('left as text', { found: { id: 'f2', by: 'form', items: [], mode: 'normal', left: true } }),
    t('.'),
  ]),
  p([
    t('A first line'),
    br,
    mark({ indent: 2 }),
    t('a second line'),
    br,
    br,
    t('after an empty one'),
  ]),
  p([t('Indented text.')], 'text', { indent: 1 }),
  p([t('Tout en français.', lang('fr'))]),
  p([t('A paragraph that begins a new run.')], 'text', { new: true }),
  p([
    t('Citations '),
    {
      kind: 'citation',
      mode: 'normal',
      items: [{ id: 'r1', prefix: 'see', locator: '73', suffix: 'for the phrase' }, { id: 'r2' }],
    },
    t(', '),
    { kind: 'citation', mode: 'intext', items: [{ id: 'r1' }] },
    t(', '),
    {
      kind: 'citation',
      mode: 'normal',
      items: [{ id: 'r2', suppressAuthor: true, locator: '3', label: 'chapter' }],
    },
    t(', '),
    { kind: 'citation', mode: 'normal', items: [{ id: 'r1', locator: '45 ff.', label: 'line' }] },
    t(', '),
    { kind: 'citation', mode: 'normal', items: [{ id: 'r1', locator: 'xii', label: 'section' }] },
    t(', '),
    { kind: 'citation', mode: 'normal', items: [{ id: 'r2', suffix: '2nd ed.' }] },
    t(', '),
    {
      kind: 'citation',
      mode: 'normal',
      items: [{ id: 'r2', prefix: 'cf.; also @ [this]', suffix: 'and p. 5; passim' }],
    },
    t(', '),
    {
      kind: 'citation',
      mode: 'normal',
      items: [{ id: 'unknown-ref', locator: 'iv', suffix: 'v. good' }],
    },
    t('.'),
  ]),
  p([
    t('Notes'),
    { kind: 'footnote', content: [t('A plain note.')] },
    t(', '),
    {
      kind: 'footnote',
      content: [
        t('So '),
        t('Nagy', { em: true }),
        t(', '),
        { kind: 'citation', mode: 'normal', items: [{ id: 'r1', locator: '73' }] },
      ],
      place: 'foot',
    },
    t(', '),
    { kind: 'footnote', content: [t('At the end,'), br, t('on two lines.')], place: 'end' },
    t(', formulas '),
    { kind: 'math', tex: 'e^{i\\pi} + 1 = 0' },
    t(' and '),
    { kind: 'math', tex: 'a$b' },
    t('x, and cross-references '),
    { kind: 'crossref', target: 'hull', form: 'full' },
    t(', '),
    { kind: 'crossref', target: 'hull', form: 'number' },
    t(', '),
    { kind: 'crossref', target: 'crew', form: 'name' },
    t(', '),
    { kind: 'crossref', target: 'euler', form: 'full' },
    t(', '),
    { kind: 'crossref', target: 'blocks', form: 'name' },
    t(', and a count, '),
    { kind: 'crossref', target: 'law', form: 'full' },
    t(', and words that are made '),
    t('a target', { target: { id: 'wrath' } }),
    t(', some', { em: true, target: { id: 'wrath' } }),
    t(' of them in italics: '),
    { kind: 'crossref', target: 'wrath', form: 'page' },
    t(', and '),
    t('see ', { em: true }),
    { kind: 'crossref', target: 'hull', form: 'number', marks: { em: true, strong: true } },
    t(' in italics', { em: true }),
    t(', '),
    { kind: 'math', tex: 'a^2', marks: { strong: true } },
    t('.', { underline: true }),
  ]),
  p([
    t('Law '),
    { kind: 'field', says: 'number', of: 'chapter' },
    t('.'),
    { kind: 'field', says: 'count', written: 'i', id: 'law' },
    t(', '),
    { kind: 'field', says: 'count' },
    t(', in '),
    { kind: 'field', says: 'title', marks: { em: true, kind: { name: 'title', lang: '' } } },
    t(' by ', { strong: true }),
    { kind: 'field', says: 'author', marks: { strong: true } },
    t(', x'),
    { kind: 'field', says: 'page' },
    t('/'),
    { kind: 'field', says: 'pages', marks: { em: true } },
    t('y'),
    { kind: 'field', says: 'name', of: 'a, (b)' },
    { kind: 'field', says: 'date', before: ', ', after: ' (now) ' },
    { kind: 'field', says: 'place', after: '.' },
    { kind: 'field', says: 'number', of: 'chapter', before: '{§ ' },
    { kind: 'field', says: 'count', before: 'No. ', after: ':' },
    { kind: 'footnote', content: [t('On '), { kind: 'field', says: 'next' }] },
  ]),
  p([t('Of making many books there is no end.')], 'epigraph'),
  p([t('Ecclesiastes')], 'attribution'),
  p([t('INT. THE SHIP — NIGHT')], 'scene'),
  p([t('Jason paces.')], 'action'),
  p([t('JASON')], 'character'),
  p([t('(quietly)')], 'parenthetical'),
  p([t('We sail at dawn.')], 'dialogue'),
  p([t('MEDEA')], 'speaker'),
  p([t('Then I go with you.')], 'dialogue'),
  p([t('CUT TO:')], 'transition'),
  p([t('Arma virumque cano', lang('la'))], 'quote'),
  p([t('Troiae qui primus ab oris', lang('la'))], 'quote'),
  p([t('Dear Jason,'), br, t('come home.')], 'own-letter'),
  p([t('Day one: calm seas.')], 'own-log'),
  p([t('A kind of our own named as a sign is.')], 'own-numbered'),
  p([t('Heave'), br, mark({ indent: 1 }), t('ho')], 'own-chant'),
  p([t('Argo')], 'headword'),
  p([t('The ship in which Jason sailed.')], 'gloss'),
  p([t('A second paragraph of the gloss.')], 'gloss'),
  p([t('Colchis')], 'headword'),
  p([t('Pelion')], 'headword'),
  p([t('A mountain, with '), t('two', { em: true }), t(' lines'), br, t('in its gloss.')], 'gloss'),
  p([t('Tiphys'), br, t('the helmsman')], 'headword'),
  p([t('Who steered.', lang('el'))], 'gloss'),
  p([t('An item')], 'item'),
  p([t('Nested')], 'item', { indent: 1 }),
  p([mark({ number: '5' }), t('Numbered from five')], 'numbered', { indent: 1 }),
  p([t('Six')], 'numbered', { indent: 1 }),
  p([t('An item on'), br, t('two lines')], 'item'),
  p([mark({ number: '7a', margin: 'm' }), t('Numbered by a label')], 'numbered'),
  p([t('A new list')], 'item', { new: true }),
  p([t('A point to tick')], 'todo'),
  p([t('Ticked, with '), t('words', { em: true })], 'todo', { done: true }),
  p([t('[ ] that is words in a point to tick')], 'todo', { indent: 1 }),
  p([t('[ ] that is words in a point')], 'item'),
  p([t('[X] ticked words')], 'todo', { indent: 1, done: true }),
  // Points of kinds of our own among the others, each with what stands before it.
  p([t('Sweep the deck')], 'own-chore', { done: true }),
  p([t('and the hold')], 'own-chore', { indent: 1 }),
  p([mark({ number: '3' }), t('Cast off')], 'own-step', { new: true }),
  p([t('Row'), br, t('all together')], 'own-step'),
  p([t('Rest')], 'numbered'),
  p([t('Iolcus')], 'own-place'),
  p([t('Where they set out.')], 'own-meaning'),
  p([t('And came home.')], 'gloss'),
  p([t('Colchis')], 'headword'),
  p([t('Where the fleece was.')], 'own-meaning'),
  p([t('print("hello")')], 'code'),
  p([t('    return x * 2')], 'code'),
  p([t('#+not a keyword in code')], 'code'),
  p([mark({ indent: 1 }), t('x ** 2  # {set} in')], 'code'),
  p([t('code with '), t('bold', { strong: true }), br, t('and two lines')], 'code'),
  p([], 'break'),
  p([t('A draft that goes into no document.')], 'draft'),
  p([t('And one of a kind of our own.')], 'own-reminder'),
  p([t('SELECT * FROM crew;')], 'own-query'),
  p([t('  -- the rowers')], 'own-query'),
  // Kinds that the design of the document alone says, by ids that differ in the size of a letter, or that a block of another sort has.
  p([t('To '), t('Medea', { kind: { name: 'k9fz', lang: 'el' } })], 'k9Fz'),
  p([t('  as it is, *all* of it')], 'k9fz'),
  p([t('Of a row')], 'row'),
];

/** Numberings with every setting there is, some of which name another, and two that have no name or the same. */
const numberings: Numbering[] = [
  { ...{ id: 'n-chapter', name: 'Chapter' }, numbers: 'places' },
  {
    ...{ id: 'n-verse', name: 'Verse', numbers: 'places', position: 'outer', form: 'a' },
    ...{ text: ' [%n] ', refers: '%{n-chapter}:%n of 100%% in %{gone}', begin: '1094a', step: -5 },
    ...{ again: { at: 'n-chapter' }, first: 'never', distance: 0, fromParagraph: true },
    look: { size: 0.8, colour: '#336699', strong: true, features: ['onum'] },
  },
  {
    ...{ id: 'n-lines', numbers: 'lines', every: 3, position: 'right', chosen: true },
    kinds: {
      'own-letter': true,
      quote: false,
      heading: true,
      table: true,
      'a kind that is gone': false,
    },
    ...{ empty: true, again: 'start', first: 'always' },
  },
  { id: 'n-lines2', numbers: 'lines', again: 'element' },
  {
    ...{ id: 'n "§', name: '§', numbers: 'passages' },
    ...{ position: 'above', text: 'Listing %n' },
  },
  { ...{ id: 'n-page', name: 'Lines', numbers: 'page-lines' }, again: 'page' },
];

/** What a text says of numberings: at places, of its lines, and where they are started and stopped, from a paragraph on and after it. */
const numbered: Block[] = [
  p([
    ...[
      place('n-chapter'),
      place('n-verse', { number: '16b' }),
      t('Un'),
      place('n-verse'),
      t('til '),
    ],
    ...[place('n-verse', { number: '*' }), t('here ', { em: true })],
    ...[place('n-verse', { shown: false }, { em: true }), t(' and', { em: true })],
    ...[t(' there '), place('n-page', { position: 'inner', number: 'left' })],
  ]),
  p([
    t('It ends in one '),
    place('n-verse', { again: true }),
    br,
    place('n-verse'),
    t('and begins'),
  ]),
  p(
    [
      mark({ numbers: { 'n-lines': { number: '312' }, 'n-lines2': { counted: false } } }),
      ...[t('Sing, '), place('n-verse'), t('goddess'), br],
      mark({ numbers: { 'n-lines': { joined: true, shown: true } }, margin: 'ia.', indent: 2 }),
      ...[t('the wrath'), br],
      mark({ numbers: { lines: { again: false, counted: true, shown: false, position: 'text' } } }),
      ...[t('of Achilles')],
    ],
    'line',
    { numberings: { 'n-lines': { from: true }, 'n-lines2': { from: false } } },
  ),
  p([t('A second stanza')], 'line', {
    numberings: { 'n-lines2': { from: true, after: false }, 'n-lines': { from: true } },
  }),
  p([t('A third')], 'line', {
    numberings: { 'n-verse': { from: true }, 'n-lines': { after: false } },
  }),
  p([t('So it goes')], 'quote', { numberings: { lines: { from: false, after: true } } }),
  p([t('and goes')], 'quote'),
  p([t('A list')], 'item', { numberings: { 'n "§': { from: true, after: false } } }),
  p([mark({ number: '5', numbers: { 'n-lines': { number: '7-9' } } }), t('of points')], 'numbered'),
  p([t('return x;')], 'code', { numberings: { 'n-lines': { from: true } } }),
  p([t('and more')], 'code', { numberings: { 'n-lines': { after: false } } }),
  p([t('and one')], 'code', { new: true, numberings: { 'n-lines': { from: true, after: false } } }),
  p([t('of these')], 'code'),
  p([], 'break', { numberings: { 'n-lines': { from: false } } }),
  p([t('Nurse')], 'speaker', { numberings: { 'n-lines': { from: true } } }),
  p([t('The mast')], 'caption', { numberings: { 'n-lines': { after: false } } }),
  {
    ...{ kind: 'table', id: 'numbered-table', width: 0 },
    rows: [
      [
        cell([p([place('n-verse', { number: 'a|b' }), t('In a table')])]),
        cell([p([t('and '), place('n-verse')])]),
      ],
      [
        cell([p([mark({ numbers: { 'n-lines': { number: '9' } } }), t('of lines')])]),
        cell([p([t('or not')], 'text', { numberings: { 'n-lines': { from: false } } })]),
      ],
    ],
  },
  {
    kind: 'parallel',
    left: [p([place('n-chapter', { number: '3' }), t('Μῆνιν ἄειδε')], 'line')],
    right: [
      p([mark({ numbers: { 'n-lines2': { number: '4-6' } } }), t('Sing')], 'line', {
        numberings: { 'n-lines2': { from: true } },
      }),
    ],
  },
  p([
    ...[t('See '), { kind: 'crossref', target: 'wrath', form: 'numbering', numbering: 'n-verse' }],
    ...[t(' and '), { kind: 'crossref', target: 'wrath', form: 'numbering', numbering: 'lines' }],
    ...([t('.')] satisfies Inline[]),
  ] as Inline[]),
];

const figureFull: Block = {
  kind: 'figure',
  id: 'hull',
  align: 'right',
  wrap: true,
  file: '3f9ac2',
  extension: 'png',
  name: 'hull drawing.png',
  alt: 'A drawing of a "hull"',
  width: 60,
};

const figurePlain: Block = {
  kind: 'figure',
  id: 'mast',
  file: 'd41d8c',
  extension: 'jpg',
  name: '',
  alt: '',
  width: 100,
};

const simpleTable: Block = {
  kind: 'table',
  id: 'crew',
  rows: [
    [cell([p([t('Rank')])], { header: true }), cell([p([t('Name')])], { header: true })],
    [cell([p([t('Helmsman')])]), cell([p([t('Tiphys')])])],
    [
      cell([p([t('Seer')])]),
      cell([p([t('Idmon'), { kind: 'footnote', content: [t('Who died.')] }])]),
    ],
    [cell([]), cell([p([t('Orpheus', { em: true })])], { align: 'center' })],
  ],
  width: 0,
};

const columnTable: Block = {
  kind: 'table',
  id: 'sides',
  rows: [
    [cell([p([t('Port')])], { header: true }), cell([p([t('left')])])],
    [cell([p([t('Starboard')])], { header: true }), cell([p([t('right')])])],
  ],
  align: 'left',
  wrap: false,
  width: 50,
};

const gridTable: Block = {
  kind: 'table',
  id: 'grid',
  rows: [
    [cell([p([t('Heading')])], { header: true }), cell([p([t('Heading')])], { header: true })],
    [
      cell([p([t('A cell of'), br, t('two lines')])]),
      cell([p([t('spans two rows')]), p([t('and holds two paragraphs')])], { rowspan: 2 }),
    ],
    [cell([p([t('another')], 'quote')])],
    [
      cell(
        [
          p([t('spans two columns')]),
          p([t('A list')], 'item'),
          p([t('in a cell')], 'item', { indent: 1 }),
        ],
        { colspan: 2 },
      ),
    ],
    [
      cell([p([t('a | bar')])], { align: 'right' }),
      cell([p([mark({ indent: 1 }), t('verse')], 'line')], { header: true }),
    ],
    [
      cell([
        p([t('Seen from the shore')]),
        { ...figurePlain, id: 'bow', width: 80 },
        p([t('The bow')], 'caption'),
      ]),
      cell([{ ...figurePlain, id: 'stern' }]),
    ],
  ],
  width: 80,
};

/** What a caption begins with, *Figure 3. *, of the kind of words that this has. */
const number = { kind: { name: 'caption-number', lang: '' } };
const counted = (words: string, id?: string): Inline[] => [
  t(`${words} `, number),
  { kind: 'field', says: 'count', ...(id ? { id } : {}), marks: number },
  t('.', number),
  t(' '),
];

const blocks: Block[] = [
  figureFull,
  p(
    [...counted('Figure', 'hull-count'), t('The hull of the '), t('Argo', { em: true })],
    'caption',
    { short: 'The hull: [one] of :two' },
  ),
  figurePlain,
  // Two that go with it, and one that begins with what looks like a sign.
  p([t('| The mast'), br, t('* seen from below')], 'caption'),
  p([t('Source: '), t('the harbour office', lang('en'))], 'caption'),
  { kind: 'equation', id: 'euler', tex: 'e^{i\\pi} + 1 = 0', align: 'center' },
  { kind: 'equation', id: '', tex: 'a^2 + b^2\n= c^2' },
  { kind: 'equation', id: 'sum', tex: '\\sum_{i=1}^n i\n= \\frac{n(n+1)}{2}' },
  { kind: 'equation', id: 'plain', tex: 'x = 1' },
  p([t('('), { kind: 'field', says: 'count' }, t(')')], 'caption'),
  p([t('The crew.')], 'text'),
  p([t('Drawn up in Iolcus')], 'table-caption'),
  p(
    [...counted('Table'), t('The crew by rank'), { kind: 'footnote', content: [t('As told.')] }],
    'table-caption',
  ),
  simpleTable,
  columnTable,
  p([...counted('Table'), t('A grid')], 'table-caption', { indent: 1, short: 'Grid ]: "two"' }),
  gridTable,
  p([t('A caption of nothing')], 'caption'),
  {
    kind: 'row',
    items: [
      figurePlain,
      p([t('The mast')], 'caption'),
      p([t('The crew')], 'table-caption'),
      { ...simpleTable, id: 'crew2' },
    ],
  },
  { kind: 'break', what: 'page' },
  { kind: 'break', what: 'column' },
  {
    kind: 'parallel',
    left: [p([t('Μῆνιν ἄειδε θεὰ', lang('grc'))], 'line'), p([t('Πηληϊάδεω Ἀχιλῆος')], 'line')],
    right: [p([t('Sing, goddess, the wrath')], 'line'), p([t('of Achilles')], 'text')],
  },
];

/** Every kind of paragraph and of words that the types which come with Glaukopis bring, as their files say it. */
const KINDS_OF_TYPES = Object.assign(
  {},
  ...Object.values(
    import.meta.glob<{ design?: { kinds?: Record<string, unknown> } }>(
      '/resources/templates/*.json',
      { import: 'default', eager: true },
    ),
  ).map(({ design }) => design?.kinds ?? {}),
) as Record<string, KindOfDesign>;

const template: Template = {
  id: 'play',
  name: 'A play',
  group: 'stage',
  description: 'A play in acts and scenes.\n* Not a headline',
  basedOn: 'plain',
  contents: [{ part: 'title-page' }, { part: 'body' }, { kind: 'act' }],
  kinds: ['act', 'scene'],
  passageKinds: ['speaker', 'direction'],
  requirements: {
    words: null,
    abstractWords: 200,
    keywords: 5,
    anonymous: false,
    note: '#+not a keyword',
  },
  outputs: [{ id: 'main', targets: ['pdf', 'docx'] }],
  elements: [
    { id: 'page-number', name: '@page-number', blocks: [p([{ kind: 'field', says: 'page' }])] },
    { id: 'note', name: 'A note', under: [{ id: '', name: 'Under it', blocks: [p([t('More')])] }] },
  ],
};

const element = (
  more: Partial<OrgElement> & Pick<OrgElement, 'id' | 'depth' | 'name'>,
): OrgElement => ({
  blocks: [],
  kind: null,
  status: null,
  when: null,
  printed: null,
  as: null,
  excluded: false,
  onlyInBoxes: false,
  ofType: false,
  given: null,
  newTextsIn: null,
  origin: null,
  pos: null,
  collapsed: false,
  document: {},
  timeline: null,
  ...more,
});

/** The project that uses everything. */
export function everything(): OrgProject {
  return {
    title: 'Medea',
    language: 'en-GB',
    elements: [
      element({
        id: 'project',
        depth: 0,
        name: [t('Medea')],
        blocks: [p([t('The preamble of the project.')])],
        document: {
          title: 'Medea',
          subtitle: 'A tragedy',
          contributors: [
            { name: 'Euripides', role: 'author' },
            {
              name: 'Ann Smith',
              affiliation: 'University of Oslo',
              email: 'ann@example.org',
              orcid: '0000-0001-2345-6789',
              role: 'author',
            },
            { name: 'Ben Hall', role: 'editor' },
            { name: 'Cleo Dale', affiliation: 'Bergen', role: 'translator' },
            { name: 'Ann Smith', role: 'translator' },
            { name: 'Dag Lie', affiliation: 'Oslo', role: 'illustrator' },
            { name: 'Eva Moe', role: 'other', called: 'Foreword by' },
          ],
          keywords: ['tragedy', 'the Argo'],
          date: '431 BC',
          template: 'play',
          style: 'apa',
          language: 'en-GB',
          identifiers: { isbn: '978-3-16-148410-0', doi: '10.1000/xyz 1' },
          anonymous: true,
          composition: {
            requirements: { words: 8000, keywords: null, anonymous: true },
          },
        },
        timeline: {
          axis: 'dates',
          unit: 'year',
          lanes: [{ kind: 'k-scene' }, { element: 'scene1', each: true }],
        },
        newTextsIn: 'kinds',
        heldType: {
          type: template,
          design: {
            ...{ pages: { text: { boxes: { head: null } } } },
            styles: { break: { sign: '* * *' }, text: { size: 11 } },
            kinds: {
              ...KINDS_OF_TYPES,
              quote: { name: 'Citation', printed: false },
              k9Fz: { name: 'Aside', printed: false },
              row: { name: 'Row', basedOn: 'k9Fz' },
            },
          },
        },
        pages: {
          design: {
            ...{ 'styles/text/size': 10.5, 'uses/#scene1': { page: 'opening' } },
            ...{ 'kinds/k9fz/name': 'Letter for letter', 'kinds/k9fz/asWritten': true },
          },
          within: { 'styles/text/size': { by: 1 } },
        },
      }),
      element({
        id: 'scene1',
        depth: 1,
        name: [
          t('The '),
          t('prologue', { em: true }),
          t(' of '),
          t('Medea', { smallcaps: true }),
          t('2', { sup: true }),
        ],
        blocks: verse,
        kind: 'k-scene',
        as: 'chapter',
        status: 'draft',
        when: {
          start: { at: '431 BC', approx: true, margin: '5 years' },
          end: { after: 'scene2' },
        },
        printed: null,
        excluded: true,
        origin: 'old1',
        pos: { x: 120, y: -40 },
        collapsed: true,
        document: {
          title: '',
          anonymous: false,
          contributors: [{ name: 'Smith; Jones / Co', role: 'translator' }],
          keywords: ['a; b'],
        },
        timeline: {},
      }),
      element({
        id: 'kinds',
        depth: 2,
        name: [t('Kinds')],
        blocks: kinds,
        kind: 'k-char',
        status: 'idea',
        onlyInBoxes: true,
        ofType: true,
        given: 'page-number',
      }),
      element({ id: 'blocks', depth: 2, name: [t('Blocks')], blocks, status: 'done' }),
      element({
        id: 'traps',
        depth: 1,
        name: [t('TODO Buy milk :work:')],
        blocks: trapBlocks(),
      }),
      element({ id: 'traps2', depth: 2, name: [t('[#A] * star :a:b:')] }),
      element({ id: 'traps3', depth: 2, name: [t('COMMENT this')] }),
      element({ id: 'empty', depth: 1, name: [] }),
      // Lines that begin where the one before ended, in verse and in prose.
      element({
        id: 'continued-lines',
        depth: 1,
        name: [t('Continued lines')],
        blocks: [
          p(
            [t('A line'), br, mark({ continues: true, indent: 1 }), t('and where it ended')],
            'line',
          ),
          p([mark({ continues: true }), t('A line of prose that begins where one ended')]),
        ],
      }),
      // What is said of a numbering before the element that has it, and one of a document type, which no element has.
      element({
        ...{ id: 'before', depth: 1, name: [t('Before')], numberingsOff: ['lines', 'n-lines'] },
        blocks: [p([place('n-verse'), t('Out of reach of the one it is of')])],
      }),
      element({
        ...{ id: 'numbered', depth: 1, name: [t('Numbered')], numberings, blocks: numbered },
      }),
      element({
        ...{ id: 'numbered-under', depth: 2, name: [t('Under it')], numberingsOff: ['n-verse'] },
        blocks: [p([place('n-chapter'), t('Reached')])],
      }),
      // A copy, which has a numbering with the id of the original’s, and another name.
      element({
        ...{ id: 'numbered-copy', depth: 1, name: [t('Copied')] },
        numberings: [{ id: 'n-verse', name: 'Line', numbers: 'places' }],
        blocks: [p([place('n-verse'), t('Counted by its own')])],
      }),
      // One that is typeset by itself, whose document has a kind that the whole lacks, and lacks one that the whole has.
      element({
        ...{ id: 'letter', depth: 1, name: [t('A letter')], document: { template: 'letter' } },
        pages: { design: { 'kinds/closing/name': 'Closing', 'kinds/closing/asWritten': true } },
      }),
      element({
        ...{ id: 'letter-under', depth: 2, name: [t('Its end')] },
        blocks: [
          p([t('Yours, *Jason*')], 'closing'),
          p([t('Not said '), t('here', { kind: { name: 'k9Fz', lang: '' } })], 'k9fz'),
        ],
      }),
    ],
    elementKinds: [
      {
        id: 'k-char',
        name: 'Character',
        colour: 'blue',
        template: 'Who they are.\n\nWhat they want.',
        begins: 'line',
        order: 'a0',
      },
      {
        id: 'k-scene',
        name: 'Scene',
        colour: 'green',
        template: '',
        order: 'a1',
      },
      { id: 'k-twin', name: 'Twin', colour: 'red', template: '', order: 'a2' },
      { id: 'k-twin2', name: 'Twin', colour: 'red', template: '', order: 'a3' },
    ],
    paragraphKinds: [
      {
        id: 'own-letter',
        name: 'Letter',
        family: 'paragraph',
        basedOn: 'quote',
        order: 'a0',
      },
      {
        id: 'own-ship',
        name: "Ship's name",
        family: 'words',
        basedOn: 'title',
        order: 'a1',
      },
      {
        id: 'own-log',
        name: "Ship's log",
        family: 'paragraph',
        basedOn: 'text',
        order: 'a2',
      },
      {
        id: 'own-numbered',
        name: 'Numbered',
        family: 'paragraph',
        basedOn: 'epigraph',
        order: 'a3',
      },
      {
        id: 'own-chant',
        name: 'Chant',
        family: 'paragraph',
        basedOn: 'line',
        order: 'a4',
      },
      ...(
        [
          ['own-chore', 'Chore', 'todo'],
          ['own-step', 'Step', 'numbered'],
          ['own-place', 'Place', 'headword'],
          ['own-meaning', 'Meaning', 'gloss'],
          ['own-reminder', 'Reminder', 'draft'],
          ['own-query', 'Query', 'code'],
        ] as const
      ).map(([id, name, basedOn], n) => ({
        ...{ id, name, family: 'paragraph' as const, basedOn, order: `a${'56789A'[n]}` },
      })),
    ],
    links: [
      { from: 'scene1', to: 'kinds', label: 'answers', arrow: 'to', colour: 'teal' },
      { from: 'scene1', to: 'blocks', label: '', arrow: 'both' },
      {
        from: 'kinds',
        to: 'scene1',
        label: 'a [bracketed] label\nin two lines, with a \\n and a \\ of its own',
        colour: 'plum',
      },
    ],
    comments: [
      {
        element: 'scene1',
        words: 'gods before men',
        resolved: true,
        notes: [
          { author: 'Robert', date: '2026-10-12', text: "Is this Nagy's phrase?" },
          { author: 'Anna Berg', date: '2026-10-13', text: 'Yes, Best of the Achaeans, p. 73.' },
        ],
      },
      {
        element: 'scene1',
        words: null,
        resolved: false,
        notes: [
          {
            author: 'Robert',
            date: '2026-10-12',
            text: 'A note on the scene,\n- on two lines\n:END:\n\\ and more (settled)',
          },
        ],
      },
      {
        element: 'kinds',
        words: 'say "this"',
        resolved: false,
        notes: [
          { author: 'Anna', date: '2026-10-14', text: '' },
          { author: 'Bob ] "B"', date: '', text: 'on "this": not words\n' },
          { author: 'Cy', date: '2026-10-15', text: ': a colon, (settled)\n- and a dash' },
        ],
      },
    ],
    references: [
      {
        id: 'r1',
        key: 'nagy1979',
        type: 'book',
        fields: {},
        names: {},
        modified: '',
        authors: 'Nagy',
        year: '1979',
        title: 'The Best of the Achaeans',
        container: '',
      },
      {
        id: 'r2',
        key: 'west2001',
        type: 'book',
        fields: {},
        names: {},
        modified: '',
        authors: 'West',
        year: '2001',
        title: 'Studies',
        container: '',
      },
    ],
  };
}
