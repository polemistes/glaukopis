/**
 * Every setting that can be said of what stands on the pages, once: how it is
 * said, in which unit, how far a step goes, and what it can be. What has it, and
 * in which group it stands there, is in `groups.ts`. What many things have in
 * common is here once, and so looks the same everywhere.
 *
 * A setting is called `adjust-` and its name with strokes between the words
 * (`adjust-line-spacing`), and may have other names that it is found by, those of
 * the trade, as `also` of the same message. What the core knows is in the
 * contract (`pagesKnown`), and a test holds that all of it is here.
 */

import type { DialOf, PartOfTable } from '../adjusting';
import { PT_PER } from '../adjusting';

export interface Setting {
  id: string;
  of: DialOf;
  /** What the core calls it, where that is another than its name here; several where one choice says several things. */
  names?: readonly string[];
  unit?: 'mm' | 'pt';
  step?: number;
  least?: number;
  most?: number;
  /** It may be nothing, and is then called this. */
  none?: string;
  /** A number that is nought is called this. */
  zero?: string;
  /** Less and more make another number of it ({@link Dial.steps}). */
  steps?: boolean;
  /** It is said in parts of the size of the letters, and shown as a length. */
  bySize?: boolean;
  /** What it can be, each with its message. */
  choices?: readonly (readonly [string, string])[];
  /** Of which parts of a table it can be said, where not of all. */
  at?: readonly PartOfTable[];
  /** It can be said at one place alone, and nowhere else; or nowhere at one place alone; or only of the whole document. */
  only?: 'here' | 'design' | 'whole';
  /** Of a box: it is of that on all its pages, and of no one of them ({@link Dial.ofAll}). */
  ofAll?: boolean;
  /** Of a box: it is of the text in it, and so of every box that this goes through ({@link Dial.ofText}). */
  ofText?: true;
}

const MM = PT_PER.mm;

// ---- what they are made of ----

type Rest = Omit<Setting, 'id' | 'of'>;
const length = (id: string, rest: Rest = {}): Setting => ({
  id,
  of: 'length',
  unit: 'mm',
  step: MM / 2,
  least: 0,
  ...rest,
});
/** A length that may be past where it is told from, and so below nought. */
const place = (id: string, rest: Rest = {}) => length(id, { step: MM, least: undefined, ...rest });
/** One that follows from something else where nothing is said of it. */
const own = (id: string, rest: Rest = {}) =>
  length(id, { none: 'adjust-as-the-rest', steps: true, ...rest });
const points = (id: string, rest: Rest = {}) => length(id, { unit: 'pt', step: 0.5, ...rest });
const share = (id: string, rest: Rest = {}): Setting => ({
  id,
  of: 'share',
  step: 0.05,
  least: 0,
  steps: true,
  ...rest,
});
const count = (id: string, rest: Rest = {}): Setting => ({
  id,
  of: 'count',
  step: 1,
  least: 0,
  steps: true,
  ...rest,
});
const on = (id: string, rest: Rest = {}): Setting => ({ id, of: 'switch', ...rest });
const choice = (id: string, choices: Setting['choices'], rest: Rest = {}): Setting => ({
  id,
  of: 'choice',
  choices,
  ...rest,
});
const colour = (id: string, rest: Rest = {}): Setting => ({ id, of: 'colour', ...rest });
const of = (kind: DialOf, id: string, rest: Rest = {}): Setting => ({ id, of: kind, ...rest });

const SIDES = [
  ['start', 'adjust-start'],
  ['middle', 'adjust-middle'],
  ['end', 'adjust-end'],
] as const;
/** How lines stand between the sides; the last line of a paragraph as any that is not filled out. */
const JUSTIFIED = [...SIDES, ['justified', 'adjust-justified']] as const;
const ALIGNED = [...JUSTIFIED, ['outer', 'adjust-align-outer']] as const;
/** Where something stands that has room over: at the top, in the middle, at the foot. */
const STANDS = [
  ['start', 'adjust-at-top'],
  ['middle', 'adjust-middle'],
  ['end', 'adjust-at-foot'],
] as const;
const BEGINS = [
  ['text', 'adjust-begins-text'],
  ['column', 'adjust-begins-column'],
  ['page', 'adjust-begins-page'],
  ['right', 'adjust-begins-right'],
  ['left', 'adjust-begins-left'],
] as const;

/** At which side a page or the spine is. */
const AT_LEFT = [
  ['left', 'adjust-left'],
  ['right', 'adjust-right'],
] as const;

