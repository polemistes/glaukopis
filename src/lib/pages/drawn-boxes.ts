/**
 * A box that is drawn on a page, and how it is kept. Plain functions over the
 * project and the map of a page, tested on their own; whoever calls them
 * makes the step of undo (`Adjusting.change`).
 *
 * **For its page alone** a box is one adjustment, `drawn`, whose `said` is
 * all of it as a design says a box (`BoxSaid`): what it carries, its place
 * from the margins, and whatever else is said of it. Which page that is
 * follows from what the adjustment is kept by:
 *
 * - *what it names*, where that is in the text of the document and begins on
 *   the page: the adjustment is kept by the element that is named, or that has
 *   the picture, without a place, and the box stands on the page where the text
 *   comes to where that was written. So a picture that is placed goes with what
 *   is about it;
 * - *a letter of the page*, that in the middle of its text, of what is not in
 *   what the box names nor the same on every page, and in no note at its foot: the box stands on the page
 *   that has that letter, as all that is said of one page does, and so on the
 *   page that has the greater part of the text it was drawn beside (`letterOf`);
 * - *the document*, where the page has no letter: the first page. Any other page that has none is laid by
 *   hand before the box is drawn (`pageToDrawOn` in `boxes/following.ts`).
 *
 * **On a page laid by hand** (`PageMap.own`) it is no adjustment: the page has
 * a design of its own, and the box is said there, as a box of the design,
 * `pages/<its design>/boxes/<name>` (`laying.ts`). Such a page may hold nothing
 * but boxes, whose letters move where those do.
 *
 * **Said to hold elsewhere**, in an element or everywhere, it is no
 * adjustment any more: each thing that was said of it is a change of the
 * design by its path, `pages/<design>/boxes/<name>/<setting>`, kept by the
 * element it holds in, and from then on it is a box of the design as any
 * other (`MapBox.path`). That goes one way: undo takes it back.
 *
 * What a box names, an element or a picture, begins in the first box that
 * names it; what has no room goes on in the next. A picture of a text is out of
 * that meanwhile, and stands in it again where no box names it; an element
 * stays where it is in the document, and is on no page.
 *
 * **Carried to another page** (`carryBox`), by dragging it there, a box stands
 * where it was let go, said from that page's margins, and is kept as a box
 * drawn there is, worked out anew with the map of that page: it goes with the
 * text of that page from then on, also where what it names was written
 * elsewhere; but an image of a text that has the text before it, or after it, on
 * that page goes with that (`with`), as is chosen in the panel (`moving/position.ts`).
 * A box of a page laid by hand goes from the design of the one page
 * to that of the other, or becomes an adjustment where the other is not laid by
 * hand, and the other way. A box of a design that holds for more pages than one
 * is not carried.
 */

import type { BoxSaid, CarriesSaid, MapBox, MapThing, PageMap, Spot } from '$lib/api/pages';
import { asStep, fromStep, saidIn } from '$lib/project/model/design-paths';
import { designOf, designSaidIn, sayDesignIn } from '$lib/document/designs';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade } from '$lib/project/model/spots';
import { newId } from '$lib/util/id';
import { isInText } from './boxes/contained';
import { boxSaidAt, boxSaidIn, pagesSaid, pathsOfBox, sayers } from './boxes/in-design';
import { optionChanged } from './choosing/changing.svelte';
import { designPath } from './laying';
import { sideOn, stepsOf } from './moving/beside';

/** A part of a page, in points from its top left corner. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The one element or picture that a box names, by its id; nothing of one that names none. */
export function namedBy(carries: unknown): string | null {
  if (!carries || typeof carries !== 'object') return null;
  const { element, figure } = carries as { element?: unknown; figure?: unknown };
  if (typeof element === 'string') return element;
  return typeof figure === 'string' ? figure : null;
}

const round = (points: number) => Math.round(points * 100) / 100;

/** Whether what is turned by so many degrees stands on its side: turned a quarter, the one way or the other. */
export const isOnSide = (turn: number): boolean => Math.abs((Math.abs(turn) % 180) - 90) < 0.01;

