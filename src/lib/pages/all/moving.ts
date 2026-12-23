/**
 * Which pages are moved by hand, and where they can go: a page that is laid by
 * hand (`PageLaid.once`), or two that face each other where both are, among the
 * pages it is one of, before another of them or after the last. Plain
 * functions, tested on their own; the core says whether it can be done
 * (`crates/pages/src/tell/laying.rs`), and this only offers what it would.
 */

import type { PageOf } from '$lib/api/pages';

/** What is taken hold of to be moved: the first of its pages, counted from 1, and how many. */
export interface Moved {
  page: number;
  count: 1 | 2;
}

/**
 * The pages, counted from 1, that a page is one of: those of the document or
 * of one element, as far as each can be laid by hand, from the first of them.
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
  for (let i = start; i <= end; i++) out.push(i + 1);
  return out;
}

/** The page that faces a page, where pages face each other: an even one at the left, and the next at the right. */
export const facing = (n: number, single: boolean) =>
  single ? null : n % 2 === 0 ? n + 1 : n > 1 ? n - 1 : null;

/** What is moved where a page is taken hold of: it, with the page that faces it where both are laid by hand; nothing where it cannot be moved. */
export function movedOf(pages: readonly PageOf[], n: number, single: boolean): Moved | null {
  if (!pages[n - 1]?.laid?.once) return null;
  const other = facing(n, single);
  const run = runOf(pages, n);
  if (other && run.includes(other) && pages[other - 1].laid?.once)
    return { page: Math.min(n, other), count: 2 };
  return { page: n, count: 1 };
}

/** Where what is moved can be put: before a page of those it is one of, or after the last (one past it); not where it already stands. */
export function placesFor(pages: readonly PageOf[], moved: Moved): number[] {
  const run = runOf(pages, moved.page);
  if (!run.length) return [];
  return [...run, run[run.length - 1] + 1].filter(
    (to) => to < moved.page || to > moved.page + moved.count,
  );
}
