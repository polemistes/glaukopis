/**
 * What goes from Snippets into a text of a project (record 0101): snippets
 * and stacks dragged into a text being written, or a snippet put in from the
 * menu; and what is copied in a snippet and pasted into a text. Every way
 * goes through one conversion, over the blocks the pieces of a snippet carry
 * (`project/model/text.ts`). Dropped among elements, they are elements
 * instead (`into-map.ts`, stage 4 of `docs/plans/snippets-and-stacks.md`).
 *
 * From stage 3 of `docs/plans/snippets-and-stacks.md` text arrives as text
 * (`plainBlocks`): a text snippet is its paragraphs as they are, an image
 * snippet the figure of its picture, whose file is from then a file of the
 * library, with where it came from; nothing is made a quotation, nothing is
 * cited, no reference is made, and a file that is no picture does not go
 * into a text. Two things the writer may ask for instead, each a command of
 * a snippet:
 *
 * - **Put in as a quotation** (`quotedBlocks`): its paragraphs as the kind
 *   Quotation, with the citation of its sources after the last, each source
 *   made a reference of the library first. Of a note of the old shape that
 *   still holds passages, the old conversion (`convertBlocks`): paragraphs
 *   taken whole in one passage a quotation with the citation of the
 *   passage's source after the last, taken words within a paragraph of the
 *   writer's cited after each unbroken run of them.
 * - **Make a reference** of its sources (`makeReferences`).
 *
 * The snippet says where it went, and a stack it lay in that was dragged.
 */

import { Fragment, Slice, type Node, type Schema } from 'prosemirror-model';
import { dropPoint } from 'prosemirror-transform';
import type { EditorView } from 'prosemirror-view';
import { yXmlFragmentToProseMirrorFragment, ySyncPluginKey } from 'y-prosemirror';
import * as Y from 'yjs';
import { libraryAdd } from '$lib/api/library';
import { notebookToLibrary } from '$lib/api/notebook';
import { copiedBlocks } from '$lib/editor/clipboard';
import { keepReference } from '$lib/editor/references.svelte';
import type { CiteItem } from '$lib/editor/schema';
import { hooksOf, viewsByDom } from '$lib/editor/ui.svelte';
import { files } from '$lib/files/store.svelte';
import { t } from '$lib/i18n';
import { openProjects } from '$lib/project/open-projects.svelte';
import { blockElements } from '$lib/project/model/blocks';
import type { Project } from '$lib/project/model/project.svelte';
import type { Block, Inline, InlineText, ParagraphBlock } from '$lib/project/model/text';
import { library } from '$lib/state/library.svelte';
import { router } from '$lib/state/router.svelte';
import { notify, notifyError, toasts } from '$lib/ui/toast.svelte';
import type { SnippetTree } from './tree/snippets.svelte';
import { eachBlock, eachInline, metOf, passageOf, takenWhole } from './model/pieces';
import type { SnippetRecord, Source, Went } from './model/types';
import { theSnippets } from './tree/open.svelte';
import { draftOf, originOf, sourceLabel } from './sources';

/** What may become of a piece in a text. */
export type Became = Extract<Went['what'], 'text' | 'quotation' | 'figure'>;

// =====================================================================
// The conversion
// =====================================================================

/** The citation of what was taken in a passage: none, where its source is no reference. */
export type CiteOf = (passage: string) => CiteItem | null;

/** What a conversion gives: the blocks to put in, and what arrived of each kind. */
export interface Converted {
  blocks: Block[];
  became: Set<Became>;
}

const isEmpty = (p: ParagraphBlock): boolean =>
  p.content.every(
    (i) => (i.kind === 'text' && !i.text.trim()) || i.kind === 'break' || i.kind === 'linemark',
  );

const hasWords = (p: ParagraphBlock): boolean =>
  p.content.some((i) => (i.kind === 'text' && !!i.text.trim()) || i.kind !== 'text');

function withoutTaken(marks: InlineText['marks']): InlineText['marks'] {
  const out = { ...marks };
  delete out.taken;
  return out;
}

/** A space before what is put after the inline content, where it does not end in one. */
function spaced(content: Inline[]) {
  const last = content[content.length - 1];
  if (!last || (last.kind === 'text' && /\s$/.test(last.text))) return;
  content.push({ kind: 'text', text: ' ', marks: {} });
}

