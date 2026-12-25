/**
 * Which pages are moved where one is taken hold of, and where they can go, among
 * all pages and by the tab under a page as they are read: a page with a place of
 * its own, or two that face each other where both are laid by hand; all that hang
 * together with one that repeats; or one that follows the text, which goes after
 * another letter of it (`row/row.ts`). Plain functions, tested on their own; the
 * core says whether it can be done (`crates/pages/src/tell/laying.rs`), and this
 * only offers what it would.
 */

import type { PageOf } from '$lib/api/pages';
import { canMove, placesFollowing, spanOf } from '../row/row';
import { facedBy, type Sides } from '../sides';

/** What is taken hold of to be moved: the first of its pages, counted from 1, and how many. */
export interface Moved {
  page: number;
  count: number;
}

/**
 * The pages, counted from 1, that a page is one of: those of the document or
 * of one element, as far as each can be laid by hand, from the first of them.
 * What follows the text stands among them and is none of them.
 */
export function runOf(pages: readonly PageOf[], n: number): number[] {
  const page = pages[n - 1];
  if (!page?.laid) return [];
  const same = (i: number) => !!pages[i]?.laid && pages[i].on === page.on;
  let start = n - 1;
  while (!pages[start].laid!.first && start > 0 && same(start - 1)) start--;
  let end = n - 1;
  while (same(end + 1) && !pages[end + 1].laid!.first) end++;
  const out: number[] = [];
  for (let i = start; i <= end; i++) if (!pages[i].laid!.follows) out.push(i + 1);
  return out;
}

/** What is moved where a page is taken hold of; nothing where it cannot be moved. */
export function movedOf(pages: readonly PageOf[], n: number, sides: Sides): Moved | null {
  if (!canMove(pages, n, sides)) return null;
  const { once, repeats, follows } = pages[n - 1].laid!;
  const [first, last] = spanOf(pages, n, sides);
  if (repeats || follows || !once) return { page: first, count: last - first + 1 };
  const other = facedBy(n, sides, pages.length);
  const laid = other ? pages[other - 1].laid : undefined;
  if (other && laid?.once && !laid.repeats && runOf(pages, n).includes(other))
    return { page: Math.min(n, other), count: 2 };
  return { page: n, count: 1 };
}

/** Where what is moved can be put: before a page of those it is one of, or after the last (one past it); not where it already stands. */
export function placesFor(pages: readonly PageOf[], moved: Moved): number[] {
  if (pages[moved.page - 1]?.laid?.follows) return placesFollowing(pages, moved.page);
  const run = runOf(pages, moved.page);
  if (!run.length) return [];
  return [...run, run[run.length - 1] + 1].filter(
    (to) => to < moved.page || to > moved.page + moved.count,
  );
}
