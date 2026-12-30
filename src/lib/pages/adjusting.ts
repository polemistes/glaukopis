/**
 * What can be adjusted of what is taken of a page, and where it can hold. Plain
 * functions over the map of the page and what the core tells of a text, tested
 * on their own; what is said now, and the changes, are in
 * `adjusting.svelte.ts`.
 *
 * Everything that can be adjusted is a dial: a name, its value as it is now,
 * how far one step of less or more goes, and by which settings it is said; which
 * there are of what is in `everything/`. A
 * length is asked to be so much more than it would be, `{ by: 2 }`, or fixed
 * as a plain number; which of the two is told by the value alone.
 *
 * Where it holds is a place: here alone; of a box from this page on; each of
 * the elements that it stands in, the nearest first; and everywhere like it in
 * the document that is shown.
 * Here alone is an adjustment, kept at its place in the text; the others are
 * changes of the design by their paths, kept by the element they hold in. The
 * paths are told by the core, and never worked out here.
 */

import type {
  AllTold,
  AskedIn,
  LookTold,
  MapLine,
  PageMap,
  PageOf,
  Spot,
  Step,
} from '$lib/api/pages';
import type { Captioned } from '$lib/project/model/captions';
import { asStep, fromStep } from '$lib/project/model/design-paths';
import { t } from '$lib/i18n';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, sameWay } from '$lib/project/model/spots';
import { afterTold, elementName, everyPageTold, everyTold, type About } from './told';
import { hasPages, textOf } from './through/text-of';
import { heldBy, isLead, stepOf, type There, type ThingOf, type Way } from './ways';

export type DialId = string;

/**
 * What a dial is of. The first few are turned, by less and more: a length, a
 * share of something in parts of one, a whole number, degrees, and how open
 * the spaces of a line are. The rest are chosen, each in a field of its own.
 */
export type DialOf =
  | 'length'
  | 'share'
  | 'count'
  | 'degrees'
  | 'spaces'
  | 'switch'
  | 'choice'
  | 'colour'
  | 'font'
  | 'weight'
  | 'number'
  | 'about'
  | 'language'
  | 'words'
  | 'fields'
  | 'begins'
  | 'forms'
  | 'sides'
  | 'dash'
  | 'edge'
  | 'tabs'
  | 'shape'
  | 'widths'
  | 'panels'
  | 'limits'
  | 'designs'
  | 'colours'
  | 'fonts';

/** One of the things that something is chosen among. */
export interface Choice {
  value: string;
  label: string;
}

/** A part of a table that something is said of. */
export type PartOfTable = 'cell' | 'row' | 'column';

export interface Dial {
  id: DialId;
  name: string;
  of: DialOf;
  /**
   * As it is now: a length in points; the spaces of a line as they are from
   * their best; a number by an example of it, `1.1` or `Chapter I`, and nothing
   * where there is none.
   */
  value: unknown;
  /** The name of a colour or a font of the document by which the design says it, `@accent`. */
  named?: string;
  /** What is chosen from: forms of a number, or things with their names. */
  options?: readonly string[];
  choices?: readonly Choice[];
  /** What a length is told and read in. */
  unit: 'mm' | 'pt';
  /** How far less and more go, in points; in an element and everywhere the spaces of lines go by parts of a space. */
  step: number;
  /** It is never less than this, nor more. */
  least?: number;
  most?: number;
  less: string;
  more: string;
  /** What it is called where it is nothing, where it may be that: no ground, no room of its own. */
  none?: string;
  /** What it is called where it is nought. */
  zero?: string;
  /** Less and more make another number of it, and not so much more than it would be: a whole number, and what may be nothing. */
  steps?: boolean;
  /** Where nothing is said of it, what it comes to, from which less and more begin: the margin at a fold is the outer one. */
  from?: number;
  /** It is said as a part of this, the size of the letters, and shown as a length. */
  per?: number;
  /** Of a size, or the room from line to line, said as a part of what it would be: `1.2`, shown as 120 %. */
  part?: number;
  /** What is said of each of its names, where one choice says several things; what is not given is let go of. */
  spread?: (value: unknown) => readonly unknown[];
  /** The same where the design says it, where that is said otherwise there than at one place. */
  inDesign?: (value: unknown) => readonly unknown[];
  /** The names it is said by at one place. */
  here: readonly string[];
  /** What says it of this element alone by a path of the design, where that is how: which pages it has. */
  own?: readonly string[];
  /** The element whose name it is that is printed or not: at that alone it is said of the element itself, as *Name as a heading* in its menu says it. */
  printed?: string;
  /** Of which parts of a table it can be said, where not of all. */
  at?: readonly PartOfTable[];
  /** It is of the whole document or of nothing: where notes stand, and how they are counted. */
  whole?: boolean;
  /** Of a box: it is of that on all pages that have it, as whether its text goes on on the next, and not of one of them or within an element. */
  ofAll?: boolean;
  /** It is of the text in a box, and so of every box that this goes through: the names by which each says it. */
  ofText?: readonly string[];
  /**
   * It is of a box on all its pages, or of it within an element, and is said in the design that it is of, by the name of
   * that, unless an element or other pages were chosen: on which of two pages that face each other it is.
   */
  home?: string;
  /** Of several boxes: it is not the same of all of them, and `value` is nothing. */
  mixed?: boolean;
  /** It is nothing to what is taken as that stands now: it is seen, and cannot be changed. */
  off?: boolean;
  /** Where the design says it, each by its path; nothing where it is said at its place alone. */
  paths: readonly string[] | null;
  /**
   * Of a text in a box: every box with such text in it, by the path of what that says of all text in it, with the
   * settings that it says. What is said of all such texts holds in them all, and what they say of it is let go of
   * ({@link inBoxes}).
   */
  boxes?: Readonly<Record<string, readonly string[]>>;
  /** It is as the box says that the text stands in, and not as the style of that has it. */
  byBox?: boolean;
}

