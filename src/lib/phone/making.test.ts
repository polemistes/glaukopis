import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { InboxItem } from '$lib/api/notebook';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

/** The phone's inbox as the core keeps it: given each time it is asked for, until it is said to be made. */
const api = vi.hoisted(() => ({
  lying: [] as { id: string }[],
  unread: 0,
  collectedTake: vi.fn(),
  notifyError: vi.fn(),
  projects: {
    list: [] as unknown[],
    create: vi.fn(),
    date: vi.fn(),
    remove: vi.fn(async () => {}),
    closed: vi.fn(),
    closing: vi.fn(),
    folder: vi.fn(),
    folders: [],
  },
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  notebookDevice: async () => 'The phone',
  notebookInboxTake: async () => ({ items: [...api.lying], unread: api.unread }),
  notebookInboxMade: async (ids: string[]) => {
    api.lying = api.lying.filter((item) => !ids.includes(item.id));
  },
}));
vi.mock('$lib/api/collected', () => ({ collectedTake: api.collectedTake }));
vi.mock('$lib/api/sync', () => ({ syncNow: async () => {} }));
vi.mock('./inbox.svelte', () => ({ inbox: { read: vi.fn() } }));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: vi.fn() },
  notifyError: api.notifyError,
}));
vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: vi.fn(),
}));
vi.mock('$lib/projects/changes/inbox', () => ({ receiving: () => 'receives' }));
vi.mock('$lib/state/settings.svelte', () => ({
  settings: { value: { inboxPrefix: '' } },
  authorOf: () => null,
}));

const { collectSent, takeInbox } = await import('./making');

const item = (id: string, text: string): InboxItem => ({
  id,
  kind: 'shared',
  url: '',
  title: '',
  when: '2026-12-27T12:00:00.000Z',
  text,
  html: '',
  alt: '',
  image: null,
  doc: null,
  files: [],
  device: '',
  app: '',
});

/** A document open in the view, so that it is written in as it stands. */
function document(id: string, name: string): Project {
  const p = new Project(null);
  p.begin(name);
  closedHere(id);
  openHere(id, p);
  return p;
}

let count = 0;
beforeEach(() => {
  api.lying = [];
  api.unread = 0;
  api.notifyError.mockReset();
  api.projects.create.mockReset().mockImplementation(async (name: string) => {
    const id = `new${++count}`;
    document(id, name);
    return { id, name } as ProjectInfo;
  });
});

describe('what was collected on the phone', () => {
  it('lies in its inbox until a document is made of it, and one that cannot be made stops no other', async () => {
    api.lying = [item('1', 'One'), item('2', 'Two'), item('3', 'Three')];
    const make = api.projects.create.getMockImplementation()!;
    api.projects.create.mockImplementationOnce(make).mockRejectedValueOnce(new Error('no disk'));
    expect(await takeInbox()).toHaveLength(2);
    expect(api.lying.map((thing) => thing.id)).toEqual(['2']);
    expect(api.notifyError).toHaveBeenCalledTimes(1);
    expect(await takeInbox()).toHaveLength(1);
    expect(api.lying).toEqual([]);
  });

  it('that cannot be read is said', async () => {
    api.unread = 1;
    expect(await takeInbox()).toEqual([]);
    expect(api.notifyError).toHaveBeenCalledWith('What came in could not be read');
  });

  it('for a document is added to it, and gone from the inbox; where it cannot be, it is a document of its own the next time', async () => {
    const p = document('pictures', 'Pictures');
    api.collectedTake.mockImplementation(async () => {
      api.lying = [item('4', 'Four')];
      return '4';
    });
    expect(await collectSent([{} as never], false, 'pictures')).toEqual([]);
    expect(p.tree().children.get(PROJECT)).toHaveLength(1);
    expect(api.lying).toEqual([]);

    // The document is gone: nothing can be written in it.
    const failing = vi.spyOn(p, 'transact').mockImplementation(() => {
      throw new Error('gone');
    });
    expect(await collectSent([{} as never], false, 'pictures')).toEqual([]);
    failing.mockRestore();
    expect(api.notifyError).toHaveBeenCalledTimes(1);
    expect(api.lying).toHaveLength(1);
    expect(await takeInbox()).toHaveLength(1);
    expect(api.lying).toEqual([]);
  });
});