function citationOf(item: CiteItem): Inline {
  return { kind: 'citation', items: [item], mode: 'normal' };
}

/**
 * Inline content with the mark `taken` gone, and the citation of each
 * unbroken run of taken words after it. Words of `whole`, the passage a
 * paragraph is taken whole from, are not cited here: the paragraph is.
 */
function inlinesConverted(
  list: Inline[],
  cite: CiteOf,
  found: { taken: boolean },
  whole: string | null = null,
): Inline[] {
  const out: Inline[] = [];
  list.forEach((i, at) => {
    if (i.kind === 'footnote') {
      out.push({ ...i, content: inlinesConverted(i.content, cite, found) });
      return;
    }
    if (i.kind !== 'text') {
      out.push(i);
      return;
    }
    const passage = passageOf(i.marks);
    if (!passage) {
      out.push(i);
      return;
    }
    out.push({ ...i, marks: withoutTaken(i.marks) });
    if (passage === whole) return;
    found.taken = true;
    const next = list[at + 1];
    if (next?.kind === 'text' && passageOf(next.marks) === passage) return;
    const item = cite(passage);
    if (item) {
      spaced(out);
      out.push(citationOf(item));
    }
  });
  return out;
}

/** The blocks within another: taken words lose their mark and are cited where they stand. */
function within(blocks: Block[], cite: CiteOf, became: Set<Became>): Block[] {
  return blocks.map((b) => converted1(b, cite, became));
}

/** One block that is not a paragraph taken whole at the top of the text. */
function converted1(b: Block, cite: CiteOf, became: Set<Became>): Block {
  const found = { taken: false };
  let out: Block;
  switch (b.kind) {
    case 'paragraph':
      out = { ...b, content: inlinesConverted(b.content, cite, found) };
      if (hasWords(b)) became.add('text');
      break;
    case 'figure':
      // A figure dropped twice is two figures: each is given an id of its own.
      out = { ...b, id: '', caption: inlinesConverted(b.caption, cite, found) };
      became.add('figure');
      break;
    case 'table':
      out = {
        ...b,
        id: '',
        caption: inlinesConverted(b.caption, cite, found),
        rows: b.rows.map((row) =>
          row.map((cell) => ({ ...cell, content: within(cell.content, cite, became) })),
        ),
      };
      became.add('text');
      break;
    case 'equation':
      out = { ...b, id: '' };
      became.add('text');
      break;
    case 'parallel':
      out = { ...b, left: within(b.left, cite, became), right: within(b.right, cite, became) };
      break;
    case 'row':
      out = { ...b, items: within(b.items, cite, became) };
      break;
    default:
      out = b;
  }
  if (found.taken) became.add('quotation');
  return out;
}

/**
 * The blocks of what came from snippets, as they arrive in a text. With
 * `inline`, they are words going into a paragraph where they are put, and
 * no paragraph of them becomes a quotation of its own.
 */
export function convertBlocks(blocks: Block[], cite: CiteOf, inline = false): Converted {
  const became = new Set<Became>();
  const out: Block[] = [];
  let i = 0;
  while (i < blocks.length) {
    const b = blocks[i];
    const passage = !inline && b.kind === 'paragraph' ? takenWhole(b) : null;
    if (!passage) {
      out.push(converted1(b, cite, became));
      i++;
      continue;
    }
    // The run of paragraphs taken whole in the passage, empty ones between them.
    let last = i;
    for (let j = i + 1; j < blocks.length; j++) {
      const n = blocks[j];
      if (n.kind !== 'paragraph') break;
      if (isEmpty(n)) continue;
      if (takenWhole(n) !== passage) break;
      last = j;
    }
    const found = { taken: false };
    for (let k = i; k <= last; k++) {
      const p = blocks[k] as ParagraphBlock;
      if (isEmpty(p)) {
        out.push(p);
        continue;
      }
      const content = inlinesConverted(p.content, cite, found, passage);
      if (k === last) {
        const item = cite(passage);
        if (item) {
          spaced(content);
          content.push(citationOf(item));
        }
      }
      out.push({ ...p, name: 'quote', content });
    }
    became.add('quotation');
    i = last + 1;
  }
  return { blocks: out, became };
}

/** One block as it arrives as text: taken words lose their mark, and what has an id is given its own. */
function plain1(b: Block, became: Set<Became>): Block {
  return converted1(b, () => null, became);
}