/** Whether a thing is the name of an element. */
const isNameOf = ({ place }: ThingOf) => place.steps.length === 1 && place.steps[0] === 'name';
/** Whether a thing is the number of an element that stands by itself, apart from its name. */
const isNumberOf = ({ place }: ThingOf) => place.steps.length === 1 && place.steps[0] === 'number';

/** Which of the pages of its design a box is on, as far as it is said on one of them (`boxes/on-pages.ts`). */
export interface OnPages {
  /** It begins here: none of the pages before has it, though their design does. */
  begins: boolean;
  /** This is the last that has it. */
  ends: boolean;
  /** This is the first whose design has it: it can begin on none before. */
  first: boolean;
  /** The design that it is of, which the others that have it have it from. */
  of: string;
}

/** What is taken, with what is known of it: the page it stands on and its map, what stands there, and how its text is set. */
export interface Taken {
  way: Way;
  page?: PageOf;
  map?: PageMap;
  there?: There;
  /** Of a box that was drawn on this page alone, the adjustment that it is (`drawn-boxes.ts`). */
  drawn?: Adjusted;
  /** Of a box of a design, on which of its pages it is. */
  on?: OnPages | null;
  /** Of a box: its page alone has it, and it can be one of more pages, as one that was drawn there can. */
  alone?: boolean;
  /** Of a page or a box on it: no other page is of its design yet. */
  only?: boolean;
  /** All that can be said of it, as it is now. */
  told?: LookTold | AllTold | null;
  /** The same of the document, with its colours and its fonts, once that is asked for. */
  whole?: AllTold | null;
}

/** How a text is set that is taken, or that stands by what is. */
export const lookOf = ({ told }: Taken) => told?.look as LookTold['look'] | undefined;

// ---- lengths ----

/** So many points there are to each of the units a length is written in. */
export const PT_PER = { mm: 72 / 25.4, cm: 720 / 25.4, pt: 1, in: 72 } as const;

/** A length as it is kept: not more exact than anyone can see, so that two steps back and forth come to nothing. */
export const rounded = (points: number) => Math.round(points * 1e4) / 1e4;

/**
 * A length as someone writes it: a number with a comma or a point, in the
 * unit that is usual there or with another after it. In points; nothing where
 * it is no length.
 */
export function lengthRead(written: string, unit: 'mm' | 'pt'): number | null {
  const found = /^(\d+(?:[.,]\d*)?|[.,]\d+)\s*(\p{L}*)\.?$/u.exec(written.trim());
  if (!found) return null;
  const said = found[2].toLowerCase();
  // As it is written in the language of the window, where that is otherwise.
  const own = (id: string) => t(id, { length: '' }).trim().toLowerCase();
  const of =
    said === '' ? unit : said === own('pages-mm') ? 'mm' : said === own('pages-pt') ? 'pt' : said;
  const points = Number(found[1].replace(',', '.')) * (PT_PER[of as keyof typeof PT_PER] ?? NaN);
  return Number.isFinite(points) ? rounded(points) : null;
}

/**
 * A length as it stands on the page, as it is said of what stands there: the same, but of a text
 * that was made smaller to have room in its box as much more.
 */
export const asSaid = (there: There, length: number): number =>
  rounded(length / (there.thing?.scale ?? 1));

/** Whether a dial can be turned to a value. */
export const within = ({ least = -Infinity, most = Infinity }: Dial, value: number) =>
  Number.isFinite(value) && value >= least && value <= most;

const TURNED: readonly DialOf[] = ['length', 'share', 'count', 'degrees', 'spaces'];
/** Whether a dial is chosen or written, and not turned. */
export const isChosen = (dial: Dial) => !TURNED.includes(dial.of);

/** Every length that something is wide or high is more than this. */
export const LEAST = 0.01;

/** What is said of a number: that there is one, and by which form; or only that there is none. */
export const numberSaid = (form: unknown): readonly unknown[] => (form ? [true, form] : [false]);

/**
 * The number of the name that is taken, its form where it has one, and how
 * that is said: here alone, that there is one or none. Of every one of its
 * level, or of its other part, it is said by where their numbers are shown, as
 * *Number shown* in the panel of levels says it: where this one is given one,
 * that stays as it is if it shows it already, and else they are always shown;
 * where it is given none, they never are. In a document with no levels the
 * style of the name says it, as here alone.
 */
export function numberingOf(
  taken: Taken,
  { project }: About,
): Pick<Dial, 'value' | 'spread' | 'inDesign'> {
  const look = (taken.told?.look ?? {}) as Record<string, unknown>;
  const sign = typeof look.sign === 'string' ? look.sign : '';
  const shown = look['parts/numbered'];
  const element = heldBy(taken.way)?.place.element ?? taken.way.element;
  const named = !!element && !!project.node(element)?.title.trim();
  // Of the look of a level, which is of no one element, that it is shown at some.
  const shows = element
    ? shown === 'always' || shown === (named ? 'named' : 'nameless')
    : shown !== 'never';
  return {
    value: look.numbered === true ? sign : '',
    spread: numberSaid,
    ...(shown === undefined
      ? {}
      : { inDesign: (form) => (form ? [shows ? shown : 'always', form] : ['never']) }),
  };
}

