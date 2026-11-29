/**
 * The notebook in the search through everything (record 0101;
 * `docs/plans/the-notebook.md`, stage 4): read from its state and the
 * changes after it, as a project is (`everything.ts`), with what needs only
 * Yjs and the reading of a text (`notebook/model/pieces.ts`), so that the
 * search's worker reads it; never with the class `Notebook`, which is the
 * window's. Each snippet's name and its text are searched, paragraph by
 * paragraph, with the matcher and the options the texts of projects are
 * searched with; of an image snippet (`docs/plans/snippets-and-stacks.md`,
 * stage 3), which has no text, its name and the words read in its image,
 * which the notebook keeps with the file.
 *
 * From stage 5 of `docs/plans/a-general-writing-program.md` Snippets is a tree
 * of elements: what lies under a box with nothing under it is a snippet, an
 * image snippet one whose text is one figure. A document that holds no
 * elements is read as the notebook, as on a computer where Snippets has not
 * yet been opened and made a tree.
 */

import * as Y from 'yjs';
import { beginsOf, firstFileName, piecesOf } from '$lib/notebook/model/pieces';
import { inlineText, readTitle, type Block } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { around } from './everything';
import { Matcher, type SearchOptions } from './matching';
import { bodyPassages, joined, placeIn, type Joined, type Passage } from './passages';

/** A snippet, as it is searched. */
interface SnippetRead {
  id: string;
  name: string;
  /** How it is called: its name, how it begins, or the name of the first file or picture it holds. */
  called: string;
  /** Text or image; a note of the old shape that has not yet been brought to the new is read as text. */
  kind: 'text' | 'image';
  /** When it was collected. */
  made: string;
  title: Passage;
  body: Passage[];
}

/** The notebook as it is searched: its snippets, the newest first. */
export interface NotebookRead {
  snippets: SnippetRead[];
  /** How many of the changes given could not be applied: the notebook is read only in part. */
  unapplied: number;
}

/** Something found in a snippet, with the words around it. */
export interface SnippetFound {
  snippet: string;
  /** How the snippet is called, as its row in the notebook's list: its name, how it begins, or the name of the first file or picture it holds; empty where it has none. */
  called: string;
  /** The kind of the snippet it is in: what is found in an image is the words read in it, or its name. */
  kind: 'text' | 'image';
  part: 'name' | 'text';
  passage: number;
  start: number;
  end: number;
  before: string;
  text: string;
  after: string;
}

export interface NotebookFound {
  count: number;
  found: SnippetFound[];
}

const str = (value: unknown): string => (typeof value === 'string' ? value : '');

/** A line of plain words, as a passage. */
function linePassage(text: string): Passage {
  return {
    index: 0,
    kind: 'line',
    text,
    pieces: text ? [{ kind: 'text', start: 0, length: text.length }] : [],
  };
}

/** A file's name as a paragraph, so that it is read where it stands among the rest. */
const nameParagraph = (name: string): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content: [{ kind: 'text', text: name, marks: {} }],
});

/** Reads the notebook from its state and the changes after it, as the disk keeps them. Nothing is written back. */
export function readNotebook(state: Uint8Array | null, updates: Uint8Array[]): NotebookRead {
  const doc = new Y.Doc();
  if (state) Y.applyUpdate(doc, state);
  let unapplied = 0;
  for (const update of updates) {
    try {
      Y.applyUpdate(doc, update);
    } catch {
      unapplied++;
    }
  }
  const snippets: SnippetRead[] = [];
  const files = doc.getMap<unknown>('files');
  const nodes = doc.getMap<unknown>('nodes');
  if (nodes.size) readTree(nodes, files, snippets);
  for (const [id, n] of nodes.size ? [] : doc.getMap<unknown>('notes')) {
    if (!(n instanceof Y.Map)) continue;
    const kind = n.get('kind') === 'image' ? 'image' : 'text';
    const body = n.get('body');
    // An image snippet has no text, but its image.
    const image = kind === 'image' ? imageIn(n.get('image')) : null;
    const pieces = kind === 'image' ? [] : piecesOf(body instanceof Y.XmlFragment ? body : null);
    const name = str(n.get('name')).trim();
    // An image is found by its name and by the words read in it, kept with the file; so is a file a note of the old shape holds, by its name.
    const blocks = image
      ? readIn(files.get(image.hash)).map(nameParagraph)
      : pieces.flatMap((p) =>
          p.kind === 'file'
            ? [nameParagraph(p.name)]
            : p.kind === 'figure'
              ? [...p.blocks, ...readIn(files.get(p.hash)).map(nameParagraph)]
              : p.blocks,
        );
    snippets.push({
      id,
      name,
      called: name || image?.name || beginsOf(pieces) || firstFileName(pieces),
      kind,
      made: str(n.get('made')),
      title: linePassage(name),
      body: bodyPassages(blocks),
    });
  }
  doc.destroy();
  // The newest first, as the notebook lists them.
  snippets.sort((a, b) => (a.made === b.made ? (a.id < b.id ? 1 : -1) : a.made < b.made ? 1 : -1));
  return { snippets, unapplied };
}

