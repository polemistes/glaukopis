/**
 * Notes brought in from other programs, made snippets of one kind each
 * (`docs/plans/snippets-and-stacks.md`, stage 3): what the core read of a
 * folder or a file of notes (`notesRead`) becomes a box of its own, with a
 * snippet for each note of one kind and a stack for each note of text and
 * pictures, all in one step of undo.
 *
 * Each keeps the name of its note, when it was made, and its tags (on each
 * snippet); a text is written as the editors write one, without an editor
 * (`blockElements`). A note that says where it was clipped from has that
 * page as its source, and its text keeps how its words first read; any
 * other is the writer's own. What is known of each says it came by import,
 * and from which program. The pictures read with a note are held by the
 * notebook, with the page as their source where there is one; its other
 * files go to Files, in a folder named as the import. A note that links to
 * another read with it is linked to what that became.
 */

import type { NotebookFile, NotesKind, ReadNote, ReadNotes } from '$lib/api/notebook';
import { blockElements, sayFormOf } from '$lib/project/model/blocks';
import { captionsOf } from '$lib/project/model/captions';
import { inlineText } from '$lib/project/model/text';
import type { Block, FigureBlock } from '$lib/api/text';
import { aboutOfFile, forFiles, putInFiles, type ForFiles } from './collecting';
import { cleanBoxName } from './model/boxes';
import type { SnippetTree } from './tree/snippets.svelte';
import { eachBlock } from './model/pieces';
import type { About } from './model/types';
import { figureOf, holdTaken } from './taking';
import { aboutOf } from './whence.svelte';

/** A name for a new box that no box has yet: the name, else the name with a number after it. */
export function freeBoxName(taken: readonly string[], name: string): string {
  const given = cleanBoxName(name);
  const names = new Set(taken.map((n) => cleanBoxName(n).toLowerCase()));
  if (!names.has(given.toLowerCase())) return given;
  let n = 2;
  while (names.has(`${given} ${n}`.toLowerCase())) n++;
  return `${given} ${n}`;
}

/** Whether a paragraph of a text read holds words. */
function holdsWords(blocks: Block[]): boolean {
  let words = false;
  eachBlock(blocks, (b) => {
    if (b.kind === 'paragraph' && inlineText(b.content).trim()) words = true;
  });
  return words;
}

/** Whether a text read holds anything: words, or what stands by itself (an equation, a figure, a table). */
function holdsText(blocks: Block[]): boolean {
  let any = false;
  eachBlock(blocks, (b) => {
    if (b.kind === 'equation' || b.kind === 'figure' || b.kind === 'table') any = true;
  });
  return any || holdsWords(blocks);
}

/** Whether a note read holds anything to make a snippet of: a name, a text, or a file. */
function holdsAnything(note: ReadNote): boolean {
  return !!note.name.trim() || holdsText(note.blocks) || note.held.length > 0;
}

/** When a note was made, as the notebook keeps it; where it says no time that can be read, `fallback`. */
function madeOf(made: string | null, fallback: string): string {
  if (!made) return fallback;
  const time = new Date(made);
  return Number.isNaN(time.getTime()) ? fallback : time.toISOString();
}

/** The name of each program whose notes are read, as what is known of a snippet says it. */
const PROGRAMS: Record<NotesKind, string> = {
  markdown: 'Markdown',
  obsidian: 'Obsidian',
  joplin: 'Joplin',
  notion: 'Notion',
  bear: 'Bear',
  evernote: 'Evernote',
  keep: 'Google Keep',
  onenote: 'OneNote',
};

/** A part of a note read, as a snippet of one kind is made of it: a run of its text, or a picture. */
type NotePart =
  | { kind: 'text'; blocks: Block[] }
  | { kind: 'picture'; figure: FigureBlock; caption: string; taken: NotebookFile | null };

/**
 * A note read, parted into what snippets of one kind are made of, in its
 * order: each run of text between pictures (with no words or anything
 * that stands by itself, none), each picture of its text, the pictures of a
 * row among them; and after them the pictures among the files that are no
 * picture of its text. Its other files are given apart, for Files.
 */
