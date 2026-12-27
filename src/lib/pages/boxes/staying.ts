/**
 * An element that is given to a box is taken out of the text that it stood in, and so are its letters, which the boxes
 * that were drawn beside it are kept by (`drawn-boxes.ts`): they would go where those go. Each stays on its page
 * instead: it goes with another letter of that page, or is always on it, where the page has no other text. What is to be
 * said for that is worked out from the pages before the element is given, and is done in the same step of undo. So it is
 * too where the last box of the main text goes from all pages, and the first is left (`stayingOnFirst`).
 */

import type { PageMap, PageOf } from '$lib/api/pages';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { drawnIn, letDrawnGo, letterBeside, namedBy } from '../drawn-boxes';
import { laidByHand, stayOnPage } from './following';

/** What is asked of the pages for it. */
export interface PagesAsked {
  key: string;
  pages: readonly PageOf[];
  map(page: number): Promise<PageMap | null>;
  find(
    spot: Adjusted['from'] & { element: string },
    from: number,
  ): Promise<{ page: number } | null>;
}

const isWithin = (project: Project, id: string, over: string) =>
  id === over || project.pathTo(id).includes(over);

/**
 * What is done with other boxes as part of the change that gives an element to one, by its name: those that were drawn beside
 * its text stay on their pages; and where all that had it are on no page, since they go with something that is not printed, it
 * leaves them for good.
 */
export async function takenOut(
  project: Project,
  at: string,
  pages: PagesAsked,
  element: string,
  but?: string,
): Promise<() => void> {
  const beside = drawnBeside(project, element, but);
  const stay = beside.length ? await staying(project, at, pages, element, beside) : null;
  const had = project.inBoxes(at).get(element)?.gone
    ? drawnIn(project).filter(({ said }) => namedBy(said.carries) === element)
    : [];
  return () => {
    stay?.();
    for (const one of had) letDrawnGo(project, one);
  };
}

/** The boxes that were drawn on single pages and go with a letter of an element, but the one that is given it, and images of a text. */
export const drawnBeside = (project: Project, element: string, but?: string): Adjusted[] =>
  drawnIn(project).filter(
    ({ box, from, element: by, said: { carries } }) =>
      !!from && box !== but && isWithin(project, by, element) && !isFigure(carries),
  );

const isFigure = (carries: unknown) =>
  !!carries && typeof carries === 'object' && 'figure' in carries;

/** A page as it is without the text of an element. */
function without(project: Project, map: PageMap, element: string): PageMap {
  const isOf = (id: string | null | undefined) => !!id && isWithin(project, id, element);
  const boxes = map.boxes.map((box) => ({
    ...box,
    things: box.things.filter((thing) => !isOf(thing.place.element)),
  }));
  return { ...map, boxes, ...(isOf(map.from?.element) ? { from: undefined } : {}) };
}

/** Has a box go with another letter; without one it is kept by the document, and stands on the first page. */
function keepBy(project: Project, at: string, box: Adjusted, by: ReturnType<typeof letterBeside>) {
  const { id, element, from: _, ...said } = box;
  project.letAdjustmentGo(element, id);
  project.adjust(by?.element ?? at, { ...said, ...(by ? { from: by.from } : {}) });
}

/** What has the boxes that were drawn on the first page stay there when a box of the main text goes from all pages, by its name, and is the last that the text has there. */
export async function stayingOnFirst(
  project: Project,
  at: string,
  pages: Pick<PagesAsked, 'map'>,
  gone: string,
): Promise<() => void> {
  const map = await pages.map(1);
  const boxes = map?.boxes.filter(({ name }) => name !== gone) ?? [];
  if (!map || boxes.some(({ carries }) => carries === 'text')) return () => {};
  const names = new Set(boxes.flatMap((box) => (box.drawn ? [box.name] : [])));
  const kept = drawnIn(project).filter(
    ({ box, from, said: { carries } }) => !!from && names.has(box!) && !isFigure(carries),
  );
  const rest = { ...map, boxes, from: undefined };
  return () => {
    for (const one of kept)
      keepBy(project, at, one, letterBeside(project, at, rest, namedBy(one.said.carries)));
  };
}

/** What has the boxes stay on their pages that go with the letters of an element, as part of the change that gives it to a box. */
export async function staying(
  project: Project,
  at: string,
  pages: PagesAsked,
  element: string,
  boxes: readonly Adjusted[],
): Promise<() => void> {
  const does: (() => void)[] = [];
  const laid = new Map<number, Awaited<ReturnType<typeof laidByHand>>>();
  for (const box of boxes) {
    const found = await pages.find({ element: box.element, ...box.from! }, 1);
    const map = found && (await pages.map(found.page));
    if (!map) continue;
    const by = letterBeside(project, at, without(project, map, element), namedBy(box.said.carries));
    if (by || map.number === 1) {
      does.push(() => keepBy(project, at, box, by));
      continue;
    }
    const isFirst = !laid.has(map.number);
    if (isFirst) laid.set(map.number, await laidByHand(pages.key, map));
    const page = laid.get(map.number);
    if (page)
      does.push(() =>
        stayOnPage(project, at, { drawn: box }, isFirst ? page : { ...page, laid: null }),
      );
  }
  return () => does.forEach((one) => one());
}
