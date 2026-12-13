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
import type { AskedIn, LookTold, MapLine, PageMap, PageOf, Spot, Step } from '$lib/api/pages';
import { hasDesignOfItsOwn } from '$lib/document/designs';
import { t } from '$lib/i18n';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import { isMade, sameWay } from '$lib/project/model/spots';
import { elementName, nameOf, type About } from './told';
import { heldBy, stepOf, type There, type ThingOf, type Way } from './ways';

export type DialId = 'font' | 'size' | 'spacing' | 'number' | 'spaces' | 'width' | 'height';

export interface Dial {
  id: DialId;
  name: string;
  /** What is turned: a length, the font, how an element is numbered, or how open the spaces of a line are. */
  of: 'length' | 'font' | 'number' | 'spaces';
  /**
   * As it is now: a length in points; the spaces of a line as they are from
   * their best; a number by an example of it, `1.1` or `Chapter I`, and nothing
   * where there is none.
   */
  value: number | string;
  /** What is chosen from, of a number. */
  options?: readonly string[];
  /** What a length is told and read in. */
  unit: 'mm' | 'pt';
  /** How far less and more go, in points; in an element and everywhere the spaces of lines go by parts of a space. */
  step: number;
  /** A length is never less than this, and always more than nought. */
  least: number;
  less: string;
  more: string;
  /** The names it is said by at one place. */
  here: readonly string[];
  /** Where the design says it, each by its path; nothing where it is said at its place alone. */
  paths: readonly string[] | null;
}

/** Whether a thing is the name of an element, or its number alone. */
const isNameOf = ({ place }: ThingOf) => place.steps.length === 1 && place.steps[0] === 'name';

/** What is taken, with what is known of it: the page it stands on and its map, what stands there, and how its text is set. */
export interface Taken {
  way: Way;
  page?: PageOf;
  map?: PageMap;
  there?: There;
  told?: LookTold | null;
}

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

/** Whether a dial can be turned to a length. */
export const within = (dial: Dial, points: number) => points > 0 && points >= dial.least;

/** Whether a dial is chosen from a list, and not turned. */
export const isChosen = (dial: Dial) => dial.of === 'font' || dial.of === 'number';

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