/**
 * The forms a number is chosen from, each by an example, as a design says it: plain ones, those
 * with the word of the document for what the element is, and that which it has or had.
 */
export function numberForms(division: string | undefined, sign: string): string[] {
  const word = division && division.charAt(0).toLocaleUpperCase() + division.slice(1);
  const plain = ['1', '1.', '1.1', 'I', 'A'];
  const named = word ? [`${word} 1`, `${word} I`] : [];
  return [...new Set([...(sign.trim() ? [sign] : []), ...plain, ...named])];
}

// ---- the dials ----

/** The spaces between words go by so much, in parts of the space of the font. */
const SPACES_BY = 0.05;

/** The letters of a line that the writer wrote: not the sign before it, which is of no letter. */
function written(line: MapLine): { from: number; to: number } | null {
  const own = line.words.filter(([, , from, to]) => to > from);
  if (!own.length) return null;
  return {
    from: Math.min(...own.map((w) => w[2])),
    to: Math.max(...own.map((w) => w[3])),
  };
}

/** What a box says of all text in it. */
export const BY_BOX = /^pages\/[^/]+(\/left)?\/boxes\/[^/]+\/style\//;
/**
 * Where the design says a setting of what is taken. A word that looks as the text it stands in has no place of its own
 * there. What the box that a text stands in says of it is said of the style of the text, which is nearer to it.
 */
export function pathOf(told: Taken['told'], name: string): string | undefined {
  const ofStyle = told?.path === undefined ? undefined : `${told.path}/${name}`;
  const path = told?.paths?.[name];
  return path !== undefined && !(ofStyle && BY_BOX.test(path)) ? path : ofStyle;
}
/** The same of several; nothing where one of them has none. */
export function pathsOf(told: Taken['told'], names: readonly string[]): string[] | null {
  const all = names.map((name) => pathOf(told, name));
  return all.every((path) => path !== undefined) ? all : null;
}

/** The boxes that have such text in them as is taken, and whether that which it stands in says some settings of it. */
export function boxesOf(
  told: Taken['told'],
  names: readonly string[],
): Pick<Dial, 'boxes' | 'byBox'> {
  const byBox = withParts(names).some((name) => BY_BOX.test(told?.paths?.[name] ?? ''));
  return { ...(told?.boxes ? { boxes: told.boxes } : {}), ...(byBox ? { byBox } : {}) };
}

// ---- what can have a caption ----

/** An image, a table or an equation on a line of its own that is taken, with the way to it in its element. */
export function captionedOf({
  way,
}: Pick<Taken, 'way'>): { of: Captioned; element: string; steps: Step[] } | null {
  const step = stepOf(way);
  const it = step === 'table' ? way.table : step === 'thing' ? way.thing : undefined;
  const of =
    step === 'table'
      ? 'table'
      : it?.kind === 'picture'
        ? 'figure'
        : it?.kind === 'formula'
          ? 'equation'
          : null;
  const element = it?.place.element;
  if (!it || !of || !element || isMade(it.place.steps)) return null;
  return { of, element, steps: it.place.steps };
}

/** What a list has for the caption that is taken, or for that of the image or the table that is, with the way there: no words where that is not said, and nothing where there is no caption. */
export function shortOf(
  project: Project,
  { way }: Pick<Taken, 'way'>,
): { element: string; steps: Step[]; short: string } | null {
  const text = stepOf(way) === 'thing' && way.thing?.kind === 'text' ? way.thing.place : undefined;
  const thing = captionedOf({ way });
  const { element, steps } = (thing?.of === 'equation' ? undefined : thing) ?? text ?? {};
  if (!element || !steps || isMade(steps)) return null;
  const short = project.shortCaption(element, steps);
  return short === null ? null : { element, steps, short };
}

// ---- where it can hold ----

export interface Place {
  /**
   * `on`: of a box, from this page on, on all that have it, whatever their design (`boxes/on-pages.ts`). `again`: of one that its page
   * alone has, every page like that, of which there are none yet: it comes again from then on (`boxes/again.ts`).
   * `through`: all boxes that the text of an element runs through, each where it is kept (`through/all-boxes.ts`).
   * `after`: of a paragraph, all of its kind that stand right after such as it stands after; `of` is where that is said.
   */
  at: 'here' | 'on' | 'again' | 'through' | 'within' | 'after' | 'everywhere';
  /** Of `on`: the box that is taken is that which is there from here on, as no page before has it; else another is made. */
  begun?: boolean;
  /**
   * A part of the table that is taken, `row-2`, by what stands before the
   * names of what is said of it; or the design of these pages alone, where
   * everywhere is every page.
   */
  of?: string;
  /** The element that keeps what is said: that which has the place, that which it holds in, or the document that is shown. */
  element: string;
  name: string;
  /** Of a page: only its margins can be said there, in an element that its text begins in and that begins no page. */
  margins?: boolean;
  /** The design is that of a page laid by hand, and so of this page alone. */
  alone?: boolean;
  /** Of an element: it alone has the box that is taken, and what is of that on all its pages is said there. */
  has?: boolean;
  /** It cannot be chosen: a page comes again only for a box with a text. */
  off?: boolean;
  /** It is the document itself, of which what is said is said wherever its settings are. */
  document?: boolean;
}

