/**
 * The pages kept: when the writer turns *Keep the pages* on, where each page
 * begins is remembered by its first letter, one adjustment for each page that
 * has text (`on: 'kept'`, with the number the page had then); the engine then
 * holds each page to end where the next began, by setting paragraphs near a
 * line shorter or longer (`crates/pages/src/set/keeping.rs`), and tells what it
 * gave and which pages moved all the same. Turned off, all of them are let go.
 *
 * They are no adjustment the writer made by hand: never listed among those,
 * and never carried into another document (`portable.ts`), where the place of
 * a page means nothing. Plain functions over the project and the pages as the
 * core told them, tested on their own; what is shown of it is `Kept.svelte`.
 */

import type { Given, PageMap, PageOf, Spot } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { around } from '../told/areas';
import { samePlace } from '../under';
import type { Area } from '../ways';

/** Whether an adjustment is where a page began when the pages were kept. */
export const isKept = (one: Pick<Adjusted, 'on'>) => one.on === 'kept';

/** Where pages began when they were kept, in the elements of a document. */
export function keptIn(project: Project, at: string): Adjusted[] {
  return project
    .elementsOfPages()
    .filter((id) => project.pathTo(id).includes(at))
    .flatMap((id) => project.adjustedIn(id).filter(isKept));
}

/** Whether the pages of a document are kept: it remembers where any of them began. */
export const arePagesKept = (project: Project, at: string) => keptIn(project, at).length > 0;

/**
 * Keeps the pages as they are: where each page that has text begins, with
 * its number. Part of one change, which the caller makes one step of undo.
 * What was kept before is let go of first, so that it is kept once.
 */
export function keepPages(project: Project, at: string, pages: readonly PageOf[]) {
  letPagesGo(project, at);
  pages.forEach((page, i) => {
    const begins = page.begins;
    if (!begins?.element) return;
    const { element, steps, at: letter } = begins;
    project.adjust(element, { on: 'kept', from: { steps, at: letter }, said: { page: i + 1 } });
  });
}

/** Lets the pages flow again: lets go of where they began. Part of one change. */
export function letPagesGo(project: Project, at: string) {
  for (const one of keptIn(project, at)) project.letAdjustmentGo(one.element, one.id);
}

// ---- what is told of it ----

/** A line of what is told since the pages were kept, which leads to its place when it is pressed. */
export type KeptLine =
  | { kind: 'given'; page: number; at: Spot; words: string }
  | { kind: 'moved'; page: number; words: string }
  | { kind: 'still'; words: string };

/** The message that says what a paragraph was given. */
function givenWords(given: Given, page: string): string {
  const more = given.lines > 0;
  if (given.why === 'end')
    return t(more ? 'pages-kept-wider-end' : 'pages-kept-closer-end', { page });
  if (given.why === 'even')
    return t(more ? 'pages-kept-wider-even' : 'pages-kept-closer-even', { page });
  return t(more ? 'pages-kept-wider' : 'pages-kept-closer', { page });
}

/** The pages that moved, each run of them once, by the first of it and the last. */
function movedRuns(pages: readonly PageOf[]): [number, number][] {
  const runs: [number, number][] = [];
  pages.forEach((page, i) => {
    if (!page.moved) return;
    const last = runs.at(-1);
    if (last && last[1] === i) last[1] = i + 1;
    else runs.push([i + 1, i + 1]);
  });
  return runs;
}

/**
 * What is told since the pages were kept: each paragraph given a line, by
 * its page; then the pages that moved, or that none did.
 */
export function keptTold(pages: readonly PageOf[]): KeptLine[] {
  const called = (n: number) => pages[n - 1]?.label || String(n);
  const given = pages.flatMap((page, i) =>
    (page.given ?? []).map((one): KeptLine => ({
      kind: 'given',
      page: i + 1,
      at: one.at,
      words: givenWords(one, called(i + 1)),
    })),
  );
  const runs = movedRuns(pages);
  const moved = runs.map(([first, last]): KeptLine => ({
    kind: 'moved',
    page: first,
    words:
      first === last
        ? t('pages-kept-moved-one', { page: called(first) })
        : t('pages-kept-moved', { first: called(first), last: called(last) }),
  }));
  return [
    ...given,
    ...(moved.length ? moved : [{ kind: 'still' as const, words: t('pages-kept-still') }]),
  ];
}

/** Where on a page a paragraph stands that was given a line; nothing where it is not on the page. */
export function givenArea(map: PageMap, given: Given): Area | null {
  const things = map.boxes
    .flatMap((box) => box.things)
    .filter((thing) => thing.kind !== 'picture' && samePlace(thing.place, given.at));
  return around(things);
}
