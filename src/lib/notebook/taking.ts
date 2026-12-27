/**
 * What is taken into the notebook as whole snippets
 * (`docs/plans/snippets-and-stacks.md`, stage 3): files added or dropped,
 * each a snippet of one kind, and a paste outside any text. A text file is a
 * text snippet of its words, an image an image snippet with what the core
 * read of it; any other file goes to Files. What is pasted or dropped into a
 * text of a snippet is the holder's (`holder.ts`); this is for what comes in
 * beside the texts.
 */

import { filePath, type FileView } from '$lib/api/files';
import { notebookTakeFiles, notebookTakeImage, type NotebookFile } from '$lib/api/notebook';
import { fileRead } from '$lib/api/system';
import type { FigureOf } from '$lib/project/model/picture-width';
import { t } from '$lib/i18n';
import { nowIso } from '$lib/project/model/origins';
import { notifyError } from '$lib/ui/toast.svelte';
import { toBase64 } from '$lib/util/base64';
import { fileEnding } from '$lib/util/file-name';
import { pastedFiles, pastedPage, pastedPaths } from '$lib/shell/paste';
import {
  aboutOfFile,
  forFiles,
  madeOfFile,
  plainLines,
  putInFiles,
  type ForFiles,
} from './collecting';
import type { Snippets } from './tree/snippets.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { intoLibraryOf } from './into-library';
import type { NewSource, Way } from './model/types';
import { aboutOf } from './whence.svelte';

/** What a figure shows of a file of the store. */
export function figureOf(file: FileView): FigureOf {
  return {
    hash: file.hash,
    extension: fileEnding(file.name),
    name: file.name,
    // In its pixels, as the library's images give it to a figure.
    width: file.width,
    alt: file.alt,
  };
}

/** The source a file taken in is: itself, as it says of itself. */
export function fileSourceOf(taken: NotebookFile): NewSource {
  return {
    sort: 'file',
    name: taken.file.name,
    ...(taken.time ? { time: taken.time } : {}),
    ...(taken.taken ? { taken: taken.taken } : {}),
    ...(taken.place ? { place: taken.place } : {}),
  };
}

/**
 * Holds a file taken in, and the copy a figure shows of it where that is another, with one source.
 * `text` is the words the image is already known to hold, where they are: they are kept with the
 * file an image snippet shows.
 */
export function holdTaken(
  of: Project | Snippets,
  taken: NotebookFile,
  source: string | null,
  text?: string,
) {
  // Snippets holds its files through its project, as any tree does.
  const notebook = 'project' in of ? of.project : of;
  notebook.transact(() => {
    const { file, shown } = taken;
    const apart = shown && shown.hash !== file.hash;
    notebook.holdFile(
      {
        hash: file.hash,
        name: file.name,
        extension: fileEnding(file.name),
        ...(!apart && text !== undefined ? { text } : {}),
      },
      source,
    );
    if (shown && apart)
      notebook.holdFile(
        {
          hash: shown.hash,
          name: shown.name,
          extension: fileEnding(shown.name),
          madeFrom: shown.madeFrom ?? file.hash,
          ...(text !== undefined ? { text } : {}),
        },
        source,
      );
  });
}

/** Says what could not be taken in, in one message. */
function sayProblems(problems: string[]) {
  if (problems.length) notifyError(t('notebook-files-not-taken'), problems.slice(0, 4).join('\n'));
}

/** The endings of the files whose words are read into a text snippet: plain text, as it is written. */
const TEXT_ENDINGS = new Set(['txt', 'text', 'md', 'markdown', 'org']);

/** Whether a file taken in is plain text, by the ending of its name. */
export function isTextFile(name: string): boolean {
  return TEXT_ENDINGS.has(fileEnding(name));
}

/** The words of a text file the store keeps, as UTF-8; none where it cannot be read. */
async function wordsOfFile(hash: string): Promise<string | null> {
  try {
    const bytes = await fileRead(await filePath(hash));
    return new TextDecoder('utf-8').decode(bytes).replace(/^\uFEFF/, '');
  } catch (error) {
    console.warn('the words of a text file taken in could not be read', error);
    return null;
  }
}

/** What a file taken in becomes: a text of its words, an image, or a file for Files. */
type Taken =
  | { kind: 'text'; file: NotebookFile; words: string }
  | { kind: 'image'; file: NotebookFile }
  | { kind: 'other'; file: NotebookFile };

