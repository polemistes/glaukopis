import { afterEach, expect, it, vi } from 'vitest';
import type { MenuItem } from '$lib/ui/menu.svelte';

// The rows are mounted and pressed in, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);
const menus: MenuItem[][] = [];
vi.mock('$lib/ui/menu.svelte', async (original) => ({
  ...(await original<object>()),
  openMenu: (_: unknown, entries: MenuItem[]) => void menus.push(entries),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { stubBrowser } = await import('../fields/testing');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { default: PageNumbersRows } = await import('./PageNumbersRows.svelte');
const { default: PageNumbersPopover } = await import('./PageNumbersPopover.svelte');
stubBrowser();

let gone = () => {};
afterEach(() => gone());

it('hold where that was chosen while the pages are made anew, until another page is taken', () => {
  const project = new Project(null);
  project.begin('The sea');
  const tides = project.addChild(PROJECT, { title: 'The tides', body: 'Twice a day.' })!;
  const from = { element: tides, steps: [{ block: 0 }], at: 0 };
  const numbers = { shown: true, counted: true, number: 4, written: '1', within: tides };
  const told = (page: number) => ({ way: { page }, map: { from } });
  let now = $state.raw(told(4));
  const adjusting = {
    about: { project, at: PROJECT, pages: Array(9).fill({ numbers }), called: {} },
    numbering: [],
    get now() {
      return now;
    },
  };
  const props = {
    adjusting: adjusting as never,
    get page() {
      return now.way.page;
    },
    onkeys: () => {},
  };
  const rows = mount(PageNumbersRows, { target: document.body, props });
  gone = () => void unmount(rows);
  flushSync();
  const holds = () => document.querySelector<HTMLElement>('button[data-numbers-holds]')!;
  expect(holds().dataset.numbersHolds).toBe('on');
  holds().click();
  const all = menus.at(-1)!.find((one) => 'label' in one && one.label === 'All pages');
  (all as { action: () => void }).action();
  flushSync();
  expect(holds().dataset.numbersHolds).toBe('all');
  now = told(4);
  flushSync();
  expect(holds().dataset.numbersHolds).toBe('all');
  now = told(5);
  flushSync();
  expect(holds().dataset.numbersHolds).toBe('on');
});

it('are shown in Page numbers… of an element as they are on the page where it begins, whoever said so', async () => {
  const project = new Project(null);
  project.begin('The sea');
  const winds = project.addChild(PROJECT, { title: 'Winds', body: 'By name.' })!;
  const page = (more: object) => ({ numbers: { shown: true, counted: true, ...more } });
  const first = page({ number: 1, written: '1' });
  // The type has the pages of an appendix written so, and without their numbers.
  let pages = $state.raw([first, page({ number: 7, written: 'A-1', shown: false })]);
  const shown = {
    ...{ project, at: PROJECT, numbering: [], go: () => {}, pageOf: async () => 2 },
    get pages() {
      return pages;
    },
  };
  const anchor = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  const props = { shown: shown as never, element: winds, anchor: anchor as never, onclose() {} };
  const popover = mount(PageNumbersPopover, { target: document.body, props });
  gone = () => void unmount(popover);
  const field = (of: string) => document.querySelector<HTMLInputElement>(`[data-numbers-${of}]`)!;
  const is = () => {
    flushSync();
    const on = (of: string) => field(of).getAttribute('aria-checked');
    return [on('shown'), on('counted'), field('from').value, field('written').value];
  };
  await vi.waitFor(() => expect(is()).toEqual(['false', 'true', '7', 'A-1']));
  // It is said here that they are shown, and seen at once, before the pages are made with it.
  field('shown').click();
  expect(is()).toEqual(['true', 'true', '7', 'A-1']);
  expect(project.adjustmentsOf(winds).map((one) => one.said)).toEqual([
    { shown: true, holds: 'on' },
  ]);
  pages = [first, page({ number: 7, written: 'A-1' })];
  expect(is()).toEqual(['true', 'true', '7', 'A-1']);
});
