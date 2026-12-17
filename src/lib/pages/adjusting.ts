/**
 * What can be adjusted of what is taken of a page, and where it can hold (the
 * plan of the new typesetting, step 10). Plain functions over the map of the
 * page and what the core tells of a text, tested on their own; what is said
 * now, and the changes, are in `adjusting.svelte.ts`.
 *
 * Everything that can be adjusted is a dial: a name, its value as it is now,
 * how far one step of less or more goes, and by which settings it is said. A
 * length is asked to be so much more than it would be, `{ by: 2 }`, or fixed
 * as a plain number; which of the two is told by the value alone.
 *
 * Where it holds is a place: here alone; each of the elements that it stands
 * in, the nearest first; and everywhere like it in the document that is shown.
 * Here alone is an adjustment, kept at its place in the text; the others are
 * changes of the design by their paths, kept by the element they hold in. The
 * paths are told by the core, and never worked out here.
 */

import { untrack } from 'svelte';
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
import { hasDesignOfItsOwn, labelsAt } from '$lib/document/designs';
import type { Labelled } from '$lib/editor/schema';
import { labelChoices, NEW_LABEL, ownLabelsIn } from '$lib/figures/labels';
import { t } from '$lib/i18n';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import { isMade, sameWay } from '$lib/project/model/spots';
import { elementName, nameOf, type About } from './told';
import { textOf } from './through/text-of';
import { heldBy, isPictureBox, stepOf, type There, type ThingOf, type Way } from './ways';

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
  | 'language'
  | 'words'
  | 'fields'
  | 'forms'
  | 'sides'
  | 'dash'
  | 'tabs'
  | 'shape'
  | 'widths'
  | 'panels'
  | 'limits'
  | 'designs'
  | 'divisions'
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
  /** Of which parts of a table it can be said, where not of all. */
  at?: readonly PartOfTable[];
  /** It is of the whole document or of nothing: where notes stand, and how they are counted. */
  whole?: boolean;
  /** At one place alone it is said in the text itself, as the label of an image is, and not as an adjustment. */
  inText?: Labelled;
  /** Where the design says it, each by its path; nothing where it is said at its place alone. */
  paths: readonly string[] | null;
}

/** Whether a thing is the name of an element. */
const isNameOf = ({ place }: ThingOf) => place.steps.length === 1 && place.steps[0] === 'name';
/** Whether a thing is the number of an element that stands by itself, apart from its name. */
const isNumberOf = ({ place }: ThingOf) => place.steps.length === 1 && place.steps[0] === 'number';

