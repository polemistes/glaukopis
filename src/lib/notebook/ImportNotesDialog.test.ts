import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NotesLook, ReadNote, ReadNotes } from '$lib/api/notebook';
import type { Count } from '$lib/api/backend';
import type { SnippetTree } from './tree/snippets.svelte';

// Mounted, and changed under it: with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const api = vi.hoisted(() => ({
  notesLook: vi.fn(),
  notesRead: vi.fn(),
  notesReadStop: vi.fn(),
  onNotesProgress: vi.fn(),
  notebookTakeFiles: vi.fn(),
  notebookTakeImage: vi.fn(),
}));
vi.mock('$lib/api/notebook', () => api);
vi.mock('@tauri-apps/plugin-dialog', () => ({ open: vi.fn() }));

/** The notes are made in a tree of its own and then documents: here the trees are kept, and each thing at the top is said to be a document, in the folder asked for once there is something to make. */
const taken = vi.hoisted(() => ({
  trees: [] as unknown[],
  folders: [] as (string | null | undefined)[],
  documentsOf: vi.fn(),
}));
vi.mock('./into-documents', () => ({ documentsOf: taken.documentsOf }));
/** The folders of the list, and those made. */
const list = vi.hoisted(() => ({
  projects: {
    folders: [] as { id: string; name: string; parent?: string; order: string }[],
    createFolder: vi.fn(),
  },
  listUi: { reveal: vi.fn(), focusRow: null as string | null },
  listPane: { shown: false },
}));
vi.mock('$lib/projects/projects.svelte', () => ({ projects: list.projects }));
vi.mock('$lib/sides/list.svelte', () => ({
  listUi: list.listUi,
  showList: () => (list.listPane.shown = true),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { default: ImportNotesDialog } = await import('./ImportNotesDialog.svelte');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { INBOX } = await import('$lib/api/projects');
const { toasts } = await import('$lib/ui/toast.svelte');
const { open } = await import('@tauri-apps/plugin-dialog');

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

const LOOK: NotesLook = {
  kind: 'obsidian',
  name: 'Vault',
  notes: 3,
  attachments: 1,
  remarks: ['Two notes are empty.'],
};

const read = (name: string): ReadNote => ({
  key: `${name}.md`,
  name,
  made: null,
  tags: [],
  source: null,
  blocks: [
    {
      kind: 'paragraph',
      name: 'text',
      indent: 0,
      content: [{ kind: 'text', text: name, marks: {} }],
    },
  ],
  held: [],
  attachments: [],
  links: [],
});

const READ: ReadNotes = { notes: [read('One'), read('Two'), read('Three')], problems: [] };

let done = () => {};
/** What the reading was told to say of its progress, by the page. */
let told: ((count: Count) => void) | null = null;

beforeEach(() => {
  vi.clearAllMocks();
  told = null;
  api.onNotesProgress.mockImplementation(async (_ticket: string, f: (c: Count) => void) => {
    told = f;
    return () => {};
  });
  api.notesReadStop.mockResolvedValue(undefined);
  toasts.list.splice(0);
  taken.trees = [];
  taken.folders = [];
  taken.documentsOf.mockImplementation(
    async (
      take: (tree: SnippetTree) => readonly string[],
      folder: () => Promise<string | null>,
    ) => {
      const tree = treeKeptNowhere();
      taken.trees.push(tree);
      const tops = tree.wholes(await take(tree));
      if (!tops.length) return [];
      taken.folders.push(await folder());
      return tops.map((id) => `document of ${id}`);
    },
  );
  list.projects.folders = [{ id: INBOX, name: 'Inbox', order: '0' }];
  list.projects.createFolder.mockImplementation(async (name: string, parent: string | null) => {
    const made = {
      id: `folder${list.projects.folders.length}`,
      name,
      parent: parent ?? undefined,
      order: '1',
    };
    list.projects.folders.push(made);
    return made;
  });
  list.listUi.focusRow = null;
  list.listPane.shown = false;
});

/** The trees the notes read were made in. */
const trees = () => taken.trees as InstanceType<typeof SnippetTree>[];
afterEach(() => {
  done();
  done = () => {};
  document.body.innerHTML = '';
});

const settle = async () => {
  for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
  flushSync();
};

/** The window, mounted with what was chosen before it opened. */
async function shown(path: string | null = '/notes/Vault') {
  const onclose = vi.fn();
  const target = document.body.appendChild(document.createElement('div'));
  const dialog = mount(ImportNotesDialog, { target, props: { path, onclose } });
  done = () => unmount(dialog);
  await settle();
  return { target, onclose };
}

const button = (target: HTMLElement, what: string) =>
  target.querySelector<HTMLButtonElement>(`[data-import-${what}]`);

describe('the window that imports notes', () => {
  it('shows what was found before anything is made, then makes a document of each note in a folder of their own in the Inbox, and says so', async () => {
    api.notesLook.mockResolvedValue(LOOK);
    api.notesRead.mockResolvedValue(READ);
    const { target, onclose } = await shown();
    expect(api.notesLook).toHaveBeenCalledWith('/notes/Vault');
    const found = target.querySelector('[data-import-found]')!;
    expect(found.textContent).toContain('Notes from Obsidian');
    expect(found.textContent).toContain('Vault');
    expect(found.textContent).toContain('3 notes');
    expect(found.textContent).toContain('one image or file');
    expect(target.querySelector('[data-import-remarks]')!.textContent).toContain(
      'Two notes are empty.',
    );
    expect(api.notesRead).not.toHaveBeenCalled();
    expect(taken.documentsOf).not.toHaveBeenCalled();
    expect(list.projects.createFolder).not.toHaveBeenCalled();

    button(target, 'do')!.click();
    await settle();
    expect(api.notesRead).toHaveBeenCalledWith('/notes/Vault', expect.any(String));
    // Each note a thing at the top of the tree, which is made a document.
    expect(trees()).toHaveLength(1);
    expect(trees()[0].snippets.size).toBe(3);
    // In a folder made for them in the Inbox, named after what was imported.
    expect(list.projects.createFolder).toHaveBeenCalledTimes(1);
    expect(list.projects.createFolder).toHaveBeenCalledWith('Vault', INBOX);
    const folder = list.projects.folders.at(-1)!;
    expect(taken.folders).toEqual([folder.id]);
    expect(onclose).toHaveBeenCalled();
    const toast = toasts.list.at(-1)!;
    expect(toast.message).toBe('3 documents imported into Vault');
    // Show shows the folder in the list.
    toast.action!.run();
    expect(list.listPane.shown).toBe(true);
    expect(list.listUi.reveal).toHaveBeenCalledWith([INBOX, folder.id]);
    expect(list.listUi.focusRow).toBe(`f:${folder.id}`);
  });

  it('names the folder as no folder of the Inbox is named yet', async () => {
    api.notesLook.mockResolvedValue(LOOK);
    api.notesRead.mockResolvedValue(READ);
    list.projects.folders.push(
      { id: 'a', name: 'Vault', parent: INBOX, order: '1' },
      // One of the same name elsewhere is no hindrance.
      { id: 'b', name: 'Vault 2', order: '2' },
    );
    const { target } = await shown();
    button(target, 'do')!.click();
    await settle();
    expect(list.projects.createFolder).toHaveBeenCalledWith('Vault 2', INBOX);
  });

  it('makes no folder where nothing that was read becomes a document, and says that nothing was found', async () => {
    api.notesLook.mockResolvedValue(LOOK);
    api.notesRead.mockResolvedValue({ notes: [], problems: [] });
    const { target, onclose } = await shown();
    button(target, 'do')!.click();
    await settle();
    expect(list.projects.createFolder).not.toHaveBeenCalled();
    expect(toasts.list.at(-1)!.message).toBe('Nothing was found to import');
    expect(onclose).toHaveBeenCalled();
  });

  it('says the count while it reads, and Stop makes nothing and keeps the window', async () => {
    api.notesLook.mockResolvedValue({ ...LOOK, notes: 340 });
    let fail: (e: unknown) => void = () => {};
    api.notesRead.mockReturnValue(new Promise((_, reject) => (fail = reject)));
    const { target, onclose } = await shown();
    button(target, 'do')!.click();
    await settle();
    const ticket = api.notesRead.mock.calls[0][1] as string;
    told!({ done: 11, total: 340, name: 'Owls.md' });
    flushSync();
    expect(target.querySelector('[data-import-reading]')!.textContent).toContain(
      'Reading 12 of 340: Owls.md',
    );
    expect(button(target, 'do')).toBeNull();
    expect(button(target, 'folder')!.disabled).toBe(true);

    button(target, 'stop')!.click();
    expect(api.notesReadStop).toHaveBeenCalledWith(ticket);
    fail({ kind: 'stopped', message: 'stopped' });
    await settle();
    expect(taken.documentsOf).not.toHaveBeenCalled();
    expect(list.projects.createFolder).not.toHaveBeenCalled();
    expect(onclose).not.toHaveBeenCalled();
    expect(target.querySelector('[data-import-reading]')).toBeNull();
    expect(target.querySelector('[data-import-error]')).toBeNull();
    expect(button(target, 'do')!.disabled).toBe(false);
  });

  it('says why what was chosen could not be looked at, and offers the choice again', async () => {
    api.notesLook.mockRejectedValue({ kind: 'io', message: 'No notes could be found in /x' });
    const { target } = await shown('/x');
    expect(target.querySelector('[data-import-error]')!.textContent).toContain(
      'No notes could be found in /x',
    );
    expect(target.querySelector('[data-import-found]')).toBeNull();
    expect(button(target, 'do')!.disabled).toBe(true);
    expect(button(target, 'folder')!.disabled).toBe(false);

    // Chosen again, it is looked at again.
    vi.mocked(open).mockResolvedValue('/notes/Vault');
    api.notesLook.mockResolvedValue(LOOK);
    button(target, 'folder')!.click();
    await settle();
    expect(vi.mocked(open)).toHaveBeenCalledWith(expect.objectContaining({ directory: true }));
    expect(target.querySelector('[data-import-error]')).toBeNull();
    expect(target.querySelector('[data-import-found]')).not.toBeNull();
  });

  it('says a reading that failed in the window, and makes nothing', async () => {
    api.notesLook.mockResolvedValue(LOOK);
    api.notesRead.mockRejectedValue({ kind: 'io', message: 'The vault went away' });
    const { target, onclose } = await shown();
    button(target, 'do')!.click();
    await settle();
    expect(target.querySelector('[data-import-error]')!.textContent).toContain(
      'The vault went away',
    );
    expect(taken.documentsOf).not.toHaveBeenCalled();
    expect(onclose).not.toHaveBeenCalled();
  });

  it('asks for a folder or a file where nothing was chosen, and Import waits for one', async () => {
    const { target } = await shown(null);
    expect(api.notesLook).not.toHaveBeenCalled();
    expect(button(target, 'folder')).not.toBeNull();
    expect(button(target, 'file')).not.toBeNull();
    expect(button(target, 'do')!.disabled).toBe(true);
    vi.mocked(open).mockResolvedValue('/notes/export.enex');
    api.notesLook.mockResolvedValue({ ...LOOK, kind: 'evernote', name: 'export' });
    button(target, 'file')!.click();
    await settle();
    expect(api.notesLook).toHaveBeenCalledWith('/notes/export.enex');
    expect(target.querySelector('[data-import-found]')!.textContent).toContain(
      'Notes from Evernote',
    );
  });

  it('shows a section of OneNote as any other notes, with what is to be known of it', async () => {
    api.notesLook.mockResolvedValue({
      kind: 'onenote',
      name: 'Section',
      notes: 2,
      attachments: 1,
      remarks: ['One page holds handwriting or drawings, which are not read.'],
    });
    const { target } = await shown('/notes/Section.one');
    const found = target.querySelector('[data-import-found]')!;
    expect(found.textContent).toContain('Notes from OneNote');
    expect(found.textContent).toContain('2 notes');
    expect(target.querySelector('[data-import-remarks]')!.textContent).toContain('handwriting');
    expect(button(target, 'do')!.disabled).toBe(false);
  });

  it('says what could not be read with how many notes were made', async () => {
    api.notesLook.mockResolvedValue(LOOK);
    api.notesRead.mockResolvedValue({
      ...READ,
      problems: ['a.md: not UTF-8', 'b.md: too large', 'c.md: empty', 'd.md: gone'],
    });
    const { target } = await shown();
    button(target, 'do')!.click();
    await settle();
    const toast = toasts.list.at(-1)!;
    expect(toast.detail).toContain('4 things could not be read');
    expect(toast.detail).toContain('a.md: not UTF-8; b.md: too large; c.md: empty');
    expect(toast.detail).not.toContain('d.md');
  });
});
