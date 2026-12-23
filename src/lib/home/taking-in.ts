/**
 * What the list at the left takes in from outside
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 4): files added from the
 * menu of a folder, or dropped from the desktop on the row of a folder or
 * on the list itself, and a paste while a row of the list has the focus.
 * Each is made documents as everything that comes from outside is
 * (`notebook/into-documents.ts`): a text file a document of its words, an
 * image a document whose text is the picture, any other file put in Files;
 * in the folder it was added to or dropped on, else in the folder of the
 * Inbox that receives. What was made is said at the foot of the window,
 * with **Show**, which opens the document.
 */

import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { t } from '$lib/i18n';
import { documentsOf } from '$lib/notebook/into-documents';
import { eachBlock } from '$lib/notebook/model/pieces';
import { openElsewhere } from '$lib/projects/elsewhere';
import { blocksText } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { takeFiles, takePasted } from '$lib/notebook/taking';
import { testHook } from '$lib/shell/testing';
import { pastedByMiddle } from '$lib/shell/paste';
import { projects } from '$lib/projects/projects.svelte';
import { router } from '$lib/state/router.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { ancestors } from '$lib/ui/folders';
import { receiving } from '$lib/projects/changes/inbox';
import { listUi } from '$lib/sides/list.svelte';

/** How long what was made is said. */
const SAID_FOR = 8000;

/**
 * Says what was taken in, and into which folder, with Show, which opens the
 * document made: the one where one was made, by its name; the last of them
 * where several were, as what arrives does. Nothing, where nothing was made.
 */
export function sayTaken(made: readonly string[], folder: string) {
  if (!made.length) return;
  const last = made[made.length - 1];
  const name = projects.list.find((p) => p.id === last)?.name ?? '';
  const where = projects.folder(folder)?.name ?? '';
  toasts.show(
    {
      kind: 'ok',
      message:
        made.length === 1
          ? t('home-document-of', { name, folder: where })
          : t('home-documents-of', { count: made.length, folder: where }),
      action: {
        label: t('common-show'),
        // As its text, as what arrives is shown (`notebook/arriving.svelte.ts`).
        run: () => router.go({ view: 'project', project: last, mode: 'text' }),
      },
    },
    SAID_FOR,
  );
}

/** The folder things are made in is unfolded, with those it lies in, so that what was made is seen in the list. */
function shown(folder: string) {
  listUi.reveal([...ancestors(projects.folders, folder), folder]);
}

/**
 * Makes documents of files of this computer, in a folder of the list, or in
 * the one that receives where none is said, and says what was made. Gives
 * the ids of the documents, in the order of the files.
 */
export async function filesInto(paths: readonly string[], folder?: string): Promise<string[]> {
  if (!paths.length) return [];
  const into = folder ?? receiving();
  let made: string[];
  try {
    made = await documentsOf((tree) => takeFiles(tree, [...paths]), into);
  } catch (error) {
    notifyError(t('notebook-files-not-taken'), error);
    return [];
  }
  if (made.length) shown(into);
  sayTaken(made, into);
  return made;
}

/** *Add files…*: the files chosen in the system's dialog are made documents in the folder. */
export async function addFiles(folder: string): Promise<string[]> {
  const chosen = await openDialog({ title: t('home-add-files-title'), multiple: true });
  if (!chosen) return [];
  return filesInto(Array.isArray(chosen) ? chosen : [chosen], folder);
}

/**
 * A paste outside any text is a document in the folder that receives: its
 * images and text files a document each, else its words one document, with
 * the page it was copied from as its source where the clipboard says one.
 * Gives the ids of the documents.
 */
export async function pastedInto(data: DataTransfer): Promise<string[]> {
  const into = receiving();
  let made: string[];
  try {
    made = await documentsOf(async (tree) => {
      const first = await takePasted(tree, data);
      // Every snippet made of the paste: several where it held several files.
      return first ? [...tree.snippets.keys()] : [];
    }, into);
  } catch (error) {
    notifyError(t('notebook-files-not-taken'), error);
    return [];
  }
  if (made.length) shown(into);
  sayTaken(made, into);
  return made;
}