/** What is taken, with what is known of it: the page it stands on and its map, what stands there, and how its text is set. */
export interface Taken {
  way: Way;
  page?: PageOf;
  map?: PageMap;
  there?: There;
  /** Of a box that was drawn on this page alone, the adjustment that it is (`drawn-boxes.ts`). */
  drawn?: Adjusted;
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

/** The words for less and more of a thing, and of how far one end of it is from the other. */
const SIZES = ['pages-smaller-it', 'pages-larger-it'] as const;
const ACROSS = ['pages-narrower', 'pages-wider'] as const;
const UP = ['pages-lower', 'pages-higher'] as const;
const BETWEEN = ['pages-tighter', 'pages-looser'] as const;

/** Where the design says a setting of what is taken. A word that looks as the text it stands in has no place of its own there. */
export const pathOf = (told: Taken['told'], name: string): string | undefined =>
  told?.paths?.[name] ?? (told?.path === undefined ? undefined : `${told.path}/${name}`);
/** The same of several; nothing where one of them has none. */
export function pathsOf(told: Taken['told'], names: readonly string[]): string[] | null {
  const all = names.map((name) => pathOf(told, name));
  return all.every((path) => path !== undefined) ? all : null;
}

/** The few dials most asked of what is taken, which the bar has; none where it can hold nowhere, or is not known yet. */
export function dialsOf(taken: Taken, about: About): Dial[] {
  if (!placesOf(taken, about).length) return [];
  const { way, page, map, there, told } = taken;
  const look = lookOf(taken);
  const dial = (
    id: DialId,
    name: string,
    [less, more]: readonly [string, string],
    rest: Pick<Dial, 'value' | 'step' | 'here' | 'paths'> & Partial<Dial>,
  ): Dial => ({
    id,
    name,
    of: 'length',
    unit: 'mm',
    least: LEAST,
    less: t(less),
    more: t(more),
    ...rest,
  });
  const paths = (...names: string[]) => pathsOf(told, names);

  const letters = (which: readonly ('font' | 'size' | 'spacing')[]): Dial[] => {
    if (!look) return [];
    const unit = 'pt';
    const all = {
      font: () =>
        dial('font', t('pages-font'), SIZES, {
          of: 'font',
          value: look.font,
          step: 0,
          here: ['font'],
          paths: paths('font'),
        }),
      size: () =>
        dial('size', t('pages-size'), SIZES, {
          value: look.size,
          unit,
          step: 0.5,
          least: 1,
          here: ['size'],
          paths: paths('size'),
        }),
      spacing: () =>
        dial('spacing', t('pages-line-spacing'), BETWEEN, {
          value: look.lineSpacing,
          unit,
          step: 0.5,
          least: 1,
          here: ['lineSpacing'],
          paths: paths('lineSpacing'),
        }),
    };
    return which.map((id) => all[id]());
  };
  /** The colour of the letters. */
  const colour = (): Dial[] =>
    look
      ? [
          dial('colour', t('adjust-colour'), SIZES, {
            of: 'colour',
            value: typeof look.colour === 'string' ? look.colour : null,
            named: (told as LookTold | undefined)?.named?.colour,
            step: 0,
            here: ['colour'],
            paths: paths('colour'),
          }),
        ]
      : [];
  /** How an element is numbered, whether its name is printed or not. */
  const numbered = (): Dial[] => {
    if (!look) return [];
    const sign = typeof look.sign === 'string' ? look.sign : '';
    return [
      dial('number', t('pages-number'), SIZES, {
        of: 'number',
        ...numberingOf(taken, about),
        options: numberForms((told as LookTold | undefined)?.division, sign),
        step: 0,
        here: ['numbered', 'sign'],
        paths: paths('numbered', 'sign'),
      }),
    ];
  };
  /**
   * Whether an image, a table or a formula is made smaller to the room where
   * it stands (*Make smaller to fit*): a table with its letters, where it is
   * too wide for its words or too high for its room. One in a box of its own
   * is as large as that.
   */
  const fitting = (): Dial[] =>
    look && !isPictureBox(there?.box)
      ? [
          dial('fits', t('pages-fits'), SIZES, {
            of: 'switch',
            value: look.fits === true,
            step: 0,
            here: ['fits'],
            paths: paths('fits'),
          }),
        ]
      : [];
  /** How far all that is in a box is made smaller, where it has no room there: 100 % is never. */
  const shrinking = (path: string | undefined): Dial[] => {
    const box = there?.box;
    if (!box || box.byLine) return [];
    const value = (told?.look as { shrink?: unknown } | undefined)?.shrink;
    const at = told?.paths?.shrink ?? (path && `${path}/shrink`);
    return [
      dial('shrink', t('adjust-shrink'), SIZES, {
        of: 'share',
        value: typeof value === 'number' ? value : 1,
        step: 0.05,
        least: 0.2,
        most: 1,
        here: ['shrink'],
        paths: at ? [at] : null,
      }),
    ];
  };
  /** The label of an image, a table or a formula. */
  const labelled = (): Dial[] => {
    const dial = labelDial(taken, about);
    return dial ? [dial] : [];
  };
  /** The two sides of a page or a box. */
  const sides = (
    of: { width: number; height: number },
    path: (side: 'width' | 'height') => string | undefined,
  ): Dial[] =>
    (['width', 'height'] as const).map((side) => {
      const at = path(side);
      const across = side === 'width';
      return dial(side, t(across ? 'pages-width' : 'pages-height'), across ? ACROSS : UP, {
        value: of[side],
        step: PT_PER.mm,
        here: [side],
        paths: at === undefined ? null : [at],
      });
    });

  switch (stepOf(way)) {
    case 'page':
      return page ? sides(page, (side) => map?.paths?.[side]) : [];
    case 'box':
      // That of the running text is as large as the margins let it be; one that was drawn for it, as it was drawn.
      return [
        ...(there?.box && (there.box.carries !== 'text' || there.box.drawn)
          ? sides(
              there.box,
              (side) => told?.paths?.[side] ?? (there.box!.path && `${there.box!.path}/${side}`),
            )
          : []),
        ...shrinking(there?.box?.path),
      ];
    case 'margin': {
      const margin = way.margin!;
      const value = map?.margins?.[margin];
      if (value === undefined) return [];
      const path = map?.paths?.[margin];
      return [
        dial('width', nameOf(way, about), ACROSS, {
          value,
          step: PT_PER.mm,
          here: [margin],
          paths: path === undefined ? null : [path],
        }),
      ];
    }
    case 'thing':
      // The number of an element, by itself or with its name: its font, how large it is, and its colour (sketch 29c).
      if (isNumberOf(way.thing!)) return [...letters(['font', 'size']), ...colour()];
      if (way.thing!.kind === 'formula') return [...letters(['size']), ...fitting(), ...labelled()];
      if (way.thing!.kind !== 'picture')
        return [
          ...letters(['font', 'size', 'spacing']),
          ...(isNameOf(way.thing!) ? numbered() : []),
        ];
      // What stands in a box of its own is as large as that, whatever is said of images.
      return [
        ...(there?.thing && !isPictureBox(there.box)
          ? [
              dial('width', t('pages-width'), SIZES, {
                value: asSaid(there, there.thing.width),
                step: 5 * PT_PER.mm,
                here: ['width'],
                paths: paths('width'),
              }),
            ]
          : []),
        ...fitting(),
        ...labelled(),
      ];
    case 'table':
      return [
        ...(there?.thing
          ? [
              dial('width', t('pages-width'), ACROSS, {
                value: asSaid(there, there.thing.width),
                step: 5 * PT_PER.mm,
                here: ['width'],
                paths: paths('width'),
              }),
            ]
          : []),
        ...fitting(),
        ...labelled(),
      ];
    case 'cell': {
      // That of its column, which is said of the table. One that goes over several has none of its own.
      const cell = there?.cell;
      return cell && (cell.columns ?? 1) === 1
        ? [
            dial('width', t('pages-column-width'), ACROSS, {
              value: asSaid(there, cell.width),
              step: PT_PER.mm,
              here: ['width'],
              at: ['column'],
              paths: null,
            }),
          ]
        : [];
    }
    case 'element':
      return numbered();
    case 'word':
      return letters(['font', 'size']);
    case 'line':
      return there?.line
        ? [
            dial('spaces', t('pages-spaces'), BETWEEN, {
              of: 'spaces',
              value: there.line.spaces ?? 0,
              step: 1,
              here: ['spaces', 'whole'],
              paths: paths('spaceMin', 'spaceBest', 'spaceMax'),
            }),
          ]
        : [];
    case 'space':
      return there
        ? [
            dial('width', t('pages-space'), SIZES, {
              value: asSaid(there, there.area.width),
              unit: 'pt',
              step: 0.25,
              here: ['width'],
              paths: null,
            }),
          ]
        : [];
    default:
      return [];
  }
}

// ---- the label of an image, a table or a formula ----

/** What has a label, of what is taken: an image, a table, a formula on a line of its own, with the way to it in its element. */
export function labelledOf({
  way,
}: Taken): { kind: Labelled; element: string; steps: Step[] } | null {
  const step = stepOf(way);
  const of = step === 'table' ? way.table : step === 'thing' ? way.thing : undefined;
  const kind =
    step === 'table'
      ? 'table'
      : of?.kind === 'picture'
        ? 'figure'
        : of?.kind === 'formula'
          ? 'equation'
          : null;
  const element = of?.place.element;
  if (!of || !kind || !element || isMade(of.place.steps)) return null;
  return { kind, element, steps: of.place.steps };
}

/**
 * The label of what is taken: said of it alone in the text, as its panel there
 * says it; everywhere it is that of all images, all tables or all formulas
 * of the document (`labels/figure` and the others), which one by itself can
 * still say otherwise. Nothing of what has none.
 */
export function labelDial(taken: Taken, { project, at }: About): Dial | null {
  const of = labelledOf(taken);
  if (!of) return null;
  const own = project.labelSaid(of.element, of.steps);
  if (own === undefined) return null;
  const usually = labelsAt(project, at)[of.kind];
  const value = own ?? usually;
  const { options } = labelChoices(of.kind, value, '', ownLabelsIn(project, at));
  return {
    id: 'label',
    name: t(of.kind === 'equation' ? 'adjust-formula-label' : 'adjust-label'),
    of: 'choice',
    value,
    choices: options.filter((option) => option.value !== NEW_LABEL),
    unit: 'mm',
    step: 0,
    less: '',
    more: '',
    here: ['label'],
    inText: of.kind,
    paths: [`labels/${of.kind}`],
    whole: true,
  };
}

// ---- where it can hold ----

export interface Place {
  /** `through`: all boxes that the text of an element runs through, each where it is kept (`through/all-boxes.ts`). */
  at: 'here' | 'through' | 'within' | 'everywhere';
  /**
   * A part of the table that is taken, `row-2`, by what stands before the
   * names of what is said of it; or the design of these pages alone, where
   * everywhere is every page.
   */
  of?: string;
  /** The element that keeps what is said: that which has the place, that which it holds in, or the document that is shown. */
  element: string;
  name: string;
}

/** A place told from the others. */
export const keyOf = ({ at, element, of }: Place) => (at === 'within' ? element : (of ?? at));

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
  if (step === 'page' || step === 'margin' || step === 'box') {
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
    case 'space':
      return stretch('space', way.space!);
    default:
      return null;
  }
}

