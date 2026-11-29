/**
 * The notebook written as Org (`docs/plans/the-notebook.md`, stage 4): one
 * text, `notebook.org` in the notebook's folder, with the pictures its snippets
 * show and the files they hold beside it. A copy to be read, never read
 * back, as a project's readable copy is (`org/folder.ts`).
 *
 * A heading for each box, in its order; under it one for each of its
 * snippets that lie loose, the newest first, with its tags as Org's tags and
 * a drawer of properties (its id, when it was made, what became of it); then
 * what it holds: a text snippet its text as the text of an element is
 * written, an image snippet its picture as a figure with the words read in it
 * under it where there are any; then its sources, a line each, as a quotation
 * has its source under it; and at its foot its links to other snippets, as
 * Org's links to an id. (A note of the old shape that has not yet been
 * brought to the new, which a device not yet updated may still write, is
 * written as it was: its pieces, a passage as a quotation with its source
 * under it, a file as a link to it.) What is known of a snippet (`about`: the
 * way it came, the device, the writer's name) stays in Snippets and is not
 * written here, as nothing of it goes into a project (the plan, *It stays in
 * Snippets*); this copy is for reading what was collected, not for the record
 * of how. After them one for each stack that lies loose in the box,
 * the newest first, with a drawer of its id and when it was made and its
 * links; under it, a level down, its snippets as they are written above, in
 * their order, and then its stacks the same way, each a level down again
 * (what is read as a branch of a map is a branch here). A snippet that lies in
 * a stack is written there and nowhere else.
 */

import { library } from '$lib/state/library.svelte';
import { t } from '$lib/i18n';
import { headlineSign } from '$lib/org/escape';
import { writeBlocks } from '$lib/org/write';
import type { Block, Inline } from '$lib/project/model/text';
import { FIRST_BOX } from './model/boxes';
import type { Snippets } from './tree/snippets.svelte';
import { eachBlock, firstFileName } from './model/pieces';
import type { SnippetRecord, Piece, Source, StackRecord, Went } from './model/types';
import { sourceLabel } from './sources';

/** The notebook as Org, and what goes beside it. */
export interface NotebookOrg {
  org: string;
  /** The pictures its snippets show, by their hashes: written into `pictures/`. */
  pictures: string[];
  /** The files its snippets hold, by their hashes, with the name each is written by into `files/`. */
  files: { hash: string; name: string }[];
}

/** What is said in the words of the interface: given in the tests, the interface's own otherwise. */
export interface OrgWords {
  title: string;
  firstBox: string;
  emptySnippet: string;
  /** What a stack is called that has no name. */
  stack: string;
  went: (what: Went['what']) => string;
  source: (source: Source | null) => string;
  /** The key of a reference of the library, where it is known. */
  key: (reference: string) => string | null;
}

function interfaceWords(): OrgWords {
  return {
    title: t('notebook-title'),
    firstBox: t('notebook-org-first-box'),
    emptySnippet: t('notebook-empty-note'),
    stack: t('notebook-stack'),
    went: (what) => t(`notebook-went-${what}`),
    source: sourceLabel,
    key: (reference) => library.get(reference)?.key || null,
  };
}

/** Words in one line. */
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Words as a heading's: in one line, kept from reading as Org's own signs at its start or as tags at its end. */
function headingWords(words: string): string {
  let out = oneLine(words);
  if (headlineSign(out)) out = `\\${out}`;
  if (/(^|\s):[^\s]+:$/.test(out)) out = `${out.slice(0, out.lastIndexOf(':'))}\\:`;
  return out;
}

