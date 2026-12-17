/**
 * The number of an element dragged off its name (step 29 of the typesetting,
 * sketch 29c): the number and the name then stand each by itself, each in a
 * box of its own on the first page of the element, which says the same as
 * choosing *No, each by itself* for its level. The core works out what that
 * comes to (`Laying::Apart` in `laying.rs`): a design of its own for that page
 * made on the one it had, with a box `number` and, where it has none, a box
 * `name`. Here the boxes are put where the number was let go of and where the
 * name stood, and it is written as one step of undo. *Back to the name* undoes
 * it. Plain functions over the project and the map of a page, tested on their
 * own.
 *
 * Said of every element of its level, it is said of the level; said here
 * alone, by hand of the name of that element alone, as anything is.
 */

import type { BoxSaid, Laid, MapThing, PageMap } from '$lib/api/pages';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { heldAt } from '$lib/document/documents.svelte';
import { designReader } from '$lib/project/levels';
import { asStep } from '../changes-told';
import { letBoxGo } from '../drawn-boxes';
import { designPath, writeLaid } from '../laying';
import type { Rect } from '../drawn-boxes';
import { placeOf } from './sizing';

/** The words of a line that the program wrote and the writer did not: they came from no letter of the text. */
const given = ([, , from, to]: readonly number[]) => from === 0 && to === 0;

/**
 * Where the number of a name stands on its page: the words at its beginning
 * that the program wrote, on its first line or on lines of their own over the
 * name. Nothing where it has none there.
 */
export function numberOf(thing: Pick<MapThing, 'lines'>): Rect | null {
  const words: Rect[] = [];
  for (const line of thing.lines ?? []) {
    const ours = line.words.findIndex((word) => !given(word));
    const there = ours < 0 ? line.words : line.words.slice(0, ours);
    words.push(...there.map(([x, width]) => ({ x, y: line.y, width, height: line.height })));
    if (ours >= 0) break;
  }
  if (!words.length) return null;
  const left = Math.min(...words.map((w) => w.x));
  const top = Math.min(...words.map((w) => w.y));
  const right = Math.max(...words.map((w) => w.x + w.width));
  const foot = Math.max(...words.map((w) => w.y + w.height));
  return { x: left, y: top, width: right - left, height: foot - top };
}

/** So much wider than its words a box is made for the number or the name, in points. */
const ROOM = 4;

/** Where the words of a name stand on its page, without its number where that stands on lines of its own over it. */
export function nameOf(thing: Pick<MapThing, 'x' | 'y' | 'width' | 'height' | 'lines'>): Rect {
  const own = (thing.lines ?? []).filter((line) => line.words.some((word) => !given(word)));
  const top = own.length ? Math.min(...own.map((line) => line.y)) : thing.y;
  // From its first word of the writer's: a number before it on its line is no part of it.
  const words = own.flatMap((line) => line.words.filter((word) => !given(word)));
  const left = words.length ? Math.min(...words.map(([x]) => x)) : thing.x;
  const right = thing.x + thing.width;
  return { x: left, y: top, width: right - left, height: thing.y + thing.height - top };
}

/** The name of the design that the core makes for the first page, as `Laying::Apart` names it. */
export const madeDesign = (id: string) => `design-${id}`;

/**
 * What the core said is to be written, with the boxes it made put where they
 * are to stand. Each by itself, the element begins a page of its own, and its
 * number and its name stand at the top of it as they stood to each other: the
 * number where it was let go of, the name where it stood, both moved up so
 * that the higher is at the top of the margins. Each is as high as what is in
 * it. A box that the page had already stays where it is.
 */
export function placedApart(
  laid: Laid,
  id: string,
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number; height: number },
  { number, name }: { number: Rect | null; name: Rect | null },
): Laid {
  const path = designPath(madeDesign(id));
  const made = laid.say[path] as { boxes?: Record<string, BoxSaid> } | undefined;
  if (!made?.boxes) return laid;
  // As high as what is in it, and a little wider than the words were, so that they stand on one line as they did.
  const at = (rect: Rect): BoxSaid => {
    const { height: _, ...said } = placeOf(
      map,
      page,
      { ...rect, width: rect.width + ROOM },
      {},
      true,
    );
    return said;
  };
  const top = map.margins?.top ?? 0;
  const higher = Math.min(...madeFor(made.boxes, number, name).map((rect) => rect.y));
  const up = (rect: Rect): Rect => ({ ...rect, y: rect.y - higher + top });
  const boxes = Object.fromEntries(
    Object.entries(made.boxes).map(([called, box]) => {
      const rect = box.carries === 'number' ? number : box.carries === 'name' ? name : null;
      return [called, rect ? { ...box, ...at(up(rect)) } : box];
    }),
  );
  return { ...laid, say: { ...laid.say, [path]: { ...made, boxes } } };
}

/** By what it is called, the box of some that carries the number or the name of an element: its name is free among those the page had. */
const boxOf = (boxes: unknown, carries: 'number' | 'name'): string | undefined =>
  Object.entries((boxes ?? {}) as Record<string, BoxSaid | null>).find(
    ([, box]) => box?.carries === carries,
  )?.[0];

