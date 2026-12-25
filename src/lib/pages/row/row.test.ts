import { describe, expect, it } from 'vitest';
import type { PageLaid, PageOf } from '$lib/api/pages';
import { movedOf, placesFor } from '../all/moving';
import { canGo, canMove, moveBy, placesFollowing, seenAs, spanOf } from './row';

const TWO = { single: false };
const ONE = { single: true };

const page = (laid?: Partial<PageLaid>, more: Partial<PageOf> = {}): PageOf => ({
  stamp: 0,
  width: 400,
  height: 600,
  label: '',
  ...(laid ? { laid: { design: 'text', ...laid } } : {}),
  ...more,
});
const text = { begins: { steps: [{ block: 0 }], at: 0 } } as unknown as Partial<PageOf>;
const own: Partial<PageLaid> = { own: true, once: true };
const one: Partial<PageLaid> = { repeats: 'one' };
const two: Partial<PageLaid> = { repeats: 'two' };
const added = { added: true };

/** A title page, an article on three pages with one that follows the text among them, a page of the writer's own, and another article. */
const row = [
  page({ ...own, first: true }),
  page(one, text),
  page({ ...own, follows: 'a' }),
  page({ ...one, ...added }, text),
  page({ ...one, ...added }, text),
  page(own),
  page(one, text),
];
/** Two that face each other and came twice, between two pages of the writer's own. */
const facing = [
  page({ ...own, first: true }),
  page(two, text),
  page(two, text),
  page({ ...two, ...added }, text),
  page({ ...two, ...added }, text),
  page(own),
];
const move = (to: number) => ({ do: 'move', count: 1, to });

describe('the row of pages', () => {
  it('has those together that came of one that repeats, whichever of them is asked of', () => {
    for (const n of [2, 4, 5]) expect(spanOf(row, n, TWO)).toEqual([2, 5]);
    expect(spanOf(row, 7, TWO)).toEqual([7, 7]);
    for (const sides of [TWO, ONE])
      for (const n of [2, 3, 4, 5]) expect(spanOf(facing, n, sides)).toEqual([2, 5]);
  });

  it('has them together also where a page of the writer’s own stands among them', () => {
    const among = [
      page({ ...one, first: true }, text),
      page(own),
      page({ ...one, ...added }, text),
      page(own),
    ];
    for (const n of [1, 3]) expect(spanOf(among, n, TWO)).toEqual([1, 3]);
    expect([1, 2, 3, 4].map((n) => canGo(among, n))).toEqual([true, true, false, true]);
    expect(moveBy(among, 1, 1, TWO)).toEqual(move(5));
    expect(moveBy(among, 2, 1, TWO)).toEqual(move(4));
    const line = [1, 2, 3, 4].map((n) => seenAs(among, n, TWO)).map((of) => [of.before, of.after]);
    expect(line).toEqual([
      [false, true],
      [true, true],
      [true, false],
      [false, false],
    ]);
  });

  it('has every page taken away but one that a text needs, and moved where another stands beside it', () => {
    const can = (pages: PageOf[]) => pages.flatMap((_, i) => (canGo(pages, i + 1) ? [i + 1] : []));
    const moves = (pages: PageOf[]) =>
      pages.flatMap((_, i) => (canMove(pages, i + 1, TWO) ? [i + 1] : []));
    expect([can(row), moves(row)]).toEqual([
      [1, 2, 3, 6, 7],
      [1, 2, 3, 6, 7],
    ]);
    expect([can(facing), moves(facing)]).toEqual([
      [1, 2, 3, 6],
      [1, 2, 3, 6],
    ]);
    // Of a document whose pages are all alike they go together, and none can be moved.
    const alike = [page({ ...one, first: true }, text), page({ ...one, ...added }, text)];
    expect([can(alike), moves(alike)]).toEqual([[1], []]);
    // So also the only one there is, but where an element has it for its text; and one left empty is none.
    expect([can([page(own)]), moves([page(own)])]).toEqual([[1], []]);
    expect(can([page({ once: true, stays: true }), page()])).toEqual([]);
  });

  it('has a page moved past all that hang together', () => {
    expect(moveBy(row, 1, 1, TWO)).toEqual(move(6));
    expect(moveBy(row, 6, -1, TWO)).toEqual(move(2));
    expect(moveBy(row, 2, 1, TWO)).toEqual(move(7));
    expect(moveBy(row, 2, -1, TWO)).toEqual(move(1));
    expect(moveBy(row, 1, -1, TWO)).toBeNull();
    // One that came of another is not moved by itself.
    expect(moveBy(row, 4, 1, TWO)).toBeNull();
  });

  it('has two that repeat together change sides, or moves both', () => {
    expect(moveBy(facing, 2, 1, TWO)).toEqual(move(4));
    expect(moveBy(facing, 3, -1, TWO)).toEqual(move(2));
    expect(moveBy(facing, 2, -1, TWO)).toEqual(move(1));
    expect(moveBy(facing, 3, 1, TWO)).toEqual(move(7));
  });

  it('has one that follows the text after another page with text', () => {
    expect(placesFollowing(row, 3)).toEqual([5, 6, 8]);
    expect(moveBy(row, 3, 1, TWO)).toEqual(move(5));
    expect(moveBy(row, 3, -1, TWO)).toBeNull();
    expect(movedOf(row, 3, TWO)).toEqual({ page: 3, count: 1 });
    expect(placesFor(row, { page: 3, count: 1 })).toEqual([5, 6, 8]);
  });

  it('drags all that hang together, to before another or after the last', () => {
    expect(movedOf(row, 2, TWO)).toEqual({ page: 2, count: 4 });
    expect(placesFor(row, { page: 2, count: 4 })).toEqual([1, 7, 8]);
    expect(movedOf(row, 4, TWO)).toBeNull();
  });

  it('tells how each is seen', () => {
    const told = (pages: PageOf[]) =>
      pages.map((_, i) => {
        const seen = seenAs(pages, i + 1, TWO);
        const marks = [
          seen.before && '<',
          seen.added && 'a',
          seen.moves && 'm',
          seen.repeats && 'r',
          seen.after && '>',
        ];
        return marks.filter(Boolean).join('');
      });
    expect(told(row)).toEqual(['m', 'mr>', 'm', '<a>', '<a', 'm', 'mr']);
    expect(told(facing)).toEqual(['m', 'mr>', '<mr>', '<a>', '<a', 'm']);
  });
});
