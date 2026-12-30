/**
 * Everything that can be said of what is taken of the pages, in groups: what
 * is asked for most stands first, open; the rest in groups that each say in
 * a word or two what they are set to, and stay closed until they are wanted.
 * Which settings there are is in `settings.ts`; here is what has which, and what
 * each comes to as a dial (`adjusting.ts`), by which it is said as anything is.
 */

import type { AllTold, FontSaid, MapBox, Margin, PageOf } from '$lib/api/pages';
import {
  captionRead,
  wordsOfFields,
  wordsWithFields,
  type CaptionSaid,
} from '$lib/document/captions';
import type { Inline } from '$lib/api/text';
import { asStep, fromStep } from '$lib/project/model/design-paths';
import { kindsAt } from '$lib/project/model/document-kinds';
import { CAPTION_NUMBER, captionSide, isOfWords, isThere } from '$lib/project/model/families';
import { kindName } from '$lib/editor/base/kinds';
import { has, languageName, t, term, TEXT_LANGUAGES } from '$lib/i18n';
import {
  asSaid,
  boxesOf,
  LEAST,
  lookOf,
  numberForms,
  numberingOf,
  pathsOf,
  placesOf,
  PT_PER,
  rounded,
  type Choice,
  type Dial,
  type Taken,
} from '../adjusting';
import { designName, kebab } from '../names';
import {
  hundredths,
  kindOfStyle,
  kindsHere,
  lengthTold,
  mmBoth,
  pageName,
  type About,
} from '../told';
import { styleName, textStylesOf } from '../boxes/contained';
import { columnOf } from '../dragging';
import { isHigh, roomOf } from '../drawn-boxes';
import { sidesOf } from '../moving/sizing';
import { nameTold } from '$lib/fonts/design-names';
import { familyOf } from '$lib/fonts/said';
import { colourTold } from '../fields/colours';
import { countOf } from '../fields/fields-text';
import { designOf, withDesign, type InRow } from '../fields/in-row';
import { panelsOf } from '../fields/panels';
import { edgeOf, edgeSaid, type Edge, type EdgeSaid } from '../fields/sides';
import { isList, levelsAt } from '$lib/document/levels';
import { inLanguage } from '$lib/document/words';
import { numbersOfTexts } from '$lib/numberings/counted.svelte';
import { namesOf as namesOfNumberings } from '$lib/numberings/names';
import { rasterOf } from '../images/raster';
import { isOpen } from '../shapes/runs';
import { isPictureBox, stepOf, type Way } from '../ways';
import { namesOf, SETTINGS, type Setting } from './settings';

export interface Group {
  /** What it is told from the others by; nothing of the first, which has no name and is always open. */
  id: string;
  name: string;
  dials: Dial[];
  /** What it is set to, in a word or two. */
  told: string;
}

/** What something is, as far as what can be said of it goes. */
export type Kind =
  | 'paragraph'
  | 'heading'
  | 'entry'
  | 'note'
  | 'word'
  | 'line'
  | 'space'
  | 'picture'
  | 'boxed-picture'
  | 'table'
  | 'cell'
  | 'formula'
  | 'text-box'
  | 'picture-box'
  | 'drawn-line'
  | 'box'
  | 'page'
  | 'element'
  | 'document';

/** A group and what is in it; the first of a thing has no name. */
type In = readonly [group: string, ...settings: string[]];

const LETTERS =
  'weight italic width colour behind caps figures tabular ligatures rareLigatures oldLigatures kerning forms tracking raise underline strike';
const SETS = {
  letters: LETTERS,
  justification: 'align lastLine wordSpacing letterSpacing shortestLast hang',
  hyphenation:
    'hyphenate hyphenShortest hyphenBefore hyphenAfter hyphensInRow hyphenCapitals hyphenLast hyphenCost',
  indents: 'indentFirst indentAlways indentStart indentEnd indentHanging indentStep linesApart',
  room: 'before after between',
  keep: 'widows orphans endLines together withNext withBefore partedAt begins moreLines breakUnder breakOver breakStyle',
  place: 'across grid',
  initial: 'dropLines dropLetters dropGap dropFont dropColour leadWords',
  ground:
    'ground border borderWidth borderSides borderDash borderAtTop borderAtBottom borderAtStart borderAtEnd corners',
  inside: 'inset insetTop insetBottom insetStart insetEnd',
  signs: 'number setTogether signRoom signApart signOver signBefore signAfter',
  tabs: 'tabs',
  language: 'language',
  notes:
    'notesAt notesEnds notesAgain notesTitle notesCalledBy notesTogether notesBefore notesLine notesLineWidth notesLineColour notesAfter notesMost',
  contents:
    'contentsHas contentsLists contentsOrder contentsOf contentsLabel contentsAuthors contentsBetween',
  columns: 'columns widths gap gapLine even',
  caption: 'captionAt captionRoom',
} as const;

const set = (group: keyof typeof SETS, name: string = group): In => [
  name,
  ...SETS[group].split(' '),
];
const group = (name: string, settings: string): In => [name, ...settings.split(' ')];

/** A ground with the room that it has inside it, of what has no group of its own for that. */
const GROUND_INSIDE = group('ground', `${SETS.ground} ${SETS.inside}`);
/** The same of what is cut to a shape, which its corners stand with. */
const GROUND_CUT = group('ground', `${SETS.ground.replace(' corners', '')} ${SETS.inside}`);

/** The setting of a box that stands with *Applies to* in the panel, over all others (`panel/Panel.svelte`): on which of two pages that face each other that is. */
export const WITH_APPLIES = 'onFacing';
const UNDER_APPLIES = group('', WITH_APPLIES);

/** What a paragraph has, of whatever kind, after what it has first. */
const TEXT: readonly In[] = [
  set('letters'),
  set('justification'),
  set('hyphenation'),
  set('indents'),
  set('room'),
  set('keep'),
  set('place'),
  set('initial'),
  GROUND_INSIDE,
  set('signs'),
  set('tabs'),
  set('language'),
];
const FIRST = 'font size lineSpacing align';

