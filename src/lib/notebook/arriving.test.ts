import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';
import type { InboxItem } from '$lib/api/notebook';

const api = vi.hoisted(() => ({
  heard: null as (() => void) | null,
  notebookInboxTake: vi.fn(),
  notebookInboxMade: vi.fn(),
  notebookInboxWaiting: vi.fn(),
  onNotebookInbox: vi.fn(async (heard: () => void) => {
    api.heard = heard;
    return () => {
      api.heard = null;
    };
  }),
}));
vi.mock('$lib/api/notebook', () => ({
  notebookInboxTake: api.notebookInboxTake,
  notebookInboxMade: api.notebookInboxMade,
  notebookInboxWaiting: api.notebookInboxWaiting,
  onNotebookInbox: api.onNotebookInbox,
  notebookTakeFiles: vi.fn(),
  notebookTakeImage: vi.fn(),
}));

/** What is taken in is made in a tree of its own and then documents: here the trees are kept, and each thing at the top is said to be a document. */
const taken = vi.hoisted(() => ({ trees: [] as unknown[], documentsOf: vi.fn() }));
vi.mock('./into-documents', () => ({ documentsOf: taken.documentsOf }));

const shown = vi.hoisted(() => ({ show: vi.fn(), notifyError: vi.fn() }));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: shown.show },
  notifyError: shown.notifyError,
}));

const went = vi.hoisted(() => ({ go: vi.fn() }));
vi.mock('$lib/state/router.svelte', () => ({ router: went }));

const { finishBeforeClose } = await import('$lib/ui/closing');
const { watchInbox, takeInbox, arrivedWords } = await import('./arriving.svelte');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');

let things = 0;
const item = (over: Partial<InboxItem> = {}): InboxItem => ({
  id: `thing${++things}`,
  kind: 'selection',
  url: 'https://example.org/owl',
  title: 'The owl',
  when: '2026-11-15T12:00:00.000Z',
  text: 'Wise words',
  html: '',
  alt: '',
  image: null,
  doc: null,
  files: [],
  device: '',
  app: '',
  ...over,
});

/** What the core gives as it is asked for what lies there. */
const given = (items: InboxItem[], unread = 0) => ({ items, unread });

/** Until what was asked has been done. */
const settled = () => new Promise((r) => setTimeout(r, 0));

/** What lies in the inbox, as the core keeps it: given each time it is asked for, until it is said to be made. */
function lying(...items: InboxItem[]) {
  api.notebookInboxTake.mockImplementation(async () => given([...items]));
  api.notebookInboxMade.mockImplementation(async (ids: string[]) => {
    items = items.filter((item) => !ids.includes(item.id));
  });
  return () => items.map((item) => item.text);
}

/** The trees what arrived was made in, in the order it was taken. */
const trees = () => taken.trees as InstanceType<typeof SnippetTree>[];

beforeEach(() => {
  vi.clearAllMocks();
  taken.trees = [];
  taken.documentsOf.mockImplementation(
    async (take: (tree: SnippetTree) => readonly string[] | Promise<readonly string[]>) => {
      const tree = treeKeptNowhere();
      taken.trees.push(tree);
      return tree.wholes(await take(tree)).map((id) => `document of ${id}`);
    },
  );
  api.notebookInboxTake.mockResolvedValue(given([]));
  // Something waits unless a test says nothing does: what is taken says what.
  api.notebookInboxWaiting.mockResolvedValue(1);
});

