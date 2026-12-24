import Hash from '@lucide/svelte/icons/hash';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ElementRow } from './contained';

// The list is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { all, clear, key, one, open, press, settled, show, stubBrowser, write } =
  await import('../fields/testing');
const { default: ElementChosen } = await import('./ElementChosen.svelte');
stubBrowser();
afterEach(clear);

const rows: ElementRow[] = [
  { id: 'a', name: 'The aurora', depth: 0, free: false },
  { id: 'b', name: 'The bear', depth: 0, free: true },
  { id: 'c', name: 'Its tracks', depth: 1, free: true },
];

/** The list of three elements, with something else to choose over them and under them, opened. */
async function opened(now: string | null = null) {
  const others: string[] = [];
  const other = (id: string) => ({ id, name: id, icon: Hash, choose: () => others.push(id) });
  const chosen: string[] = [];
  show(ElementChosen, {
    told: 'The bear',
    elements: () => rows,
    now,
    over: [other('New text')],
    under: [other('Main text')],
    onchoose: (id: string) => chosen.push(id),
  });
  expect(one('[data-contains-now]').textContent).toBe('The bear');
  await open();
  await settled();
  return { chosen, others };
}
const active = () =>
  document
    .getElementById(one('input').getAttribute('aria-activedescendant')!)
    ?.querySelector('.what')?.textContent;
const field = () => one<HTMLInputElement>('[data-contains-find]');

describe('an element chosen from a list', () => {
  it('stands under what else can be chosen, and all are gone through by the keys', async () => {
    const { chosen, others } = await opened();
    expect(all('[role=option] .what').map((el) => el.textContent)).toEqual([
      'New text',
      'The aurora',
      'The bear',
      'Its tracks',
      'Main text',
    ]);
    expect(active()).toBe('New text');
    for (const _ of [1, 2, 3]) key('ArrowDown', field());
    key('Enter', field());
    await settled();
    expect([chosen, others]).toEqual([['c'], []]);
    // Chosen, the list is closed.
    expect(all('[role=option]')).toEqual([]);
  });

  it('is not one that is grey', async () => {
    const { chosen } = await opened();
    const grey = one<HTMLElement>('[data-contains-element="a"]');
    expect(grey.getAttribute('aria-disabled')).toBe('true');
    press(grey);
    expect([chosen, all('[role=option]').length]).toEqual([[], 5]);
  });

  it('is found by its name, and what is written leads to it', async () => {
    const { chosen } = await opened('b');
    expect(active()).toBe('The bear');
    write(field(), 'tracks');
    await settled();
    expect(all('[role=option] .what').map((el) => el.textContent)).toEqual(['Its tracks']);
    key('Enter', field());
    expect(chosen).toEqual(['c']);
  });

  it('is something else where that is pressed', async () => {
    const { others } = await opened();
    press(one('[data-contains-besides="Main text"]'));
    expect(others).toEqual(['Main text']);
  });
});
