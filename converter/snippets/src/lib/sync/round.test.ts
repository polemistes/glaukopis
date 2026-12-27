import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SyncStatus } from '$lib/api/sync';

const api = vi.hoisted(() => ({
  heard: null as ((status: SyncStatus) => void) | null,
  syncStatus: vi.fn(),
}));

vi.mock('$lib/api/sync', () => ({
  onSync: vi.fn(async (heard: (status: SyncStatus) => void) => {
    api.heard = heard;
    return () => {};
  }),
  syncStatus: api.syncStatus,
}));

/** A status of a device in a home, with what is given. */
function status(over: Partial<SyncStatus> = {}): SyncStatus {
  return {
    on: true,
    server: 'https://example.org',
    name: 'Desk',
    state: 'idle',
    last: null,
    problem: null,
    waiting: false,
    ...over,
  };
}

/** The module as a new window has it. */
async function fresh() {
  vi.resetModules();
  return (await import('./sync.svelte')).sync;
}

beforeEach(() => {
  api.heard = null;
  api.syncStatus.mockReset();
});

describe('whether a round of this run has reached the server', () => {
  it('is so where the device is in no home, is let in no more, or nothing is known of it', async () => {
    api.syncStatus.mockResolvedValue(status({ on: false, state: 'off', server: null }));
    let sync = await fresh();
    await sync.untilRoundReached();
    expect(sync.roundReached).toBe(true);

    api.syncStatus.mockResolvedValue(status({ state: 'refused', problem: 'Refused' }));
    sync = await fresh();
    await sync.untilRoundReached();
    expect(sync.roundReached).toBe(true);

    vi.spyOn(console, 'warn').mockImplementation(() => {});
    api.syncStatus.mockRejectedValue({ kind: 'no-backend' });
    sync = await fresh();
    await sync.untilRoundReached();
    expect(sync.status).toBeNull();
    expect(sync.roundReached).toBe(true);
    vi.restoreAllMocks();
  });

  it('waits through the start and a round under way, and through one that did not reach the server', async () => {
    api.syncStatus.mockResolvedValue(status());
    const sync = await fresh();
    let reached = false;
    const waiting = sync.untilRoundReached().then(() => (reached = true));
    await sync.follow();
    expect(sync.roundReached).toBe(false);
    api.heard!(status({ state: 'working' }));
    api.heard!(status({ state: 'offline', problem: 'The server is not reached.', waiting: true }));
    await Promise.resolve();
    expect(reached).toBe(false);
    expect(sync.roundReached).toBe(false);
    // The next round reaches it.
    api.heard!(status({ state: 'working', problem: 'The server is not reached.' }));
    api.heard!(status({ last: '2026-11-24T23:00:00Z' }));
    await waiting;
    expect(reached).toBe(true);
    expect(sync.roundReached).toBe(true);
  });

  it('is so after a round that reached the server and said a problem', async () => {
    api.syncStatus.mockResolvedValue(status({ state: 'working' }));
    const sync = await fresh();
    const waiting = sync.untilRoundReached();
    await vi.waitFor(() => expect(api.heard).not.toBeNull());
    api.heard!(status({ problem: 'The server is full.' }));
    await waiting;
    expect(sync.roundReached).toBe(true);
  });

  it('is not so where the device is stopped for a later form, where no round comes', async () => {
    api.syncStatus.mockResolvedValue(status({ state: 'outdated', problem: 'Update is needed' }));
    const sync = await fresh();
    await sync.follow();
    expect(sync.roundReached).toBe(false);
  });
});