/**
 * The elements of the document that something stands in, the nearest first,
 * without the document itself. One that has a design of its own is none of
 * them: what is said in it is said of that design.
 */
function standsIn({ project, at }: About, element: string): string[] {
  const way = project.pathTo(element);
  let from = way.indexOf(at) + 1;
  if (!from) {
    // It stands here in the place of another: what is over that elsewhere has no part in it.
    const all = untrack(() => [...project.nodes.values()].map((node) => node.include));
    from = way.findIndex((id) => all.includes(id));
    if (from < 0) return [];
  }
  return way
    .slice(from)
    .reverse()
    .filter((id) => !hasDesignOfItsOwn(project, id));
}

/** The design of pages that all others are based on. */
const TEXT = 'text';
const OF_TEXT = `pages/${TEXT}/`;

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
  const everywhere = (id: string, of?: string): Place => ({
    at: 'everywhere',
    element: about.at,
    ...(of === undefined ? {} : { of }),
    name: t(id),
  });
  if (step === 'document') return [everywhere('pages-whole-document')];
  // A kind is said for the whole document, of its style, and nowhere nearer.
  if (step === 'kind') return told?.path === undefined ? [] : [everywhere('pages-everywhere')];
  if (step === 'box' && !there?.box) return [];
  const ofPage = step === 'page' || step === 'margin' || step === 'box';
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
  if (own) out.push(everywhere('pages-only-this-page', own));
  else if (target) here(ofPage ? 'pages-only-this-page' : 'pages-only-here');
  const text = step === 'box' ? textOf(there?.box) : null;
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
      : map?.paths?.[way.margin ?? 'width'];
  if (path === undefined) return out;
  const { thing } = way;
  // An element is taken for its name.
  const of = heldBy(way)?.place.element ?? way.element;
  let elements: string[] = [];
  // A margin is said in any element that the text of the page begins in; all else of a page, in one that begins it.
  if (ofPage)
    elements = ((way.margin ? map?.beginsIn : map?.within) ?? []).filter(
      (id) => id !== about.at && !hasDesignOfItsOwn(about.project, id),
    );
  else if (of) {
    elements = standsIn(about, of);
    // A heading is the name of its element, and there is one: it begins with the one over that.
    if ((way.over || (thing && (isNameOf(thing) || isNumberOf(thing)))) && elements[0] === of)
      elements.shift();
  }
  for (const id of elements)
    out.push({ at: 'within', element: id, name: t('pages-in', { name: elementName(about, id) }) });
  if (!ofPage) out.push(everywhere(EVERYWHERE[thingOf(way)] ?? 'pages-everywhere'));
  else {
    // The pages that are made as this one, where not all are; and all, where something is said of those.
    const design = own
      ? (taken.page?.laid?.based ?? TEXT)
      : (map?.design ?? (path.startsWith(OF_TEXT) ? TEXT : path.split('/')[1]));
    const said = [path, ...Object.values(map?.paths ?? {})];
    if (design !== TEXT) out.push(everywhere('pages-every-page', design));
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
  if (!chosen || can(chosen)) return chosen;
  const at = places.findIndex((place) => keyOf(place) === keyOf(chosen));
  return places.slice(at + 1).find(can) ?? places.slice(0, Math.max(0, at)).findLast(can);
}

