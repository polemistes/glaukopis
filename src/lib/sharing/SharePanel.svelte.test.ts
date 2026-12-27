import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Invitation, Room } from '$lib/api/sharing';

// The window is mounted and pressed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
const api = vi.hoisted(() => ({
  sharingRoom: vi.fn(),
  sharingInvite: vi.fn(),
  sharingServer: vi.fn(),
  sharingRemoveMember: vi.fn(),
  sharingWithdraw: vi.fn(),
  FINAL: ['no-room', 'not-admitted'],
}));
vi.mock('$lib/api/sharing', () => api);

const { flushSync, mount, tick, unmount } = await import('svelte');
const { default: SharePanel } = await import('./SharePanel.svelte');
const { t } = await import('$lib/i18n');

HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
  this.open = false;
};

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
});

const invitation = (more: Partial<Invitation> = {}): Invitation => ({
  id: 'i1',
  hash: '',
  label: '',
  created: 0,
  expires: null,
  usesLeft: 1,
  used: 0,
  open: true,
  ...more,
});
const room = (more: Partial<Room> = {}): Room => ({
  room: 'r',
  name: 'Wrath',
  created: 0,
  role: 'owner',
  you: null,
  ownerPresent: true,
  members: [],
  invitations: [],
  ...more,
});

const settled = async () => {
  for (let i = 0; i < 6; i++) await tick();
  flushSync();
};

function shown(status: string) {
  const shared = $state({
    shared: true,
    sharing: { server: 'https://glaukopis.example.org', owner: true },
    connection: { status, retry: vi.fn() },
    others: [] as string[],
    whence: false,
    name: 'Ada',
  });
  const app = mount(SharePanel, {
    target: document.body,
    props: { shared: shared as never, projectId: 'p', projectName: 'Wrath', onclose: () => {} },
  });
  done = () => void unmount(app);
  return shared;
}
const words = () => document.body.textContent ?? '';

describe('the window of a shared document', () => {
  it('asks who is here again when it is connected, and does not say who was when it is not', async () => {
    api.sharingRoom.mockResolvedValue(room({ ownerPresent: false }));
    const shared = shown('connecting');
    await settled();
    expect(words()).toContain(t('sharing-not-here'));
    api.sharingRoom.mockResolvedValue(room());
    shared.connection.status = 'connected';
    await settled();
    expect(words()).toContain(t('sharing-here'));

    api.sharingRoom.mockRejectedValue({ kind: 'network', message: 'gone' });
    shared.connection.status = 'offline';
    await settled();
    expect(words()).not.toContain(t('sharing-here'));
    expect(words()).toContain(t('sharing-list-unreachable'));
  });

  it('shows a code for as long as it can be used', async () => {
    api.sharingRoom.mockResolvedValue(room());
    const shared = shown('connected');
    await settled();
    api.sharingInvite.mockResolvedValue(invitation({ code: 'ABCD-EFGH-JKLM' }));
    api.sharingRoom.mockResolvedValue(room({ invitations: [invitation()] }));
    const make = [...document.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(t('sharing-make-code')),
    )!;
    make.click();
    await settled();
    expect(words()).toContain('ABCD-EFGH-JKLM');

    // Someone joins with it.
    api.sharingRoom.mockResolvedValue(
      room({ invitations: [invitation({ usesLeft: 0, used: 1, open: false })] }),
    );
    shared.others = ['Virgil'];
    await settled();
    expect(words()).not.toContain('ABCD-EFGH-JKLM');
  });
});
