import { describe, expect, it } from 'vitest';
import { SourcesStore } from './sources.svelte';
import { following, withFile } from './sources';
import type { Sources } from '$lib/api/arrangement';

describe('the tabs of the projects', () => {
  it('tell what came of a change asked of a project whose tabs have not come, once they come', async () => {
    let answer: (kept: unknown) => void = () => {};
    const store = new SourcesStore({
      read: () => new Promise((resolve) => (answer = resolve)),
      keep: async () => {},
    });
    const told: [Sources, Sources][] = [];
    store.change(
      'p',
      (s) => withFile(s, 'f').sources,
      (before, after) => told.push([before, after]),
    );
    expect(told).toEqual([]);
    answer(null);
    await new Promise((r) => setTimeout(r, 0));
    expect(told).toHaveLength(1);
    expect(told[0][0].tabs).toHaveLength(0);
    expect(told[0][1].tabs.map((t) => t.file)).toEqual(['f']);
    // Asked again, the tabs being there: told at once, the file not given twice.
    store.change(
      'p',
      (s) => withFile(s, 'f').sources,
      (before, after) => told.push([before, after]),
    );
    expect(told).toHaveLength(2);
    expect(told[1][1].tabs).toHaveLength(1);
  });

  it('have the file that took the place of another, a PDF made searchable, at the place it was read at', async () => {
    const kept = {
      tabs: [
        { id: 't1', file: 'old', place: { page: 1, at: 0 }, zoom: null },
        { id: 't2', file: 'other', place: { page: 7, at: 0 }, zoom: null },
      ],
      active: 't1',
    };
    const answers = new Map<string, (kept: unknown) => void>();
    const store = new SourcesStore({
      read: (project) => new Promise((resolve) => answers.set(project, resolve)),
      keep: async () => {},
    });
    const settle = () => new Promise((r) => setTimeout(r, 0));
    store.of('open');
    answers.get('open')!(kept);
    await settle();
    store.place('open', 't1', { page: 143, at: 0.25 });
    // One is asked for, and has not come: what comes may have been read before.
    store.of('coming');
    store.changeHeld((s) => following(s, 'old', 'new'));
    answers.get('coming')!(kept);
    await settle();
    const tabs = store.of('open').tabs;
    expect(tabs.map((t) => t.file)).toEqual(['new', 'other']);
    expect(tabs[0].place).toEqual({ page: 143, at: 0.25 });
    expect(store.of('open').active).toBe('t1');
    expect(store.of('coming').tabs.map((t) => t.file)).toEqual(['new', 'other']);
    // What was never asked for is not read for this: the core sees to it.
    expect([...answers.keys()]).toEqual(['open', 'coming']);
  });
});
