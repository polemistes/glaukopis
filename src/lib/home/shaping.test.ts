import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { FORM } from '$lib/editor/form';
import { needsMigration } from '$lib/project/model/migrate';
import { Project } from '$lib/project/model/project.svelte';
import { fillTitle } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';

const api = vi.hoisted(() => ({
  list: [] as { id: string; name: string }[],
  stored: new Map<string, { state: Uint8Array | null; updates: Uint8Array[] }>(),
  kept: [] as { id: string; whole: Uint8Array }[],
  appended: [] as { id: string; update: Uint8Array; here: boolean; quiet: boolean }[],
  failing: new Set<string>(),
  settings: { projectsShaped: 0, defaultTemplate: 'my-journal' } as Record<string, unknown>,
  told: [] as { kind: string; message: string }[],
  open: new Set<string>(),
  // The writer's own types an earlier version kept, with the nearest to each.
  before: { 'my-journal': { type: 'article', style: 'apa' } } as Record<
    string,
    { type: string; style?: string }
  >,
}));

vi.mock('$lib/api/templates', () => ({ templatesBefore: async () => api.before }));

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
vi.mock('$lib/state/projects.svelte', () => ({ projects: { closed: async () => {} } }));
vi.mock('$lib/project/open-projects.svelte', () => ({
  openProjects: { get: (id: string) => (api.open.has(id) ? {} : undefined) },
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: { kind: string; message: string }) => api.told.push(toast) },
}));

import type { ShapingNow } from './shaping';

const { bringProjectsIntoShape, shapingOf, SHAPED } = await import('./shaping');

/** A project as it was kept before it was one tree: a map with its centre, and nothing else. */
function oldState(): Uint8Array {
  const doc = new Y.Doc();
  doc.transact(() => {
    const map = new Y.Map<unknown>();
    map.set('name', 'Wrath');
    map.set('root', 'c1');
    map.set('order', 'a0');
    doc.getMap<Y.Map<unknown>>('maps').set('m1', map);
    const node = new Y.Map<unknown>();
    node.set('map', 'm1');
    node.set('parent', null);
    node.set('order', 'a0');
    const title = new Y.XmlFragment();
    node.set('title', title);
    node.set('body', new Y.XmlFragment());
    doc.getMap<Y.Map<unknown>>('nodes').set('c1', node);
    fillTitle(title, 'Wrath');
  });
  return Y.encodeStateAsUpdate(doc);
}

/** A project of this version: brought into shape as it was opened. */
function shapedState(): Uint8Array {
  const project = new Project();
  project.begin('Peace');
  return Y.encodeStateAsUpdate(project.doc);
}

describe('a project brought into shape', () => {
  it('as the disk keeps it, gives what it was and the change that shapes it', () => {
    const state = oldState();
    const shaping = shapingOf('Wrath', state, [])!;
    expect(shaping.before).toEqual(state);
    const doc = new Y.Doc();
    Y.applyUpdate(doc, shaping.before);
    expect(needsMigration(doc)).toBe(true);
    Y.applyUpdate(doc, shaping.change);
    expect(needsMigration(doc)).toBe(false);
    expect(doc.getMap('nodes').has(PROJECT)).toBe(true);
  });

  it('is nothing for one in shape, one with nothing in it, and one of a later form', () => {
    expect(shapingOf('Peace', shapedState(), [])).toBeNull();
    expect(shapingOf('New', null, [])).toBeNull();
    const later = new Y.Doc();
    Y.applyUpdate(later, oldState());
    later.getMap('form').set(String(FORM + 1), true);
    expect(shapingOf('Wrath', Y.encodeStateAsUpdate(later), [])).toBeNull();
  });
});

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

  it('gives a document that says a type of the writer’s own kept before the nearest, and new documents too', async () => {
    const project = new Project();
    project.begin('Journal');
    project.setDocument(PROJECT, { template: 'my-journal' });
    api.list = [{ id: 'said', name: 'Journal' }];
    api.stored.set('said', { state: Y.encodeStateAsUpdate(project.doc), updates: [] });
    expect(await bringProjectsIntoShape(showing(true))).toBe(true);
    expect(shown).toEqual(['looking', 'asking 1', 'converting', 'converting', 'nothing']);
    const doc = new Y.Doc();
    Y.applyUpdate(doc, api.stored.get('said')!.state!);
    Y.applyUpdate(doc, api.appended[0].update);
    const top = doc.getMap<Y.Map<unknown>>('nodes').get(PROJECT)!;
    expect(top.get('document')).toMatchObject({ template: 'article', style: 'apa' });
    expect(api.settings.defaultTemplate).toBe('article');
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