export const GROUPS: Readonly<Record<Kind, readonly In[]>> = {
  paragraph: [
    group('', `${FIRST} indentFirst before after based`),
    // The next can go on on its line, as what a speaker says does on that of the name.
    ...TEXT.map((one) => (one[0] === 'place' ? ([...one, 'runIn', 'runRoom'] as const) : one)),
  ],
  heading: [
    group('', `${FIRST} before after number setTogether based`),
    group('name', 'named authors short runIn runRoom'),
    // Where an element begins is said of that, or of its level, and never of how its name looks.
    ...TEXT.map((one) =>
      one[0] === 'keep' ? group('keep', SETS.keep.replace('begins', 'usesBegins')) : one,
    ),
  ],
  entry: [
    group('', `${FIRST} before after based`),
    group('entry', `entry ${SETS.contents}`),
    ...TEXT,
  ],
  note: [group('', `${FIRST} before after`), set('notes'), ...TEXT],
  word: [
    group('', 'font size weight italic colour signBefore signAfter'),
    set('letters'),
    group('whole', 'hyphenate divided together withNext'),
    set('language'),
  ],
  line: [group('', 'spaces over')],
  space: [group('', 'space')],
  picture: [
    group('', 'hungWidth stands around away captionAt fits'),
    group('sizes', 'hungWidth wide hungHeight'),
    group('shown', 'showX showY enlarged shape corners turn'),
    group('tones', 'tone ink opacity transparent tolerance'),
    set('caption'),
    group('room', 'before after apart'),
    group('place', 'across putOff sideways'),
    GROUND_CUT,
  ],
  'boxed-picture': [
    group('', 'showX showY enlarged'),
    group('tones', 'tone ink opacity transparent tolerance'),
  ],
  table: [
    group('', 'hungWidth stands around away lines fits'),
    group('sizes', 'hungWidth wide stretch'),
    group('ruled', 'lines lineWidth outerWidth lineColour'),
    group('cells', 'cellRoom cellSides cellStands headGround otherGround'),
    group('keep', 'together headAgain putOff'),
    set('caption'),
    group('room', 'before after apart'),
    group('place', 'across sideways'),
    GROUND_INSIDE,
  ],
  cell: [
    group('', 'columnWidth rowHeight align standsInCell ground'),
    group('letters', `font size ${LETTERS}`),
    group('ground', `${SETS.ground.replace('ground ', '')} ${SETS.inside}`),
    group('point', 'point'),
  ],
  formula: [
    group('', 'size stands captionAt signFirst captionRoom fits'),
    group('letters', 'colour'),
    group('room', 'before after'),
    group('place', 'across grid'),
  ],
  'text-box': [
    UNDER_APPLIES,
    group('', 'continuedOn continuedOnSays continuedFrom continuedFromSays'),
    group('', 'boxWidth boxHeight around boxAway columns standsInBox textOrder shrink textStyle'),
    group('places', 'from panel fromInner fromOuter fromTop fromFoot boxMost order turn'),
    set('columns'),
    group('inside', `${SETS.inside} empty`),
    set('ground'),
  ],
  'picture-box': [
    UNDER_APPLIES,
    group('', 'boxWidth boxHeight around boxAway fit shrink'),
    group('places', 'from panel fromInner fromOuter fromTop fromFoot order turn empty'),
    group('shapes', 'shape corners'),
    GROUND_CUT,
  ],
  box: [
    UNDER_APPLIES,
    group('', 'same continuedOn continuedOnSays continuedFrom continuedFromSays heading anew'),
    group('', 'boxWidth boxHeight around boxAway asContent standsInBox shrink textStyle'),
    group(
      'places',
      'from panel fromInner fromOuter fromTop fromFoot boxMost order textOrder turn by',
    ),
    group('inside', `${SETS.inside} empty`),
    set('columns'),
    group('shapes', 'shape corners'),
    group('ground', SETS.ground.replace(' corners', '')),
  ],
  // A shape that is open: nothing stands in it, and it has no ground.
  'drawn-line': [
    UNDER_APPLIES,
    group('', 'border borderWidth borderDash arrowStart arrowEnd'),
    group('', 'boxWidth boxHeight around boxAway'),
    group('places', 'from panel fromInner fromOuter fromTop fromFoot order turn'),
  ],
  page: [
    group('', 'paper lying pageWidth pageHeight inner outer top foot single'),
    group('sizes', 'pageWidth pageHeight past'),
    set('columns'),
    group('folds', 'panels fold'),
    group('grid', 'lineOfGrid facingEven'),
    group('ground', 'ground'),
  ],
  element: [
    group('', 'number setTogether named authors'),
    group('pages', 'usesPage usesThen usesBegins'),
  ],
  document: [
    group('', 'colours'),
    group('fonts', 'fonts'),
    group(
      'pages',
      'paper lying pageWidth pageHeight inner outer top foot single firstLeft boundRight usesPage usesThen',
    ),
    set('notes'),
    set('contents'),
    group('captions', 'captionFigure captionTable captionEquation'),
    group('spine', 'spinePages spinePaper spineThickness spineWidth'),
  ],
};

/** What each look of a level is, as far as what can be said of it goes. */
const LEVEL_KINDS: Readonly<Record<NonNullable<Way['level']>['look'], Kind>> = {
  number: 'heading',
  name: 'heading',
  after: 'paragraph',
  text: 'paragraph',
  entry: 'entry',
};

/** What the program makes that is an entry with the number of a page. */
const ENTRIES = /^(contents|list-of-figures|list-of-tables)(-|$)/;

/** What is taken, as far as what can be said of it goes. */
export function kindOf({ way, there }: Taken): Kind {
  const step = stepOf(way);
  if (step === 'kind') {
    if (way.kind?.family === 'words') return 'word';
    return ENTRIES.test(way.kind!.id) ? 'entry' : 'paragraph';
  }
  if (step === 'level') return LEVEL_KINDS[way.level?.look ?? 'name'];
  if (step === 'sign') return 'word';
  if (step === 'box') return boxKind(there?.box);
  if (step !== 'thing') return step;
  const { kind, style, place } = way.thing!;
  if (kind === 'picture') return isPictureBox(there?.box) ? 'boxed-picture' : 'picture';
  if (kind === 'formula' || kind === 'note') return kind;
  if (place.steps.length === 1 && place.steps[0] === 'name') return 'heading';
  return ENTRIES.test(style) ? 'entry' : 'paragraph';
}
const boxKind = (box: MapBox | undefined): Kind =>
  box?.carries === 'text'
    ? 'text-box'
    : isPictureBox(box) || box?.waits === 'image'
      ? 'picture-box'
      : isOpen(box?.shape)
        ? 'drawn-line'
        : 'box';

// ---- a setting as a dial ----

/** The message with the name of a setting: that which it has of a thing of some kind, or else of any. */
function messageOf(id: string, kind?: Kind): string {
  const own = `adjust-${kind}-${kebab(id)}`;
  return kind && has(own) ? own : `adjust-${kebab(id)}`;
}
/** What a setting is called. */
export const settingName = (id: string, kind?: Kind) => t(messageOf(id, kind));

/** Where the settings of the columns of a page are, which are those of the box of its text. */
const OF_COLUMNS = 'boxes/text/';
/** What a page has of its size and its margins, which is said of all pages of the document too. */
const OF_ALL_PAGES = new Set('paper lying pageWidth pageHeight inner outer top foot'.split(' '));
/** What is said of the whole document though a page is taken. */
const OF_WHOLE = ['single'];
const IN_COLUMNS = new Set(SETS.columns.split(' '));

/** The usual sizes of pages, in millimetres. */
const PAPERS: readonly (readonly [string, number, number])[] = [
  ['A3', 297, 420],
  ['A4', 210, 297],
  ['A5', 148, 210],
  ['A6', 105, 148],
  ['B5', 176, 250],
  ['Letter', 215.9, 279.4],
  ['Legal', 215.9, 355.6],
  ['6 × 9 in', 152.4, 228.6],
  ['5.5 × 8.5 in', 139.7, 215.9],
  ['5 × 8 in', 127, 203.2],
];
const NEAR = 0.5;
const paperOf = (width: number, height: number): string =>
  PAPERS.find(
    ([, w, h]) =>
      Math.abs(w * PT_PER.mm - Math.min(width, height)) < NEAR &&
      Math.abs(h * PT_PER.mm - Math.max(width, height)) < NEAR,
  )?.[0] ?? '';