/** A tag as Org's tags can hold it: letters, numbers, `_`, `@`, `#` and `%`; any other sign made `_`. */
export function orgTag(tag: string): string {
  return tag.replace(/[^\p{L}\p{N}_@#%]/gu, '_');
}

/** Words inside the brackets of a link. */
const inLink = (s: string) => s.replace(/[\\[\]]/g, (c) => `\\${c}`);

/** A text written by `writeBlocks`, as its lines. */
const linesOf = (text: string): string[] => (text ? text.replace(/\n$/, '').split('\n') : []);

/** A name a file can be written by into a folder: without the signs that part folders, and not one taken already. */
function fileName(name: string, hash: string, taken: Set<string>): string {
  let base = name.replace(/[/\\]/g, '_').trim();
  if (!base || /^\.+$/.test(base)) base = hash.slice(0, 16);
  let out = base;
  const dot = base.lastIndexOf('.');
  const [stem, ending] = dot > 0 ? [base.slice(0, dot), base.slice(dot)] : [base, ''];
  for (let n = 2; taken.has(out.toLowerCase()); n++) out = `${stem} (${n})${ending}`;
  taken.add(out.toLowerCase());
  return out;
}

/** The whole notebook as one Org text, with the pictures and the files to be written beside it. */
export function orgOfNotebook(notebook: Snippets, words: OrgWords = interfaceWords()): NotebookOrg {
  const pictures = new Set<string>();
  const files = new Map<string, string>();
  const takenNames = new Set<string>();
  const fileNamed = (hash: string, name: string) => {
    let written = files.get(hash);
    if (written === undefined) {
      written = fileName(name, hash, takenNames);
      files.set(hash, written);
    }
    return written;
  };
  /** How a snippet is called, as its row in the list calls it: its name, how it begins, or the name of the first file or picture it holds. */
  const called = (snippet: SnippetRecord | undefined) =>
    oneLine(snippet?.name || snippet?.begins || (snippet ? firstFileName(snippet.pieces) : '')) ||
    words.emptySnippet;
  /** How a stack is called: its name, else what a stack is called that has none. */
  const stackCalled = (stack: StackRecord) => oneLine(stack.name) || words.stack;
  /** How the end of a link is called, a snippet or a stack. */
  const calledAt = (id: string) => {
    const stack = notebook.stacks.get(id);
    return stack ? stackCalled(stack) : called(notebook.snippet(id));
  };

  /** A drawer of properties, its keys lined up. */
  const drawer = (said: [string, string][]): string[] => {
    const width = Math.max(...said.map(([k]) => k.length)) + 3;
    return [
      ':PROPERTIES:',
      ...said.map(([k, v]) => `${`:${k}:`.padEnd(width)}${v}`.trimEnd()),
      ':END:',
    ];
  };

  /** The links of a snippet or a stack to others, as Org's links to an id, one to a line. */
  const linkLines = (id: string): string[] =>
    notebook.links
      .filter((l) => l.from === id || l.to === id)
      .map((link) => {
        const other = link.from === id ? link.to : link.from;
        const label = oneLine(link.label);
        return `[[id:${inLink(other)}][${inLink(calledAt(other))}]]${label ? ` ${label}` : ''}`;
      });

  /** The line of a source: its name, with the address or the key of the reference where it has one. */
  const sourceLineOf = (id: string | null): string => {
    const source = id ? (notebook.sources.get(id) ?? null) : null;
    const parts = [oneLine(words.source(source))];
    if (source?.sort === 'web' && source.url.trim()) parts.push(source.url.trim());
    const reference = source?.sort === 'reference' ? source.reference : source?.reference;
    const key = reference ? words.key(reference) : null;
    if (key) parts.push(`[cite:@${key}]`);
    return `— ${parts.filter(Boolean).join(', ')}`;
  };

  /** The line under a quotation: the source of its passage. */
  const sourceLine = (passage: string): string =>
    sourceLineOf(notebook.passages.get(passage)?.source ?? null);

  /** The words read in a picture, which the notebook keeps with its file, as paragraphs of lines; none where nothing was read. */
  const readIn = (hash: string): string[] => {
    const text = notebook.files.get(hash)?.text?.trim();
    if (!text) return [];
    const paragraphs: Block[] = text
      .split(/\n\s*\n/)
      .map((p) => p.split('\n').filter((line) => line.trim()))
      .filter((lines) => lines.length)
      .map((lines) => ({
        kind: 'paragraph',
        name: 'text',
        indent: 0,
        content: lines.flatMap((line, i): Inline[] => [
          ...(i ? [{ kind: 'break' } as const] : []),
          { kind: 'text', text: line.trim(), marks: {} },
        ]),
      }));
    return linesOf(writeBlocks(paragraphs));
  };

  const pieceLines = (piece: Piece): string[] => {
    switch (piece.kind) {
      case 'own':
        return linesOf(writeBlocks(piece.blocks));
      case 'passage':
        return [
          '#+BEGIN_QUOTE',
          ...linesOf(writeBlocks(piece.blocks)),
          '#+END_QUOTE',
          sourceLine(piece.passage),
        ];
      case 'figure': {
        const read = readIn(piece.hash);
        return [...linesOf(writeBlocks(piece.blocks)), ...(read.length ? ['', ...read] : [])];
      }
      case 'file': {
        const name = fileNamed(piece.hash, piece.name);
        return [`[[file:${inLink(`files/${name}`)}][${inLink(name)}]]`];
      }
    }
  };

  const wentText = (w: Went) =>
    [words.went(w.what), oneLine(w.name ?? ''), oneLine(w.called ?? ''), w.when]
      .filter(Boolean)
      .join(' · ');

  /** A snippet as a heading of the level given, with its drawer and its pieces. */
  const snippetLines = (snippet: SnippetRecord, level: number): string[] => {
    const tags = [...new Set(snippet.tags.map(orgTag).filter(Boolean))];
    const head = `${'*'.repeat(level)} ${headingWords(called(snippet))}${tags.length ? ` :${tags.join(':')}:` : ''}`;
    const out = [
      head,
      ...drawer([
        ['ID', snippet.id],
        ['MADE', snippet.made],
        ...snippet.went.map((w, i): [string, string] => [i ? 'WENT+' : 'WENT', wentText(w)]),
      ]),
    ];
    for (const piece of snippet.pieces) {
      const lines = pieceLines(piece);
      if (lines.length) out.push('', ...lines);
      if (piece.kind !== 'file')
        eachBlock(piece.blocks, (b) => {
          if (b.kind === 'figure' && b.file) pictures.add(b.file);
        });
    }
    // Its sources, a line each, except those a quotation of its pieces has said already.
    const said = new Set<string | null>(
      snippet.pieces.flatMap((p) =>
        p.kind === 'passage' ? [notebook.passages.get(p.passage)?.source ?? null] : [],
      ),
    );
    const sources = [...new Set(snippet.sources)].filter((id) => id !== null && !said.has(id));
    if (sources.length) out.push('', ...sources.map(sourceLineOf));
    const links = linkLines(snippet.id);
    if (links.length) out.push('', ...links);
    return out;
  };

  /** A stack as a heading of the level given, with its drawer and its links; under it its snippets and then its stacks, a level down. */
  const stackLines = (stack: StackRecord, level: number): string[] => {
    const out = [
      `${'*'.repeat(level)} ${headingWords(stackCalled(stack))}`,
      ...drawer([
        ['ID', stack.id],
        ['MADE', stack.made],
        ...stack.went.map((w, i): [string, string] => [i ? 'WENT+' : 'WENT', wentText(w)]),
      ]),
    ];
    const links = linkLines(stack.id);
    if (links.length) out.push('', ...links);
    for (const id of stack.snippets) {
      const snippet = notebook.snippet(id);
      if (snippet) out.push('', ...snippetLines(snippet, level + 1));
    }
    for (const id of stack.stacks) {
      const inner = notebook.stacks.get(id);
      if (inner) out.push('', ...stackLines(inner, level + 1));
    }
    return out;
  };

  const out = [`#+TITLE: ${oneLine(words.title)}`];
  for (const box of notebook.boxes) {
    const name = box.name || (box.id === FIRST_BOX ? words.firstBox : '');
    out.push('', `* ${headingWords(name)}`.trimEnd());
    for (const snippet of notebook.list)
      if (snippet.box === box.id && snippet.in === null) out.push('', ...snippetLines(snippet, 2));
    const stacks = [...notebook.stacks.values()]
      .filter((st) => st.box === box.id && st.in === null)
      .sort((a, b) => (a.made === b.made ? (a.id < b.id ? 1 : -1) : a.made < b.made ? 1 : -1));
    for (const stack of stacks) out.push('', ...stackLines(stack, 2));
  }
  return {
    org: `${out.join('\n')}\n`,
    pictures: [...pictures].sort(),
    files: [...files].map(([hash, name]) => ({ hash, name })),
  };
}
