import { beforeEach, describe, expect, it, vi } from 'vitest';

const read = vi.hoisted(() => ({ projects: 0, settings: 0 }));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: { folders: [], list: [], load: async () => void read.projects++ },
}));
const settings = vi.hoisted(() => ({
  value: { inboxReceives: '', spelling: false } as Record<string, unknown>,
  async reload() {
    read.settings++;
    // As kept on the disk: spelling is on there, and a computer chose the folder that receives.
    settings.value = { inboxReceives: 'letters', spelling: true };
  },
}));
vi.mock('$lib/state/settings.svelte', () => ({ settings }));
vi.mock('$lib/api/sync', () => ({
  syncUnsent: async () => [],
  onSyncUnsent: async () => () => {},
}));

const { inbox } = await import('./inbox.svelte');

describe('the Inbox read again on the phone', () => {
  beforeEach(() => {
    read.projects = 0;
    read.settings = 0;
    settings.value = { inboxReceives: '', spelling: false };
  });

  it('reads the settings with the list, so that the folder that receives chosen on a computer is marked', async () => {
    await inbox.read();
    expect(read).toEqual({ projects: 1, settings: 1 });
    expect(settings.value.inboxReceives).toBe('letters');
  });

  it("keeps spelling off, which is the phone's own and not kept", async () => {
    await inbox.read();
    expect(settings.value.spelling).toBe(false);
  });

  it('reads them again when a round has ended', async () => {
    inbox.told('working');
    inbox.told('idle');
    await inbox.read();
    expect(read.settings).toBe(2);
  });
});