/** What each file taken in is to become, its words read where it is plain text that holds any. */
async function sorted(taken: NotebookFile[]): Promise<Taken[]> {
  const out: Taken[] = [];
  for (const file of taken) {
    if (file.shown) out.push({ kind: 'image', file });
    else if (isTextFile(file.file.name)) {
      const words = await wordsOfFile(file.file.hash);
      if (words !== null && plainLines(words)) out.push({ kind: 'text', file, words });
      else out.push({ kind: 'other', file });
    } else out.push({ kind: 'other', file });
  }
  return out;
}

/**
 * Makes a snippet of each file taken in that is text or an image, in one
 * change: a text file a text snippet of its words, which keeps how they
 * first read; an image an image snippet of what a figure shows of it, with
 * what the core read of it, timed by when it was taken where it says. Each
 * has the file as its source and lies in the box given, not looked at. The
 * rest is given back, for Files.
 */
function snippetsOfFiles(
  notebook: Snippets,
  taken: Taken[],
  way: Way,
  box: string | undefined,
  sourced: (file: NotebookFile) => string | null,
): { ids: string[]; others: ForFiles[] } {
  // Made together, they stand in the list in the order they were given: the first of them on top.
  const now = Date.now();
  const made = (i: number) => new Date(now + taken.length - 1 - i).toISOString();
  const others: ForFiles[] = [];
  const ids = notebook.transact(() =>
    taken.flatMap((f, i): string[] => {
      if (f.kind === 'other') {
        others.push(forFiles(f.file));
        return [];
      }
      const source = sourced(f.file);
      const lying = { box, seen: false, sources: source ? [source] : [] };
      if (f.kind === 'text') {
        const words = plainLines(f.words);
        const id = notebook.addTextSnippet({
          ...lying,
          made: made(i),
          first: words,
          about: aboutOf(way),
        });
        notebook.addText(id, words);
        return [id];
      }
      holdTaken(notebook, f.file, source);
      const shown = figureOf(f.file.shown!);
      return [
        notebook.addImageSnippet(
          {
            hash: shown.hash,
            extension: shown.extension,
            name: shown.name,
            ...(shown.alt ? { alt: shown.alt } : {}),
          },
          {
            ...lying,
            made: madeOfFile(f.file, made(i)),
            about: aboutOf(way, aboutOfFile(f.file)),
          },
        ),
      ];
    }),
  );
  return { ids, others };
}

/**
 * Takes files of this computer into the notebook, each that is text or an
 * image a snippet of its own with the file as its source (`snippetsOfFiles`),
 * several of them several snippets, not a stack. Any other file is put in
 * Files, said with Show. In the box given, else the first. All in one step
 * of undo. Gives the ids of the snippets, in the order of the files.
 */
export async function takeFiles(
  notebook: Snippets,
  paths: string[],
  box?: string,
): Promise<string[]> {
  if (!paths.length) return [];
  let taken: Awaited<ReturnType<typeof notebookTakeFiles>>;
  try {
    taken = await notebookTakeFiles(paths);
  } catch (error) {
    notifyError(t('notebook-files-not-taken'), error);
    return [];
  }
  const { ids, others } = snippetsOfFiles(notebook, await sorted(taken.files), 'file', box, (f) =>
    notebook.addSource(fileSourceOf(f)),
  );
  sayProblems(taken.problems);
  if (others.length) void putInFiles(others);
  return ids;
}

/**
 * Files of this computer dropped on the surface of an element of any tree,
 * each that is text or an image an element under it, as Snippets makes them
 * (`takeFiles`), with the file as its source and not yet looked at; in a
 * project the files are among the library's, as its pictures are
 * (`notebook/into-library.ts`). Any other file is put in Files. One step of undo.
 * Gives the ids of the elements, in the order of the files.
 */
export async function elementsOfFiles(
  project: Project,
  paths: string[],
  under: string,
): Promise<string[]> {
  if (!paths.length) return [];
  let taken: Awaited<ReturnType<typeof notebookTakeFiles>>;
  try {
    taken = await notebookTakeFiles(paths);
  } catch (error) {
    notifyError(t('notebook-files-not-taken'), error);
    return [];
  }
  const files = await sorted(taken.files);
  await intoLibraryOf(
    project,
    files.flatMap((f) =>
      f.kind === 'image' ? [f.file.file.hash, ...(f.file.shown ? [f.file.shown.hash] : [])] : [],
    ),
  );
  const now = Date.now();
  const others: ForFiles[] = [];
  project.checkpoint();
  const ids = project.transact(() =>
    files.flatMap((f, i): string[] => {
      if (f.kind === 'other') {
        others.push(forFiles(f.file));
        return [];
      }
      const made = new Date(now + files.length - 1 - i).toISOString();
      const source = project.addSource(fileSourceOf(f.file));
      // Dropped by the writer on a surface of a project: nothing marks it looked at later, so it is.
      const facts = { sources: [source] };
      if (f.kind === 'text') {
        const words = plainLines(f.words);
        return [
          project.addWords(
            words,
            { under },
            { ...facts, made, first: words, about: aboutOf('file') },
          ),
        ];
      }
      holdTaken(project, f.file, source);
      const shown = figureOf(f.file.shown!);
      return [
        project.addPicture(
          {
            hash: shown.hash,
            extension: shown.extension,
            name: shown.name,
            ...(shown.alt ? { alt: shown.alt } : {}),
          },
          { under },
          {
            ...facts,
            name: f.file.file.name,
            made: madeOfFile(f.file, made),
            about: aboutOf('file', aboutOfFile(f.file)),
          },
        ),
      ];
    }),
  );
  project.checkpoint();
  sayProblems(taken.problems);
  if (others.length) void putInFiles(others);
  return ids;
}