/** Whether how high a box is, is said, and does not follow from what is in it. */
export const isHigh = ({ height, top, foot }: Readonly<Record<string, unknown>>): boolean =>
  typeof height === 'number' || (typeof top === 'number' && typeof foot === 'number');

/**
 * The room that a box says it has, from where a map tells that it stands, which is before it is turned about its
 * middle. One that stands on its side, and says how high it is (`high`), says that which it takes of the page so.
 */
export function roomOf(rect: Rect, turn: unknown, high: boolean): Rect {
  if (!high || typeof turn !== 'number' || !isOnSide(turn)) return rect;
  const { x, y, width, height } = rect;
  const aside = (width - height) / 2;
  return { x: x + aside, y: y - aside, width: height, height: width };
}

/**
 * Where a box stands, as it is said: from the margins of its page, the inner
 * being that at the spine, below nought where it is past them; from the edges
 * of a page that has no margins to tell.
 */
export function placeSaid(
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
  { x, y, width, height }: Rect,
): Pick<BoxSaid, 'from' | 'inner' | 'top' | 'width' | 'height'> {
  const { inner, top } = map.margins ?? { inner: 0, top: 0 };
  return {
    ...(map.margins ? {} : { from: 'page' as const }),
    inner: round(map.left ? page.width - inner - (x + width) : x - inner),
    top: round(y - top),
    width: round(width),
    height: round(height),
  };
}

/** The boxes that were drawn on single pages, each as the adjustment that it is. */
export function drawnIn(project: Project): Adjusted[] {
  return project
    .elementsOfPages()
    .flatMap((id) => project.adjustedIn(id))
    .filter((one) => one.drawn && one.on === 'box' && !!one.box);
}

/** The adjustment that a box is which was drawn, by its name. */
export const drawnBy = (project: Project, name: string): Adjusted | undefined =>
  drawnIn(project).find((one) => one.box === name);

/** Where something that a box names begins on a page: the element, or the place of the picture. */
export type Home = { element: string; steps?: Spot['steps'] };

/** Whether an element is another, or stands under it. */
const isIn = (project: Project, id: string | null, over: string) =>
  !!id && (id === over || project.pathTo(id).includes(over));

const things = (map: PageMap) => map.boxes.flatMap((box) => box.things);
/**
 * Whether something is a text of the writer's, with letters that a box can go with: not a line of a title page or of a
 * contents, nor a number that stands by itself, which the program makes; nor a note at the foot, which goes with the text
 * that it is called in and may go on on the next page. One at the end stands in the text as any paragraph.
 */
const isWritten = ({
  kind,
  style,
  place: { steps },
}: Pick<MapThing, 'place'> & Partial<MapThing>) =>
  !isMade(steps) &&
  !(kind === 'note' && !style?.startsWith('endnote')) &&
  steps.every((step) => step !== 'number' && !(typeof step === 'object' && 'onward' in step));
const firstLetter = (thing: MapThing) => thing.lines?.[0]?.words[0]?.[2] ?? 0;

/**
 * Whether a box has the same on every page that has it, as the page tells or the design of the document says it: its
 * letters are of no one page. What a design says of its left pages alone does not say it again.
 */
function isTheSame(project: Project, at: string, box: MapBox): boolean {
  if (box.drawn || !box.path || box.carries !== 'element') return false;
  if (box.same) return true;
  const { design = {}, changes = [] } = designOf(project, at);
  const said = [design, ...changes].map((one) => saidIn(one, `${box.path}/same`));
  return said.findLast((one) => one !== undefined) === true;
}

/**
 * The letter in the middle of the text of a page, of what is `outside` what a
 * box names: of the running text where there is some, else of all that stands
 * on the page and not on others too; but not of what is there only since a box
 * was drawn for it, which is on this page whatever becomes of its text, while the running text
 * in it is on another as soon as the box contains something else. A box that goes with it stands on the page
 * that has the greater part of that text, whatever comes before it. Nothing
 * where no word is there.
 */