/** Words in which `@` and a name is the word that the document has for that. */
const wordOf = (words: string, { project, at }: Pick<About, 'project' | 'at'>): string =>
  inLanguage(words, project.documentOf(at).settings.language);

/** The levels of the document as the core tells them, each by its id with what it is called (`document/levels.ts`). */
export function divisionsOf({ project, at }: About, whole: AllTold | null | undefined): Choice[] {
  const ids = Array.isArray(whole?.look.levels) ? (whole.look.levels as unknown[]) : [];
  const { called } = levelsAt(project, at);
  return ids.flatMap((id) => (typeof id === 'string' ? [{ value: id, label: called(id) }] : []));
}

/** The levels and the other parts of the document, by their ids, each with what it is called. */
function levelsAndOthers({ project, at }: About): Choice[] {
  const { levels, others } = levelsAt(project, at);
  return [...levels, ...others].map(({ id, called }) => ({ value: id, label: called }));
}

/**
 * Whether a contents has the elements of each level and other part (`contents/has/<id>`),
 * a switch each, said where the rest of what it is said of the contents is: within one
 * contents for that alone, or for all. What is not said is yes, and an other part as the
 * level it is like; but no of a contents itself and of a list.
 */
function contentsHas(taken: Taken, about: About): Dial[] {
  const lists = dialFrom(SETTINGS.contentsLists, taken, about);
  if (!lists) return [];
  const look = (taken.told?.look ?? {}) as Record<string, unknown>;
  const said = look['contents/has'];
  const has = (said && typeof said === 'object' ? said : {}) as Record<string, unknown>;
  const levels = levelsAt(about.project, about.at);
  const at = (id: string, path: string) => path.replace(/lists$/, `has/${asStep(id)}`);
  const of = (id: string): boolean => {
    const own = has[id];
    if (typeof own === 'boolean') return own;
    if (isList(id)) return false;
    const like = levels.like(id);
    return like ? of(like) : true;
  };
  return [...levels.levels, ...levels.others].map(({ id, called }) => ({
    ...lists,
    id: `contentsHas/${id}`,
    name: called,
    of: 'switch',
    value: of(id),
    choices: undefined,
    here: lists.here.map((name) => at(id, name)),
    paths: lists.paths?.map((path) => at(id, path)) ?? null,
  }));
}

/** The numberings that hold somewhere in the document, each by its id with what it is called; and the one that is chosen, where that is gone. */
function numberingsOf({ project, at }: About, now: unknown): Choice[] {
  const called = namesOfNumberings(numbersOfTexts(project, at).numberings.map(({ of }) => of));
  if (typeof now === 'string' && now && !called.has(now)) called.set(now, '?');
  return [...called].map(([value, label]) => ({ value, label }));
}

/** How far down something goes: the divisions of the document, or else so deep as elements stand. */
function depths(about: About, whole: AllTold | null | undefined, none: string): Choice[] {
  const divisions = divisionsOf(about, whole);
  const each = divisions.length
    ? divisions
    : [1, 2, 3].map((n) => ({ value: String(n), label: t('adjust-each-level', { level: n }) }));
  return [{ value: '0', label: none }, ...each];
}
/** Notes at the end are on other pages than those they are called on, and are not counted by these. */
const atEnd = (look: Readonly<Record<string, unknown>> | undefined) => look?.['notes/at'] === 'end';
const asDepth = (value: unknown): readonly unknown[] => [
  /^\d+$/.test(String(value)) ? Number(value) : value,
];

/** The kinds of words that there are, those of the document and after them what a caption begins with, and none. */
export function wordKinds({ project, at }: Pick<About, 'project' | 'at'>): Choice[] {
  const own = kindsAt(project, at);
  const kinds = [...own.map(({ id }) => id).filter((id) => isOfWords(id, own)), CAPTION_NUMBER];
  return [
    { value: '', label: t('editor-plain-words') },
    ...kinds.map((id) => ({ value: id, label: kindName(id, own) })),
  ];
}

const FIELDS = /\{[^{}]*\}/g;

/**
 * What something begins with, read in the language of the document; and as it is said again, by the names of its words while
 * they are not changed: also where a field among them is, as how a count is written.
 */
export function beginsRead({ text, kind }: CaptionSaid, about: Pick<About, 'project' | 'at'>) {
  const read = wordOf(text, about);
  const words = (of: string) => JSON.stringify(of.split(FIELDS));
  const said = (now: string) => {
    if (words(now) !== words(read)) return now;
    const fields = now.match(FIELDS) ?? [];
    let n = 0;
    return text.replace(FIELDS, () => fields[n++]);
  };
  return {
    value: { text: read, kind },
    said: (now: CaptionSaid): CaptionSaid => ({ ...now, text: said(now.text) }),
  };
}

/** The same in a few words, with the first number where it has one, and without the space that comes before what is written after it. */
export const beginsTold = ({ text }: CaptionSaid): string =>
  text
    .replace(/\{([^{}|]*)\|?([^{}|]*)\|?([^{}]*)\}/g, (said, says: string, before, after) =>
      [before, countOf(said)?.written || (/^\s*(count|number)/.test(says) ? '1' : '…'), after].join(
        '',
      ),
    )
    .trim();