/** Whether something takes a paste itself: a field or a text, or what is in a dialog. */
function takesPaste(node: unknown): boolean {
  if (!(node instanceof Element)) return false;
  if (node.closest('input, textarea, select, [contenteditable="true"], dialog')) return true;
  return node instanceof HTMLElement && node.isContentEditable;
}

/**
 * Whether a paste is the list's: a row of the list has the focus, no dialog
 * is open, and nothing else took the paste. Where the paste is aimed does
 * not count: WebKit aims it at where the cursor last stood, which is the
 * text of the document beside the list when one was written in before the
 * row was pressed, and the paste is no more that text's than the keys are.
 */
export function pasteIsTheLists(event: Event, list: HTMLElement | null | undefined): boolean {
  if (!list || event.defaultPrevented || document.querySelector('dialog[open]')) return false;
  const focused = document.activeElement;
  if (!(focused instanceof HTMLElement) || !list.contains(focused)) return false;
  if (!focused.closest('[data-row]')) return false;
  return !takesPaste(focused);
}

/**
 * Takes the pastes made while a row of the list has the focus, for as long
 * as the list is shown. On Linux a paste comes as an event the page makes,
 * with what the Rust side read (`shell/paste.ts`), aimed where the focus
 * was. WebKit pastes where nothing can be written only where `beforepaste`
 * was cancelled, which says the page takes the paste itself. The paste is
 * taken on its way down, before a text it is aimed at hears it. Gives what
 * ends it.
 */
export function watchPastes(list: () => HTMLElement | null | undefined): () => void {
  const onbeforepaste = (event: Event) => {
    if (pasteIsTheLists(event, list())) event.preventDefault();
  };
  const onpaste = (event: ClipboardEvent) => {
    if (!pasteIsTheLists(event, list())) return;
    const data = event.clipboardData;
    // The middle button pressed on a row makes nothing: it pastes what was last selected anywhere.
    if (!data || pastedByMiddle(data)) return;
    event.preventDefault();
    event.stopPropagation();
    void pastedInto(data);
  };
  window.addEventListener('beforepaste', onbeforepaste, true);
  window.addEventListener('paste', onpaste, true);
  return () => {
    window.removeEventListener('beforepaste', onbeforepaste, true);
    window.removeEventListener('paste', onpaste, true);
  };
}

/**
 * What a document holds, as a script reads it: its elements from the top,
 * in the order of its tree, each with how deep it stands, its name, its
 * words, the pictures its text shows with what each is said to show, its
 * sources and what is known of it.
 */
async function described(id: string) {
  const there = await openElsewhere(id);
  try {
    const p = there.project;
    const tree = p.tree();
    const out: Record<string, unknown>[] = [];
    const visit = (at: string, depth: number) => {
      const node = p.node(at);
      if (!node) return;
      const blocks = p.blocksOf(at);
      const pictures: string[] = [];
      const alts: string[] = [];
      eachBlock(blocks, (b) => {
        if (b.kind !== 'figure' || !b.file) return;
        pictures.push(b.file);
        alts.push(b.alt);
      });
      out.push({
        id: at,
        depth,
        name: node.title,
        words: blocksText(blocks),
        pictures,
        alts,
        // The words read in each picture, as the document keeps them; none where none were read.
        read: pictures.map((hash) => p.files.get(hash)?.text ?? null),
        sources: node.sources.map((source) => p.sources.get(source) ?? null),
        made: node.made,
        first: node.first,
        about: node.about,
      });
      for (const child of tree.children.get(at) ?? []) visit(child, depth + 1);
    };
    visit(PROJECT, 0);
    return out;
  } finally {
    await there.close();
  }
}

// The scripts cannot answer the system's dialog of files: they hand its answer here, and read what was made.
testHook('__glaukopisTakingIn', {
  /** Files added as from the menu of a folder, by its id; in the folder that receives where none is said. */
  addFiles: (paths: string[], folder?: string) => filesInto(paths, folder),
  /** The folder that receives, by its id. */
  receiving: () => receiving(),
  /** What a document holds, by its id. */
  read: (id: string) => described(id),
});
