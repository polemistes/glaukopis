import { beforeEach, describe, expect, it, vi } from 'vitest';
import { oldState, shapedState } from '$lib/project/model/earlier/testing';

const api = vi.hoisted(() => ({
  list: [] as { id: string; name: string }[],
  stored: new Map<string, { state: Uint8Array | null; updates: Uint8Array[] }>(),
  kept: [] as { id: string; whole: Uint8Array }[],
  appended: [] as { id: string; update: Uint8Array; here: boolean; quiet: boolean }[],
  failing: new Set<string>(),
  settings: { projectsShaped: 0 } as Record<string, unknown>,
  /** Whether the writer's other computers have been reached, and what is called when they are. */
  reached: true,
  reach: () => {},
  open: new Set<string>(),
}));

vi.mock('$lib/api/projects', () => ({
  projectList: async () => api.list,
  projectLoad: async (id: string) => {
    if (api.failing.has(id)) throw new Error('unreadable');
    return { info: api.list.find((p) => p.id === id), ...api.stored.get(id)! };
  },
  projectKeepVersion: async (id: string, whole: Uint8Array) => {
    api.kept.push({ id, whole });
  },
  projectAppend: async (
    id: string,
    update: Uint8Array,
    here: boolean,
    _time: number,
    quiet: boolean,
  ) => {
    api.appended.push({ id, update, here, quiet });
  },
}));
vi.mock('$lib/state/settings.svelte', () => ({
  settings: {
    value: api.settings,
    set: (key: string, value: unknown) => (api.settings[key] = value),
  },
}));
vi.mock('$lib/projects/projects.svelte', () => ({ projects: { closed: async () => {} } }));
vi.mock('$lib/opened/open-projects.svelte', () => ({
  openProjects: { get: (id: string) => (api.open.has(id) ? {} : undefined) },
}));
vi.mock('$lib/sync/sync.svelte', () => ({
  sync: {
    follow: async () => {},
    get roundReached() {
      return api.reached;
    },
    untilRoundReached: () => new Promise<void>((done) => (api.reach = done)),
  },
}));

import type { ShapingNow } from './shaping';

const { bringProjectsIntoShape, SHAPED } = await import('./shaping');

describe('every project brought into shape at the start', () => {
  /** What the pass showed of itself, in order. */
  let shown: string[];
  /** Shows what the pass shows, and answers its question. */
  const showing =
    (answer: boolean, again: () => boolean = () => false) =>
    (now: ShapingNow | null) => {
      const what =
        now?.kind === 'asking'
          ? ` ${now.count}`
          : now?.kind === 'failed'
            ? ` ${now.names.join(', ')}`
            : '';
      shown.push(now ? now.kind + what : 'nothing');
      if (now?.kind === 'asking') now.answer(answer);
      if (now?.kind === 'failed') now.answer(again());
    };

  beforeEach(() => {
    api.list = [
      { id: 'old', name: 'Wrath' },
      { id: 'new', name: 'Peace' },
      { id: 'open', name: 'Open' },
    ];
    api.stored = new Map([
      ['old', { state: oldState(), updates: [] }],
      ['new', { state: shapedState(), updates: [] }],
      ['open', { state: oldState(), updates: [] }],
    ]);
    api.kept = [];
    api.appended = [];
    api.failing = new Set();
    api.settings.projectsShaped = 0;
    api.reached = true;
    api.open = new Set(['open']);
    shown = [];
  });

  it('asks first, then keeps an old one as it was, writes the change as the application’s, says nothing after and is not done again', async () => {
    expect(await bringProjectsIntoShape(showing(true))).toBe(true);
    expect(shown).toEqual(['looking', 'asking 1', 'converting', 'converting', 'nothing']);
    expect(api.kept.map((k) => k.id)).toEqual(['old']);
    expect(api.appended.map((a) => [a.id, a.here, a.quiet])).toEqual([['old', true, true]]);
    expect(api.settings.projectsShaped).toBe(SHAPED);
    shown = [];
    expect(await bringProjectsIntoShape(showing(true))).toBe(true);
    expect(shown).toEqual([]);
    expect(api.appended).toHaveLength(1);
  });

  it('writes nothing before it is answered', async () => {
    let asked: Extract<ShapingNow, { kind: 'asking' }> | null = null;
    const going = bringProjectsIntoShape((now) => {
      if (now?.kind === 'asking') asked = now;
    });
    await vi.waitFor(() => expect(asked).not.toBeNull());
    expect(api.kept).toHaveLength(0);
    expect(api.appended).toHaveLength(0);
    asked!.answer(true);
    expect(await going).toBe(true);
    expect(api.appended).toHaveLength(1);
  });

  it('leaves the program with nothing written where the answer is no, the question left standing, and asks again at the next start', async () => {
    expect(await bringProjectsIntoShape(showing(false))).toBe(false);
    expect(shown).toEqual(['looking', 'asking 1']);
    expect(api.kept).toHaveLength(0);
    expect(api.appended).toHaveLength(0);
    expect(api.settings.projectsShaped).toBe(0);
    shown = [];
    expect(await bringProjectsIntoShape(showing(true))).toBe(true);
    expect(shown).toContain('asking 1');
    expect(api.appended.map((a) => a.id)).toEqual(['old']);
  });

  it('asks nothing where every project is in shape', async () => {
    api.list = [{ id: 'new', name: 'Peace' }];
    expect(await bringProjectsIntoShape(showing(false))).toBe(true);
    expect(shown).toEqual(['looking', 'nothing']);
    expect(api.appended).toHaveLength(0);
    expect(api.settings.projectsShaped).toBe(SHAPED);
  });

  it('names a project that could not be read, and goes on without it or tries it again, as the writer says', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    api.failing.add('old');
    expect(await bringProjectsIntoShape(showing(true))).toBe(true);
    expect(shown).toEqual(['looking', 'failed Wrath', 'nothing']);
    // It is not asked about at every start: it is tried again when it is opened.
    expect(api.settings.projectsShaped).toBe(SHAPED);
    api.settings.projectsShaped = 0;
    shown = [];
    const again = () => (api.failing.clear(), true);
    expect(await bringProjectsIntoShape(showing(true, again))).toBe(true);
    expect(shown.slice(0, 4)).toEqual(['looking', 'failed Wrath', 'looking', 'asking 1']);
    expect(api.appended.map((a) => a.id)).toEqual(['old']);
    said.mockRestore();
  });

  it('waits for what the other computers have sent before anything is converted, unless the writer goes on without it', async () => {
    api.reached = false;
    let waiting: Extract<ShapingNow, { kind: 'waiting' }> | null = null;
    const show = (now: ShapingNow | null) => {
      if (now?.kind === 'waiting') waiting = now;
      showing(true)(now);
    };
    const going = bringProjectsIntoShape(show);
    await vi.waitFor(() => expect(waiting).not.toBeNull());
    expect(shown).toEqual(['looking', 'waiting']);
    // What came is another project of an earlier version.
    api.list.push({ id: 'came', name: 'Came' });
    api.stored.set('came', { state: oldState(), updates: [] });
    api.reach();
    expect(await going).toBe(true);
    expect(shown).toContain('asking 2');
    api.settings.projectsShaped = 0;
    waiting = null;
    const without = bringProjectsIntoShape(show);
    await vi.waitFor(() => expect(waiting).not.toBeNull());
    waiting!.goOn();
    expect(await without).toBe(true);
  });
});