function letterOf(
  map: PageMap,
  outside: (element: string | null) => boolean = () => true,
  isSame: (box: MapBox) => boolean = () => false,
): (Spot & { element: string }) | null {
  const words = (boxes: PageMap['boxes']) =>
    boxes
      .flatMap((box) => box.things)
      .filter((thing) => thing.place.element && outside(thing.place.element))
      .flatMap((thing) =>
        (thing.lines ?? []).flatMap((line) => line.words.map((word) => ({ thing, word }))),
      );
  const running = map.boxes.filter((box) => box.carries === 'text');
  const all = [
    running.filter((box) => !box.drawn),
    running,
    map.boxes.filter((box) => !isSame(box) && !box.drawn),
  ]
    .map(words)
    .find((some) => some.length);
  if (!all) return null;
  const middle = all[Math.floor(all.length / 2)];
  if (!middle?.thing.place.element) return null;
  const { element, steps } = middle.thing.place;
  return { element, steps, at: middle.word[2] };
}
const begins = (thing: MapThing, element: string) => {
  const [first] = thing.place.steps;
  if (thing.place.element !== element || thing.place.steps.length !== 1) return false;
  return first === 'name' || (typeof first === 'object' && 'block' in first && first.block === 0);
};

/**
 * What a box on a page is kept by, and so which page it goes with (see the
 * head of this file). `home` is where a picture that it names stands on this
 * page, where it does; an element of the text that it names is looked for on
 * the page.
 */
export function keptBy(
  project: Project,
  at: string,
  map: PageMap,
  carries: CarriesSaid | undefined,
  home?: Home,
): Pick<Adjusted, 'element' | 'from'> {
  const named = namedBy(carries);
  const element =
    carries && typeof carries === 'object' && 'element' in carries ? carries.element : null;
  const inText = !!element && isInText(project, element, at);
  if (inText && things(map).some((thing) => begins(thing, element))) return { element };
  if (named && !element && home) return { element: home.element };
  return letterBeside(project, at, map, element) ?? { element: inText ? element : at };
}

/** The letter of a page that something said of a box on it goes with: not in the element that the box names, which stands wherever the box does; nothing where there is none. */
export function letterBeside(
  project: Project,
  at: string,
  map: PageMap,
  element: string | null,
): { element: string; from: NonNullable<Adjustment['from']> } | null {
  const outside = (id: string | null) => !element || !isIn(project, id, element);
  const isSame = (box: MapBox) => isTheSame(project, at, box);
  const boxes = map.boxes.map((box) => ({ ...box, things: box.things.filter(isWritten) }));
  const middle = letterOf({ ...map, boxes }, outside, isSame);
  if (middle) return { element: middle.element, from: { steps: middle.steps, at: middle.at } };
  const ofPage = things({
    ...map,
    boxes: boxes.filter((box) => !isSame(box) && !box.drawn),
  });
  const from = map.from && isWritten({ place: map.from }) ? map.from : undefined;
  const isDrawn =
    things(map).some((thing) => thing.place.element === from?.element) &&
    !ofPage.some((thing) => thing.place.element === from?.element);
  if (from?.element && outside(from.element) && !isDrawn)
    return { element: from.element, from: { steps: from.steps, at: from.at } };
  const other = ofPage.find((thing) => thing.place.element && outside(thing.place.element));
  if (other?.place.element)
    return {
      element: other.place.element,
      from: { steps: other.place.steps, at: firstLetter(other) },
    };
  return null;
}

/** A box as the adjustment that keeps it. */
const asAdjustment = (
  name: string,
  said: BoxSaid,
  from: Adjustment['from'] | undefined,
): Adjustment => ({ on: 'box', box: name, drawn: true, ...(from ? { from } : {}), said });

/** The most that a box's place among the others is said to be (*In front of others*). */
const FRONTMOST = 99;

/** Where a box comes that is drawn on a page now: in front of every box there, as the last drawn is in any drawing. */
export const inFront = (map: PageMap) =>
  Math.min(FRONTMOST, Math.max(0, ...map.boxes.map((box) => box.order ?? 0)) + 1);

