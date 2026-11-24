/**
 * The notebook as the holder of the texts of its snippets: what an editor asks
 * of whatever holds its text (`editor/holder.ts`), answered in the
 * notebook's own small way (record 0101). A snippet is no element and stands
 * in no document: what is asked by element is answered as it holds for
 * every snippet. One holder for each notebook, the same whenever asked for.
 *
 * From stage 3 of `docs/plans/snippets-and-stacks.md` a text snippet holds
 * text and nothing else: a picture pasted or dropped into it, or among what
 * is pasted, is made an image snippet of its own beside it (`pictureBeside`),
 * a file among what is pasted is left out, and words from elsewhere carry no
 * mark: the page they came from, where the paste says one, is a source of
 * the snippet. A note of the old shape not yet brought to the new is
 * written in as before.
 */

import { Fragment, Slice, type Mark, type Node, type NodeType } from 'prosemirror-model';
import type * as Y from 'yjs';
import { notebookTakeFiles, notebookTakeImage } from '$lib/api/notebook';
import type { FigureOf } from '$lib/editor/commands';
import type { Came, TextHolder } from '$lib/editor/holder';
import { kindKeysOf } from '$lib/editor/kinds';
import { bodySchema } from '$lib/editor/schema';
import { newTextLanguage, t } from '$lib/i18n';
import { citationWrittenIn } from '$lib/library/copying';
import { nowIso } from '$lib/project/model/origins';
import type { PassageKindRecord, RefRecord, Thread } from '$lib/project/model/types';
import { router } from '$lib/state/router.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { toBase64 } from '$lib/util/base64';
import type { Notebook } from './model/notebook.svelte';
import type { Way } from './model/types';
import { figureOf, fileSourceOf, holdTaken } from './taking';
import { takenLines } from './taken-lines';
import { aboutOf } from './whence.svelte';

const holders = new WeakMap<Notebook, TextHolder>();

/** The notebook as what holds the texts of its snippets. */
export function holderOfNotebook(notebook: Notebook): TextHolder {
  let holder = holders.get(notebook);
  if (!holder) {
    holder = made(notebook);
    holders.set(notebook, holder);
  }
  return holder;
}

const NO_KINDS: PassageKindRecord[] = [];
const NO_REFS: ReadonlyMap<string, RefRecord> = new Map();
const NO_WORDS: ReadonlySet<string> = new Set();
const NO_THREADS: readonly Thread[] = [];

/** The words of a slice as plain text: paragraphs parted by line breaks, and lines within them so. */
export function sliceText(slice: Slice): string {
  return slice.content.textBetween(0, slice.content.size, '\n', (leaf) =>
    leaf.type.name === 'hard_break' ? '\n' : '',
  );
}

/** Whether a slice holds words that carry no mark `taken`. */
function holdsWordsNotTaken(fragment: Fragment): boolean {
  let found = false;
  fragment.descendants((node) => {
    if (found) return false;
    if (node.isText && node.text?.trim() && !node.marks.some((m) => m.type.name === 'taken'))
      found = true;
    return !found;
  });
  return found;
}

/** The content with every word marked as taken in the passage, where the word may carry the mark and carries none of it yet. */
function marked(fragment: Fragment, mark: Mark, parent: NodeType | null): Fragment {
  const nodes: Node[] = [];
  fragment.forEach((node) => {
    if (node.isText)
      nodes.push(
        node.marks.some((m) => m.type === mark.type) ||
          (parent && !parent.allowsMarkType(mark.type))
          ? node
          : node.mark(mark.addToSet(node.marks)),
      );
    else nodes.push(node.copy(marked(node.content, mark, node.type)));
  });
  return Fragment.from(nodes);
}

/**
 * Makes an image snippet of a picture put into a text snippet: after it in
 * its stack where it lies in one, else beside its card, in its box; with the
 * source of the picture's file. One step of undo with the taking in of the
 * picture, where that came right before. Gives its id.
 */
export function pictureBeside(
  notebook: Notebook,
  snippet: string | null,
  picture: { hash: string; extension: string; name: string; alt?: string },
  way: Way,
): string {
  const source = notebook.files.get(picture.hash)?.source ?? null;
  const id = notebook.addImageSnippet(
    {
      hash: picture.hash,
      extension: picture.extension,
      name: picture.name,
      ...(picture.alt ? { alt: picture.alt } : {}),
    },
    {
      ...(snippet && notebook.snippet(snippet) ? { after: snippet } : {}),
      sources: source ? [source] : [],
      about: aboutOf(way),
    },
  );
  notebook.checkpoint();
  return id;
}

/** Says that a picture became a snippet of its own, with Show. */
function toldBeside(id: string) {
  toasts.show({
    kind: 'info',
    message: t('notebook-picture-beside'),
    action: {
      label: t('common-show'),
      run: () => router.go({ view: 'notebook', note: id }),
    },
  });
}