/** The dials of what is taken; none where it can hold nowhere, or is not known yet. */
export function dialsOf(taken: Taken, about: About): Dial[] {
  if (!placesOf(taken, about).length) return [];
  const { way, page, map, there, told } = taken;
  const look = told?.look;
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
    least: 0,
    less: t(less),
    more: t(more),
    ...rest,
  });
  /** Where the design says settings of a text. A word that looks as the text it stands in has no place of its own there. */
  const paths = (...names: string[]) =>
    told?.path === undefined
      ? null
      : names.map((name) => told.paths?.[name] ?? `${told.path}/${name}`);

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
  /** How an element is numbered, whether its name is printed or not. */
  const numbered = (): Dial[] => {
    if (!look) return [];
    const sign = typeof look.sign === 'string' ? look.sign : '';
    return [
      dial('number', t('pages-number'), SIZES, {
        of: 'number',
        value: look.numbered === true ? sign : '',
        options: numberForms(told?.division, sign),
        step: 0,
        here: ['numbered', 'sign'],
        paths: paths('numbered', 'sign'),
      }),
    ];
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
      return there?.box
        ? sides(there.box, (side) => there.box!.path && `${there.box!.path}/${side}`)
        : [];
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
      if (way.thing!.kind === 'formula') return letters(['size']);
      if (way.thing!.kind !== 'picture')
        return [
          ...letters(['font', 'size', 'spacing']),
          ...(isNameOf(way.thing!) ? numbered() : []),
        ];
      return there?.thing
        ? [
            dial('width', t('pages-width'), SIZES, {
              value: there.thing.width,
              step: 5 * PT_PER.mm,
              here: ['width'],
              paths: paths('width'),
            }),
          ]
        : [];
    case 'table':
      return there?.thing
        ? [
            dial('width', t('pages-width'), ACROSS, {
              value: there.thing.width,
              step: 5 * PT_PER.mm,
              here: ['width'],
              paths: paths('width'),
            }),
          ]
        : [];
    case 'cell': {
      // That of its column, which is said of the table. One that goes over several has none of its own.
      const cell = there?.cell;
      return cell && (cell.columns ?? 1) === 1
        ? [
            dial('width', t('pages-column-width'), ACROSS, {
              value: cell.width,
              step: PT_PER.mm,
              here: [`column-${cell.column + 1}`],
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
              value: there.area.width,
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

// ---- where it can hold ----

export interface Place {
  at: 'here' | 'within' | 'everywhere';
  /** The element that keeps what is said: that which has the place, that which it holds in, or the document that is shown. */
  element: string;
  name: string;
}

/** A place told from the others. */
export const keyOf = ({ at, element }: Place) => (at === 'within' ? element : at);

/** What an adjustment of what is taken is made at. */
export type Target = Pick<Adjustment, 'on' | 'from' | 'to' | 'box'> & { element: string };

/** Where an adjustment of what is taken is made; nothing where it has no place in a text of the writer's, or none of its own. */
export function targetOf({ way, map, there }: Taken): Target | null {
  const step = stepOf(way);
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

/** The places where an adjustment of what is taken can hold, from here alone outwards; none of the document, which is not adjusted yet. */
export function placesOf(taken: Taken, about: About): Place[] {
  const { way, map, there, told } = taken;
  const step = stepOf(way);
  if (step === 'document') return [];
  // What stands in a box of its own is as large as that, whatever is said of images.
  if (way.thing?.kind === 'picture' && there?.box?.carries === 'picture') return [];
  if (step === 'box' && (!there?.box || there.box.carries === 'text')) return [];
  const ofPage = step === 'page' || step === 'margin' || step === 'box';
  const out: Place[] = [];
  const target = targetOf(taken);
  if (target)
    out.push({
      at: 'here',
      element: target.element,
      name: t(ofPage ? 'pages-only-this-page' : 'pages-only-here'),
    });

  const path = !ofPage
    ? step === 'space' || step === 'cell'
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
  if (ofPage)
    elements = (map?.within ?? []).filter(
      (id) => id !== about.at && !hasDesignOfItsOwn(about.project, id),
    );
  else if (of) {
    elements = standsIn(about, of);
    // A heading is the name of its element, and there is one: it begins with the one over that.
    if ((way.over || (thing && isNameOf(thing))) && elements[0] === of) elements.shift();
  }
  for (const id of elements)
    out.push({ at: 'within', element: id, name: t('pages-in', { name: elementName(about, id) }) });
  const all = !ofPage
    ? 'pages-everywhere'
    : path.startsWith('pages/text/')
      ? 'pages-all-pages'
      : 'pages-every-page';
  out.push({ at: 'everywhere', element: about.at, name: t(all) });
  return out;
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

/** The names a dial is said by at a place. */
export const namesAt = (dial: Dial, place: Place): readonly string[] =>
  place.at === 'here' ? dial.here : (dial.paths ?? []);

/** Whether it can be fixed there: the spaces of a line only at that line, whose words it then keeps. */
export const canFix = (dial: Dial, place: Place) =>
  dial.of === 'length' || (dial.of === 'spaces' && place.at === 'here');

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
  const step = (dial.of === 'spaces' ? SPACES_BY : dial.step) * steps;
  const said: Record<string, unknown> = {};
  for (const name of namesAt(dial, place)) {
    const before = now.said[name];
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

/** What is said of a dial at a place once it is fixed at a value; of a line, its words. */
export function fixed(dial: Dial, place: Place, value: number | string): Saying {
  if (dial.of === 'number') {
    const [numbered, sign] = namesAt(dial, place);
    return { said: value ? { [numbered]: true, [sign]: value } : { [numbered]: false } };
  }
  if (dial.of === 'spaces') return { said: { whole: true } };
  const to = typeof value === 'number' ? rounded(value) : value;
  return { said: Object.fromEntries(namesAt(dial, place).map((name) => [name, to])) };
}

/** Whether a step of less can be taken: something is always left. `spaceMin` is the least that a space may be, in parts of one. */
export function canLess(dial: Dial, place: Place, told?: LookTold | null): boolean {
  if (isChosen(dial)) return false;
  if (dial.of === 'length') return within(dial, rounded((dial.value as number) - dial.step));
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