/** The margins of a page, as the dials they are. */
const MARGINS: ReadonlySet<DialId> = new Set(['inner', 'outer', 'top', 'foot'] as const);

/** A place told from the others. */
export const keyOf = ({ at, element, of }: Place) =>
  at === 'within' ? element : at === 'on' ? at : (of ?? at);

/** How much a place has, against others that what is taken can hold at; of an element, and of a text in several boxes, see `isWider`. */
function reachOf({ at, of, alone }: Place): number {
  if (alone) return 0;
  switch (at) {
    // Of a cell its row and its column have more.
    case 'here':
      return /^(row|column)-/.test(of ?? '') ? 1 : 0;
    case 'after':
    case 'on':
      return 1;
    case 'within':
      return 2;
    case 'again':
      return 3;
    default:
      return of === undefined ? 4 : 3;
  }
}

/**
 * Whether a place has all that another has, and more: then what was just said there can come to hold here, and nothing
 * that had it is without it. *Only here* is within *After …*, that within *In “…”*, and that within *All
 * text*; *This page* within *From here on*, that within *Every page of “Opening”*, and that within *All pages*. Of two
 * elements the one that the other stands in is the wider. Where neither has all of the other, as an element and the pages
 * from one on, neither is wider. `isIn` says whether an element stands in another.
 */
export function isWider(
  to: Place,
  than: Place,
  isIn: (element: string, over: string) => boolean,
): boolean {
  // All boxes of a text have the one that is taken, and are of whatever pages.
  if (than.at === 'through') return false;
  if (to.at === 'through') return reachOf(than) === 0;
  const both = [to.at, than.at];
  if (both.includes('within') && both.includes('on')) return false;
  if (to.at === 'within' && than.at === 'within')
    return to.element !== than.element && isIn(than.element, to.element);
  // From a page on it is on all pages that have it, of whatever design.
  if (than.at === 'on' && to.at === 'everywhere' && to.of !== undefined && to.of !== than.of)
    return false;
  return reachOf(to) > reachOf(than);
}

/** What an adjustment of what is taken is made at. */
export type Target = Pick<Adjustment, 'on' | 'from' | 'to' | 'box' | 'drawn'> & { element: string };

/** Where an adjustment of what is taken is made; nothing where it has no place in a text of the writer's, or none of its own. */
export function targetOf({ way, map, there, drawn }: Taken): Target | null {
  const step = stepOf(way);
  // A box that was drawn is the adjustment that says all of it, wherever that is kept.
  if (step === 'box' && drawn) {
    const { element, from, box } = drawn;
    return { on: 'box', element, box, drawn: true, ...(from ? { from } : {}) };
  }
  if (step === 'element' && way.element)
    return { on: 'paragraph', element: way.element, from: { steps: ['name'], at: 0 } };
  if (step === 'page' || step === 'box') {
    // Of a box that each line has one of, one alone is not told from the others. And what is said
    // of a page goes with a letter of the writer's.
    if (!map?.from?.element || isMade(map.from.steps)) return null;
    if (step === 'box' && (!there?.box || there.box.byLine)) return null;
    const { element, steps, at } = map.from;
    return {
      element,
      from: { steps, at },
      ...(step === 'box' ? { on: 'box', box: way.box!.name } : { on: 'page' }),
    };
  }
  if (step === 'table' || step === 'cell') {
    const { element, steps } = way.table!.place;
    return element ? { on: 'table', element, from: { steps, at: 0 } } : null;
  }
  const { thing } = way;
  const element = thing?.place.element;
  // A note that a citation made has no text of its own, nor have words in a margin, which stand in
  // the paragraph, nor what the program makes.
  if (!thing || !element || thing.cited !== undefined || thing.style === 'line-margin') return null;
  const { steps } = thing.place;
  if (isMade(steps)) return null;
  const stretch = (on: Adjustment['on'], of: { from: number; to: number } | null): Target | null =>
    of && of.to > of.from
      ? { on, element, from: { steps, at: of.from }, to: { steps, at: of.to } }
      : null;
  switch (step) {
    case 'thing':
      return {
        on: thing.kind === 'picture' ? 'picture' : 'paragraph',
        element,
        from: { steps, at: 0 },
      };
    case 'line':
      return stretch('line', there?.line ? written(there.line) : null);
    case 'word':
      return stretch('words', way.word!);
    // Of a sign that the program writes nothing is said alone; the first words of a paragraph are words.
    case 'sign':
      return isLead(way.sign!) ? stretch('words', way.sign!) : null;
    case 'space':
      return stretch('space', way.space!);
    default:
      return null;
  }
}

/** The elements of the document that something stands in, the nearest first, without the document itself. */
function standsIn({ project, at }: About, element: string): string[] {
  const way = project.pathTo(element);
  const from = way.indexOf(at);
  return from < 0 ? [] : way.slice(from + 1).reverse();
}

/** The design of pages that all others are based on. */
const TEXT = 'text';
const OF_TEXT = `pages/${TEXT}/`;

/** The design of pages that a path is in, by its name. */
const designIn = (path: string) => fromStep(path.split('/')[1]);

/** What everywhere is called of an image, a table and a formula: all of them in the document. */
const EVERYWHERE: Record<string, string> = {
  picture: 'pages-all-images',
  table: 'pages-all-tables',
  formula: 'pages-all-formulas',
};
const thingOf = (way: Way): string =>
  stepOf(way) === 'table' ? 'table' : stepOf(way) === 'thing' ? (way.thing?.kind ?? '') : '';