/** What a text snippet keeps of what is pasted: the content without its pictures and files, and the pictures. */
function withoutPictures(content: Fragment): {
  content: Fragment;
  pictures: Node[];
  files: boolean;
} {
  const pictures: Node[] = [];
  let files = false;
  const visit = (fragment: Fragment): Fragment => {
    const nodes: Node[] = [];
    fragment.forEach((node) => {
      if (node.type.name === 'figure') pictures.push(node);
      else if (node.type.name === 'file') files = true;
      else nodes.push(node.isLeaf || !node.content.size ? node : node.copy(visit(node.content)));
    });
    return Fragment.from(nodes);
  };
  return { content: visit(content), pictures, files };
}

/**
 * What a text snippet of the new shape makes of what is pasted into it: its
 * pictures made image snippets beside it, its files left out, and the page
 * words from elsewhere came from, where the paste says one, a source of the
 * snippet. Nothing where it goes in as it is.
 */
function receivedInText(
  notebook: Notebook,
  snippet: string,
  slice: Slice,
  came: Came,
): Slice | null {
  const kept = withoutPictures(slice.content);
  const fromPage = !came.fromGlaukopis && !!came.page && holdsWordsNotTaken(kept.content);
  if (fromPage) {
    notebook.checkpoint();
    const source = notebook.addSource({ sort: 'web', url: came.page!, title: '', read: nowIso() });
    const now = notebook.snippet(snippet)?.sources ?? [];
    notebook.setSources(snippet, [...now.filter((s): s is string => s !== null), source]);
  }
  let after = snippet;
  for (const picture of kept.pictures) {
    const { file, extension, name, alt } = picture.attrs as Record<string, string>;
    if (file)
      after = pictureBeside(notebook, after, { hash: file, extension, name, alt }, 'pasted');
  }
  if (kept.pictures.length) toldBeside(after);
  if (!kept.pictures.length && !kept.files) return null;
  // What stood open at an edge that is gone stands closed.
  const sameStart = kept.content.firstChild === slice.content.firstChild;
  const sameEnd = kept.content.lastChild === slice.content.lastChild;
  return new Slice(kept.content, sameStart ? slice.openStart : 0, sameEnd ? slice.openEnd : 0);
}

function made(notebook: Notebook): TextHolder {
  return {
    undo: () => notebook.undo(),
    redo: () => notebook.redo(),
    get undoManager() {
      return notebook.undoManager;
    },
    get awareness() {
      return notebook.awareness;
    },
    passageKinds: NO_KINDS,
    refs: NO_REFS,
    ignored: NO_WORDS,
    ownerOf: () => null,
    has: () => false,
    // Spelling is checked in the language new texts are given.
    languageOf: () => newTextLanguage(),
    formatOf: () => undefined,
    kindKeysOf: () => kindKeysOf(null),
    topOf: () => '',
    depthOf: () => 0,
    threadsOf: () => NO_THREADS,
    citationWritten: (_element, said) => citationWrittenIn(null, null, said),

    async pictureFromFile(path: string): Promise<FigureOf | null> {
      try {
        const { files, problems } = await notebookTakeFiles([path]);
        const taken = files[0];
        if (!taken?.shown) {
          notifyError(t('figures-picture-not-taken'), problems[0]);
          return null;
        }
        notebook.checkpoint();
        notebook.transact(() =>
          holdTaken(notebook, taken, notebook.addSource(fileSourceOf(taken))),
        );
        return figureOf(taken.shown);
      } catch (error) {
        notifyError(t('figures-picture-not-taken'), error);
        return null;
      }
    },

    async pictureFromBlob(blob: Blob, name: string): Promise<FigureOf | null> {
      try {
        const content = toBase64(new Uint8Array(await blob.arrayBuffer()));
        const taken = await notebookTakeImage(name, content);
        if (!taken.shown) {
          notifyError(t('figures-picture-not-taken'));
          return null;
        }
        // Pasted: where it came from is given by hand.
        notebook.checkpoint();
        holdTaken(notebook, taken, null);
        return figureOf(taken.shown);
      } catch (error) {
        notifyError(t('figures-picture-not-taken'), error);
        return null;
      }
    },

    pictureElsewhere(picture, fragment, came) {
      const snippet = notebook.snippetOfText(fragment);
      toldBeside(pictureBeside(notebook, snippet, picture, came === 'pasted' ? 'pasted' : 'file'));
    },

    received(slice, came, fragment) {
      const snippet = fragment ? notebook.snippetOfText(fragment) : null;
      if (snippet && notebook.isShaped(snippet))
        return receivedInText(notebook, snippet, slice, came);
      // A note of the old shape. From a text of Glaukopis it goes in as it is, its marks with it.
      if (came.fromGlaukopis || !holdsWordsNotTaken(slice.content)) return null;
      const passage = notebook.transact(() => {
        const source = came.page
          ? notebook.addSource({ sort: 'web', url: came.page, title: '', read: nowIso() })
          : null;
        // As the paragraphs will hold it: empty ones hold no words of it.
        const text = sliceText(slice)
          .split('\n')
          .filter((l) => l !== '')
          .join('\n');
        return notebook.addPassage(source, text.trim());
      });
      const mark = bodySchema.marks.taken.create({ passage });
      return new Slice(marked(slice.content, mark, null), slice.openStart, slice.openEnd);
    },

    plugins: () => [takenLines()],
  };
}
