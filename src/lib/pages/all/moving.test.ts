import { describe, expect, it } from 'vitest';
import type { PageLaid, PageOf } from '$lib/api/pages';
import { movedOf, placesFor, runOf } from './moving';

const TWO = { single: false };
const ONE = { single: true };

const page = (laid?: Partial<PageLaid>, on?: string): PageOf => ({
  stamp: 0,
  width: 400,
  height: 600,
  label: '',
  ...(laid ? { laid: { design: 'text', ...laid } } : {}),
  ...(on ? { on } : {}),
});

/** The document's pages: the first, four laid by hand, then those made as all the rest; then an element's own. */
const pages = [
  page({ first: true, once: true }),
  page({ once: true, own: true }),
  page({ once: true, own: true }),
  page({ once: true, own: true }),
  page({ once: true, own: true }),
  page({}),
  page({}),
  page({ first: true }, 'e'),
  page({}, 'e'),
  page(),
];

describe('pages moved by hand', () => {
  it('are among the pages they are one of', () => {
    expect(runOf(pages, 3)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(runOf(pages, 9)).toEqual([8, 9]);
    expect(runOf(pages, 10)).toEqual([]);
  });

  it('are two that face each other where both are laid by hand, else one', () => {
    expect(movedOf(pages, 3, TWO)).toEqual({ page: 2, count: 2 });
    expect(movedOf(pages, 4, TWO)).toEqual({ page: 4, count: 2 });
    expect(movedOf(pages, 4, ONE)).toEqual({ page: 4, count: 1 });
    // The first faces none, but where it stands at the left.
    expect(movedOf(pages, 1, TWO)).toEqual({ page: 1, count: 1 });
    expect(movedOf(pages, 1, { ...TWO, firstLeft: true })).toEqual({ page: 1, count: 2 });
    // One that is made as all the rest are is not moved.
    expect(movedOf(pages, 6, TWO)).toBeNull();
    expect(movedOf(pages, 10, TWO)).toBeNull();
  });

  it('go before another of their pages or after the last, not where they stand', () => {
    expect(placesFor(pages, { page: 2, count: 2 })).toEqual([1, 5, 6, 7, 8]);
    expect(placesFor(pages, { page: 4, count: 1 })).toEqual([1, 2, 3, 6, 7, 8]);
  });
});
