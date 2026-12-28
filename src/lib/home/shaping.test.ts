import { beforeEach, describe, expect, it, vi } from 'vitest';
import { oldState, shapedState } from '$lib/project/model/earlier/testing';

const api = vi.hoisted(() => ({
  list: [] as { id: string; name: string }[],
  stored: new Map<string, { state: Uint8Array | null; updates: Uint8Array[] }>(),
  kept: [] as { id: string; whole: Uint8Array }[],
  appended: [] as { id: string; update: Uint8Array; here: boolean; quiet: boolean }[],
  failing: new Set<string>(),
  settings: { projectsShaped: 0 } as Record<string, unknown>,
  told: [] as { kind: string; message: string }[],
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
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: { kind: string; message: string }) => api.told.push(toast) },
}));

import type { ShapingNow } from './shaping';

const { bringProjectsIntoShape, SHAPED } = await import('./shaping');

describe('every project brought into shape at the start', () => {
  /** What the pass showed of itself, in order. */
  let shown: string[];
  /** Shows what the pass shows, and answers its question. */
  const showing = (answer: boolean) => (now: ShapingNow | null) => {
    shown.push(now ? (now.kind === 'asking' ? `asking ${now.count}` : now.kind) : 'nothing');
    if (now?.kind === 'asking') now.answer(answer);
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
    api.told = [];
    api.open = new Set(['open']);
    shown = [];
  });

  it('asks first, then keeps an old one as it was, writes the change as the application’s, says nothing after and is not done again', async () => {
    expect(await bringProjectsIntoShape(showing(true))).toBe(true);
    expect(shown).toEqual(['looking', 'asking 1', 'converting', 'converting', 'nothing']);
    expect(api.kept.map((k) => k.id)).toEqual(['old']);
    expect(api.appended.map((a) => [a.id, a.here, a.quiet])).toEqual([['old', true, true]]);
    expect(api.told).toHaveLength(0);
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
    expect(api.told).toHaveLength(0);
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
    expect(api.told).toHaveLength(0);
    expect(api.settings.projectsShaped).toBe(SHAPED);
  });

  it('tries again at the next start where a project could not be read', async () => {
    api.failing.add('old');
    expect(await bringProjectsIntoShape(showing(true))).toBe(true);
    expect(shown).toEqual(['looking', 'nothing']);
    expect(api.told.map((t) => t.kind)).toEqual(['error']);
    expect(api.settings.projectsShaped).toBe(0);
    api.failing.clear();
    await bringProjectsIntoShape(showing(true));
    expect(api.appended.map((a) => a.id)).toEqual(['old']);
    expect(api.settings.projectsShaped).toBe(SHAPED);
  });
});
