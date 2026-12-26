import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ServerInfo } from '$lib/api/sharing';
import type { SyncHome, SyncStatus } from '$lib/api/sync';

// The section is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

// The engine as the shell has it: asked for the name, the status and the devices.
const api = vi.hoisted(() => ({
  onSync: vi.fn(),
  syncStatus: vi.fn(),
  syncHome: vi.fn(),
  syncDevice: vi.fn(),
  syncStart: vi.fn(),
  syncJoin: vi.fn(),
  syncCode: vi.fn(),
  syncRename: vi.fn(),
  syncRemove: vi.fn(),
  syncStop: vi.fn(),
  syncNow: vi.fn(),
}));
vi.mock('$lib/api/sync', () => api);
// A server as it says what it is and what it takes: 7 MB a file of a shared document at the one of the devices.
const sharing = vi.hoisted(() => ({ sharingServer: vi.fn() }));
vi.mock('$lib/api/sharing', () => sharing);
const MB = 2 ** 20;
const told = (server: string): ServerInfo => ({
  server,
  version: '0.3.4',
  protocol: 1,
  passwordRequired: false,
  encrypted: true,
  maxFileBytes: (server.includes('glaukopis.example.org') ? 7 : 50) * MB,
  maxRoomBytes: 300 * MB,
  maxDocumentBytes: 20 * MB,
  maxHomeFileBytes: 2048 * MB,
  maxHomeBytes: 5120 * MB,
});

const { flushSync, mount, tick, unmount } = await import('svelte');
const { default: SyncSettings } = await import('./SyncSettings.svelte');
const { sync } = await import('./sync.svelte');
const { confirmations } = await import('$lib/ui/confirm.svelte');
const { languages, t } = await import('$lib/i18n');

let done = () => {};

afterEach(() => {
  confirmations.current?.resolve('cancel');
  confirmations.current = null;
  languages.current = 'en';
  done();
  done = () => {};
});

const OFF: SyncStatus = {
  on: false,
  server: null,
  name: null,
  state: 'off',
  last: null,
  problem: null,
  waiting: false,
};
const ON: SyncStatus = {
  on: true,
  server: 'https://glaukopis.example.org',
  name: 'Phone',
  state: 'idle',
  last: '2026-11-23T08:00:00.000Z',
  problem: null,
  waiting: false,
};
const device = (id: string, name: string, you: boolean) => ({
  id,
  name,
  joined: 1,
  lastSeen: 1,
  you,
});
const HOME = (...devices: ReturnType<typeof device>[]): SyncHome => ({
  devices,
  codes: [],
  usedBytes: 0,
});

const settle = async () => {
  await tick();
  await new Promise((resolve) => setTimeout(resolve, 20));
  flushSync();
};

/**
 * The section, mounted with what the engine says: its status, and what the
 * server says of the devices (a home, or a refusal to be asked).
 */
async function setUp(
  options: {
    takes?: 'everything' | 'inbox';
    status?: SyncStatus;
    home?: SyncHome | Error;
    shared?: string[];
    /** What a server says of itself. */
    server?: (server: string) => ServerInfo;
  } = {},
) {
  const status = options.status ?? OFF;
  api.onSync.mockImplementation(async () => () => {});
  api.syncStatus.mockImplementation(async () => status);
  api.syncDevice.mockImplementation(async () => 'SM-S908B');
  sharing.sharingServer.mockImplementation(async (server: string) =>
    (options.server ?? told)(server),
  );
  if (options.home instanceof Error) api.syncHome.mockRejectedValue(options.home);
  else api.syncHome.mockResolvedValue(options.home ?? HOME(device('a', 'Phone', true)));
  // The state is one for the window: it is told what the engine says before the section shows it.
  sync.status = status;
  sync.home = null;
  sync.homeProblem = null;
  const target = document.createElement('div');
  document.body.append(target);
  const section = mount(SyncSettings, {
    target,
    props: {
      ...(options.takes ? { takes: options.takes } : {}),
      ...(options.shared ? { shared: options.shared } : {}),
    },
  });
  flushSync();
  await settle();
  done = () => {
    unmount(section);
    target.remove();
  };
  const field = (name: string) => target.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
  const about = () => target.querySelector('[data-sync-about]')?.textContent?.trim();
  /** Presses the end of the section and gives the question that was put. */
  const stop = async () => {
    target.querySelector<HTMLButtonElement>('[data-sync-stop]')!.click();
    await settle();
    return confirmations.current;
  };
  return { target, field, about, stop };
}