/** The places where an adjustment of what is taken can hold, from here alone outwards. */
export function placesOf(taken: Taken, about: About): Place[] {
  const { way, map, there, told } = taken;
  const step = stepOf(way);
  const everywhere = (id: string): Place => ({ at: 'everywhere', element: about.at, name: t(id) });
  /** All that is of the style of a path, by the name of that. */
  const like = (path: string): Place => ({
    ...{ at: 'everywhere', element: about.at },
    name: everyTold(about, fromStep(path.split('/')[1] ?? '')),
  });
  if (step === 'document') return [{ ...everywhere('pages-whole-document'), document: true }];
  // A kind is said for the whole document, of its style, and nowhere nearer.
  if (step === 'kind') return told?.path === undefined ? [] : [like(told.path)];
  if (step === 'box' && !there?.box) return [];
  const ofPage = step === 'page' || step === 'box';
  const out: Place[] = [];
  const target = targetOf(taken);
  const here = (id: string, of?: string) =>
    out.push({
      at: 'here',
      element: target!.element,
      ...(of === undefined ? {} : { of }),
      name: t(id),
    });
  if (target && step === 'cell') {
    // What is said of a cell, its row and its column is said of the table, counted from one.
    const [row, cell] = way.cell!;
    const column = there?.cell;
    here('pages-only-here', `cell-${row + 1}-${cell + 1}`);
    here('pages-row-of-it', `row-${row + 1}`);
    // One that goes over several has none of its own.
    if (column && (column.columns ?? 1) === 1)
      here('pages-column-of-it', `column-${column.column + 1}`);
    return out;
  }
  // A page laid by hand has a design of its own, where what is said of it alone is said (`laying.ts`).
  const own = ofPage && map?.own && map.design ? map.design : null;
  if (own) out.push({ ...everywhere('pages-only-this-page'), of: own, alone: true });
  else if (target) here(ofPage ? 'pages-only-this-page' : 'pages-only-here');
  const { on } = taken;
  const laid = taken.page?.laid;
  const boxPath = there?.box?.path;
  // Its page comes again from then on, where there is none like it yet.
  const again = !!taken.alone && !!laid?.noneLike;
  const from = !!on || (!!taken.alone && !laid?.follows);
  // An image of a text stands in it once: one that was placed is on its page, and on no others.
  const ofText = step === 'box' && there?.box?.carries === 'figure' && !there.box.waits;
  if (ofText && taken.alone && out.length) return out;
  if (step === 'box' && from && boxPath && !ofText) {
    out.push({
      at: 'on',
      element: about.at,
      // One that this page alone has comes to be of the design that all others are based on.
      of: on?.of ?? TEXT,
      name: t('pages-from-here-on'),
      // From the first of its pages on is the same as on every one of them.
      ...(on?.begins || on?.first ? { begun: true } : {}),
    });
    const off = hasPages(there.box) ? {} : { off: true };
    if (again) out.push({ at: 'again', element: about.at, name: t('pages-every-page'), ...off });
  }
  // What is the same on every page runs through no boxes.
  const same = (told?.look as { same?: unknown } | undefined)?.same === true;
  const text = step === 'box' && !same ? textOf(there?.box) : null;
  if (text)
    out.push({
      at: 'through',
      element: text,
      name: t('pages-all-boxes-of', { name: elementName(about, text) }),
    });

  const path = !ofPage
    ? step === 'space'
      ? undefined
      : told?.path
    : step === 'box'
      ? there?.box?.path
      : map?.paths?.width;
  if (path === undefined) return out;
  const { thing } = way;
  // An element is taken for its name.
  const of = heldBy(way)?.place.element ?? way.element;
  let elements: string[] = [];
  const { within = [], beginsIn = [] } = map ?? {};
  // A margin is said in any element that the text of the page begins in; all else of a page, in one that begins it.
  if (ofPage)
    elements = (step === 'page' ? [...new Set([...beginsIn, ...within])] : within).filter(
      (id) => id !== about.at,
    );
  else if (of) {
    elements = standsIn(about, of);
    // A heading is the name of its element, and there is one: it begins with the one over that.
    if ((way.over || (thing && (isNameOf(thing) || isNumberOf(thing)))) && elements[0] === of)
      elements.shift();
  }
  for (const id of elements)
    out.push({
      at: 'within',
      element: id,
      name: t('pages-in', { name: elementName(about, id) }),
      ...(ofPage && !within.includes(id) ? { margins: true } : {}),
    });
  if (!ofPage) {
    const after = told && 'after' in told ? told.after : undefined;
    const [, what] = /-after-(.+)$/.exec(fromStep(after?.slice('styles/'.length) ?? '')) ?? [];
    if (step === 'thing' && after && what)
      out.push({
        at: 'after',
        of: after,
        element: about.at,
        name: afterTold(about, what),
      });
    const every = EVERYWHERE[thingOf(way)];
    out.push(every ? everywhere(every) : like(path));
  } else {
    // The pages that are made as this one, where not all are; and all, where something is said of those.
    const design = own
      ? (taken.page?.laid?.based ?? TEXT)
      : (map?.design ?? (path.startsWith(OF_TEXT) ? TEXT : designIn(path)));
    const said = [path, ...Object.values(map?.paths ?? {})];
    const named = taken.whole?.look.designsCalled as Record<string, string> | undefined;
    const called = named?.[design] ?? (laid?.design === design ? laid.called : undefined);
    if (design !== TEXT && !again)
      out.push({
        ...everywhere('pages-all-pages'),
        of: design,
        name: everyPageTold(design, called),
      });
    if (said.some((one) => one.startsWith(OF_TEXT))) out.push(everywhere('pages-all-pages'));
  }
  return out;
}