/**
 * The blocks of what came from snippets as they arrive as text: as they
 * are, without the mark `taken` and without a citation, nothing made a
 * quotation.
 */
export function plainBlocks(blocks: Block[]): Converted {
  const became = new Set<Became>();
  const out = blocks.map((b) => plain1(b, became));
  // No citation is made of anything taken, and so nothing is a quotation.
  became.delete('quotation');
  return { blocks: out, became };
}

/**
 * The blocks of a text snippet put in as a quotation: its paragraphs with
 * words of the kind Quotation, with the citation of the items given after
 * the last of them; the rest as text. Nothing cited where none is given.
 */
export function quotedBlocks(blocks: Block[], items: CiteItem[]): Converted {
  const became = new Set<Became>();
  let last = -1;
  blocks.forEach((b, i) => {
    if (b.kind === 'paragraph' && hasWords(b) && !isEmpty(b)) last = i;
  });
  const out = blocks.map((b, i): Block => {
    if (i > last || b.kind !== 'paragraph' || isEmpty(b)) return plain1(b, became);
    const content = inlinesConverted(b.content, () => null, { taken: false });
    if (i === last && items.length) {
      spaced(content);
      content.push({ kind: 'citation', items, mode: 'normal' });
    }
    return { ...b, name: 'quote', content };
  });
  // Nothing taken is cited by itself: what is a quotation is what was quoted here.
  if (last < 0) became.delete('quotation');
  else became.add('quotation');
  return { blocks: out, became };
}

// =====================================================================
// Sources made references
// =====================================================================

/** Sources being made references now, so that two drops at once make one. */
const making = new Map<string, Promise<string | null>>();

/**
 * The reference of the library a source is: the one it has been made, where
 * the library has it; a reference's own; else one made of it now, and said.
 * Nothing where none can be made, which is said.
 */
export function referenceOf(notebook: SnippetTree, source: Source): Promise<string | null> {
  let made = making.get(source.id);
  if (!made) {
    made = madeReference(notebook, source).finally(() => making.delete(source.id));
    making.set(source.id, made);
  }
  return made;
}

async function madeReference(notebook: SnippetTree, source: Source): Promise<string | null> {
  await library.load();
  if (source.reference && library.get(source.reference)) return source.reference;
  if (source.sort === 'reference') return source.reference;
  const draft = draftOf(source);
  if (!draft) return null;
  try {
    const saved = await libraryAdd(draft);
    library.put(saved);
    notebook.madeReference(source.id, saved.id);
    toasts.show({
      kind: 'ok',
      message: t('notebook-pane-reference-made', {
        title: saved.summary.title || sourceLabel(source),
      }),
      action: {
        label: t('common-show'),
        run: () => router.go({ view: 'library', entry: saved.id }),
      },
    });
    return saved.id;
  } catch (error) {
    notifyError(t('notebook-pane-reference-not-made', { source: sourceLabel(source) }), error);
    return null;
  }
}

/** The sources of a snippet that can be made a reference of the library: any that is not one, and has not been made one. */
export function sourcesToMake(notebook: SnippetTree, snippet: string): Source[] {
  const found: Source[] = [];
  for (const id of notebook.snippet(snippet)?.sources ?? []) {
    const source = id ? notebook.sources.get(id) : undefined;
    if (source && source.sort !== 'reference' && !source.reference && draftOf(source))
      found.push(source);
  }
  return found;
}

/** Make a reference: each source of a snippet that is none made a reference of the library, each said. */
export async function makeReferences(notebook: SnippetTree, snippet: string): Promise<void> {
  for (const source of sourcesToMake(notebook, snippet)) await referenceOf(notebook, source);
}

/**
 * The citation of a snippet's sources, each made a reference of the library
 * first, each once; with the place in it where a source is a reference with
 * one. The references cited are given with it.
 */
async function citationOfSources(
  notebook: SnippetTree,
  snippet: SnippetRecord,
): Promise<{ items: CiteItem[]; cited: string[] }> {
  const items: CiteItem[] = [];
  const cited: string[] = [];
  for (const id of snippet.sources) {
    const source = id ? notebook.sources.get(id) : undefined;
    if (!source) continue;
    const reference = await referenceOf(notebook, source);
    if (!reference || cited.includes(reference)) continue;
    cited.push(reference);
    items.push({
      id: reference,
      ...(source.sort === 'reference' && source.locator ? { locator: source.locator } : {}),
      ...(source.sort === 'reference' && source.label ? { label: source.label } : {}),
    });
  }
  return { items, cited };
}