const NONE = 'adjust-none';

/** What a line has at one end. */
const HEADS = [
  ['none', NONE],
  ['arrow', 'adjust-arrow-arrow'],
  ['triangle', 'adjust-arrow-triangle'],
  ['dot', 'adjust-arrow-dot'],
] as const;

// ---- of letters ----

const LETTERS = [
  of('font', 'font'),
  points('size', { least: 1 }),
  of('weight', 'weight'),
  on('italic'),
  share('width', { names: ['width'], least: 0.5, most: 2 }),
  colour('colour'),
  colour('behind', { none: NONE }),
  choice('caps', [
    ['none', 'adjust-caps-none'],
    ['small', 'adjust-caps-small'],
    ['upper', 'adjust-caps-upper'],
  ]),
  choice('figures', [
    ['font', 'adjust-figures-font'],
    ['lining', 'adjust-figures-lining'],
    ['oldstyle', 'adjust-figures-oldstyle'],
  ]),
  on('tabular'),
  on('ligatures'),
  on('rareLigatures'),
  on('oldLigatures'),
  on('kerning'),
  of('forms', 'forms'),
  share('tracking', { step: 0.005, least: -0.2, most: 2 }),
  share('raise', { least: -2, most: 2 }),
  on('underline'),
  on('strike'),
  of('language', 'language', { none: 'adjust-as-the-document' }),
] as const;

// ---- of a paragraph ----

const PARAGRAPH = [
  // The style that a style is based on, and has all of where it says nothing of its own: the styles there are are found when it is chosen.
  choice('based', [], { only: 'design' }),
  points('lineSpacing', { least: 1 }),
  choice('align', ALIGNED),
  choice('lastLine', JUSTIFIED),
  // The least, the best and the widest; of letters how much nearer and further they may come.
  of('limits', 'wordSpacing', { names: ['spaceMin', 'spaceBest', 'spaceMax'], least: 0, most: 5 }),
  of('limits', 'letterSpacing', { names: ['letterMin', 'letterMax'], least: -0.2, most: 0.2 }),
  share('hang', { step: 0.25, most: 1 }),
  length('shortestLast', { bySize: true, step: MM }),

  on('hyphenate'),
  count('hyphenShortest', { least: 2 }),
  count('hyphenBefore', { least: 1 }),
  count('hyphenAfter', { least: 1 }),
  count('hyphensInRow', { zero: 'adjust-any-number' }),
  on('hyphenCapitals'),
  on('hyphenLast'),
  share('hyphenCost', { step: 0.25 }),

  length('indentFirst', { least: undefined }),
  on('indentAlways'),
  length('indentStart', { step: MM }),
  length('indentEnd', { step: MM }),
  length('indentHanging'),
  length('indentStep', { step: MM }),
  on('linesApart'),

  length('before'),
  length('after'),
  own('between'),
  on('across'),
  on('grid'),

  count('widows', { least: 1 }),
  count('orphans', { least: 1 }),
  count('endLines', { least: 1 }),
  on('together'),
  on('withNext'),
  on('withBefore'),
  choice('partedAt', [
    ['line', 'adjust-parted-at-line'],
    ['sentence', 'adjust-parted-at-sentence'],
  ]),
  choice('begins', BEGINS),
  // So many lines more than the paragraph would have, or fewer, as far as its spaces and letters may give: of one place alone.
  count('moreLines', { least: -3, most: 3, zero: 'adjust-as-it-is', only: 'here' }),

  count('dropLines', { zero: NONE, most: 12 }),
  count('dropLetters', { least: 1, most: 12 }),
  points('dropGap'),
  of('font', 'dropFont', { none: 'adjust-as-the-text' }),
  colour('dropColour', { none: 'adjust-as-the-text' }),
  count('leadWords', { zero: NONE }),

  points('signRoom'),
  on('signApart'),
  on('signOver'),
  on('signFirst'),
  // What stands about its words, which is said of all of a kind.
  of('about', 'signBefore', { only: 'design' }),
  of('about', 'signAfter', { only: 'design' }),
  of('tabs', 'tabs'),

  on('runIn'),
  length('runRoom'),
  of('words', 'short', { only: 'here' }),
  of('fields', 'entry'),
  // Words that the program puts at a break between pages within the paragraph, and the style they are set in.
  of('words', 'breakUnder'),
  of('words', 'breakOver'),
  of('words', 'breakStyle'),
  // Of words alone.
  of('words', 'divided', { only: 'here' }),
] as const;