/** The snippets of the tree of Snippets: what lies under a box with nothing under it. */
function readTree(nodes: Y.Map<unknown>, files: Y.Map<unknown>, into: SnippetRead[]) {
  const parentOf = new Map<string, string>();
  const holds = new Set<string>();
  for (const [id, n] of nodes) {
    if (!(n instanceof Y.Map)) continue;
    const parent = str(n.get('parent'));
    parentOf.set(id, parent);
    holds.add(parent);
  }
  /** Whether an element lies under a box, at any depth. */
  const underBox = (id: string): boolean => {
    let at = parentOf.get(id);
    for (let i = 0; at && i < 1000; i++) {
      if (parentOf.get(at) === PROJECT) return true;
      at = parentOf.get(at);
    }
    return false;
  };
  for (const [id, n] of nodes) {
    if (!(n instanceof Y.Map) || holds.has(id) || !underBox(id)) continue;
    const body = n.get('body');
    const pieces = piecesOf(body instanceof Y.XmlFragment ? body : null);
    const title = n.get('title');
    const name = inlineText(readTitle(title instanceof Y.XmlFragment ? title : undefined)).trim();
    const figures = pieces.filter((p) => p.kind === 'figure');
    const image =
      figures.length === 1 && pieces.length === 1 && figures[0].kind === 'figure'
        ? figures[0]
        : null;
    const blocks = pieces.flatMap((p) =>
      p.kind === 'file'
        ? [nameParagraph(p.name)]
        : p.kind === 'figure'
          ? [...(image ? [] : p.blocks), ...readIn(files.get(p.hash)).map(nameParagraph)]
          : p.blocks,
    );
    into.push({
      id,
      name,
      called: name || image?.name || beginsOf(pieces) || firstFileName(pieces),
      kind: image ? 'image' : 'text',
      made: str(n.get('made')),
      title: linePassage(name),
      body: bodyPassages(blocks),
    });
  }
}

/** The image of an image snippet, as the document keeps it: the file's hash and its name as it came; none where it holds none. */
function imageIn(value: unknown): { hash: string; name: string } | null {
  if (!value || typeof value !== 'object') return null;
  const { hash, name } = value as { hash?: unknown; name?: unknown };
  return typeof hash === 'string' && hash ? { hash, name: str(name) } : null;
}

/** The words read in an image, line by line, from what the notebook keeps of the file; none where nothing was read. */
function readIn(file: unknown): string[] {
  const text = file && typeof file === 'object' ? (file as { text?: unknown }).text : null;
  return typeof text === 'string' ? text.split('\n').filter((line) => line.trim()) : [];
}

/** Each passage by itself, as lines read as one are. */
function alone(passages: Passage[]): Joined[] {
  return passages.map((p) => ({ text: p.text, passages: [p], starts: [0] }));
}

/**
 * Searches the notebook. What is found is counted all; so many of it are
 * kept, with the words around them, snippet by snippet, the newest first.
 */
export function searchNotebook(
  notebook: NotebookRead,
  words: string,
  options: SearchOptions,
  most = 300,
): NotebookFound | { error: string } | null {
  const made = Matcher.make(words, options);
  if (!made) return null;
  if ('error' in made) return made;
  const matcher = made.matcher;
  const out: NotebookFound = { count: 0, found: [] };
  const put = (
    found: Omit<SnippetFound, 'before' | 'text' | 'after'>,
    text: string,
    at: [number, number],
  ) => {
    out.count++;
    if (out.found.length >= most) return;
    const [before, middle, after] = around(text, at[0], at[1]);
    out.found.push({ ...found, before, text: middle, after });
  };
  for (const snippet of notebook.snippets) {
    const base = { snippet: snippet.id, called: snippet.called, kind: snippet.kind };
    for (const hit of matcher.find(snippet.title.text))
      put(
        { ...base, part: 'name', passage: 0, start: hit.start, end: hit.end },
        snippet.title.text,
        [hit.start, hit.end],
      );
    for (const j of matcher.acrossParagraphs ? joined(snippet.body) : alone(snippet.body)) {
      if (!j.text) continue;
      for (const hit of matcher.find(j.text)) {
        const a = placeIn(j, hit.start);
        const b = placeIn(j, hit.end);
        put({ ...base, part: 'text', passage: a.passage, start: a.offset, end: b.offset }, j.text, [
          hit.start,
          hit.end,
        ]);
      }
    }
  }
  return out;
}
