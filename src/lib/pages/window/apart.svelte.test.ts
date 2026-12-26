import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Spot, PagesLeft } from '$lib/api/pages';
import type { TextAsked } from './between';

// The window is followed by effects, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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

const shell = vi.hoisted(() => ({
  /** What the window of the pages was told, and how often the shell was asked to show it. */
  told: [] as [string, unknown][],
  shown: 0,
  fails: false,
  heard: new Map<string, (payload: unknown) => void>(),
}));
vi.mock('./between', async (original) => ({
  ...(await original<object>()),
  tell: (_: string, event: string, payload: unknown) => void shell.told.push([event, payload]),
  hear: async (event: string, heard: (payload: unknown) => void) => {
    shell.heard.set(event, heard);
    return () => {};
  },
}));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  pagesWindow: async () => {
    if (shell.fails) throw new Error('no window');
    shell.shown++;
  },
}));
/** The documents that are open, by id. */
const open = vi.hoisted(() => new Map<string, unknown>());
vi.mock('$lib/opened/open-projects.svelte', () => ({
  openProjects: { get: (id: string) => open.get(id) },
}));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { sides } = await import('$lib/sides/sides.svelte');
const { sideApis } = await import('$lib/opened/side-api.svelte');
const { router } = await import('$lib/state/router.svelte');
const { viewing } = await import('$lib/sides/viewing.svelte');
const { takeForText, showOnPage, wantedOnPages } = await import('../going.svelte');
const { pagesApart } = await import('./apart.svelte');
const { hearPagesWindow } = await import('./asked.svelte');
const { BACK, CLOSED, PLACE, READY, SHOW, TEXT } = await import('./between');

type Open = { project: InstanceType<typeof Project>; pages: object };
const left: PagesLeft = { place: { page: 4, x: 0.5, y: 0.2 }, zoom: 1.5, two: false };

/** A document that is open, with two elements under its top that are each typeset by itself. */
function document_(id: string) {
  const project = new Project(null);
  project.begin(id);
  const one = project.addChild(PROJECT, { title: 'One' })!;
  const two = project.addChild(PROJECT, { title: 'Two' })!;
  for (const element of [one, two]) project.setDocument(element, { template: 'plain' });
  open.set(id, { state: 'open', project, pages: {} });
  return { project, one, two, open: open.get(id) as Open };
}
/** What stands in a side is known by its key, as where it is drawn. */
function drawn(stood: { left: PagesLeft | null } = { left: null }) {
  sideApis.clear();
  for (const side of sides.maps)
    sideApis.set(side.key, {
      open: open.get(side.project),
      holding: () => PROJECT,
      pages: () => ({ standAt: (at: PagesLeft) => void (stood.left = at) }),
    } as never);
  return stood;
}
const said = (event: string, payload: unknown = null) => {
  shell.heard.get(event)!(payload);
  flushSync();
};
/** What it was told since this was last asked. */
const since = () => shell.told.splice(0);
const take = async (key: string, shown: { project: string; at: string; left?: PagesLeft }) => {
  const could = await pagesApart.take(key, shown);
  flushSync();
  return could;
};

let done = () => {};
beforeEach(() => {
  Object.assign(shell, { told: [], shown: 0, fails: false });
  open.clear();
  sides.clear();
  viewing.there = true;
  router.replace({ view: 'project', project: 'p' });
  done = $effect.root(() => hearPagesWindow());
  flushSync();
});
afterEach(() => {
  pagesApart.gone();
  done();
  sideApis.clear();
});