// ---- the ground and what is about it ----

const edge = (id: string, side: string): Setting => ({
  id,
  of: 'edge',
  names: [`borderWidth${side}`, `border${side}`],
  step: 0.25,
  least: 0.05,
});

const GROUND = [
  colour('ground', { none: NONE }),
  colour('border', { none: NONE }),
  points('borderWidth', { step: 0.25, least: 0.05 }),
  of('sides', 'borderSides'),
  of('dash', 'borderDash'),
  // What stands at the ends of a line that was drawn.
  choice('arrowStart', HEADS),
  choice('arrowEnd', HEADS),
  // The line at one side by itself, where it is to be another than that of all.
  edge('borderAtTop', 'Top'),
  edge('borderAtBottom', 'Bottom'),
  edge('borderAtStart', 'Start'),
  edge('borderAtEnd', 'End'),
  length('corners'),
  length('inset'),
  own('insetTop'),
  own('insetBottom'),
  own('insetStart'),
  own('insetEnd'),
] as const;

// ---- what goes round it ----

const ROUND = [
  choice('around', [
    ['none', 'adjust-around-none'],
    ['square', 'adjust-around-square'],
    ['shape', 'adjust-around-shape'],
  ]),
  length('away'),
  of('shape', 'shape'),
  { id: 'turn', of: 'degrees', step: 1, least: -360, most: 360 } as Setting,
] as const;

// ---- a picture, a table and what is in it, a formula ----

const HUNG = [
  length('hungWidth', { names: ['width'], step: 5 * MM, least: 1 }),
  length('hungHeight', {
    names: ['height'],
    step: 5 * MM,
    least: 1,
    none: 'adjust-as-it-is',
    steps: true,
  }),
  share('wide', { least: 0.05, most: 1, none: 'adjust-as-it-is' }),
  choice('stands', SIDES, { names: ['align'] }),
  share('showX', { most: 1 }),
  share('showY', { most: 1 }),
  share('enlarged', { least: 1, most: 20, step: 0.1 }),
  choice('tone', [
    ['own', 'adjust-tone-own'],
    ['grey', 'adjust-tone-grey'],
    ['ink', 'adjust-tone-ink'],
  ]),
  colour('ink'),
  share('opacity', { most: 1, step: 0.1 }),
  // A colour of it that is seen through, picked in the image, and how near to that another goes with it.
  colour('transparent', { none: NONE }),
  share('tolerance', { most: 1 }),
  choice('captionAt', [
    ['under', 'adjust-caption-under'],
    ['over', 'adjust-caption-over'],
    ['beside', 'adjust-caption-beside'],
    ['on', 'adjust-caption-on'],
  ]),
  length('captionRoom'),
  length('apart'),
  on('putOff'),
  on('sideways'),
  // Made smaller to the room where it stands, of an image and a formula.
  on('fits'),
] as const;

const TABLE = [
  on('stretch'),
  of('sides', 'lines'),
  points('lineWidth', { step: 0.1 }),
  points('outerWidth', { step: 0.1 }),
  colour('lineColour'),
  length('cellRoom', { step: MM / 4 }),
  length('cellSides', { step: MM / 4 }),
  choice('cellStands', STANDS),
  colour('headGround', { none: NONE }),
  colour('otherGround', { none: NONE }),
  on('headAgain'),
] as const;

const CELL = [
  length('columnWidth', { step: MM, least: 2, at: ['column'] }),
  length('rowHeight', {
    names: ['height'],
    step: MM,
    least: 1,
    at: ['row'],
    none: 'adjust-as-it-is',
    steps: true,
  }),
  choice('standsInCell', STANDS, { names: ['stands'] }),
  choice('point', [
    ['', NONE],
    ['.', 'adjust-point-point'],
    [',', 'adjust-point-comma'],
  ]),
] as const;

// ---- a page, and a box on it ----

const PAGE = [
  length('pageWidth', { names: ['width'], step: MM, least: 10 }),
  length('pageHeight', { names: ['height'], step: MM, least: 10 }),
  length('inner', { step: MM }),
  length('outer', { step: MM }),
  length('top', { step: MM }),
  length('foot', { step: MM }),
  on('lying', { names: ['width', 'height'] }),
  length('past'),
  points('lineOfGrid', { names: ['grid'], least: 1, none: NONE, steps: true }),
  on('facingEven', { names: ['even'] }),
  of('panels', 'panels'),
  length('fold', { step: MM, none: 'adjust-as-outer', steps: true }),
] as const;