function partsOfNote(note: ReadNote): { parts: NotePart[]; files: NotebookFile[] } {
  const byHash = new Map<string, NotebookFile>();
  for (const h of note.held) {
    byHash.set(h.file.hash, h);
    if (h.shown) byHash.set(h.shown.hash, h);
  }
  const parts: NotePart[] = [];
  let run: Block[] = [];
  const endRun = () => {
    if (holdsText(run)) parts.push({ kind: 'text', blocks: run });
    run = [];
  };
  const visit = (blocks: Block[]) => {
    for (let at = 0; at < blocks.length; at++) {
      const block = blocks[at];
      if (block.kind === 'row') visit(block.items);
      else if (block.kind !== 'figure') run.push(block);
      else {
        endRun();
        const captions = captionsOf(blocks, at);
        const caption = captions
          .map((one) => inlineText(one.content).trim())
          .join(' ')
          .trim();
        const taken = byHash.get(block.file) ?? null;
        if (block.file) parts.push({ kind: 'picture', figure: block, caption, taken });
        at += captions.length;
      }
    }
  };
  visit(note.blocks);
  endRun();
  const files: NotebookFile[] = [];
  for (const hash of note.attachments) {
    const taken = byHash.get(hash);
    if (!taken) continue;
    if (taken.shown) {
      const shown = figureOf(taken.shown);
      parts.push({
        kind: 'picture',
        figure: {
          kind: 'figure',
          id: '',
          file: shown.hash,
          extension: shown.extension,
          name: shown.name,
          alt: shown.alt ?? '',
          width: 100,
        },
        caption: '',
        taken,
      });
    } else files.push(taken);
  }
  return { parts, files };
}

/** The words of the paragraphs of a text read, plain: a paragraph to a line, those that hold none left out. */
function wordsOfBlocks(blocks: Block[]): string {
  const lines: string[] = [];
  eachBlock(blocks, (b) => {
    if (b.kind !== 'paragraph') return;
    const words = inlineText(b.content).trim();
    if (words) lines.push(words);
  });
  return lines.join('\n');
}

/** Writes what was read of a run of a note into the text of its snippet, in place of the empty paragraph it was made with. */
function writeText(notebook: SnippetTree, id: string, blocks: Block[]) {
  const fragment = notebook.fragment(id);
  if (!fragment) return;
  const elements = blockElements(blocks);
  if (!elements.length) return;
  sayFormOf(fragment, elements);
  fragment.delete(0, fragment.length);
  fragment.insert(0, elements);
}

/** What every snippet made of one note is made with. */
interface OfNote {
  notebook: SnippetTree;
  note: ReadNote;
  box: string;
  made: string;
  program: string;
  /** The page it was clipped from, where it was. */
  source: string | null;
}

/** A snippet of one part of a note: named as given, else by the time. */
function snippetOfPart(of: OfNote, part: NotePart, name: string): string {
  const { notebook, note } = of;
  const lying = {
    made: of.made,
    box: of.box,
    tags: note.tags,
    seen: false,
    sources: of.source ? [of.source] : [],
    ...(name.trim() ? { name } : {}),
  };
  const about = (more: Omit<About, 'way' | 'program'> = {}) =>
    aboutOf('import', { program: of.program, ...more });
  if (part.kind === 'text') {
    // Clipped from a page, it keeps how its words first read.
    const first = of.source ? wordsOfBlocks(part.blocks) : '';
    const id = notebook.addTextSnippet({
      ...lying,
      ...(first ? { first } : {}),
      about: about(),
    });
    writeText(notebook, id, part.blocks);
    return id;
  }
  const { figure, caption, taken } = part;
  return notebook.addImageSnippet(
    {
      hash: figure.file,
      extension: figure.extension,
      name: figure.name,
      ...(figure.alt.trim() ? { alt: figure.alt.trim() } : {}),
    },
    {
      ...lying,
      about: about({
        ...(taken ? aboutOfFile(taken) : {}),
        ...(caption ? { caption } : {}),
      }),
    },
  );
}

/** A note read, with what it is parted into. */
interface Parted {
  note: ReadNote;
  parts: NotePart[];
  /** Its files that are no picture, for Files. */
  files: NotebookFile[];
}

/** Whether a note read becomes anything in Snippets: a part, or a name where it holds nothing else at all. */
function makesAnything({ note, parts, files }: Parted): boolean {
  return parts.length > 0 || (!!note.name.trim() && !files.length);
}

