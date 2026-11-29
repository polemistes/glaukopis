/**
 * The filters of the notebook's list (`docs/plans/the-notebook.md`,
 * "Finding"), beside the words searched for, the box and the tags, as the
 * library has its own beside its search: whether a snippet is a text or an
 * image, whether it has a link to another, when it was collected, where it came from, whether it has been looked at, whether it
 * has been used. What is chosen, how many filters are on, and what passes;
 * not kept across runs.
 */

import type { LinkRecord } from '$lib/project/model/types';
import type { SnippetKind, SnippetRecord, Source } from './model/types';

/** What a snippet may be asked to be: any, a text or an image (stage 3 of `docs/plans/snippets-and-stacks.md`). */
export type KindAsked = 'all' | SnippetKind;
export const KINDS: readonly KindAsked[] = ['all', 'text', 'image'];

/** Where a snippet may have come from: the sorts of its sources, or none. */
/** Where a snippet came from, by the sort of its source; an element of a project is no snippet's source yet (record 0142). */
export type Came = Exclude<Source['sort'], 'element'> | 'none';
export const CAME: readonly Came[] = ['web', 'reference', 'file', 'words', 'none'];

/** Whether a snippet has been used in a project: all, used, or not used. */
export type Use = 'all' | 'used' | 'unused';

export interface SnippetFilters {
  /** What a snippet must be: a text, an image, or either. */
  kind: KindAsked;
  /** Only the snippets with a link to another snippet or a stack. */
  linked: boolean;
  /** The first and the last day it may have been collected, as `2026-11-16`; none for no bound. */
  from: string | null;
  to: string | null;
  /** Where it may have come from, any one of them; none asks nothing. */
  came: Came[];
  /** Only the snippets not looked at. */
  unseen: boolean;
  use: Use;
}

export const noFilters: SnippetFilters = {
  kind: 'all',
  linked: false,
  from: null,
  to: null,
  came: [],
  unseen: false,
  use: 'all',
};

/** How many of the filters are on: the days count as one, where it came from as one. */
export function activeFilters(f: SnippetFilters): number {
  return (
    (f.kind !== 'all' ? 1 : 0) +
    (f.linked ? 1 : 0) +
    (f.from || f.to ? 1 : 0) +
    (f.came.length ? 1 : 0) +
    (f.unseen ? 1 : 0) +
    (f.use !== 'all' ? 1 : 0)
  );
}

/** The day of a time, on this computer's clock, as `2026-11-16`; empty where it is none. */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return '';
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/**
 * A day as it is typed into a field of the filters, as a bound: a year
 * (`2026`), a month (`2026-11`) or a day (`2026-11-16`), the first day of
 * it, or with `last` the last. None where nothing is typed, or what is
 * typed is no day.
 */
export function parseDay(typed: string, last = false): string | null {
  const m = /^\s*(\d{4})(?:[-./](\d{1,2})(?:[-./](\d{1,2}))?)?\s*$/.exec(typed);
  if (!m) return null;
  const [, year, month, day] = m;
  const mm = month ? Number(month) : last ? 12 : 1;
  if (mm < 1 || mm > 12) return null;
  const lastDay = new Date(Number(year), mm, 0).getDate();
  const dd = day ? Number(day) : last ? lastDay : 1;
  if (dd < 1 || dd > lastDay) return null;
  const two = (n: number) => String(n).padStart(2, '0');
  return `${year}-${two(mm)}-${two(dd)}`;
}

/** The first and the last day snippets were collected on; none where there are none. */
export function daySpan(snippets: readonly SnippetRecord[]): [string, string] | null {
  let lo = '';
  let hi = '';
  for (const n of snippets) {
    const day = dayKey(n.made);
    if (!day) continue;
    if (!lo || day < lo) lo = day;
    if (!hi || day > hi) hi = day;
  }
  return lo ? [lo, hi] : null;
}

/** The snippets that have a link to another snippet. */
export function linkedSnippets(links: readonly Pick<LinkRecord, 'from' | 'to'>[]): Set<string> {
  const out = new Set<string>();
  for (const l of links) {
    out.add(l.from);
    out.add(l.to);
  }
  return out;
}

/** What the filters ask of the notebook beyond a snippet's record. */
export interface FilterContext {
  /** The sort of a source, by its id; none where it is not there. */
  sortOf: (source: string) => Source['sort'] | undefined;
  /** The snippets that have a link to another snippet. */
  linked: ReadonlySet<string>;
  /**
   * Snippets looked at since the filters were last changed, which still count
   * as not looked at: chosen while only those are shown, a snippet stays in
   * the list until the filters change.
   */
  lookedNow?: ReadonlySet<string>;
}

/** Where a snippet came from: the sorts of its sources, and none where something in it has none, or nothing in it was taken in. */
export function cameFrom(snippet: SnippetRecord, sortOf: FilterContext['sortOf']): Set<Came> {
  const out = new Set<Came>();
  if (!snippet.sources.length) out.add('none');
  for (const id of snippet.sources) {
    const sort = id ? sortOf(id) : undefined;
    // A copy of an element is counted as taken from words: there is no filter of its own yet.
    out.add(sort === 'element' ? 'words' : (sort ?? 'none'));
  }
  return out;
}

/** Whether a snippet passes every filter that is on. */
export function passes(snippet: SnippetRecord, f: SnippetFilters, ctx: FilterContext): boolean {
  if (f.kind !== 'all' && snippet.kind !== f.kind) return false;
  if (f.linked && !ctx.linked.has(snippet.id)) return false;
  if (f.from || f.to) {
    const day = dayKey(snippet.made);
    if (!day) return false;
    if (f.from && day < f.from) return false;
    if (f.to && day > f.to) return false;
  }
  if (f.came.length) {
    const came = cameFrom(snippet, ctx.sortOf);
    if (!f.came.some((c) => came.has(c))) return false;
  }
  if (f.unseen && snippet.seen && !ctx.lookedNow?.has(snippet.id)) return false;
  if (f.use === 'used' && !snippet.went.length) return false;
  if (f.use === 'unused' && snippet.went.length) return false;
  return true;
}

/** The snippets that pass every filter that is on, in the order given. */
export function applyFilters(
  snippets: SnippetRecord[],
  f: SnippetFilters,
  ctx: FilterContext,
): SnippetRecord[] {
  if (!activeFilters(f)) return snippets;
  return snippets.filter((n) => passes(n, f, ctx));
}