describe('the window of the pages, as the window it belongs to has it', () => {
  it('follows its side to another typeset element and another document, and stays where one goes about within one', async () => {
    const { project, one, two } = document_('p');
    const within = project.addChild(two, { title: 'Within' })!;
    document_('q');
    sides.open('p', one, 'pages');
    expect(await take(sides.active!.key, { project: 'p', at: one, left })).toBe(true);
    // It is told once it hears, and where its pages are to stand.
    expect(since()).toEqual([]);
    said(READY);
    expect(since()).toEqual([[SHOW, { project: 'p', at: one, left }]]);

    sides.show(sides.active!.key, two);
    flushSync();
    expect(since()).toEqual([[SHOW, { project: 'p', at: two }]]);
    sides.show(sides.active!.key, within);
    flushSync();
    expect(since()).toEqual([]);
    // It is typeset by itself from now on, and is seen by itself.
    project.setDocument(within, { template: 'plain' });
    flushSync();
    expect(since()).toEqual([[SHOW, { project: 'p', at: within }]]);
    sides.open('q', PROJECT, 'text');
    flushSync();
    expect(since()).toEqual([[SHOW, { project: 'q', at: PROJECT }]]);
  });

  it('keeps what it shows while nothing is open, and goes over to the side that is left', async () => {
    const { one } = document_('p');
    document_('q');
    sides.open('p', one, 'text');
    const first = sides.active!.key;
    sides.beside('q', PROJECT, 'text');
    await take(first, { project: 'p', at: one });
    said(READY);
    since();
    sides.close(first);
    flushSync();
    expect(since()).toEqual([[SHOW, { project: 'q', at: PROJECT }]]);
    sides.close(sides.active!.key);
    flushSync();
    expect(since()).toEqual([]);
    expect(pagesApart.shown).toEqual({ project: 'q', at: PROJECT });
  });

  it('is not there where it could not be made', async () => {
    document_('p');
    sides.open('p', PROJECT, 'pages');
    shell.fails = true;
    expect(await take(sides.active!.key, { project: 'p', at: PROJECT })).toBe(false);
    expect(pagesApart.shown).toBeNull();
  });

  it('is asked for a place on its pages where no side beside has them, and only for what it has', async () => {
    const { one, two } = document_('p');
    sides.open('p', one, 'text');
    const key = sides.active!.key;
    drawn();
    const spot = (element: string): Spot => ({ element, steps: ['name'], at: 0 });
    await take(key, { project: 'p', at: one });
    showOnPage(key, spot(one));
    expect(since()).toEqual([]);
    said(READY);
    // What was asked for before it could hear is told when it can.
    expect(since()).toEqual([
      [SHOW, { project: 'p', at: one }],
      [PLACE, { project: 'p', spot: spot(one) }],
    ]);
    expect(sides.maps[0].mode).toBe('text');
    showOnPage(key, spot(two));
    expect([since(), sides.maps[0].mode]).toEqual([[], 'pages']);

    sides.setMode(key, 'text');
    sides.beside('p', one, 'pages');
    drawn();
    showOnPage(key, spot(one));
    expect(since()).toEqual([]);
    expect(wantedOnPages(sides.maps[1].key)).toMatchObject({ spot: spot(one) });
  });
});

describe('what the window of the pages asks', () => {
  const word = (project: string, element: string): TextAsked => ({
    project,
    spot: { element, steps: [{ block: 0 }], at: 3 },
    to: 8,
  });

  it('is a word shown in the side that shows the text, where one does', async () => {
    const { project, one } = document_('p');
    sides.open('p', PROJECT, 'diagram');
    const first = sides.active!.key;
    sides.beside('p', PROJECT, 'text');
    drawn();
    await take(first, { project: 'p', at: PROJECT });
    said(TEXT, word('p', one));
    expect(takeForText(project, PROJECT)).toMatchObject({ spot: word('p', one).spot, to: 8 });
    expect(sides.maps.map((s) => s.mode)).toEqual(['diagram', 'text']);
    sides.close(sides.maps[1].key);
    said(TEXT, word('p', one));
    expect(sides.maps.map((s) => s.mode)).toEqual(['text']);
  });

  it('waits until the document is open, where it was left meanwhile', async () => {
    const { project, one } = document_('p');
    sides.open('p', PROJECT, 'text');
    await take(sides.active!.key, { project: 'p', at: PROJECT });
    sides.clear();
    viewing.there = false;
    router.replace({ view: 'home' });
    flushSync();
    said(TEXT, word('p', one));
    // The place follows the address, which is told of in its own time.
    await vi.waitFor(() => expect(router.route.view).toBe('project'));
    expect(router.route).toMatchObject({ view: 'project', project: 'p', mode: 'text' });
    expect(takeForText(project, PROJECT)).toBeNull();
    // The sides are laid out as the place says, and the document is opened in one.
    viewing.there = true;
    sides.open('p', PROJECT, 'text');
    drawn();
    flushSync();
    expect(takeForText(project, PROJECT)?.to).toBe(8);
  });

  it('is its pages put back into the side, where they stood', async () => {
    const { open: p } = document_('p');
    sides.open('p', PROJECT, 'text');
    const stood = drawn();
    const key = sides.active!.key;
    await take(key, { project: 'p', at: PROJECT });
    said(READY);
    said(BACK, { project: 'p', at: PROJECT, left });
    expect([sides.maps[0].mode, p.pages]).toEqual(['pages', { [PROJECT]: left }]);
    // Asked for again before it is gone, another is made when it is.
    const again = take(key, { project: 'p', at: PROJECT });
    expect(await take(key, { project: 'p', at: PROJECT })).toBe(false);
    await Promise.resolve();
    expect(shell.shown).toBe(1);
    said(CLOSED);
    expect(await again).toBe(true);
    expect(shell.shown).toBe(2);
    // A side that shows its pages already has them moved.
    expect(stood.left).toBeNull();
    said(BACK, { project: 'p', at: PROJECT, left });
    expect(stood.left).toEqual(left);
  });
});
