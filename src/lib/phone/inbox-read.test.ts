import { beforeEach, describe, expect, it, vi } from 'vitest';

const read = vi.hoisted(() => ({ projects: 0, settings: 0 }));

vi.mock('$lib/state/projects.svelte', () => ({
  projects: { folders: [], list: [], load: async () => void read.projects++ },
}));
vi.mock('$lib/state/settings.svelte', () => ({
  settings: { value: { inboxReceives: '' }, reload: async () => void read.settings++ },
}));
vi.mock('$lib/api/sync', () => ({
  syncUnsent: async () => [],
  onSyncUnsent: async () => () => {},
}));

const { inbox } = await import('./inbox.svelte');

describe('the Inbox read again on the phone', () => {
  beforeEach(() => {
    read.projects = 0;
    read.settings = 0;
  });

  it('reads the settings with the list, so that the folder that receives chosen on a computer is marked', async () => {
    await inbox.read();
    expect(read).toEqual({ projects: 1, settings: 1 });
  });

  it('reads them again when a round has ended', async () => {
    inbox.told('working');
    inbox.told('idle');
    await inbox.read();
    expect(read.settings).toBe(2);
  });
});