/** In front of all boxes of a page but one, by its name; and behind them. */
export function atEnd(map: Pick<PageMap, 'boxes'>, but: string, front: boolean): number {
  const others = map.boxes.filter((box) => box.name !== but).map((box) => box.order ?? 0);
  return front ? Math.min(FRONTMOST, Math.max(0, ...others) + 1) : Math.min(0, ...others) - 1;
}

/**
 * Draws a box on a page, for that page alone, or while an option of a choice is changed for all that are made as it: with what is said of it, its
 * place among it (`placeSaid`), in front of what is there unless it says
 * where it comes. Gives its name; nothing where it could not be kept.
 */
export function drawBox(
  project: Project,
  at: string,
  map: PageMap,
  drawn: BoxSaid,
  home?: Home,
): string | null {
  const name = `b${newId().slice(0, 8)}`;
  const said = 'order' in drawn ? drawn : { ...drawn, order: inFront(map) };
  if (map.own && map.design) {
    sayDesignIn(project, at, { [`${designPath(map.design)}/boxes/${name}`]: said });
    return name;
  }
  // While an option of a choice is changed it is of all pages made as this one, since what is said of this alone is of no option.
  if (optionChanged(project, at) && !home) {
    const path = `${designPath(map.design ?? 'text')}/boxes/${name}`;
    const each = Object.entries(said).map(([of, value]) => [`${path}/${asStep(of)}`, value]);
    sayDesignIn(project, at, Object.fromEntries(each));
    return name;
  }
  const by = keptBy(project, at, map, said.carries, home);
  const kept = project.adjust(by.element, asAdjustment(name, said, by.from));
  return kept === null ? null : name;
}

const without = (said: Record<string, unknown>, more: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries({ ...said, ...more }).filter(([, value]) => value !== undefined),
  );

/**
 * Says something of a box that was drawn, over what is said of it; what is
 * given as undefined is said no more. Where what it carries is another, it is
 * kept by what that makes right, with the map of its page.
 */
export function sayOfDrawn(
  project: Project,
  at: string,
  box: Adjusted,
  more: BoxSaid,
  map?: PageMap,
  home?: Home,
) {
  const said = without(box.said, more);
  const moved = map && 'carries' in more;
  const by = moved ? keptBy(project, at, map, said.carries as CarriesSaid, home) : box;
  if (by.element === box.element) {
    project.adjust(box.element, asAdjustment(box.box!, said, by.from), box.id);
    return;
  }
  project.transact(() => {
    project.letAdjustmentGo(box.element, box.id);
    project.adjust(by.element, asAdjustment(box.box!, said, by.from));
  });
}

/** Takes a box away that was drawn: what it named stands in the text again, where no other box names it. */
export const letDrawnGo = (project: Project, box: Adjusted) =>
  project.letAdjustmentGo(box.element, box.id);

/** What is said of a box, by the paths under that where a design is to say it: what it says of its text setting by setting, as what is said of that later is. */
export const saidAs = (path: string, said: Readonly<Record<string, unknown>>) =>
  Object.fromEntries(
    Object.entries(said).flatMap(([name, value]): [string, unknown][] =>
      name === 'style' && isRecord(value)
        ? Object.entries(value).map(([of, said]) => [`${path}/style/${asStep(of)}`, said])
        : [[`${path}/${asStep(name)}`, value]],
    ),
  );

/**
 * Has a box that one page alone has hold elsewhere: in an element, or
 * everywhere, on all pages that are made as this one; one that was drawn, or
 * one that a page laid by hand says whole. `path` is where the design is to say
 * it (`MapBox.path`), and `element` what keeps what is said there
 * (`Place.element`).
 */
export function holdElsewhere(
  project: Project,
  at: string,
  carried: Carried,
  element: string,
  path: string,
) {
  const changes = saidAs(path, 'drawn' in carried ? carried.drawn.said : carried.said);
  project.transact(() => {
    if ('drawn' in carried) project.letAdjustmentGo(carried.drawn.element, carried.drawn.id);
    else sayDesignIn(project, at, asAllOthers(project, at, carried.design, carried.name));
    sayDesignIn(project, at, changes, element);
  });
}