describe('the synchronization in the settings', () => {
  it('offers the name the system gives the device, and asks for it by that call', async () => {
    const { field } = await setUp();
    expect(api.syncDevice).toHaveBeenCalled();
    expect(field('sync-name').value).toBe('SM-S908B');
  });

  it('says what a computer has under the heading, and what a phone has with takes="inbox"', async () => {
    const computer = await setUp();
    expect(computer.about()).toBe(t('sync-about'));
    expect(computer.about()).toBe(
      'Documents, references, files and your settings will be synchronized between devices.',
    );
    done();
    done = () => {};
    const phone = await setUp({ takes: 'inbox' });
    expect(phone.about()).toBe(t('sync-about-inbox'));
    expect(phone.about()).toBe('The Inbox will be the same here as on your computers.');
    expect(phone.about()).not.toContain('library');
    languages.current = 'nb';
    flushSync();
    expect(phone.about()).toBe('Innboksen blir den samme her som på datamaskinene dine.');
  });

  it('says the same as without a prop where takes is "everything"', async () => {
    const { about } = await setUp({ takes: 'everything' });
    expect(about()).toBe(t('sync-about'));
  });

  it('asks the keyboard for an address, a name and a code as they are, with nothing remembered or corrected', async () => {
    const { field, target } = await setUp({ takes: 'inbox' });
    const server = field('sync-server');
    expect(server.getAttribute('inputmode')).toBe('url');
    expect(server.getAttribute('autocapitalize')).toBe('off');
    expect(server.getAttribute('autocorrect')).toBe('off');
    expect(server.getAttribute('autocomplete')).toBe('off');
    expect(server.getAttribute('spellcheck')).toBe('false');
    const name = field('sync-name');
    expect(name.getAttribute('autocomplete')).toBe('off');
    expect(name.getAttribute('spellcheck')).toBe('false');
    // The code is asked for when the choice is to join.
    const join = Array.from(target.querySelectorAll<HTMLButtonElement>('[role="radio"]')).find(
      (b) => b.textContent?.trim() === t('sync-how-join'),
    )!;
    join.click();
    flushSync();
    const code = field('sync-code');
    expect(code.getAttribute('autocapitalize')).toBe('characters');
    expect(code.getAttribute('autocorrect')).toBe('off');
    expect(code.getAttribute('autocomplete')).toBe('off');
  });

  it('names the devices where it is on, this one among them', async () => {
    const { target } = await setUp({
      takes: 'inbox',
      status: ON,
      home: HOME(device('a', 'Phone', true), device('b', 'Desk', false)),
    });
    const listed = Array.from(target.querySelectorAll<HTMLElement>('[data-sync-computer]'));
    expect(listed.map((d) => d.dataset.syncComputer)).toEqual(['Phone', 'Desk']);
    expect(listed[0].textContent).toContain('Phone (this device)');
    expect(target.querySelector('h3')?.textContent).toBe('Devices');
    expect(target.querySelector('[data-sync-add]')?.textContent?.trim()).toBe('Add a device…');
  });

  it('says under the server what it takes, and on a computer what the other servers of shared documents take', async () => {
    const shared = ['https://glaukopis.example.org', 'https://other.example.org'];
    const computer = await setUp({ status: ON, shared });
    const lines = (within: Element | null) =>
      Array.from(within?.querySelectorAll('[data-sync-limits]') ?? []).map((l) =>
        l.textContent?.trim(),
      );
    const own = computer.target.querySelector('[data-sync-server]')!.parentElement;
    expect(lines(own)).toEqual([
      'Between your devices: one file up to 2 GB, all files up to 5 GB, a document up to 20 MB.',
      'Shared documents: one file up to 7 MB, all files of a document up to 300 MB, its text and history up to 20 MB.',
    ]);
    const others = computer.target.querySelector('[data-sync-shared-servers]');
    expect(
      Array.from(others!.querySelectorAll<HTMLElement>('[data-sync-shared-server]')).map(
        (s) => s.dataset.syncSharedServer,
      ),
    ).toEqual(['other.example.org']);
    expect(lines(others)).toEqual([
      'One file up to 50 MB, all files of a document up to 300 MB, its text and history up to 20 MB.',
    ]);
    done();
    done = () => {};
    // A phone says only what is between the devices.
    const phone = await setUp({ takes: 'inbox', status: ON, shared });
    expect(lines(phone.target)).toEqual([
      'Between your devices: one file up to 2 GB, all files up to 5 GB, a document up to 20 MB.',
    ]);
    done();
    done = () => {};
    // A server of an earlier version says nothing of what it takes, and nothing is said.
    const earlier = await setUp({
      status: ON,
      shared,
      server: (server) => ({
        ...told(server),
        maxFileBytes: null,
        maxRoomBytes: null,
        maxDocumentBytes: null,
        maxHomeFileBytes: null,
        maxHomeBytes: null,
      }),
    });
    expect(lines(earlier.target)).toEqual([]);
    expect(earlier.target.querySelector('[data-sync-shared-servers]')).toBeNull();
  });

  it('says that it has stopped and that an update is needed where the device met a later form, and offers no round', async () => {
    const { target } = await setUp({
      status: { ...ON, state: 'outdated', problem: 'Update is needed for synchronization.' },
      home: HOME(device('a', 'Desk', true), device('b', 'Phone', false)),
    });
    expect(
      target.querySelector('[data-synchronization]')?.getAttribute('data-synchronization'),
    ).toBe('outdated');
    expect(target.querySelector('[data-sync-standing]')?.textContent?.trim()).toBe(
      'Synchronization has stopped on this device',
    );
    expect(target.querySelector('[data-sync-problem]')?.textContent?.trim()).toBe(
      'Update is needed for synchronization.',
    );
    expect(target.querySelector('[data-sync-now]')).toBeNull();
    // The devices are still told, and the device can still leave.
    expect(target.querySelectorAll('[data-sync-computer]').length).toBe(2);
    expect(target.querySelector('[data-sync-stop]')).not.toBeNull();
  });

  describe('the question before it stops', () => {
    it('is the phone’s for the last device that takes the Inbox', async () => {
      const { stop } = await setUp({ takes: 'inbox', status: ON });
      const question = await stop();
      expect(question?.title).toBe('Stop synchronizing on this device?');
      expect(question?.message).toBe(t('sync-stop-message-alone-inbox'));
      expect(question?.message).toContain('Your other documents, your references and your files');
      expect(question?.message).toContain('what the server keeps of them is deleted');
    });

    it('is the computer’s for the last device that takes everything', async () => {
      const { stop } = await setUp({ status: ON });
      const question = await stop();
      expect(question?.message).toBe(t('sync-stop-message-alone'));
      expect(question?.message).not.toContain('Your documents');
    });

    it('is the usual one where there are other devices, however much the device takes', async () => {
      const others = HOME(device('a', 'Phone', true), device('b', 'Desk', false));
      const { stop } = await setUp({ takes: 'inbox', status: ON, home: others });
      expect((await stop())?.message).toBe(t('sync-stop-message'));
      confirmations.current?.resolve('cancel');
      confirmations.current = null;
      done();
      done = () => {};
      const again = await setUp({ status: ON, home: others });
      expect((await again.stop())?.message).toBe(t('sync-stop-message'));
    });

    it('is the usual one where the server could not be asked which devices there are', async () => {
      const { stop, target } = await setUp({
        takes: 'inbox',
        status: ON,
        home: new Error('no answer'),
      });
      expect(target.querySelector('[data-sync-computers-unread]')).not.toBeNull();
      expect((await stop())?.message).toBe(t('sync-stop-message'));
    });
  });
});
