import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from '$lib/notebook/tree/snippets.svelte';

/** What is taken in is made in a tree of its own and then documents: here the trees are kept, and each thing at the top is said to be a document, in the folder said. */
const taken = vi.hoisted(() => ({
  trees: [] as unknown[],
  folders: [] as (string | null | undefined)[],
  documentsOf: vi.fn(),
}));
vi.mock('$lib/notebook/into-documents', () => ({ documentsOf: taken.documentsOf }));

/** The ways in as they make snippets, each answered here. */
const ways = vi.hoisted(() => ({ takeFiles: vi.fn(), takePasted: vi.fn() }));
vi.mock('$lib/notebook/taking', () => ways);

const chosen = vi.hoisted(() => ({ open: vi.fn() }));
vi.mock('@tauri-apps/plugin-dialog', () => chosen);

const list = vi.hoisted(() => ({
  projects: {
    list: [] as { id: string; name: string }[],
    folders: [
      { id: 'inbox', name: 'Inbox', order: '0' },
      { id: 'scans', name: 'Scans', parent: 'inbox', order: '1' },
      { id: 'drafts', name: 'Drafts', order: '2' },
    ] as { id: string; name: string; parent?: string; order: string }[],
    folder: (id: string) => list.projects.folders.find((f) => f.id === id),
  },
  receives: 'scans',
  listUi: { reveal: vi.fn() },
}));
vi.mock('$lib/projects/projects.svelte', () => ({ projects: list.projects }));
vi.mock('$lib/projects/changes/inbox', () => ({ receiving: () => list.receives }));
vi.mock('$lib/sides/list.svelte', () => ({ listUi: list.listUi }));

const said = vi.hoisted(() => ({
  shown: [] as { message: string; action?: { label: string; run: () => void } }[],
  failed: [] as string[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: (typeof said.shown)[number]) => said.shown.push(toast) },
  notifyError: (message: string) => said.failed.push(message),
}));
const went = vi.hoisted(() => ({ go: vi.fn() }));
vi.mock('$lib/state/router.svelte', () => ({ router: went }));

const { addFiles, filesInto, pasteIsTheLists, pastedInto, sayTaken, watchPastes } =
  await import('./taking-in');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');

/** The trees what was taken in was made in. */
const trees = () => taken.trees as InstanceType<typeof SnippetTree>[];

/** Until what was asked has been done. */
const settled = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  vi.clearAllMocks();
  taken.trees = [];
  taken.folders = [];
  taken.documentsOf.mockImplementation(
    async (
      take: (tree: SnippetTree) => readonly string[] | Promise<readonly string[]>,
      folder?: string | null,
    ) => {
      const tree = treeKeptNowhere();
      taken.trees.push(tree);
      taken.folders.push(folder);
      const tops = tree.wholes(await take(tree));
      // As the making of a document puts it in the list, by the name of what it was made of.
      for (const top of tops)
        list.projects.list.push({ id: `document of ${top}`, name: tree.snippet(top)?.name ?? '' });
      return tops.map((id) => `document of ${id}`);
    },
  );
  list.projects.list = [];
  list.receives = 'scans';
  said.shown = [];
  said.failed = [];
  // A file, as the taking of files makes a snippet of each.
  ways.takeFiles.mockImplementation(async (tree: SnippetTree, paths: string[]) =>
    paths.map((path) => tree.addTextSnippet({ name: path.split('/').pop() })),
  );
  ways.takePasted.mockImplementation(async (tree: SnippetTree) =>
    tree.addTextSnippet({ name: 'Pasted words' }),
  );
});

describe('files added to a folder of the list', () => {
  it('are made documents in that folder, which is unfolded, and said with Show, which opens the document', async () => {
    const made = await filesInto(['/home/w/letter.txt'], 'drafts');
    expect(ways.takeFiles).toHaveBeenCalledWith(trees()[0], ['/home/w/letter.txt']);
    expect(taken.folders).toEqual(['drafts']);
    expect(made).toHaveLength(1);
    expect(list.listUi.reveal).toHaveBeenCalledWith(expect.arrayContaining(['drafts']));
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0].message).toBe('“letter.txt” is a document in Drafts now');
    expect(said.shown[0].action!.label).toBe('Show');
    said.shown[0].action!.run();
    expect(went.go).toHaveBeenCalledWith({ view: 'project', project: made[0], mode: 'text' });
  });

  it('go to the folder that receives where none is said, as files dropped on the list do', async () => {
    const made = await filesInto(['/a/one.txt', '/a/two.png', '/a/three.md']);
    expect(taken.folders).toEqual(['scans']);
    expect(made).toHaveLength(3);
    // Several: how many, and Show opens the last of them, as what arrives does.
    expect(said.shown[0].message).toBe('3 documents were made in Scans');
    said.shown[0].action!.run();
    expect(went.go).toHaveBeenCalledWith({ view: 'project', project: made[2], mode: 'text' });
  });

  it('say nothing where nothing was made a document, as where every file went to Files', async () => {
    ways.takeFiles.mockResolvedValue([]);
    expect(await filesInto(['/a/book.epub'], 'drafts')).toEqual([]);
    expect(said.shown).toEqual([]);
    expect(list.listUi.reveal).not.toHaveBeenCalled();
    // And nothing is asked of anyone where no file is given.
    expect(await filesInto([], 'drafts')).toEqual([]);
    expect(taken.documentsOf).toHaveBeenCalledTimes(1);
  });

  it('say so where they could not be made documents', async () => {
    taken.documentsOf.mockRejectedValue(new Error('the disk is full'));
    expect(await filesInto(['/a/one.txt'], 'drafts')).toEqual([]);
    expect(said.failed).toEqual(['Some files could not be taken in']);
    expect(said.shown).toEqual([]);
  });

  it('are chosen in the dialog of the system from the menu of a folder; left without a choice, nothing is made', async () => {
    chosen.open.mockResolvedValue(['/a/one.txt', '/a/two.txt']);
    const made = await addFiles('drafts');
    expect(chosen.open).toHaveBeenCalledWith({ title: 'Add files', multiple: true });
    expect(made).toHaveLength(2);
    expect(taken.folders).toEqual(['drafts']);
    // One file chosen comes as it is, not in a list.
    chosen.open.mockResolvedValue('/a/three.txt');
    expect(await addFiles('inbox')).toHaveLength(1);
    expect(taken.folders).toEqual(['drafts', 'inbox']);
    chosen.open.mockResolvedValue(null);
    expect(await addFiles('drafts')).toEqual([]);
    expect(taken.documentsOf).toHaveBeenCalledTimes(2);
  });
});