/**
 * The place where what is asked of a dial holds, where one is chosen: that;
 * or where it cannot be said there, the nearest further out where it can be,
 * or else the nearest further in.
 */
export function placeFor(
  dial: Dial,
  places: readonly Place[],
  chosen: Place | undefined,
): Place | undefined {
  const can = (place: Place) => namesAt(dial, place).length > 0;
  const whole = dial.ofAll && places.find((place) => place.has && can(place));
  if (whole) return whole;
  const through = dial.ofText && places.find((place) => place.at === 'through');
  if (through) return through;
  const isOfMany = (place: Place | undefined) =>
    place?.at === 'within' || (place?.at === 'everywhere' ? !place.alone : !!place?.begun);
  if (dial.home !== undefined && !isOfMany(chosen))
    return places.find(
      (place) => place.at === 'everywhere' && !place.alone && (place.of ?? TEXT) === dial.home,
    );
  // The box that is to be there from here on is not on the pages yet.
  if (chosen?.at === 'again' || (chosen?.at === 'on' && !chosen.begun)) return undefined;
  if (!chosen || can(chosen)) return chosen;
  const at = places.findIndex((place) => keyOf(place) === keyOf(chosen));
  return places.slice(at + 1).find(can) ?? places.slice(0, Math.max(0, at)).findLast(can);
}

/**
 * The place that is shown at first. Of a page and a box on it that is this page alone, until more is
 * chosen; but where it is the only one of its design yet, or nothing can be said of it alone, as of an
 * empty one that repeats, what is said is of all that are made as it is, and no others. A box that begins
 * here is what is there from here on. Of all else it is the nearest where something is said; or here alone
 * for what is one of many, and everywhere for the rest, or in a text that stands in a box of its own, that text.
 */
export function firstPlace(
  { way, only, drawn, on, there }: Taken,
  places: readonly Place[],
  isSaid: (place: Place) => boolean,
): Place | undefined {
  const step = stepOf(way);
  if (step === 'page' || step === 'box') {
    const here = places.find((place) => place.at === 'here' || place.alone);
    const alike =
      places.find((place) => place.at === 'everywhere' && !place.alone) ?? places.at(-1);
    if (on?.begins) return places.find((place) => place.at === 'on') ?? here;
    if (!here) return alike;
    return only && !drawn && !here.alone && !isSaid(here) ? alike : here;
  }
  const one = ['line', 'word', 'space', 'table', 'cell'].includes(step);
  const first = one || way.thing?.kind === 'picture';
  // A text in a box of its own is a thing by itself, whatever is said of all others.
  const own = there?.box?.carries === 'element' ? there.box.said : undefined;
  const last = places.findIndex((place) => place.at === 'within' && place.element === own);
  const near = own && last >= 0 ? places.slice(0, last + 1) : places;
  return near.find(isSaid) ?? (first ? places[0] : near.at(-1));
}

// ---- what is said ----

/** What is said of a dial at a place, by the names or the paths it is said by there; nothing in `said` where nothing is. */
export interface Saying {
  said: Record<string, unknown>;
  /** What was asked of a line, of a space or of how the lines of a paragraph fall has the surroundings it was asked in; and of a line, where that was. */
  asked?: AskedIn;
  from?: Adjustment['from'];
  to?: Adjustment['to'];
}

export const isSaid = ({ said }: Saying) => Object.keys(said).length > 0;

/**
 * What is asked of a paragraph for how its lines fall, by its names: a line more, or fewer. The reason for it is gone
 * once its words are others: so it is asked in its surroundings, as what is asked of a line is (`AskedIn`), and is
 * kept apart from what else is said of the paragraph, which holds whatever is written there.
 */
const OF_LINES: ReadonlySet<string> = new Set(['moreLines']);
/** Whether some names are of that alone. */
export const isOfLines = (names: readonly string[]) =>
  names.length > 0 && names.every((name) => OF_LINES.has(name));

const moreOf = (value: unknown): number | null =>
  value && typeof value === 'object' && typeof (value as { by?: unknown }).by === 'number'
    ? (value as { by: number }).by
    : null;

/** Whether it is fixed: so much, or the words of a line as they were, whatever else is said; not where it is said to be nothing. */
export const isFixed = ({ said }: Saying): boolean =>
  'whole' in said
    ? said.whole === true
    : !('spaces' in said) &&
      Object.values(said).some((v) => v !== null) &&
      Object.values(said).every((v) => moreOf(v) === null);