/**
 * Whether a picture is the notebook's and not yet among the library's
 * files: one that went into a text before is listed by the library.
 */
function heldAlone(notebook: SnippetTree, hash: string): boolean {
  return notebook.files.has(hash) && !files.get(hash);
}

/** The passages whose words the blocks hold, each once. */
function passagesIn(blocks: Block[]): Set<string> {
  const out = new Set<string>();
  eachInline(blocks, (i) => {
    if (i.kind !== 'text') return;
    const passage = passageOf(i.marks);
    if (passage) out.add(passage);
  });
  return out;
}

/** The pictures the blocks show, by their hashes, each once. */
function picturesIn(blocks: Block[]): Set<string> {
  const out = new Set<string>();
  eachBlock(blocks, (b) => {
    if (b.kind === 'figure' && b.file) out.add(b.file);
  });
  return out;
}

/**
 * How each passage is cited: the source of each made a reference first,
 * each source once. The references cited are given with it.
 */
async function citationsOf(
  notebook: SnippetTree,
  passages: Set<string>,
): Promise<{ cite: CiteOf; cited: string[] }> {
  const sources = new Map<string, Source>();
  for (const id of passages) {
    const source = notebook.passages.get(id)?.source;
    const found = source ? notebook.sources.get(source) : undefined;
    if (found) sources.set(found.id, found);
  }
  const references = new Map<string, string>();
  for (const source of sources.values()) {
    const reference = await referenceOf(notebook, source);
    if (reference) references.set(source.id, reference);
  }
  const items = new Map<string, CiteItem>();
  for (const id of passages) {
    const source = notebook.passages.get(id)?.source;
    const reference = source ? references.get(source) : undefined;
    if (!source || !reference) continue;
    const s = sources.get(source);
    items.set(id, {
      id: reference,
      ...(s?.sort === 'reference' && s.locator ? { locator: s.locator } : {}),
      ...(s?.sort === 'reference' && s.label ? { label: s.label } : {}),
    });
  }
  return {
    cite: (passage) => items.get(passage) ?? null,
    cited: [...new Set(references.values())],
  };
}

/**
 * Puts the pictures the notebook holds among the library's files, with
 * where they came from. Gives those that could not be, which are said.
 */
async function picturesToLibrary(notebook: SnippetTree, hashes: Set<string>): Promise<Set<string>> {
  const failed = new Set<string>();
  let moved = false;
  for (const hash of hashes) {
    const held = notebook.files.get(hash);
    if (!held) continue;
    const source = held.source ? (notebook.sources.get(held.source) ?? null) : null;
    try {
      await notebookToLibrary(hash, originOf(source));
      moved = true;
    } catch (error) {
      failed.add(hash);
      notifyError(t('notebook-pane-picture-not-moved', { name: held.name }), error);
    }
  }
  if (moved) void files.reload();
  return failed;
}

/**
 * Puts the pictures the blocks show that the notebook alone holds among the
 * library's files, with where they came from (as a text takes them, and a
 * map). Gives those that could not be, which are said, and whose figures
 * are to be left out.
 */
export function picturesIntoLibrary(notebook: SnippetTree, blocks: Block[]): Promise<Set<string>> {
  return picturesToLibrary(
    notebook,
    new Set([...picturesIn(blocks)].filter((h) => heldAlone(notebook, h))),
  );
}

/** The blocks of a snippet as they go out of it: what its pieces hold, files that are no pictures left out. */
export function blocksOfSnippet(snippet: SnippetRecord): Block[] {
  return snippet.pieces.flatMap((p) => (p.kind === 'file' ? [] : p.blocks));
}

/** The blocks without the figures of these pictures. */
export function withoutPictures(blocks: Block[], hashes: Set<string>): Block[] {
  if (!hashes.size) return blocks;
  return blocks.flatMap((b): Block[] => {
    if (b.kind === 'figure') return hashes.has(b.file) ? [] : [b];
    if (b.kind === 'row') return [{ ...b, items: withoutPictures(b.items, hashes) }];
    return [b];
  });
}

// =====================================================================
// What arrives
// =====================================================================

