import { describe, expect, it, vi } from 'vitest';

const projectsLoad = vi.fn(async () => {});
vi.mock('$lib/projects/projects.svelte', () => ({ projects: { load: projectsLoad, trashed: 0 } }));
vi.mock('$lib/references/library.svelte', () => ({ library: { loaded: false, reload: vi.fn() } }));
vi.mock('$lib/files/store.svelte', () => ({ files: { loaded: false, reload: vi.fn() } }));
vi.mock('$lib/state/settings.svelte', () => ({ settings: { reload: vi.fn(async () => {}) } }));
vi.mock('$lib/words/own', () => ({ readOwnWords: vi.fn(async () => []) }));
const typesReload = vi.fn(async () => {});
vi.mock('$lib/document/documents.svelte', () => ({
  documents: { loaded: true, reload: typesReload },
}));

const { changes, SETTLE_MS } = await import('$lib/state/changes.svelte');
const { readAgain } = await import('./read-again');
changes.read = readAgain;

describe('what another window changed', () => {
  it('is read again once, a moment after a run of writes to it', async () => {
    vi.useFakeTimers();
    for (let i = 0; i < 5; i++) changes.heard('projects');
    expect(projectsLoad).not.toHaveBeenCalled();
    vi.advanceTimersByTime(SETTLE_MS);
    expect(projectsLoad).toHaveBeenCalledTimes(1);
    expect(changes.counts.projects).toBe(1);
    // Another area is waited out on its own.
    changes.heard('languages');
    vi.advanceTimersByTime(SETTLE_MS);
    expect(changes.counts.languages).toBe(1);
    expect(projectsLoad).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("reads the types of the writer's own again where they were saved, renamed or deleted elsewhere", () => {
    vi.useFakeTimers();
    changes.heard('types');
    vi.advanceTimersByTime(SETTLE_MS);
    expect(typesReload).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