/** The elements whose end begins a new line of the text of HTML. */
const BLOCKS = new Set([
  'P',
  'DIV',
  'LI',
  'TR',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'PRE',
  'SECTION',
  'ARTICLE',
  'DT',
  'DD',
  'FIGCAPTION',
]);

/** The words of HTML as plain text: a line to each block and line break. */
export function htmlText(html: string): string {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  let out = '';
  const visit = (node: globalThis.Node) => {
    if (node.nodeType === 3) out += node.textContent ?? '';
    else if (node instanceof Element) {
      if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
      if (node.tagName === 'BR') {
        out += '\n';
        return;
      }
      node.childNodes.forEach(visit);
      if (BLOCKS.has(node.tagName)) out += '\n';
    }
  };
  visit(body);
  return out
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

/** The images of a paste, each with where it is on this computer, where it was copied as a file. */
function filesOf(data: DataTransfer): { file: File; path: string | null }[] {
  const paths = pastedPaths(data);
  return Array.from(data.files ?? [])
    .map((file, i) => ({ file, path: paths[i] ?? null }))
    .filter(({ file, path }) => file.type.startsWith('image/') || !!path);
}

/**
 * A paste outside any text: of its files, each that is an image an image
 * snippet and each that is text a text snippet (pasted), any other put in
 * Files; else its words a text snippet, which keeps how they first read,
 * with the page the paste says it came from as its source. In the box
 * given, else the first. Nothing where it holds neither. Gives the id of
 * the first snippet made.
 */
export async function takePasted(
  notebook: Snippets,
  data: DataTransfer,
  box?: string,
): Promise<string | null> {
  const pasted = filesOf(data);
  // What was copied in a file manager and is no image comes apart, by its path alone.
  const copied = pastedFiles(data);
  if (pasted.length || copied.length) {
    const fromPaths: NotebookFile[] = [];
    const asPictures: NotebookFile[] = [];
    const problems: string[] = [];
    const paths = [...pasted.flatMap((p) => (p.path ? [p.path] : [])), ...copied];
    try {
      if (paths.length) {
        const taken = await notebookTakeFiles(paths);
        fromPaths.push(...taken.files);
        problems.push(...taken.problems);
      }
      for (const { file } of pasted.filter((p) => !p.path)) {
        const content = toBase64(new Uint8Array(await file.arrayBuffer()));
        asPictures.push(await notebookTakeImage(file.name || 'image.png', content));
      }
    } catch (error) {
      problems.push(error instanceof Error ? error.message : String(error));
    }
    sayProblems(problems);
    const all = [...fromPaths, ...asPictures];
    if (!all.length) return null;
    // Pasted as a picture, it says nothing of where it came from: that is given by hand.
    const bare = new Set(asPictures);
    const { ids, others } = snippetsOfFiles(notebook, await sorted(all), 'pasted', box, (f) =>
      bare.has(f) ? null : notebook.addSource(fileSourceOf(f)),
    );
    if (others.length) void putInFiles(others);
    return ids[0] ?? null;
  }
  const plain = data.getData('text/plain');
  const html = data.getData('text/html');
  const words = plainLines(plain.trim() ? plain : html ? htmlText(html) : '');
  if (!words) return null;
  const page = pastedPage(data);
  return notebook.transact(() => {
    const source = page
      ? notebook.addSource({ sort: 'web', url: page, title: '', read: nowIso() })
      : null;
    const id = notebook.addTextSnippet({
      box,
      seen: false,
      sources: source ? [source] : [],
      first: words,
      about: aboutOf('pasted'),
    });
    notebook.addText(id, words);
    return id;
  });
}