/** The place that is shown at first: the nearest where something is said; else here alone for what is one of many, and everywhere for the rest. */
export function firstPlace(
  { way }: Taken,
  places: readonly Place[],
  isSaid: (place: Place) => boolean,
): Place | undefined {
  const step = stepOf(way);
  const one = ['line', 'word', 'space', 'table', 'cell'].includes(step);
  const first = one || way.thing?.kind === 'picture';
  return places.find(isSaid) ?? (first ? places[0] : places.at(-1));
}

// ---- what is said ----

/** What is said of a dial at a place, by the names or the paths it is said by there; nothing in `said` where nothing is. */
export interface Saying {
  said: Record<string, unknown>;
  /** What was asked of a line or a space has the surroundings it was asked in, and where that was. */
  asked?: AskedIn;
  from?: Adjustment['from'];
  to?: Adjustment['to'];
}

export const isSaid = ({ said }: Saying) => Object.keys(said).length > 0;

const moreOf = (value: unknown): number | null =>
  value && typeof value === 'object' && typeof (value as { by?: unknown }).by === 'number'
    ? (value as { by: number }).by
    : null;

/** Whether it is fixed: so much, or the words of a line as they were, whatever else is said. */
export const isFixed = ({ said }: Saying): boolean =>
  'whole' in said
    ? said.whole === true
    : !('spaces' in said) &&
      isSaid({ said }) &&
      Object.values(said).every((v) => moreOf(v) === null);

