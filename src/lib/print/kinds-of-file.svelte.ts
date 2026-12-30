/** The kinds of file that what is typeset can be made as, and which of them are offered. */

import type { Target } from '$lib/api/documents';
import { testHook } from '$lib/shell/testing';

/** The kinds that are left aside until they are worked on by themselves. */
const ASIDE: readonly Target[] = ['latex', 'markdown', 'html', 'epub'];

/**
 * Whether web pages, e-books, LaTeX and Markdown are offered beside PDF, Word and Writer. They are not, for now, on the
 * owner's word of 2026-12-30. Nothing of them is removed: set this to true, and bring back what the guide said of them, to
 * offer them again.
 */
export const kindsAside = $state({ offered: false });

/** The kinds that are offered of those that a document type makes; all that are offered where it makes none of them, or says nothing. */
export function offeredOf<T extends { target: Target }>(
  every: readonly T[],
  makes: readonly string[] | undefined,
): T[] {
  const offered = every.filter(({ target }) => kindsAside.offered || !ASIDE.includes(target));
  const made = offered.filter(({ target }) => makes?.includes(target));
  return made.length ? made : offered;
}

// The e2e scripts of what these kinds of file are turn it on for themselves.
testHook('__glaukopisKindsOfFile', kindsAside);