describe('what arrives from the plugin', () => {
  it('nothing in the inbox: nothing is taken, and nothing made', async () => {
    api.notebookInboxWaiting.mockResolvedValue(0);
    const stop = watchInbox();
    await settled();
    expect(api.notebookInboxWaiting).toHaveBeenCalledTimes(1);
    expect(api.notebookInboxTake).not.toHaveBeenCalled();
    expect(taken.documentsOf).not.toHaveBeenCalled();
    expect(shown.show).not.toHaveBeenCalled();
    stop();
  });

  it('what lies there at the start is made a document, said, and shown when asked', async () => {
    api.notebookInboxTake.mockResolvedValueOnce(given([item()]));
    const stop = watchInbox();
    await settled();
    await settled();
    const [tree] = trees();
    expect(tree.list.length).toBe(1);
    const id = tree.list[0].id;
    expect(shown.show).toHaveBeenCalledTimes(1);
    const [toast] = shown.show.mock.calls[0];
    expect(toast.message).toBe('Added to the Inbox: The owl');
    expect(toast.action.label).toBe('Show');
    toast.action.run();
    expect(went.go).toHaveBeenCalledWith({
      view: 'project',
      project: `document of ${id}`,
      mode: 'text',
    });
    stop();
  });

  it('a window made after the first takes what it is told of, and nothing by itself as it begins', async () => {
    const own = window as { __glaukopisWindow?: unknown };
    own.__glaukopisWindow = { open: null };
    const stop = watchInbox();
    await settled();
    expect(api.notebookInboxTake).not.toHaveBeenCalled();
    // The first has been closed, and the shell tells this one.
    api.notebookInboxTake.mockResolvedValueOnce(given([item({ text: 'Written after' })]));
    api.heard!();
    await settled();
    await settled();
    expect(trees().map((tree) => tree.list[0].begins)).toEqual(['Written after']);
    stop();
    delete own.__glaukopisWindow;
  });

  it('a thing of several parts is one document, which Show goes to', async () => {
    const PNG = 'a'.repeat(64);
    const view = {
      hash: PNG,
      path: `files/${PNG}`,
      name: 'owl.png',
      kind: 'picture' as const,
      size: 10,
      exists: true,
      folder: null,
      origin: null,
      added: '2026-11-15T10:00:00Z',
      width: 10,
      height: 10,
      alt: '',
      madeFrom: null,
      bookmarks: [],
      references: [],
    };
    api.notebookInboxTake.mockResolvedValueOnce(
      given([
        item({
          kind: 'note',
          url: '',
          title: '',
          text: 'Words',
          doc: {
            type: 'doc',
            content: [
              { type: 'paragraph', content: [{ type: 'text', text: 'Words' }] },
              { type: 'figure', attrs: { file: PNG, extension: 'png', name: 'owl.png' } },
            ],
          },
          files: [{ file: view, shown: view, time: null, taken: null, place: null }],
        }),
      ]),
    );
    const stop = watchInbox();
    await settled();
    await settled();
    const [stack] = [...trees()[0].stacks.values()];
    expect(stack.snippets.length).toBe(2);
    expect(shown.show.mock.calls[0][0].message).toBe('Added to the Inbox');
    shown.show.mock.calls[0][0].action.run();
    expect(went.go).toHaveBeenCalledWith({
      view: 'project',
      project: `document of ${stack.id}`,
      mode: 'text',
    });
    stop();
  });

  it('what comes while the window is open is taken when the shell says so', async () => {
    const stop = watchInbox();
    await settled();
    api.notebookInboxTake.mockResolvedValueOnce(
      given([item(), item({ text: 'More', kind: 'page' })]),
    );
    api.heard!();
    await settled();
    await settled();
    // Each is made by itself.
    expect(trees().map((tree) => tree.list.length)).toEqual([1, 1]);
    expect(shown.show.mock.calls[0][0].message).toBe('2 things added to the Inbox');
    stop();
    expect(api.heard).toBeNull();
  });

  it('one taking at a time: what is told during one is taken right after it', async () => {
    let release!: (items: InboxItem[]) => void;
    api.notebookInboxTake.mockImplementationOnce(
      () => new Promise((r) => (release = (items) => r(given(items)))),
    );
    api.notebookInboxTake.mockResolvedValueOnce(given([item({ text: 'Second' })]));
    const first = takeInbox();
    void takeInbox();
    void takeInbox();
    // The inbox is looked at before anything is taken.
    await settled();
    expect(api.notebookInboxTake).toHaveBeenCalledTimes(1);
    release([item({ text: 'First' })]);
    await first;
    expect(api.notebookInboxTake).toHaveBeenCalledTimes(2);
    expect(
      trees()
        .flatMap((tree) => tree.list.map((n) => n.begins))
        .sort(),
    ).toEqual(['First', 'Second']);
  });

  it('where no document can be made of it, that is said, and nothing is shown', async () => {
    api.notebookInboxTake.mockResolvedValueOnce(given([item()]));
    taken.documentsOf.mockRejectedValueOnce(new Error('no disk'));
    await takeInbox();
    expect(shown.notifyError).toHaveBeenCalledWith(expect.any(String), expect.any(Error));
    expect(shown.show).not.toHaveBeenCalled();
  });

  it('what cannot be read is said, and the rest is taken', async () => {
    api.notebookInboxTake.mockResolvedValueOnce(given([item()], 1));
    await takeInbox();
    expect(shown.notifyError).toHaveBeenCalledExactlyOnceWith('What came in could not be read');
    expect(shown.show).toHaveBeenCalledOnce();
  });

  it('one that no document can be made of lies in the inbox still, and the others go on', async () => {
    const left = lying(item({ text: 'One' }), item({ text: 'Two' }), item({ text: 'Three' }));
    const make = taken.documentsOf.getMockImplementation()!;
    let count = 0;
    taken.documentsOf.mockImplementation(async (...given: unknown[]) => {
      if (++count === 2) throw new Error('no disk');
      return make(...given);
    });
    await takeInbox();
    expect(left()).toEqual(['Two']);
    expect(shown.notifyError).toHaveBeenCalledTimes(1);
    expect(shown.show.mock.calls[0][0].message).toBe('2 things added to the Inbox');
    // The next taking makes it.
    await takeInbox();
    expect(left()).toEqual([]);
    expect(trees().map((tree) => tree.list[0].begins)).toEqual(['One', 'Three', 'Two']);
  });

  it('one whose image could not be kept lies in the inbox still, with its text', async () => {
    const left = lying(item({ text: 'One' }));
    taken.documentsOf.mockImplementationOnce(
      async (
        take: (tree: SnippetTree) => readonly string[] | Promise<readonly string[]>,
        _folder: unknown,
        notKept: (id: string) => void,
      ) => {
        for (const id of await take(treeKeptNowhere())) notKept(id);
        return [];
      },
    );
    await takeInbox();
    expect(left()).toEqual(['One']);
    // It was said where the image was not kept.
    expect(shown.notifyError).not.toHaveBeenCalled();
  });

  it('a window that closes waits for the thing it is making, and leaves the rest in the inbox', async () => {
    const left = lying(item({ text: 'One' }), item({ text: 'Two' }));
    let go!: () => void;
    const make = taken.documentsOf.getMockImplementation()!;
    taken.documentsOf.mockImplementation(async (...given: unknown[]) => {
      await new Promise<void>((r) => (go = r));
      return make(...given);
    });
    const stop = watchInbox();
    await vi.waitFor(() => expect(taken.documentsOf).toHaveBeenCalledTimes(1));
    let closed = false;
    const closing = finishBeforeClose().then(() => (closed = true));
    await settled();
    expect(closed).toBe(false);
    go();
    await closing;
    expect(left()).toEqual(['Two']);
    expect(taken.documentsOf).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe('what is said of what arrived', () => {
  it('the title of the page where one thing came; the words alone where it has none', () => {
    expect(arrivedWords([item({ title: ' Owls ' })], 1)).toBe('Added to the Inbox: Owls');
    expect(arrivedWords([item({ title: '' })], 1)).toBe('Added to the Inbox');
    expect(arrivedWords([item(), item()], 2)).toBe('2 things added to the Inbox');
  });
});