/** What arrives in a text of a project, with what is to be told of it. */
export interface Arrival {
  blocks: Block[];
  /** Words going into the paragraph where they are put. */
  inline: boolean;
  /** For each snippet something came from, and each stack it lay in that was dragged, what of it arrived. */
  snippets: Map<string, Set<Became>>;
  /** The references cited, which the project keeps a copy of. */
  cited: string[];
  /** Whether files that are no pictures were left out. */
  leftOut: boolean;
}

/** Blocks that came from snippets, and which snippets each kind that arrives of them came from. */
interface Part {
  blocks: Block[];
  whose: (
    became: Set<Became>,
    passages: Set<string>,
    pictures: Set<string>,
  ) => Map<string, Set<Became>>;
}

/** Adds what arrived of each snippet to what is known of what arrived. */
function addWhat(into: Map<string, Set<Became>>, from: Map<string, Set<Became>>) {
  for (const [id, became] of from) {
    const known = into.get(id);
    if (known) for (const kind of became) known.add(kind);
    else into.set(id, new Set(became));
  }
}

/**
 * Makes what arrives of blocks that came from snippets, part by part: the
 * sources made references, the pictures of all of them put among the
 * library's files at once, the blocks converted.
 */
async function arrival(
  notebook: SnippetTree,
  parts: Part[],
  inline: boolean,
  leftOut: boolean,
  quoted: SnippetRecord | null = null,
): Promise<Arrival> {
  const all = parts.flatMap((p) => p.blocks);
  const passages = passagesIn(all);
  const held = new Set([...picturesIn(all)].filter((h) => heldAlone(notebook, h)));
  // Put in as a quotation: of a note that holds passages, as the old conversion had it; else of the snippet's sources.
  let made: { convert: (blocks: Block[]) => Converted; cited: string[] };
  if (quoted && passages.size) {
    const { cite, cited } = await citationsOf(notebook, passages);
    made = { convert: (b) => convertBlocks(b, cite, inline), cited };
  } else if (quoted) {
    const { items, cited } = await citationOfSources(notebook, quoted);
    made = { convert: (b) => quotedBlocks(b, items), cited };
  } else made = { convert: plainBlocks, cited: [] };
  const failed = await picturesToLibrary(notebook, held);
  const blocks: Block[] = [];
  const snippets = new Map<string, Set<Became>>();
  let quotation = false;
  for (const part of parts) {
    const converted = made.convert(withoutPictures(part.blocks, failed));
    for (const b of converted.blocks) blocks.push(b);
    if (converted.became.has('quotation')) quotation = true;
    const pictures = new Set(
      [...picturesIn(part.blocks)].filter((h) => held.has(h) && !failed.has(h)),
    );
    addWhat(snippets, part.whose(converted.became, passagesIn(part.blocks), pictures));
  }
  return { blocks, inline: inline && !quotation, snippets, cited: made.cited, leftOut };
}

/** How a snippet is put into a text: as text, or as a quotation of its sources. */
export type PutAs = 'text' | 'quotation';

/**
 * The snippets of what is dragged, in the order they go into a text: a
 * snippet itself, a stack its snippets and then the stacks in it, the same
 * way down; each once. With each stack read, the snippets in it at every
 * depth.
 */
export function snippetsIn(
  notebook: SnippetTree,
  ids: readonly string[],
): { snippets: SnippetRecord[]; stacks: Map<string, string[]> } {
  const snippets: SnippetRecord[] = [];
  const stacks = new Map<string, string[]>();
  const seen = new Set<string>();
  const read = (id: string, within: string[][]) => {
    if (seen.has(id)) return;
    seen.add(id);
    const snippet = notebook.snippet(id);
    if (snippet) {
      snippets.push(snippet);
      for (const list of within) list.push(id);
      return;
    }
    const stack = notebook.stacks.get(id);
    if (!stack) return;
    const held: string[] = [];
    stacks.set(id, held);
    const down = [...within, held];
    for (const s of stack.snippets) read(s, down);
    for (const s of stack.stacks) read(s, down);
  };
  for (const id of ids) read(id, []);
  return { snippets, stacks };
}

/**
 * What arrives of snippets and stacks dragged or put in, in their order: a
 * stack its snippets one after another. As text, or of one text snippet put
 * in as a quotation.
 */