/**
 * Makes what a note read becomes: a snippet where it is of one kind (a text,
 * or one picture and nothing else), named as the note; a stack named as the
 * note where it holds several, of a snippet for each part in its order,
 * each named as the note with its number (by the time where the note has
 * no name); a text snippet with its name alone where it holds
 * nothing but a name. The pictures it holds are held. Gives the id of what
 * was made.
 */
function madeOfNote(of: OfNote, { note, parts, files }: Parted): string {
  const { notebook } = of;
  // The pictures held are held, with the page as their source where it was clipped from one.
  for (const taken of note.held) if (!files.includes(taken)) holdTaken(notebook, taken, of.source);
  if (!parts.length) return snippetOfPart(of, { kind: 'text', blocks: [] }, note.name);
  if (parts.length === 1) return snippetOfPart(of, parts[0], note.name);
  const stack = notebook.addStack({ name: note.name, made: of.made, box: of.box });
  // Its parts are named as the note, with their number, as a note of the old shape is reshaped.
  const base = note.name.trim();
  const made = parts.map((part, i) => snippetOfPart(of, part, base ? `${base} ${i + 1}` : ''));
  notebook.layInStack(stack, made);
  return stack;
}

/**
 * Makes snippets of what was read, in a box of their own named after what
 * was imported, not yet placed on its surface, each not yet looked at; all
 * in one step of undo (`madeOfNote`). Each says it came by import, and from
 * which program. The files that are neither text nor image are put in
 * Files, in a folder named as the box (`others`, after). Gives the box and
 * what was made of each note, a snippet or a stack, in the order read;
 * nothing where no note read becomes anything in Snippets.
 */
export function snippetsOfRead(
  notebook: SnippetTree,
  read: ReadNotes,
  name: string,
  kind: NotesKind = 'markdown',
  others: (files: ForFiles[], folder: string) => unknown = putInFiles,
): { box: string; snippets: string[] } | null {
  const parted: Parted[] = read.notes
    .filter(holdsAnything)
    .map((note) => ({ note, ...partsOfNote(note) }));
  const forFilesAll = parted.flatMap((p) => p.files.map(forFiles));
  const making = parted.filter(makesAnything);
  const boxName = freeBoxName(
    notebook.boxes.map((b) => b.name),
    name,
  );
  if (!making.length) {
    if (forFilesAll.length) void others(forFilesAll, boxName);
    return null;
  }
  const now = Date.now();
  notebook.checkpoint();
  const out = notebook.transact(() => {
    const box = notebook.addBox(boxName);
    // The notebook knows a source it was given only once the step is made:
    // within it, notes clipped from one page are given its source here.
    const pages = new Map<string, string>();
    const sourceOf = (note: ReadNote, read: string): string | null => {
      const url = note.source?.url.trim();
      if (!url) return null;
      let id = pages.get(url);
      if (!id) {
        id = notebook.addSource({ sort: 'web', url, title: note.source!.title.trim(), read });
        pages.set(url, id);
      }
      return id;
    };
    const ids = new Map<string, string>();
    const made = making.map((one, i) => {
      // Of notes that say no time, each is a thousandth of a second after the one before.
      const when = madeOf(one.note.made, new Date(now + i).toISOString());
      const id = madeOfNote(
        {
          notebook,
          note: one.note,
          box,
          made: when,
          program: PROGRAMS[kind],
          source: sourceOf(one.note, when),
        },
        one,
      );
      if (one.note.key) ids.set(one.note.key, id);
      return { note: one.note, id };
    });
    // One link for a pair, whichever way each names the other.
    const linked = new Set<string>();
    for (const { note, id: from } of made) {
      for (const key of note.links) {
        const to = ids.get(key);
        if (!to || to === from) continue;
        const pair = from < to ? `${from} ${to}` : `${to} ${from}`;
        if (linked.has(pair)) continue;
        linked.add(pair);
        notebook.addLink(from, to);
      }
    }
    return { box, snippets: made.map((m) => m.id) };
  });
  notebook.checkpoint();
  if (forFilesAll.length) void others(forFilesAll, boxName);
  return out;
}