/** What can be chosen of those settings whose choices are the document's. */
function choicesOf(id: string, taken: Taken, about: About): Choice[] | undefined {
  const { whole, told } = taken;
  switch (id) {
    case 'notesEnds':
      return depths(about, whole, t('adjust-ends-document'));
    case 'notesAgain': {
      const all = depths(about, whole, t('adjust-again-never'));
      return atEnd(told?.look) ? all : [...all, { value: 'page', label: t('adjust-again-page') }];
    }
    case 'notesCalledBy':
      return numberingsOf(about, told?.look['notes/calledBy']);
    case 'contentsOf':
      return levelsAndOthers(about);
    // One that has pages of its own begins none of them in a column.
    case 'usesBegins': {
      const all = SETTINGS.usesBegins.choices!.map(([value, label]) => ({
        value,
        label: t(label),
      }));
      const own = told?.look['uses/page'] as InRow | undefined;
      return own && designOf(own) ? all.filter(({ value }) => value !== 'column') : all;
    }
    case 'usesPage': {
      const all = designsOf(whole);
      const now = told?.look['uses/page'] as InRow | undefined;
      // That of a page laid by hand is of that page alone, and has no name.
      return now && !all.some(({ value }) => value === designOf(now))
        ? [{ value: designOf(now), label: t('pages-design-own') }, ...all]
        : all;
    }
    // The running text, and every style that a paragraph can be set in, but the one it is of.
    case 'based': {
      const now = told?.look.based;
      const self = told && 'path' in told ? told.path?.replace(/^styles\//, '') : undefined;
      const styles = textStylesOf(about.project, about.at, typeof now === 'string' ? now : null);
      return [
        { value: 'text', label: styleName(about.project, about.at, 'text') },
        ...styles
          // What it is based on now is among the styles, whatever it is: the running text stands first already.
          .filter((row) => row.name !== self && row.name !== 'text')
          .map(({ name, label }) => ({ value: name, label })),
      ];
    }
    case 'paper': {
      const { width, height } = (told?.look ?? {}) as Record<string, number>;
      const own = paperOf(width, height) ? [] : [{ value: '', label: t('adjust-paper-own') }];
      return [...own, ...PAPERS.map(([name]) => ({ value: name, label: name }))];
    }
    case 'captionFigure':
    case 'captionTable':
    case 'captionEquation':
      return wordKinds(about);
    case 'language':
      return TEXT_LANGUAGES.map((tag) => ({ value: tag, label: languageName(tag) }));
    default:
      return undefined;
  }
}
/** The designs of pages that there are, with what they are called. */
export function designsOf(whole: AllTold | null | undefined): Choice[] {
  const { designs, designsCalled } = whole?.look ?? {};
  const called = (designsCalled ?? {}) as Record<string, string>;
  return (Array.isArray(designs) ? (designs as string[]) : []).map((name) => ({
    value: name,
    label: designName(name, called[name]),
  }));
}

/** The numbers of the pages laid by hand, as they are printed, by the designs that are theirs alone. */
export function laidNumbers(pages: readonly PageOf[]): Record<string, string> {
  const out: Record<string, string> = {};
  pages.forEach(({ laid }, i) => {
    if (laid?.own) out[laid.design] ??= pageName(pages, i + 1);
  });
  return out;
}

/** The room between notes that are put into the margin and the text, and the edge of the page. */
const BESIDE = 4 * PT_PER.mm;

/** How wide something is on its page, as that is said of it. */
const widthSaid = ({ there }: Taken, of: { width: number } | undefined) =>
  there && of ? asSaid(there, of.width) : null;

const heightSaid = ({ there }: Taken, height: number | undefined) =>
  there && height && Number.isFinite(height) ? asSaid(there, height) : null;

/** What some settings come to that say several things with one choice, or are said otherwise than they are shown. */
function special(
  id: string,
  taken: Taken,
  about: About,
  look: Record<string, unknown>,
): Partial<Dial> {
  switch (id) {
    // Said as a part of what it would be, where the core tells that it is (of a kind and a level).
    case 'size':
    case 'lineSpacing': {
      const part = look[id === 'size' ? 'scale' : 'lineScale'];
      return typeof part === 'number' ? { part } : {};
    }
    case 'number': {
      const sign = typeof look.sign === 'string' ? look.sign : '';
      const told = taken.told as { division?: string } | undefined;
      return {
        // Of what is numbered the forms of a number are offered, and of an item the usual signs.
        ...(numbersIt(taken)
          ? { ...numberingOf(taken, about), options: numberForms(told?.division, sign) }
          : { value: sign, spread: (form: unknown) => [undefined, form] }),
      };
    }
    case 'setTogether':
      return { here: [id] };
    // The top of a document has a title and no heading, and is not asked.
    case 'named': {
      const element = taken.way.element ?? taken.way.thing?.place.element;
      return element && element !== about.at ? { here: [id], printed: element } : {};
    }
    // The pages of a document are made by the design that every other is based on where nothing is said.
    case 'usesPage': {
      const isWhole = taken.way.over === 'document';
      const now = look['uses/page'] as InRow | undefined;
      return {
        // First page is what is said there of the side that it is on.
        ...(isWhole ? { name: t('adjust-uses-first') } : {}),
        ...(now
          ? {
              value: designOf(now),
              spread: (name) => [name === null ? null : withDesign(now, name as string)],
            }
          : isWhole
            ? { value: 'text' }
            : {}),
      };
    }
    // As the page has it: it can be said within an element too, which the design does not tell of.
    case 'inner':
    case 'outer':
    case 'top':
    case 'foot': {
      const value = taken.map?.margins?.[id];
      // Where no page faces another there is no spine, and the inner margin is that at the left.
      const name =
        about.single && id === 'inner'
          ? t('pages-margin-left')
          : about.single && id === 'outer'
            ? t('pages-margin-right')
            : undefined;
      return { ...(name ? { name } : {}), ...(value === undefined ? {} : { value }) };
    }
    case 'firstLeft':
      return { value: look.firstLeft ? 'left' : 'right', spread: (at) => [at === 'left'] };
    case 'boundRight': {
      const { boundRight, firstLeft } = look;
      const spread = (at: unknown) => {
        const right = at === 'right';
        return [right, right === boundRight ? firstLeft : !firstLeft];
      };
      return { value: boundRight ? 'right' : 'left', spread };
    }
    case 'paper': {
      const { width, height } = look as Record<string, number>;
      const sides = (name: unknown) => {
        const [, w, h] = PAPERS.find(([paper]) => paper === name) ?? [];
        if (w === undefined || h === undefined) return [width, height];
        const [short, long] = [rounded(w * PT_PER.mm), rounded(h * PT_PER.mm)];
        return width > height ? [long, short] : [short, long];
      };
      return { value: paperOf(width, height), spread: sides };
    }
    case 'lying': {
      const { width, height } = look as Record<string, number>;
      return { value: width > height, spread: (lies) => turnedTo(lies === true, width, height) };
    }
    case 'notesAt': {
      const there = typeof look['boxes/notes'] === 'string';
      const outer = taken.map?.margins?.outer ?? 40 * PT_PER.mm;
      const width = rounded(Math.max(outer - 2 * BESIDE, 15 * PT_PER.mm));
      const beside = { carries: 'notes', by: 'line', outer: rounded(-width - BESIDE), width };
      return {
        value: there ? 'margin' : look['notes/at'],
        spread: (at) =>
          at === 'margin' ? ['foot', there ? undefined : beside] : [at, there ? null : undefined],
      };
    }
    // Notes at the foot of their page, or beside their line, stand at the end of nothing.
    case 'notesEnds':
      return {
        value: String(look['notes/ends']),
        spread: asDepth,
        ...nothingTo(!atEnd(look)),
      };
    case 'notesAgain': {
      const again = String(look['notes/again']);
      return { value: again === 'page' && atEnd(look) ? '0' : again, spread: asDepth };
    }
    case 'wordSpacing':
      return {
        value: ['spaceMin', 'spaceBest', 'spaceMax'].map((name) => look[name]),
        spread: all,
      };
    case 'letterSpacing':
      // Said as how much nearer, and shown as less than nought.
      return {
        value: [rounded(-(look.letterMin as number)), look.letterMax],
        spread: (value) => {
          const [least, most] = value as number[];
          return [Math.max(0, rounded(-least)), Math.max(0, most)];
        },
      };
    case 'borderAtTop':
    case 'borderAtBottom':
    case 'borderAtStart':
    case 'borderAtEnd': {
      const said = edgeAt(id, taken, look);
      return { value: edgeOf(said), spread: (now) => edgeSaid(now as Edge, said) };
    }
    // What comes to stand so wide though nobody said how wide it is to be.
    case 'hungWidth':
      return { value: look.width ?? widthSaid(taken, taken.there?.thing) };
    case 'boxWidth':
    case 'boxHeight': {
      const side = id === 'boxWidth' ? 'width' : 'height';
      const box = taken.there?.box;
      // One that stands on its side is as wide as the room that it has there.
      return { value: look[side] ?? (box ? roomOf(box, look.turn, isHigh(look))[side] : null) };
    }
    // So high is a box of which nobody says how high it is: where that is said, it is said no more, and else it is
    // what it is now. Of one that says its foot as well as its top, the top holds.
    case 'asContent': {
      const box = taken.there?.box;
      const both = typeof look.top === 'number' && typeof look.foot === 'number';
      const names = both ? ['height', 'foot'] : ['height'];
      return {
        value: !isHigh(look),
        off: box?.carries === 'nothing',
        here: names,
        paths: pathsOf(taken.told, names),
        spread: (is) => [is === true ? null : (box?.height ?? null), null].slice(0, names.length),
      };
    }
    // Said the other way about: the same on every page, or not.
    case 'same':
      return { value: look.same === true ? 'same' : 'on', spread: (is) => [is === 'same'] };
    // It is said of the box on all its pages, or within an element.
    case 'onFacing': {
      const { path } = taken.there?.box ?? {};
      const home = taken.on?.of ?? (path && fromStep(path.split('/')[1]));
      return {
        ...(home ? { home } : {}),
        ...(about.single ? { off: true, value: 'same' } : {}),
      };
    }
    // At the same place on both pages it stands from their left sides and their right sides, and from no spine.
    case 'fromInner':
    case 'fromOuter':
      return {
        ...standsFrom(id, taken, look),
        ...(look.onFacing === 'same' && !about.single
          ? { name: t(id === 'fromInner' ? 'adjust-from-left' : 'adjust-from-right') }
          : {}),
      };
    case 'fromTop':
    case 'fromFoot':
      return standsFrom(id, taken, look);
    // Of one side it is as of all, until it is said.
    case 'insetTop':
    case 'insetBottom':
    case 'insetStart':
    case 'insetEnd':
      return numberIn(look.inset);
    case 'columnWidth':
      return { value: look.columnWidth ?? widthSaid(taken, taken.there?.cell) };
    // As high as it comes: less and more begin there. A row is as high as the lowest of its cells, which others go under.
    case 'hungHeight':
      return numberIn(heightSaid(taken, taken.there?.thing?.height));
    case 'rowHeight': {
      const { cell, thing } = taken.there ?? {};
      const row = (thing?.cells ?? []).filter(({ at }) => at[0] === cell?.at[0]);
      return numberIn(heightSaid(taken, Math.min(...row.map(({ height }) => height))));
    }
    case 'notesTitle': {
      const title = String(look['notes/title'] ?? '');
      const own = wordOf(title, about);
      // Said by its name, it is the word of whatever language the document is in.
      return {
        value: own,
        spread: (words) => [words === own ? title : words],
        ...nothingTo(!atEnd(look)),
      };
    }
    // Read in the language of the document; said by its name while it is not changed.
    case 'captionFigure':
    case 'captionTable':
    case 'captionEquation': {
      const { value, said } = beginsRead(captionRead(look[SETTINGS[id].names![0]]), about);
      return { value, spread: (now) => [said(now as CaptionSaid)] };
    }
    case 'continuedOnSays':
    case 'continuedFromSays':
      return lineSaid(id, look[id], about);
    // A drawing has no dots that could be seen through.
    case 'transparent':
      return { off: !rasterOf(about.project, taken.way) };
    case 'tolerance':
      return { off: !look.transparent || !rasterOf(about.project, taken.way) };
    // One column is as wide as the box, and there is no room between it and another.
    case 'widths':
    case 'gap':
    case 'gapLine':
    case 'even': {
      const count = look[stepOf(taken.way) === 'page' ? `${OF_COLUMNS}columns` : 'columns'];
      return nothingTo(typeof count === 'number' && count <= 1);
    }
    // First letters are large from two lines on.
    case 'dropLetters':
    case 'dropGap':
    case 'dropFont':
    case 'dropColour':
      return nothingTo(Number(look.dropLines) < 2);
    case 'hyphenShortest':
    case 'hyphenBefore':
    case 'hyphenAfter':
    case 'hyphensInRow':
    case 'hyphenCapitals':
    case 'hyphenLast':
    case 'hyphenCost':
      return nothingTo(look.hyphenate === false);
    // Corners are those of a ground, of a border or of an image.
    case 'corners': {
      const box = taken.there?.box;
      const ofImage = taken.way.thing?.kind === 'picture' || box?.waits === 'image';
      const has = ofImage || isPictureBox(box) || !!look.ground;
      return nothingTo(!has && !BORDERS.some((name) => look[name]));
    }
    // How a line is drawn is nothing where there is none, at no side.
    case 'borderWidth':
    case 'borderSides':
    case 'borderDash':
      return nothingTo(!BORDERS.some((name) => look[name]));
    // An image is printed in it only where it is said to be in one colour.
    case 'ink':
      return nothingTo(look.tone !== undefined && look.tone !== 'ink');
    // It is the text of a box that is made smaller: of one with an image that is the caption.
    case 'shrink': {
      const box = taken.there?.box;
      const isWords = ({ kind }: { kind: string }) => kind !== 'picture';
      return nothingTo(isPictureBox(box) && !box?.things.some(isWords));
    }
    // A box whose height is said is so high whatever is in it.
    case 'boxMost':
      return nothingTo(isHigh(look));
    // One that is to have nothing in it is there as it is, and beside a line stands only what there is.
    case 'empty':
      return nothingTo(taken.there?.box?.carries === 'nothing' || look.by === 'line');
    // Beside a line stands what a box has of the document. One with nothing in it has no such line, and one that is the
    // same on every page has none on each. One that is said to stand so can be let stand on its page again.
    case 'by': {
      const box = taken.there?.box;
      const has = !!box && box.carries !== 'nothing' && !box.waits && look.same !== true;
      return nothingTo(!has && look.by !== 'line');
    }
    case 'panels':
      return { value: panelsOf(look.panels) };
    // A box stands in no more panels than its page has, or in the one it is said to.
    case 'panel':
      return { most: Math.max(panelsOn(taken), Number(look.panel) || 0) };
    // Where nothing is said, less and more begin from what it comes to.
    case 'fold':
      return { ...numberIn(look.outer), ...nothingTo(!folded(look)) };
    // A page that has no grid gets that which its text stands on by itself, at the first step.
    case 'lineOfGrid': {
      const { step = 0 } = SETTINGS[id];
      const line = look['grid/text'];
      return typeof line === 'number' ? { from: rounded(line - step) } : {};
    }
    case 'between':
      return numberIn(Math.max(Number(look.before) || 0, Number(look.after) || 0));
    // So much of its column as it takes now.
    case 'wide': {
      const { box, thing } = taken.there ?? {};
      if (!box || !thing) return {};
      const share = Math.min(1, thing.width / columnOf(box, thing).width);
      return { from: Math.round(share * 100) / 100 };
    }
    case 'spineThickness':
      return numberIn(look['spine/leaf']);
    case 'spineWidth':
      return numberIn(look['spine/comes']);
    default:
      return {};
  }
}

/**
 * What the line says that a box prints where its text goes on on another page, or comes from one: the words of the
 * language of the document, with the number of that page, until others are written.
 */
function lineSaid(
  id: 'continuedOnSays' | 'continuedFromSays',
  said: unknown,
  { project, at }: About,
): Partial<Dial> {
  const { language } = project.documentOf(at).settings;
  const [word, page] =
    id === 'continuedOnSays'
      ? ['document-continued-on', '{next}']
      : ['document-continued-from', '{previous}'];
  const usual = `${term(language, word) ?? ''} ${page}`;
  const value = Array.isArray(said) && said.length ? wordsOfFields(said as Inline[]) : usual;
  return {
    value,
    spread: (now) => {
      const words = String(now);
      if (words === usual) return [undefined];
      // With nothing in it, it is a line all the same, which can be written in where it stands.
      return [words ? wordsWithFields(words, language) : [{ kind: 'text', text: '', marks: {} }]];
    },
  };
}

/** What is said of the line at one side of a border, and of all. */
function edgeAt(id: string, { told }: Taken, look: Record<string, unknown>): EdgeSaid {
  const [width, colour] = SETTINGS[id].names!;
  return {
    own: { width: look[width], colour: look[colour], named: told?.named?.[colour] },
    all: { width: look.borderWidth, colour: look.border, named: told?.named?.border },
  };
}

/** The two sides of a page that is to lie, or to stand. */
const turnedTo = (lies: boolean, ...sides: number[]): number[] =>
  sides.sort((a, b) => (lies ? b - a : a - b));

/** A setting that does nothing as things are now, and is grey. */
const nothingTo = (is: boolean): Partial<Dial> => (is ? { off: true } : {});
/** The colours of a border: of all of it, and of each side by itself. */
const BORDERS = ['border', 'borderTop', 'borderBottom', 'borderStart', 'borderEnd'];

const all = (value: unknown) => value as readonly unknown[];
const numberIn = (value: unknown): Partial<Dial> =>
  typeof value === 'number' ? { from: rounded(value) } : {};

/** How far a box is from a side that nothing is said of it from, as it stands: less and more begin from there. */
function standsFrom(id: string, { map, page, there }: Taken, look: Record<string, unknown>) {
  const box = there?.box;
  if (!map || !page || !box) return {};
  const on = { ...map, left: map.left && look.onFacing !== 'same', panel: box.panel };
  const sides = sidesOf(on, page, roomOf(box, look.turn, isHigh(look)), look.from);
  return numberIn(sides[SETTINGS[id].names![0] as Margin]);
}

/** How many panels the page of what is taken has: one where it is not folded. */
const panelsOn = ({ page }: Taken) => (page?.folds?.length ?? 0) + 1;
/** Whether a page is said to be folded: it is then as wide as its panels together, and not as it says. */
const folded = (look: Record<string, unknown> | undefined) => panelsOf(look?.panels).length > 0;

/**
 * Whether the sign of something is its number, which it may be without: of a name; not of an item,
 * which has its sign.
 */
function numbersIt({ way }: Taken): boolean {
  if (way.over) return way.over !== 'kind';
  return way.thing?.place.steps.at(-1) === 'name';
}

/** Whether it is a caption, or every one of a kind: its number is a field among its own words. */
function isCaption({ way }: Taken, about: About): boolean {
  const element = way.over ? null : way.thing?.place.element;
  const kind = way.over ? way.kind?.id : kindOfStyle(about, way.thing?.style ?? '', element);
  return !!kind && !!captionSide(kind, kindsHere(about, element));
}

/** What stands about the words of a paragraph, or of a stretch of words, by its kind. */
const ABOUT_WORDS: readonly string[] = ['signBefore', 'signAfter'];

/** What is said of the sign or the number that stands before a paragraph. */
const OF_SIGNS = new Set(SETS.signs.split(' ').filter((id) => !ABOUT_WORDS.includes(id)));

/**
 * Whether a setting is anything to what is taken: only what has a sign can have
 * another.
 */
function applies(id: string, taken: Taken, about: About): boolean {
  const { way, told } = taken;
  if (OF_SIGNS.has(id) && isCaption(taken, about)) return false;
  // Of words only those of a kind have something about them.
  if (ABOUT_WORDS.includes(id) && kindOf(taken) === 'word')
    return !!way.kind && isThere(way.kind.id, kindsAt(about.project, about.at));
  // Whether the number of a level stands over the name is said of the level (`setTogether`), and no more of the style.
  if (id === 'signOver' && told && 'parts/together' in told.look) return false;
  if (['signRoom', 'signApart', 'signOver'].includes(id) || (id === 'number' && !way.over))
    return numbersIt(taken) || !!told?.look.sign;
  // Between the authors and the name stands something only where both are on one line.
  if (id === 'contentsBetween')
    return ['before', 'after'].includes(String(told?.look['contents/authors']));
  // Where no page faces another none is at the left or the right, and there is no spine.
  if (['firstLeft', 'boundRight'].includes(id)) return !told?.look.single;
  // What says the width of a page says nothing where it is folded.
  if (['pageWidth', 'paper', 'lying'].includes(id)) return !folded(told?.look);
  if (taken.there?.box && OF_TEXTS.has(id)) return hasIt(id, taken);
  // A box is in a panel only on a page that has more than one, or where it is said to be.
  if (id === 'panel') return panelsOn(taken) > 1 || !!told?.look.panel;
  if (way.cell && way.thing?.kind === 'picture' && OF_THE_TEXT.has(id)) return false;
  // Only where there is a line, which is one all the way round what is cut to a shape.
  if (id.startsWith('borderAt')) {
    const { border, borderSides, shape } = (told?.look ?? {}) as Record<string, unknown>;
    const side = id.slice('borderAt'.length).toLowerCase();
    const sides = String(borderSides ?? '').trim();
    const isShaped = stepOf(way) === 'box' && !!shape && shape !== 'square';
    return !!border && !isShaped && (!sides || sides.split(/\s+/).includes(side));
  }
  return true;
}

/** What is said of how an image stands in the text, and is nothing to one in the cell of a table. */
const OF_THE_TEXT = new Set(['around', 'away', 'apart', 'across', 'putOff', 'sideways']);

/** What is said of the text in a box, and of a box that comes on more pages than one. */
const OF_TEXTS = new Set([
  'same',
  'continuedOn',
  'continuedOnSays',
  'continuedFrom',
  'continuedFromSays',
  'heading',
  'anew',
  'onFacing',
]);
function hasIt(id: string, { there, alone, map, told }: Taken): boolean {
  const box = there!.box!;
  // One that a page alone has comes on no other.
  const comes = !alone && !map?.own && !box.byLine;
  // Also of one that waits for an element, which is to have it so then.
  const ofElement = box.carries === 'element' && box.waits !== 'image';
  const image = isPictureBox(box);
  switch (id) {
    // Of one that others have too, on a page laid by hand as on any.
    case 'onFacing':
      return !alone && !box.byLine;
    // An image is the same on every page that has it.
    case 'same':
      return comes && ofElement && !image;
    case 'heading':
      return ofElement && !image;
    case 'anew':
      return ofElement;
    // What a line says is said where there is one.
    case 'continuedOnSays':
    case 'continuedFromSays':
      return told?.look[id.replace(/Says$/, '')] === true && !box.same && !image;
    default:
      return !box.same && !image && (ofElement || box.carries === 'text');
  }
}

/**
 * The size or a margin of all pages, as the document is told of it: by its path in the design that they are based on, or,
 * where none of them has it from there, in each that they have it from. Else it is as that of a page.
 */
function dialOfAll(setting: Setting, taken: Taken, about: About): Dial | null {
  const { look = {}, named } = taken.told ?? {};
  const names = namesOf(setting);
  const paths = names.map((name) =>
    Object.keys(look).filter((path) => /^pages\/[^/]+\/([^/]+)$/.exec(path)?.[1] === name),
  );
  if (!paths.every((some) => some.length)) return null;
  const ofPage = Object.fromEntries(names.map((name, i) => [name, look[paths[i][0]]]));
  const dial = dialFrom(setting, { ...taken, told: { look: ofPage, named } as AllTold }, about);
  if (!dial) return null;
  const each = (value: unknown, path: string): readonly unknown[] => {
    if (setting.id !== 'lying') return dial.spread?.(value) ?? names.map(() => value);
    // Each is turned as it is, where they are not all of one size.
    const sides = names.map((name) => look[path.replace(/[^/]+$/, name)] ?? ofPage[name]);
    return turnedTo(value === true, ...(sides as number[]));
  };
  return {
    ...dial,
    here: [],
    paths: paths.flat(),
    spread: (value) => paths.flatMap((some, i) => some.map((path) => each(value, path)[i])),
  };
}

/** A setting as a dial of what is taken; nothing where what is told of it has none such. */
function dialFrom(setting: Setting, taken: Taken, about: About): Dial | null {
  const { id, names: _names, choices, bySize, none, zero, only, ofText, ...rest } = setting;
  const { way, told, whole } = taken;
  const step = stepOf(way);
  const ofPage = step === 'page';
  // What a page has of its columns is said of the box of its text, and whether it faces another of the whole.
  const ofWhole = ofPage && OF_WHOLE.includes(id);
  const from = ofWhole ? whole : told;
  const names = namesOf(setting).map((name) =>
    ofPage && IN_COLUMNS.has(id) ? OF_COLUMNS + name : name,
  );
  const look = (from?.look ?? {}) as Record<string, unknown>;
  if (!names.some((name) => name in look) || !applies(id, taken, about)) return null;
  // A kind is in no one place, nor a level, and a sign has the look of its kind: what is said at one alone is nothing to it.
  if (['kind', 'level', 'sign'].includes(step) && only === 'here') return null;
  const per = bySize ? (lookOf(taken)?.size ?? 10) : undefined;
  const value = look[names[0]];
  // What is said of the design is said of one thing alone only where that is an element.
  const ofDesign = names.some((name) => name.includes('/') && !name.startsWith(OF_COLUMNS));
  // An element may be taken by its name too.
  const element = step === 'element' ? way.element : way.thing?.place.element;
  const own =
    element && names[0].startsWith('uses/')
      ? names.map((name) => name.replace('uses/', `uses/#${element}/`))
      : undefined;
  const given =
    choicesOf(id, taken, about) ??
    choices?.map(([value, label]) => ({ value, label: label && t(label) }));
  return {
    id,
    name: settingName(id, kindOf(taken)),
    value: per && typeof value === 'number' ? rounded(value * per) : (value ?? null),
    named: from?.named?.[names[0]],
    unit: 'mm',
    step: 1,
    less: t('adjust-less'),
    more: t('adjust-more'),
    here:
      (ofDesign && !own) || ofWhole || only === 'design' || (rest.ofAll && !taken.alone)
        ? []
        : names,
    ...(own ? { own } : {}),
    ...(ofText ? { ofText: names } : {}),
    paths: only === 'here' ? null : pathsOf(from, names),
    ...boxesOf(from, names),
    ...(only === 'whole' || ofWhole ? { whole: true } : {}),
    ...(given ? { choices: given } : {}),
    ...(per ? { per } : {}),
    ...(none === undefined ? {} : { none: t(none) }),
    ...(zero === undefined ? {} : { zero: t(zero) }),
    ...rest,
    ...special(id, taken, about, look),
  };
}

// ---- what a group is set to ----

/** What a share is told as. */
export const shareTold = (value: number) =>
  t('adjust-percent', { percent: hundredths(value * 100) });

/** What a dial comes to, in words. */
function dialTold(dial: Dial): string {
  const { of, value, none, zero } = dial;
  if (value === null || value === undefined) return none ?? '';
  if (zero !== undefined && value === 0) return zero;
  switch (of) {
    case 'length':
      return lengthTold(value as number, dial.unit);
    case 'share':
      return shareTold(value as number);
    case 'degrees':
      return t('adjust-degrees', { degrees: value as number });
    case 'switch':
      return t(value ? 'adjust-on' : 'adjust-off');
    case 'begins':
      return beginsTold(value as CaptionSaid);
    case 'choice':
    case 'language':
      return dial.choices?.find((one) => one.value === value)?.label ?? String(value);
    case 'font':
      return familyOf(value as FontSaid);
    default:
      return Array.isArray(value) || typeof value === 'object' ? '' : String(value);
  }
}

/** What was said of a setting, by itself, in words; nothing where it is not said in one or two. */
export function valueTold(setting: Setting, value: unknown): string | null {
  const { of, unit, none, zero, bySize, choices } = setting;
  if (value === null) return none === undefined ? null : t(none);
  if (typeof value === 'number' && zero !== undefined && value === 0) return t(zero);
  switch (of) {
    case 'length':
      // One that is said in parts of the size of the letters is no length by itself.
      return typeof value === 'number' && !bySize ? lengthTold(value, unit ?? 'mm') : null;
    case 'share':
      return typeof value === 'number' ? shareTold(value) : null;
    case 'degrees':
      return t('adjust-degrees', { degrees: Number(value) });
    case 'switch':
      return typeof value === 'boolean' ? t(value ? 'adjust-on' : 'adjust-off') : null;
    case 'choice': {
      const label = choices?.find(([one]) => one === value)?.[1];
      return label ? t(label) : null;
    }
    case 'language':
      return languageName(String(value));
    case 'weight':
      return weightName(value);
    case 'colour':
      return colourTold(String(value));
    case 'font':
      return nameTold(familyOf(value as FontSaid).replace(/^@/, ''));
    case 'count':
    case 'words':
      return String(value).trim() || null;
    default:
      return null;
  }
}

const WEIGHTS: Record<number, string> = {
  100: 'thin',
  200: 'extralight',
  300: 'light',
  400: 'regular',
  500: 'medium',
  600: 'semibold',
  700: 'bold',
  800: 'extrabold',
  900: 'black',
};
/** What a weight is called, or else its number. */
export const weightName = (weight: unknown): string =>
  WEIGHTS[weight as number] ? t(`adjust-weight-${WEIGHTS[weight as number]}`) : String(weight);

/** What a group is set to: what is most worth knowing of it without opening it. */
function groupTold(id: string, dials: readonly Dial[], taken: Taken): string {
  const dial = (of: string) => dials.find((one) => one.id === of);
  const value = (of: string) => dial(of)?.value;
  const told = (of: string) => {
    const one = dial(of);
    return one ? dialTold(one) : '';
  };
  const list = (...parts: (string | false | undefined)[]) =>
    parts.filter((part) => part).join(', ') || t('adjust-none');
  const is = (of: string) => value(of) === true;
  /** How large pages are: by the name of that size, or by their two sides. */
  const pagesAre = (): string => {
    const [paper, width, height] = ['paper', 'pageWidth', 'pageHeight'].map(value);
    if (paper) return String(paper);
    return typeof width === 'number' && typeof height === 'number' ? mmBoth(width, height) : '';
  };
  switch (id) {
    case 'letters':
      // Of a formula there is its colour alone.
      if (!dial('weight')) return '';
      return list(
        weightName(value('weight')),
        is('italic') && dial('italic')!.name.toLocaleLowerCase(),
        value('caps') !== 'none' && told('caps').toLocaleLowerCase(),
      );
    case 'justification':
      return told('align');
    case 'hyphenation':
      return told('hyphenate');
    case 'indents': {
      const first = value('indentFirst') as number;
      return first > LEAST
        ? t('adjust-first-line-told', { length: told('indentFirst') })
        : list(told('indentStart'));
    }
    case 'room':
      return value('before') || value('after')
        ? `${told('before')}, ${told('after')}`
        : t('adjust-none');
    case 'keep':
      return dial('widows')
        ? t('adjust-lines-told', { count: value('widows') as number })
        : list(is('together') && dial('together')!.name);
    case 'initial':
      return value('dropLines')
        ? t('adjust-lines-told', { count: value('dropLines') as number })
        : t('adjust-none');
    case 'ground':
      return list(
        value('ground') !== null && dial('ground')?.name,
        !!value('border') && dial('border')?.name,
      );
    case 'signs': {
      // What stands about its words, with a dash for those; but the quotation marks are told where one chooses them.
      const has = (of: string) => String(value(of) || '');
      const [before, after] = ABOUT_WORDS.map(has);
      const about = before + after && !(before + after).includes('@') ? `${before}…${after}` : '';
      return list(has('number'), about) || t('adjust-none');
    }
    case 'entry':
      return String(value('number') || '');
    case 'tabs': {
      const count = (value('tabs') as unknown[] | undefined)?.length ?? 0;
      return count ? String(count) : t('adjust-none');
    }
    case 'language':
      return told('language');
    case 'notes':
      return told('notesAt');
    case 'contents':
      return told('contentsLists');
    case 'captions':
      return [told('captionFigure'), told('captionTable')].filter(Boolean).join(', ');
    case 'columns':
      return told('columns');
    case 'grid':
      return told('lineOfGrid');
    case 'caption':
      return told('captionAt');
    case 'tones':
      return told('tone');
    case 'sizes':
      return dial('pageHeight')
        ? mmBoth(
            (value('pageWidth') as number | undefined) ?? taken.page?.width ?? 0,
            value('pageHeight') as number,
          )
        : told('hungWidth');
    case 'folds': {
      const count = (value('panels') as unknown[] | undefined)?.length ?? 0;
      return count ? String(count) : t('adjust-none');
    }
    case 'spine': {
      const width = dial('spineWidth');
      const comes = (width?.value as number | null) ?? width?.from;
      return comes === undefined ? '' : lengthTold(comes, 'mm');
    }
    case 'pages':
      // Of an element the design that it begins with; of the whole, how large its pages are, and whether they stand by themselves.
      if (!dial('single')) return told('usesPage');
      return [pagesAre(), is('single') && dial('single')!.name].filter(Boolean).join(', ');
    case 'fonts':
      return familyOf((value('fonts') as Record<string, FontSaid> | undefined)?.text ?? '');
    case 'place':
      return ['across', 'grid', 'sideways']
        .filter(is)
        .map((of) => dial(of)!.name)
        .join(', ');
    case 'inside':
      return told('inset');
    case 'point':
      return told('point');
    default:
      return '';
  }
}

/** Everything that can be said of what is taken; nothing before it is known. */
export function groupsOf(taken: Taken, about: About): Group[] {
  const { told } = taken;
  // What can be said nowhere has nothing that is said of it.
  if (!told || !placesOf(taken, about).length) return [];
  const of = (id: string): Dial | null => {
    if (id === 'spaces') return lineSpaces(taken);
    if (id === 'space') return spaceBetween(taken);
    if (id === 'over') return lineOver(taken);
    const ofAll = stepOf(taken.way) === 'document' && OF_ALL_PAGES.has(id);
    return (ofAll ? dialOfAll : dialFrom)(SETTINGS[id], taken, about);
  };
  return GROUPS[kindOf(taken)].flatMap(([id, ...settings]) => {
    const dials = settings.flatMap((setting) =>
      setting === 'contentsHas' ? contentsHas(taken, about) : (of(setting) ?? []),
    );
    if (!dials.length) return [];
    const name = id && t(`adjust-group-${id}`);
    return [{ id, name, dials, told: id && groupTold(id, dials, taken) }];
  });
}

/** How open the spaces of a line are, against their best; everywhere it is said of the spaces of the text. */
function lineSpaces({ there, told }: Taken): Dial | null {
  if (!there?.line) return null;
  return {
    id: 'spaces',
    name: t('pages-spaces'),
    of: 'spaces',
    unit: 'mm',
    value: there.line.spaces ?? 0,
    step: 1,
    less: t('pages-tighter'),
    more: t('pages-looser'),
    here: ['spaces', 'whole'],
    paths: pathsOf(told, ['spaceMin', 'spaceBest', 'spaceMax']),
    ...boxesOf(told, ['spaceMin', 'spaceBest', 'spaceMax']),
  };
}

/** How wide the space between two words is. */
function spaceBetween({ way, there }: Taken): Dial | null {
  if (!way.space || !there) return null;
  const { of, names, unit, step } = SETTINGS.space;
  return {
    id: 'space',
    name: t('pages-space'),
    of,
    unit: unit!,
    step: step!,
    least: LEAST,
    value: asSaid(there, there.area.width),
    less: t('pages-smaller-it'),
    more: t('pages-larger-it'),
    here: names!,
    paths: null,
  };
}

/** So much more room over a line than it has: nothing is said of it before. */
function lineOver({ there }: Taken): Dial | null {
  if (!there?.line) return null;
  const { of, unit, step, least } = SETTINGS.over;
  return {
    id: 'over',
    name: settingName('over'),
    of,
    unit: unit!,
    step: step!,
    least,
    value: there.line.over ?? 0,
    less: t('adjust-less'),
    more: t('adjust-more'),
    here: ['before'],
    paths: null,
  };
}

// ---- finding one by its name ----

/** Something that is found by what was written: a setting of what is taken, or of what that stands in. */
export interface Found {
  kind: Kind;
  group: string;
  setting: string;
}

const plain = (words: string) => words.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
/** The words that something is found by, as they are compared: without accents, and in small letters. */
export const wordsOf = (words: string) =>
  plain(words)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/** The settings of a thing whose names begin with each of the words that were written, by their own names, those of the trade, or that of their group; each once. */
export function found(kind: Kind, written: string): Found[] {
  const sought = wordsOf(written);
  if (!sought.length) return [];
  const seen = new Set<string>();
  const out: Found[] = [];
  for (const [group, ...settings] of [...GROUPS[kind]].sort(([a], [b]) => Number(!a) - Number(!b)))
    for (const setting of settings) {
      const id = messageOf(setting, kind);
      const also = has(`${id}.also`) ? t(`${id}.also`) : '';
      const words = wordsOf(`${t(id)} ${also} ${group && t(`adjust-group-${group}`)}`);
      if (seen.has(setting) || !sought.every((one) => words.some((word) => word.startsWith(one))))
        continue;
      seen.add(setting);
      out.push({ kind, group, setting });
    }
  return out;
}