export async function arrivalOf(
  notebook: SnippetTree,
  ids: readonly string[],
  as: PutAs = 'text',
): Promise<Arrival | null> {
  const { snippets, stacks } = snippetsIn(notebook, ids);
  if (!snippets.length) return null;
  const pieces = snippets.flatMap((s) => s.pieces);
  const shown = pieces.flatMap((p) => (p.kind === 'file' ? [] : [p]));
  const one = snippets.length === 1 ? blocksOfSnippet(snippets[0]) : [];
  // Words of one paragraph of one snippet go in where they are put.
  const inline =
    shown.length === 1 &&
    shown[0].kind === 'own' &&
    one.length === 1 &&
    one[0].kind === 'paragraph';
  const parts = snippets.map((snippet): Part => ({
    blocks: blocksOfSnippet(snippet),
    whose: (became) => new Map(became.size ? [[snippet.id, became]] : []),
  }));
  const what = await arrival(
    notebook,
    parts,
    inline,
    shown.length < pieces.length,
    as === 'quotation' && snippets.length === 1 ? snippets[0] : null,
  );
  // A stack says that what it held arrived.
  for (const [stack, held] of stacks) {
    const became = new Set<Became>();
    for (const id of held) for (const kind of what.snippets.get(id) ?? []) became.add(kind);
    if (became.size) what.snippets.set(stack, became);
  }
  return what;
}

/** Whether what is pasted came from a snippet: words taken, a file, or a picture the notebook holds. */
export function holdsWhatSnippetsHold(slice: Slice, notebook: SnippetTree | null): boolean {
  let found = false;
  slice.content.descendants((node) => {
    if (found) return false;
    if (node.isText) found = node.marks.some((m) => m.type.name === 'taken');
    else if (node.type.name === 'file') found = true;
    else if (node.type.name === 'figure')
      found = !!notebook && heldAlone(notebook, node.attrs.file);
    return !found;
  });
  return found;
}

/** The snippets whose texts hold the passages or the pictures, each with what of it arrived: a passage as text, or as a quotation. */
function snippetsHolding(
  notebook: SnippetTree,
  passages: Set<string>,
  pictures: Set<string>,
  passage: Became,
): Map<string, Set<Became>> {
  const out = new Map<string, Set<Became>>();
  for (const snippet of notebook.snippets.values()) {
    const became = new Set<Became>();
    for (const met of metOf(snippet.pieces)) {
      if ('passage' in met && passages.has(met.passage)) became.add(passage);
      if ('hash' in met && pictures.has(met.hash)) became.add('figure');
    }
    if (became.size) out.set(snippet.id, became);
  }
  return out;
}

/**
 * What arrives of what was copied in a snippet and is pasted. A part of one
 * paragraph goes in where it is pasted; anything more stands as paragraphs
 * of its own.
 */
export async function arrivalOfSlice(notebook: SnippetTree, slice: Slice): Promise<Arrival | null> {
  let leftOut = false;
  const kept: Node[] = [];
  slice.content.forEach((node) => {
    if (node.type.name === 'file') leftOut = true;
    else kept.push(node);
  });
  const schema = slice.content.firstChild?.type.schema;
  const content = Fragment.from(kept);
  const blocks = schema && content.size ? copiedBlocks(new Slice(content, 0, 0), schema) : null;
  const one = kept.length === 1 && kept[0].type.name === 'paragraph';
  const inline = (one && slice.openStart > 0 && slice.openEnd > 0) || !!kept[0]?.isInline;
  return arrival(
    notebook,
    [
      {
        blocks: blocks ?? [],
        whose: (became, passages, pictures) =>
          snippetsHolding(
            notebook,
            passages,
            pictures,
            became.has('quotation') ? 'quotation' : 'text',
          ),
      },
    ],
    inline,
    leftOut,
  );
}

// =====================================================================
// Putting it in
// =====================================================================

/** Blocks as an editor holds them. */
export function nodesOf(blocks: Block[], schema: Schema): Fragment {
  const held = new Y.Doc().getXmlFragment('arriving');
  held.insert(0, blockElements(blocks));
  return yXmlFragmentToProseMirrorFragment(held, schema);
}

/** What arrives as a slice, to be put where the cursor is, as a paste. */
export function sliceOf(arrived: Arrival, schema: Schema): Slice {
  const content = nodesOf(arrived.blocks, schema);
  return arrived.inline && content.childCount === 1 && content.firstChild!.isTextblock
    ? new Slice(content, 1, 1)
    : new Slice(content, 0, 0);
}