/** The names a dial is said by at a place; none where it cannot be said there. */
export function namesAt(dial: Dial, place: Place): readonly string[] {
  const { here, own, at, paths } = dial;
  const { of } = place;
  // Of all boxes of a text it is said of each as of one alone.
  if (place.at === 'through') return at ? [] : here;
  if (place.at === 'here') {
    if (!of) return at ? [] : (own ?? here);
    const part = of.slice(0, of.indexOf('-')) as PartOfTable;
    return at && !at.includes(part) ? [] : here.map((name) => `${of}:${name}`);
  }
  if (!paths || (dial.whole && place.at === 'within')) return [];
  if (place.at === 'within' || !paths.every((path) => path.startsWith('pages/'))) return paths;
  // Of these pages alone it can always be said; of all, only where no nearer design says it.
  if (of) return paths.map((path) => path.replace(/^pages\/[^/]+\//, `pages/${of}/`));
  return paths.every((path) => path.startsWith(OF_TEXT)) ? paths : [];
}

/** The lengths that can be said as a part of what they would be, each with the name that says that (`SCALES` of the core's `settings.rs`). */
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
  for (const name of namesAt(dial, place)) {
    const before =
      now.said[name] ??
      (dial.steps ? ((dial.value as number | null) ?? dial.from ?? 0) / per : undefined);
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
    if (one.on !== target.on || !one.from) return 0;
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

/** The elements that may keep an adjustment of what is taken: of a page, all that stand on it. */
export function keepersOf(target: Target, map: PageMap | undefined): string[] {
  if (target.on !== 'page' && target.on !== 'box') return [target.element];
  const on = (map?.boxes ?? []).flatMap((box) => box.things.map((thing) => thing.place.element));
  return [...new Set([target.element, ...on.filter((id): id is string => !!id)])];
}