/** The names a dial is said by at a place; none where it cannot be said there. */
export function namesAt(dial: Dial, place: Place): readonly string[] {
  const { here, own, at, paths } = dial;
  const { of } = place;
  if (place.margins && !MARGINS.has(dial.id)) return [];
  if (place.at === 'again' || (place.at === 'on' && !place.begun)) return [];
  // Of all boxes of a text it is said of each as of one alone.
  if (place.at === 'through') return at ? [] : (dial.ofText ?? here);
  if (place.at === 'here') {
    if (!of) return at ? [] : (own ?? here);
    const part = of.slice(0, of.indexOf('-')) as PartOfTable;
    return at && !at.includes(part) ? [] : here.map((name) => `${of}:${name}`);
  }
  if (!paths || ((dial.whole || (dial.ofAll && !place.has)) && place.at === 'within')) return [];
  // What is said of the style of the paragraph is said of the one that it has there; what its box says holds over that.
  if (place.at === 'after')
    return !dial.byBox && paths.every((path) => path.startsWith('styles/'))
      ? paths.map((path) => path.replace(/^styles\/[^/]+/, of!))
      : [];
  if (place.at === 'within') return paths;
  if (place.document || !paths.every((path) => path.startsWith('pages/'))) return paths;
  // Of these pages alone it can always be said; of all, only where no nearer design says it.
  if (of) return paths.map((path) => path.replace(/^pages\/[^/]+\//, `pages/${asStep(of)}/`));
  return paths.every((path) => path.startsWith(OF_TEXT)) ? paths : [];
}

/**
 * Of what is said of all texts of a style at a place, by some names: each box that such a text stands in by the path of the
 * same there, and whether it says it. None at any other place.
 */
export function inBoxes(
  { boxes = {} }: Dial,
  { at, of }: Place,
  names: readonly string[],
): { path: string; says: boolean }[] {
  if (at !== 'everywhere' || of !== undefined) return [];
  const settings = names.map((name) => name.slice(name.lastIndexOf('/') + 1));
  return Object.entries(boxes).flatMap(([box, says]) =>
    settings.map((name) => ({ path: `${box}/${name}`, says: says.includes(name) })),
  );
}

/** The lengths that can be said as a part of what they would be, each with the name that says that (`SCALES` in `crates/pages/src/read/settings.rs`). */
const PARTS: Readonly<Record<string, string>> = { size: 'scale', lineSpacing: 'lineScale' };

/**
 * The name that says a length as a part of what it would be, at the same place:
 * `styles/quote/scale` of `styles/quote/size`, `head:lineScale` of
 * `head:lineSpacing`. None of any other.
 */
export function partOf(name: string): string | undefined {
  const at = Math.max(name.lastIndexOf('/'), name.lastIndexOf(':')) + 1;
  const part = PARTS[name.slice(at)];
  return part && name.slice(0, at) + part;
}

/** Some names with what says each of them as a part, where it can be said so. */
export const withParts = (names: readonly string[]): string[] => [
  ...names,
  ...names.flatMap((name) => partOf(name) ?? []).filter((part) => !names.includes(part)),
];

/**
 * The names that a saying writes: its own, and what says a length as a part of
 * what it would be with each that is fixed, made a part, or let go of, so that
 * the part does not stay to make it larger. A length that is asked to be so
 * much more keeps its part, which it is more than.
 */
export function writtenNames(names: readonly string[], said: Record<string, unknown>): string[] {
  const out = [...names];
  for (const name of names) {
    const [part, now] = [partOf(name), said[name]];
    if (part && !out.includes(part) && (now === undefined || typeof now === 'number'))
      out.push(part);
  }
  return out;
}

/** Whether it is kept there as a change of the design, and not as an adjustment at its place in the text. */
export const isOfDesign = (dial: Dial, place: Place) => place.at !== 'here' || !!dial.own;

/** Whether it can be asked to be less and more there, and so fixed too: the spaces of a line only at that line, whose words it then keeps. */
export const canFix = (dial: Dial, place: Place) =>
  (dial.of === 'length' && !dial.steps) || (dial.of === 'spaces' && place.at === 'here');

/**
 * What is said of a dial at a place once it was asked to be so many steps
 * more, or less where they are below nought: so much more than what was asked
 * there before; of what is fixed, another number, which is fixed too.
 * Nothing is left of it where it comes to nothing. `line` is what a wish of a
 * line alone is made of: how its spaces are, and its surroundings.
 */
export function asked(
  dial: Dial,
  place: Place,
  now: Saying,
  steps: number,
  line?: { spaces: number; asked?: AskedIn },
): Saying {
  if (dial.of === 'spaces' && place.at === 'here') {
    const spaces = line?.spaces ?? 0;
    return {
      said: { spaces: steps > 0 ? { over: spaces } : { under: spaces } },
      ...(line?.asked ? { asked: line.asked } : {}),
    };
  }
  const { per = 1 } = dial;
  const step = ((dial.of === 'spaces' ? SPACES_BY : dial.step) * steps) / per;
  const said: Record<string, unknown> = {};
  // What a box says is let go of where it is said of all such texts, and more of that is another number.
  const ofBox = !!dial.byBox && dial.of !== 'spaces' && place.at === 'everywhere';
  for (const name of namesAt(dial, place)) {
    const is = ((dial.value as number | null) ?? dial.from ?? 0) / per;
    const before = ofBox ? is : (now.said[name] ?? (dial.steps ? is : undefined));
    if (typeof before === 'number') said[name] = rounded(before + step);
    else {
      const by = rounded((moreOf(before) ?? 0) + step);
      if (by) said[name] = { by };
    }
  }
  // A space between two words is asked for in its surroundings, as a line is.
  const around = place.at === 'here' && Object.values(said).some((v) => moreOf(v) !== null);
  return { said, ...(around && line?.asked ? { asked: line.asked } : {}) };
}

/** What is said of a dial at a place once it is fixed at a value, or chosen; of a line, its words. */
export function fixed(dial: Dial, place: Place, value: unknown): Saying {
  if (dial.of === 'spaces') return { said: { whole: true } };
  const names = namesAt(dial, place);
  const to = typeof value === 'number' ? rounded(value / (dial.per ?? 1)) : value;
  const inDesign = isOfDesign(dial, place) ? dial.inDesign : undefined;
  const all = (inDesign ?? dial.spread)?.(to) ?? names.map(() => to);
  return {
    said: Object.fromEntries(
      names.flatMap((name, i) => (all[i] === undefined ? [] : [[name, all[i]]])),
    ),
  };
}

/** Whether a step of less can be taken: something is always left. `spaceMin` is the least that a space may be, in parts of one. */
export function canLess(dial: Dial, place: Place, told?: Taken['told']): boolean {
  if (isChosen(dial)) return false;
  if (dial.of !== 'spaces')
    return within(dial, rounded(((dial.value as number | null) ?? dial.from ?? 0) - dial.step));
  const least = told?.look.spaceMin;
  return place.at === 'here' || typeof least !== 'number' || least - SPACES_BY > 0.001;
}

// ---- which adjustments are of what is taken ----

/** Whether a letter of the writer's stands on a page. */
function standsOn(map: PageMap, spot: Spot): boolean {
  const first = map.from;
  const at = (of: Pick<Spot, 'element' | 'steps'>) =>
    of.element === spot.element && sameWay(of.steps, spot.steps);
  if (first && at(first) && first.at === spot.at) return true;
  return map.boxes.some((box) =>
    box.things.some(
      (thing) =>
        at(thing.place) &&
        (!thing.lines ||
          thing.lines.some((line) => {
            const of = written(line);
            return of && of.from <= spot.at && spot.at < of.to;
          })),
    ),
  );
}

/** How many letters two stretches have in common. */
const shared = (a: { from?: { at: number }; to?: { at: number } }, b: typeof a) =>
  a.from && a.to && b.from && b.to
    ? Math.min(a.to.at, b.to.at) - Math.max(a.from.at, b.from.at)
    : 0;

/** Whether a paragraph is one of those from one to another: what was said of one that the writer has divided since is said of all that it became. */
function isAmong(steps: readonly Step[], from: readonly Step[], to: readonly Step[]): boolean {
  if (sameWay(steps, from)) return true;
  const last = steps.length - 1;
  const block = (way: readonly Step[]) => {
    const step = way.length === steps.length ? way[last] : undefined;
    return typeof step === 'object' && 'block' in step ? step.block : NaN;
  };
  return (
    sameWay(steps.slice(0, last), from.slice(0, last)) &&
    sameWay(steps.slice(0, last), to.slice(0, last)) &&
    block(from) <= block(steps) &&
    block(steps) <= block(to)
  );
}

/**
 * Of some adjustments, those that were made of what is taken, the surest
 * last. A wish of a line is of that which has the middle of its words, as the
 * core takes it, since the paragraph was divided again for it; an adjustment
 * of a page is of the page on which its letter stands.
 */
export function madeOf(
  target: Target,
  adjusted: readonly Adjusted[],
  map: PageMap | undefined,
): Adjusted[] {
  const sure = (one: Adjusted): number => {
    if (one.on !== target.on) return 0;
    // Of one that is always on its page, by the number of that.
    if (one.on === 'box' && !one.from && !one.drawn)
      return one.box === target.box && one.said.onPage === map?.number ? 2 : 0;
    if (!one.from) return 0;
    if (one.on === 'page' || one.on === 'box') {
      if (one.box !== target.box || !map) return 0;
      if (!standsOn(map, { element: one.element, ...one.from })) return 0;
      const begins = one.element === target.element && one.from.at === target.from!.at;
      return begins && sameWay(one.from.steps, target.from!.steps) ? 2 : 1;
    }
    if (one.element !== target.element) return 0;
    if (one.on === 'paragraph')
      return Number(isAmong(target.from!.steps, one.from.steps, (one.to ?? one.from).steps));
    if (!sameWay(one.from.steps, target.from!.steps)) return 0;
    if (one.on === 'picture' || one.on === 'table') return 1;
    if (one.on === 'line') {
      const middle = Math.floor((one.from.at + (one.to?.at ?? one.from.at)) / 2);
      if (middle < target.from!.at || middle >= target.to!.at) return 0;
    }
    return Math.max(0, shared(one, target));
  };
  return adjusted
    .map((one) => ({ one, how: sure(one) }))
    .filter(({ how }) => how > 0)
    .sort((a, b) => a.how - b.how)
    .map(({ one }) => one);
}

/**
 * What is taken, with the colours and the fonts that were said of it by hand by a name of the document, `@accent`: told
 * by that, as the core tells it of what the design says.
 */
export function withNames(now: Taken, made: readonly Adjusted[]): Taken {
  const { told } = now;
  const isName = (value: unknown): value is string =>
    typeof value === 'string' && value.includes('@');
  const said = Object.assign({}, ...made.map((one) => one.said)) as Record<string, unknown>;
  const named = Object.fromEntries(
    Object.entries(said).filter((one): one is [string, string] => isName(one[1])),
  );
  if (!told || !Object.keys(named).length) return now;
  return { ...now, told: { ...told, named: { ...told.named, ...named } } };
}

/** The elements that may keep an adjustment of what is taken: of a page, all that stand on it, and the one whose pages they are. */
export function keepersOf(target: Target, map: PageMap | undefined, at: string): string[] {
  if (target.on !== 'page' && target.on !== 'box') return [target.element];
  const on = (map?.boxes ?? []).flatMap((box) => box.things.map((thing) => thing.place.element));
  return [...new Set([target.element, at, ...on.filter((id): id is string => !!id)])];
}