/**
 * Puts what arrives into a text being written: words of one paragraph
 * where they are put, within the paragraph; anything else as paragraphs of
 * its own at the nearest place blocks can stand. One step of undo.
 */
export function putInto(project: Project, view: EditorView, at: number | null, arrived: Arrival) {
  if (view.isDestroyed) return false;
  const slice = sliceOf(arrived, view.state.schema);
  if (!slice.content.size) return false;
  const { state } = view;
  const pos = Math.min(at ?? state.selection.from, state.doc.content.size);
  const tr = state.tr;
  if (slice.openStart && state.doc.resolve(pos).parent.inlineContent) tr.replace(pos, pos, slice);
  else {
    const closed = new Slice(slice.content, 0, 0);
    const point = dropPoint(state.doc, pos, closed) ?? state.doc.content.size;
    tr.replace(point, point, closed);
  }
  project.checkpoint();
  view.dispatch(tr.scrollIntoView());
  project.checkpoint();
  view.focus();
  return true;
}

/** The project's id, as the window has it open. */
export function idOf(project: Project): string | undefined {
  return openProjects.all().find((o) => o.project === project)?.id;
}

/** What follows what arrived: the references kept by the project, and the snippets and stacks told where they went. */
function arrived(notebook: SnippetTree, project: Project, element: string | null, what: Arrival) {
  for (const id of what.cited) if (!project.refs.has(id)) void keepReference(project, id);
  const id = idOf(project);
  for (const [snippet, became] of what.snippets)
    for (const kind of became)
      notebook.went(snippet, {
        what: kind,
        ...(id ? { project: id } : {}),
        ...(project.name ? { name: project.name } : {}),
        ...(element ? { element } : {}),
      });
}

/** Says that nothing arrived, where a file was all there was. */
function sayNothing(what: Arrival) {
  if (what.leftOut) notify(t('notebook-pane-file-not-into-text'));
}

/** The element whose text an editor holds, where it is a project's. */
export function elementOf(project: Project, view: EditorView): string | null {
  const given = hooksOf.get(view)?.element;
  if (given) return given;
  const type = (ySyncPluginKey.getState(view.state) as { type?: unknown } | undefined)?.type;
  return type instanceof Y.XmlFragment ? project.ownerOf(type) : null;
}

/**
 * Snippets and stacks dropped on a text being written, in their order, or a
 * snippet put in from the menu where the cursor is: as text, or of one text
 * snippet as a quotation. One step of undo.
 */
export async function snippetsIntoText(
  project: Project,
  view: EditorView,
  at: number | null,
  ids: readonly string[],
  as: PutAs = 'text',
) {
  try {
    const notebook = await theSnippets.open();
    const what = await arrivalOf(notebook, ids, as);
    if (!what) return;
    if (!what.blocks.length || !putInto(project, view, at, what)) {
      sayNothing(what);
      return;
    }
    arrived(notebook, project, elementOf(project, view), what);
  } catch (error) {
    notifyError(t('notebook-pane-not-into-text'), error);
  }
}

/** The editor that has the focus, and the element whose text it holds. */
function focusedText(project: Project): { view: EditorView; element: string | null } | null {
  const dom = document.activeElement?.closest('.ProseMirror');
  const view = dom ? viewsByDom.get(dom) : undefined;
  return view ? { view, element: elementOf(project, view) } : null;
}

/**
 * What a text of a project makes of what is pasted into it: nothing of a
 * paste that holds nothing from a snippet, which goes in as it is; else the
 * slice converted, when the sources have been made references.
 */
export function receivedFromSnippets(project: Project, slice: Slice): Promise<Slice> | null {
  if (!holdsWhatSnippetsHold(slice, theSnippets.current)) return null;
  const into = focusedText(project);
  return (async () => {
    const notebook = await theSnippets.open();
    const what = await arrivalOfSlice(notebook, slice);
    if (!what) return slice;
    const schema = slice.content.firstChild?.type.schema ?? into?.view.state.schema;
    if (!schema) return slice;
    const made = sliceOf(what, schema);
    if (!made.content.size) sayNothing(what);
    else arrived(notebook, project, into?.element ?? null, what);
    return made;
  })();
}