/** The box that the core made for the number, by what it is called; none where the page had one. */
export function madeNumber(laid: Laid, id: string): string | undefined {
  const made = laid.say[designPath(madeDesign(id))] as { boxes?: unknown } | undefined;
  return boxOf(made?.boxes, 'number');
}

/** Of the number and the name, those that a box was made for, where they stood. */
function madeFor(made: Record<string, BoxSaid>, number: Rect | null, name: Rect | null): Rect[] {
  const all = [boxOf(made, 'number') ? number : null, boxOf(made, 'name') ? name : null];
  const there = all.filter((rect): rect is Rect => !!rect);
  return there.length ? there : [{ x: 0, y: 0, width: 0, height: 0 }];
}

/** What is said by hand of the name of an element alone. */
const ofName = (one: Adjusted) =>
  one.on === 'paragraph' && one.from?.steps.length === 1 && one.from.steps[0] === 'name';
/** What says it there: `together` is said of the lines of a name, as of any paragraph, that they are not parted. */
const SAYS = 'setTogether';

/** How the number and the name of an element are said to stand by hand of it alone; nothing where that is not said. */
export function togetherSaid(project: Project, element: string): string | null {
  const said = project.adjustedIn(element).findLast((one) => ofName(one) && SAYS in one.said)?.said;
  return typeof said?.[SAYS] === 'string' ? said[SAYS] : null;
}

/**
 * Says by hand of the name of an element alone how its number and its name
 * stand, or no longer says it: what else is said of the name stays. Whoever
 * calls it makes the step of undo.
 */
export function sayTogether(project: Project, element: string, together: string | null) {
  const all = project.adjustmentsOf(element).filter(ofName);
  const says = (one: Adjusted) => SAYS in one.said;
  const last = all.findLast(says) ?? all.at(-1);
  const without = (said: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(said).filter(([name]) => name !== SAYS));
  for (const one of all.filter((one) => one !== last && says(one))) keep(one, without(one.said));
  const now = { ...without(last?.said ?? {}), ...(together === null ? {} : { [SAYS]: together }) };
  keep(last, now);

  function keep(one: Adjusted | undefined, said: Record<string, unknown>) {
    if (Object.keys(said).length)
      project.adjust(element, { on: 'paragraph', from: { steps: ['name'], at: 0 }, said }, one?.id);
    else if (one) project.letAdjustmentGo(element, one.id);
  }
}

/**
 * Writes *Set together* of a level or an other part, by its id, as the panel
 * of levels says it. Each by itself, with what the core worked out for its
 * number to have a box (`Laying::Apart`), where it could: that box and the
 * line are one change. Another way, after each by itself, takes the box of the
 * number away from the first page of it again, as *Back to the name* does.
 * Whoever calls it makes the step of undo.
 */
export function writeTogether(
  project: Project,
  at: string,
  id: string,
  value: string,
  laid: Laid | null,
) {
  const read = designReader(project, at);
  const path = `parts/${asStep(id)}/together`;
  if (laid) {
    writeLaid(project, at, { ...laid, say: { ...laid.say, [path]: value } });
    return;
  }
  const [was, page] = [read(path), read(`uses/${asStep(id)}/page`)];
  project.sayDesign(at, { [path]: value });
  if (value === 'apart' || was !== 'apart' || typeof page !== 'string') return;
  backFrom(project, at, page);
}

/**
 * The pages as they were before the number of what a design of pages holds
 * the first page of was made to stand by itself: where that design was made
 * for it (`Laying::Apart`, which says so in it, `apart`), it goes, and what
 * its key of `uses` had before is said again, or nothing where that was what
 * the type has; else its box of the number goes. Whoever calls it makes the
 * step of undo.
 */
export function backFrom(project: Project, at: string, design: string) {
  const read = designReader(project, at);
  const made = read(`pages/${asStep(design)}/apart`) as
    { key?: unknown; was?: unknown } | undefined;
  if (!made || typeof made.key !== 'string') {
    const box = boxOf(read(`pages/${asStep(design)}/boxes`), 'number');
    if (box) letBoxGo(project, at, `${designPath(design)}/boxes/${asStep(box)}`);
    return;
  }
  const use = `uses/${asStep(made.key)}/page`;
  const typed = typedAt(project, at, use);
  const was = typeof made.was === 'string' ? made.was : undefined;
  writeLaid(project, at, {
    letGo: [design],
    say: { [use]: was === typed ? undefined : was },
    page: 1,
  });
}

/** What the type held at `at` says at a path of its design. */
function typedAt(project: Project, at: string, path: string): unknown {
  const design = heldAt(project, at)?.design;
  return path
    .split('/')
    .map((step) => step.replaceAll('~1', '/').replaceAll('~0', '~'))
    .reduce<unknown>(
      (on, step) =>
        on && typeof on === 'object' ? (on as Record<string, unknown>)[step] : undefined,
      design,
    );
}

/** The design of pages a path of the design is under, `pages/<design>/…`, as it is named. */
export function designOfPath(path: string): string | null {
  const step = path.split('/')[1];
  return path.startsWith('pages/') && step
    ? step.replaceAll('~1', '/').replaceAll('~0', '~')
    : null;
}