describe('a paste while a row of the list has the focus', () => {
  /** A list with a row, a field and the text of a document beside it. */
  function page() {
    document.body.innerHTML = `
      <aside id="list"><input id="field" /><div data-row="p:1" tabindex="0" id="row"></div></aside>
      <div id="text" contenteditable="true" tabindex="0"></div>
      <div id="elsewhere" tabindex="0"></div>`;
    const el = (id: string) => document.getElementById(id)!;
    return {
      list: el('list'),
      row: el('row'),
      field: el('field'),
      text: el('text'),
      elsewhere: el('elsewhere'),
    };
  }
  const holding = (types: Record<string, string> = {}) =>
    ({ getData: (type: string) => types[type] ?? '' }) as unknown as DataTransfer;
  const paste = (data: DataTransfer | null = holding()) => {
    const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(event, 'clipboardData', { value: data });
    return event;
  };

  it("is the list's where a row has the focus, and not in its field, in a text, elsewhere, or under a dialog", () => {
    const { list, row, field, text, elsewhere } = page();
    row.focus();
    expect(pasteIsTheLists(paste(), list)).toBe(true);
    // Taken by something else already.
    const takenAlready = paste();
    takenAlready.preventDefault();
    expect(pasteIsTheLists(takenAlready, list)).toBe(false);
    field.focus();
    expect(pasteIsTheLists(paste(), list)).toBe(false);
    text.focus();
    expect(pasteIsTheLists(paste(), list)).toBe(false);
    elsewhere.focus();
    expect(pasteIsTheLists(paste(), list)).toBe(false);
    row.focus();
    expect(pasteIsTheLists(paste(), null)).toBe(false);
    document.body.insertAdjacentHTML('beforeend', '<dialog open></dialog>');
    expect(pasteIsTheLists(paste(), list)).toBe(false);
  });

  it('is a document in the folder that receives, said with Show', async () => {
    const data = {} as DataTransfer;
    const made = await pastedInto(data);
    expect(ways.takePasted).toHaveBeenCalledWith(trees()[0], data);
    expect(taken.folders).toEqual(['scans']);
    expect(made).toHaveLength(1);
    expect(said.shown[0].message).toBe('“Pasted words” is a document in Scans now');
  });

  it('of several pictures is a document for each', async () => {
    ways.takePasted.mockImplementation(async (tree: SnippetTree) => {
      const first = tree.addTextSnippet({ name: 'One' });
      tree.addTextSnippet({ name: 'Two' });
      return first;
    });
    expect(await pastedInto({} as DataTransfer)).toHaveLength(2);
    expect(said.shown[0].message).toBe('2 documents were made in Scans');
  });

  it('of nothing makes nothing', async () => {
    ways.takePasted.mockResolvedValue(null);
    expect(await pastedInto({} as DataTransfer)).toEqual([]);
    expect(said.shown).toEqual([]);
  });

  it('is taken while the list is watched, and left alone once it is not', async () => {
    const { list, row, text } = page();
    const stop = watchPastes(() => list);
    row.focus();
    // WebKit pastes where nothing can be written only where the page says it takes the paste.
    const before = new Event('beforepaste', { bubbles: true, cancelable: true });
    row.dispatchEvent(before);
    expect(before.defaultPrevented).toBe(true);
    const event = paste();
    row.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    await settled();
    expect(ways.takePasted).toHaveBeenCalledTimes(1);
    // A paste into a text is the text's.
    text.focus();
    const inText = paste();
    text.dispatchEvent(inText);
    expect(inText.defaultPrevented).toBe(false);
    // A row has the focus, and the paste is aimed at the text where the cursor last stood: the list's,
    // and the text does not hear it.
    row.focus();
    const heard = vi.fn();
    text.addEventListener('paste', heard);
    const aimed = paste();
    text.dispatchEvent(aimed);
    expect(aimed.defaultPrevented).toBe(true);
    expect(heard).not.toHaveBeenCalled();
    await settled();
    expect(ways.takePasted).toHaveBeenCalledTimes(2);
    // The middle button's paste, of what was last selected anywhere, makes nothing.
    const middle = paste(holding({ 'application/x-glaukopis-middle': '1' }));
    row.dispatchEvent(middle);
    expect(middle.defaultPrevented).toBe(false);
    await settled();
    expect(ways.takePasted).toHaveBeenCalledTimes(2);
    stop();
    row.focus();
    row.dispatchEvent(paste());
    await settled();
    expect(ways.takePasted).toHaveBeenCalledTimes(2);
  });
});

describe('what is said of what was taken in', () => {
  it('nothing where nothing was made', () => {
    sayTaken([], 'inbox');
    expect(said.shown).toEqual([]);
  });
});