/**
 * Takes a box of the design away, for all the pages of `at` that have it, or
 * for those of one element on them: what was said of it there is said no more,
 * and where it is there without that, as the type's own, that of the running
 * text and one of the design that this is based on are, it is said to be gone.
 * It goes from both sides of the spine, whichever its path on a page (`MapBox.path`) is of.
 * For all pages it goes from those of the elements that say something of it too.
 */
export function letBoxGo(project: Project, at: string, path: string, element = at) {
  const { both, left } = pathsOfBox(path);
  const isOf = (said: string) =>
    [both, left].some((one) => said === one || said.startsWith(`${one}/`));
  const ownOf = (one: string) => Object.keys(designSaidIn(project, at, one)).filter(isOf);
  const own = ownOf(element);
  const steps = path.split('/').map(fromStep);
  const [design, name] = [steps[1], steps[steps.length - 1]];
  // What is said within an element lies over what the document says.
  const pages = pagesSaid(project, at, element === at ? isOf : undefined);
  const changes: Record<string, unknown> = Object.fromEntries(own.map((said) => [said, undefined]));
  if (!own.length || boxSaidIn(project, at, design, name, false, pages)) changes[both] = null;
  // What is said to be gone is so at the left too, but for what the same design says there itself.
  if (boxSaidAt(pages, design, name, true)) changes[left] = null;
  sayDesignIn(project, at, changes, element);
  if (element !== at) return;
  for (const one of sayers(project, at)) {
    const said = one === at ? [] : ownOf(one);
    const gone = Object.fromEntries(said.map((path) => [path, undefined]));
    if (said.length) sayDesignIn(project, at, gone, one);
  }
}

/** What a box of a page is said by: the adjustment, where it was drawn there. */
export const drawnOf = (project: Project, box: MapBox | undefined): Adjusted | undefined =>
  box?.drawn ? drawnBy(project, box.name) : undefined;

/**
 * Where a box is said for some pages, from where the design says it for all
 * like this one (`MapBox.path`): for those of a design by its name, or for
 * all that say nothing else.
 */
export const pathFor = (path: string, design = 'text') =>
  path.replace(/^pages\/[^/]+\//, `pages/${asStep(design)}/`);

// ---- carried to another page ----

/** What says where a box stands and how large it is, which a page that it is carried to says anew. */
const PLACE = ['from', 'panel', 'inner', 'outer', 'top', 'foot', 'width', 'height'] as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** Where the design of a page says one of its boxes. */
export const boxPath = (design: string, name: string) =>
  `${designPath(design)}/boxes/${asStep(name)}`;

/**
 * A box that can be carried to another page: one that was drawn there, as
 * the adjustment that it is; or one that a page laid by hand says whole in
 * its own design (`PageMap.own`), what it carries and where it stands.
 */
export type Carried = { drawn: Adjusted } | { design: string; name: string; said: BoxSaid };

/** What can be carried of a box of a page; nothing of one that a design says for more pages than this. */
export function carriedOf(
  project: Project,
  at: string,
  map: Pick<PageMap, 'own' | 'design'>,
  box: Pick<MapBox, 'name' | 'drawn' | 'path' | 'carries'>,
): Carried | null {
  if (box.carries === 'notes') return null;
  if (box.drawn) {
    const drawn = drawnBy(project, box.name);
    return drawn ? { drawn } : null;
  }
  if (!map.own || !map.design) return null;
  const path = boxPath(map.design, box.name);
  if (box.path !== path) return null;
  // A box of the design its own is made on, adjusted on this page alone, is no box of this page's.
  const said = saidIn(designSaidIn(project, at), path);
  if (!isRecord(said) || !('carries' in said) || !PLACE.some((name) => name in said)) return null;
  return { design: map.design, name: box.name, said: said as BoxSaid };
}

/** What a box is that one page alone has, of which more pages can come to have it: also one with the running text, where it was drawn. */
export function aloneOf(
  project: Project,
  at: string,
  map: Pick<PageMap, 'own' | 'design'>,
  box: MapBox,
): Carried | null {
  const drawn = drawnOf(project, box);
  if (drawn) return { drawn };
  return box.carries === 'text' ? null : carriedOf(project, at, map, box);
}

/**
 * The changes that take a box away from the design of a page laid by hand: what that says of it is said no more, and
 * where the page has it from the design that its own is made on too, it is said to be gone.
 */
export function goneFrom(project: Project, at: string, design: string, name: string) {
  const { path, isOf, changes } = unsaidIn(project, at, design, name);
  if (boxSaidIn(project, at, design, name, false, pagesSaid(project, at, isOf)))
    changes[path] = null;
  return changes;
}

/** The changes by which the design of a page laid by hand says nothing of a box itself. */
function unsaidIn(project: Project, at: string, design: string, name: string) {
  const path = boxPath(design, name);
  const both = Object.values(pathsOfBox(path));
  const isOf = (said: string) => both.some((one) => said === one || said.startsWith(`${one}/`));
  const changes: Record<string, unknown> = {};
  const left: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(designSaidIn(project, at))) {
    if (isOf(key)) changes[key] = undefined;
    else left[key] = value;
  }
  // Said within all of that page, as a page whose boxes were copied is, it is said to be gone.
  if (saidIn(left, path) !== undefined) changes[path] = null;
  return { path, isOf, changes };
}