const BOX = [
  length('boxWidth', { names: ['width'], step: MM, least: 0.1, none: 'adjust-as-it-is' }),
  length('boxHeight', { names: ['height'], step: MM, least: 0.1, none: 'adjust-as-it-is' }),
  choice('from', [
    ['margins', 'adjust-from-margins'],
    ['page', 'adjust-from-page'],
  ]),
  place('fromInner', { names: ['inner'], none: NONE, steps: true }),
  place('fromOuter', { names: ['outer'], none: NONE, steps: true }),
  place('fromTop', { names: ['top'], none: NONE, steps: true }),
  place('fromFoot', { names: ['foot'], none: NONE, steps: true }),
  share('boxMost', { names: ['most'], least: 0.1, most: 1 }),
  count('order', { least: -99, most: 99 }),
  count('panel', { most: 12, zero: 'adjust-panel-whole' }),
  count('textOrder', { least: 1, most: 99, none: 'adjust-text-order-as-drawn' }),
  choice('by', [
    ['page', 'adjust-by-page'],
    ['line', 'adjust-by-line'],
  ]),
  choice('fit', [
    ['fill', 'adjust-fit-fill'],
    ['whole', 'adjust-fit-whole'],
  ]),
  choice('standsInBox', STANDS, { names: ['stands'] }),
  on('empty'),
  on('anew', { ofAll: true, ofText: true }),
  // Its text goes on on the next page that has it, or is the same there.
  choice(
    'same',
    [
      ['on', 'adjust-same-goes-on'],
      ['same', 'adjust-same-same'],
    ],
    { ofAll: true },
  ),
  on('heading', { ofAll: true, ofText: true }),
  on('asContent'),
  on('continuedOn'),
  // What that line says, where there is one.
  of('fields', 'continuedOnSays'),
  on('continuedFrom'),
  of('fields', 'continuedFromSays'),
  share('shrink', { least: 0.05, most: 1 }),
  length('boxAway', { names: ['away'], none: 'adjust-away-none', steps: true }),
  of('words', 'textStyle', { none: 'adjust-text-style-as-document' }),
  // On which of two pages that face each other, and how it stands on them.
  choice(
    'onFacing',
    [
      ['mirrored', 'adjust-facing-mirrored'],
      ['same', 'adjust-facing-same'],
      ['left', 'adjust-facing-left'],
      ['right', 'adjust-facing-right'],
    ],
    { only: 'design' },
  ),
] as const;

/** The columns of a box, and of the text of a page, which is in a box too. */
const COLUMNS = [
  count('columns', { least: 1, most: 12 }),
  of('widths', 'widths'),
  length('gap'),
  points('gapLine', { step: 0.1 }),
  on('even'),
] as const;

// ---- what is said of the design itself ----

/** Of the whole document or of nothing, since what they are of goes on through all of it. */
const WHOLE = [
  choice(
    'notesAt',
    [
      ['foot', 'adjust-notes-foot'],
      ['margin', 'adjust-notes-margin'],
      ['end', 'adjust-notes-end'],
    ],
    { names: ['notes/at', 'boxes/notes'] },
  ),
  choice('notesEnds', [], { names: ['notes/ends'] }),
  choice('notesAgain', [], { names: ['notes/again'] }),
  of('words', 'notesTitle', { names: ['notes/title'] }),
  // One of the numberings of the document, by its id: those there are are found when it is chosen.
  choice('notesCalledBy', [], { names: ['notes/calledBy'], none: 'adjust-notes-called-numbers' }),
  on('notesTogether', { names: ['notes/together'] }),
  length('notesBefore', { names: ['notes/before'] }),
  length('notesLine', { names: ['notes/line'], step: 5 * MM }),
  points('notesLineWidth', { names: ['notes/lineWidth'], step: 0.1 }),
  colour('notesLineColour', { names: ['notes/lineColour'] }),
  length('notesAfter', { names: ['notes/after'] }),
  share('notesMost', { names: ['notes/most'], least: 0.1, most: 1 }),
  count('spinePages', { names: ['spine/pages'], step: 2 }),
  count('spinePaper', { names: ['spine/paper'], least: 1, step: 5 }),
  length('spineThickness', {
    names: ['spine/thickness'],
    step: MM / 100,
    none: 'adjust-by-the-paper',
    steps: true,
  }),
  length('spineWidth', { names: ['spine/width'], none: 'adjust-by-the-pages', steps: true }),
  on('single'),
  choice('firstLeft', AT_LEFT, { only: 'whole' }),
  // The first page is as far into the first two as before when the book is bound at the other side.
  choice('boundRight', AT_LEFT, { names: ['boundRight', 'firstLeft'], only: 'whole' }),
  of('colours', 'colours'),
  of('fonts', 'fonts'),
] as const;