/** The changes by which a page laid by hand has a box as all others that have it do: where its own design said it as a whole, it says nothing of it. */
export function asAllOthers(project: Project, at: string, design: string, name: string) {
  const { changes } = unsaidIn(project, at, design, name);
  return Object.fromEntries(
    Object.entries(changes).map(([path, value]) => [path, value === null ? {} : value]),
  );
}

/** Of a box with something of a text in it, whether a page has the text before that or after it; nothing where it has neither. */
function sideOf(project: Project, { element, said }: Adjusted, map: PageMap) {
  const { carries, with: goes } = said as BoxSaid;
  const id = carries && typeof carries === 'object' && 'figure' in carries && carries.figure;
  const steps = id ? stepsOf(project, element, id) : null;
  return steps && sideOn(project, map, element, steps, goes ?? 'before');
}

/**
 * Carries a box to another page, to stand at `rect` of it: from where it is
 * said now to where that page has it said (see the head of this file). Gives
 * its name there; nothing where it could not be kept. Whoever calls it makes
 * the step of undo.
 */
export function carryBox(
  project: Project,
  at: string,
  carried: Carried,
  to: { map: PageMap; page: { width: number } },
  rect: Rect,
): string | null {
  const [was, name] =
    'drawn' in carried ? [carried.drawn.said, carried.drawn.box!] : [carried.said, carried.name];
  const rest = Object.fromEntries(
    Object.entries(was).filter(([key]) => !(PLACE as readonly string[]).includes(key)),
  );
  const room = roomOf(rect, was.turn, true);
  const said: BoxSaid = { ...rest, ...placeSaid(to.map, to.page, room) };
  // A box of another name may stand there already, as one of a page whose boxes were copied.
  const named = to.map.boxes.some((box) => box.name === name) ? `b${newId().slice(0, 8)}` : name;
  let kept: string | null = null;
  project.transact(() => {
    if ('drawn' in carried) project.letAdjustmentGo(carried.drawn.element, carried.drawn.id);
    else sayDesignIn(project, at, goneFrom(project, at, carried.design, carried.name));
    if (to.map.own && to.map.design) {
      sayDesignIn(project, at, { [boxPath(to.map.design, named)]: said });
      kept = named;
      return;
    }
    // Something of a text goes with that on the page of the text before it, or after it.
    const side = 'drawn' in carried ? sideOf(project, carried.drawn, to.map) : null;
    if (side === 'after') said.with = 'after';
    else delete said.with;
    const by =
      side && 'drawn' in carried
        ? { element: carried.drawn.element }
        : keptBy(project, at, to.map, said.carries);
    kept = project.adjust(by.element, asAdjustment(named, said, by.from)) === null ? null : named;
  });
  return kept;
}