const DESIGN = [
  // Whether a contents has each level and other part: a switch for each, made of this one (`groups.ts`).
  on('contentsHas', { names: ['contents/has'] }),
  choice(
    'contentsLists',
    [
      ['names', 'adjust-contents-names'],
      ['words', 'adjust-contents-words'],
      ['both', 'adjust-contents-both'],
    ],
    { names: ['contents/lists'] },
  ),
  choice(
    'contentsOrder',
    [
      ['document', 'adjust-contents-document'],
      ['alphabet', 'adjust-contents-alphabet'],
    ],
    { names: ['contents/order'] },
  ),
  // One level or other part of the document, by its id: those the document has are found when it is chosen.
  choice('contentsOf', [], { names: ['contents/of'], none: 'adjust-contents-all' }),
  of('words', 'contentsLabel', { names: ['contents/label'] }),
  choice(
    'contentsAuthors',
    [
      ['before', 'adjust-contents-authors-before'],
      ['after', 'adjust-contents-authors-after'],
      ['under', 'adjust-authors-under'],
      ['nowhere', 'adjust-authors-nowhere'],
    ],
    { names: ['contents/authors'] },
  ),
  of('words', 'contentsBetween', { names: ['contents/between'] }),
] as const;

/** What a caption of an image, a table and an equation begins with, which what is added gets (`document/captions.ts`). */
const CAPTIONS = [
  of('begins', 'captionFigure', { names: ['captions/figure'] }),
  of('begins', 'captionTable', { names: ['captions/table'] }),
  of('begins', 'captionEquation', { names: ['captions/equation'] }),
] as const;

/** Which pages an element has, or the document. */
const USES = [
  choice('usesPage', [], { names: ['uses/page'] }),
  of('designs', 'usesThen', { names: ['uses/then'] }),
  // Where nothing is said of it, it begins where it comes, as the core tells it.
  choice('usesBegins', BEGINS, { names: ['uses/begins'] }),
  on('named', { names: ['parts/named'], only: 'design' }),
  // How the number of a level stands to the name, in the words of the panel of levels; of one alone it is said by hand of its name.
  choice(
    'setTogether',
    [
      ['before', 'levels-together-before'],
      ['over', 'levels-together-over'],
      ['under', 'levels-together-under'],
      ['apart', 'levels-together-apart'],
    ],
    { names: ['parts/together'] },
  ),
  choice(
    'authors',
    [
      ['under', 'adjust-authors-under'],
      ['over', 'adjust-authors-over'],
      ['nowhere', 'adjust-authors-nowhere'],
    ],
    { names: ['parts/authors'], only: 'design' },
  ),
] as const;

const ALL: readonly Setting[] = [
  ...LETTERS,
  ...PARAGRAPH,
  ...GROUND,
  ...ROUND,
  ...HUNG,
  ...TABLE,
  ...CELL,
  ...PAGE,
  ...BOX,
  ...COLUMNS,
  ...WHOLE.map((one): Setting => ({ ...one, only: 'whole' })),
  ...DESIGN,
  ...CAPTIONS.map((one): Setting => ({ ...one, only: 'whole' })),
  ...USES,
  // How it is numbered or which sign it has.
  { id: 'number', of: 'number', names: ['numbered', 'sign'] },
  // The size of a page by its name, and which way it stands.
  { id: 'paper', of: 'choice', names: ['width', 'height'] },
  // Of a line, of the space between two words.
  { id: 'spaces', of: 'spaces', names: ['spaces', 'whole'] },
  length('over', { names: ['before'], only: 'here' }),
  length('space', { names: ['width'], unit: 'pt', step: 0.25, only: 'here' }),
];

/** Every setting by its name. */
export const SETTINGS: Readonly<Record<string, Setting>> = Object.fromEntries(
  ALL.map((setting) => [setting.id, setting]),
);

/** What the core calls a setting. */
export const namesOf = ({ id, names }: Setting): readonly string[] => names ?? [id];
