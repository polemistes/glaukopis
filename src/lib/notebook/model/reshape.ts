/**
 * The rule of reading that brings a note of the old shape to a snippet of
 * the new (`docs/plans/snippets-and-stacks.md`, stage 3, *The rule of
 * reading*). A note of the old shape is a sheet of anything: its text holds
 * the writer's own words, passages taken in, figures and files, read as
 * pieces (`pieces.ts`). A snippet of the new shape is one thing, a text or an
 * image, and says which (`kind`); a map of `notes` without a kind is a note
 * of the old shape.
 *
 * What a note becomes:
 *
 * - **Its files** that are no pictures are no part of it: each goes to the
 *   document's `toFiles`, to be put in Files by a computer, and its block goes.
 * - **One kind** (text alone, the writer's own words or passages; or one
 *   figure and nothing else): the same map, with its id, becomes a snippet of
 *   that kind. A text keeps its text with the mark `taken` taken off its
 *   words, has the sources of its passages in the order met, and, where it
 *   was one passage and nothing else, the passage's first reading. A figure
 *   becomes an image snippet of its picture with the file's source, and what
 *   was said under it goes to what is known of it (`about.caption`).
 * - **Several** (figures and text, or more than one figure): a stack with the
 *   note's id, where the note lay, holding a snippet for each in its order,
 *   with the ids `<note id>-1`, `<note id>-2`, …; the note's map goes. Its
 *   links, which name its id, end at the stack.
 * - **Nothing left** (a note that held only files): its map goes.
 * - **A note without a name** is named by when it was collected; one that
 *   says no such time, by the earliest time known of anything of it, and
 *   left unnamed where nothing of it says one.
 *
 * Everything made is worked out from the note alone, its ids among it, so
 * that two devices that do it apart make the same things, and they come
 * together as one. Nothing here starts a change: `reshapeNotes` is called
 * within one, which the notebook makes (`notebook.svelte.ts`).
 */

import { generateNKeysBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import { str } from '$lib/project/model/origins';
import { inlineText } from '$lib/project/model/text';
import { copyUntaken, unmarkAll } from './marks';
import { nameFor } from '$lib/project/model/names';
import { metOf, piecesOf } from './pieces';
import type { Piece, SnippetImage, ToFile } from './types';

/** The parts of the document the rule reads and writes. */
export interface Parts {
  snippets: Y.Map<Y.Map<unknown>>;
  stacks: Y.Map<Y.Map<unknown>>;
  passages: Y.Map<unknown>;
  files: Y.Map<unknown>;
  toFiles: Y.Map<unknown>;
}

/** Whether a part of `notes` is a note of the old shape: a map that says no kind. */
export function isOldShape(value: unknown): value is Y.Map<unknown> {
  return value instanceof Y.Map && !value.has('kind');
}

/** The ids of the notes of the old shape in the document, in the order of their ids. */
export function oldNotes(snippets: Y.Map<Y.Map<unknown>>): string[] {
  const ids: string[] = [];
  for (const [id, value] of snippets) if (isOldShape(value)) ids.push(id);
  return ids.sort();
}

/** A figure of a note, as its piece. */
type FigurePiece = Extract<Piece, { kind: 'figure' }>;

/** What a snippet made of a note is: a text of the parts of the note's text from `from` to `to`, or an image. */
type Unit =
  | { kind: 'text'; from: number; to: number; pieces: Piece[] }
  | { kind: 'image'; piece: FigurePiece };

/** A snippet of a stack a note of several things becomes. */
export interface MadeSnippet {
  id: string;
  name: string;
  kind: 'text' | 'image';
  /** Of a text, the parts of the note's text it is made of, `[from, to)`, its files left out. */
  from?: number;
  to?: number;
  image?: SnippetImage;
  sources: string[];
  first?: string;
  caption?: string;
}

/** What a note of the old shape becomes. */
export type Reshaping =
  | {
      id: string;
      as: 'text';
      /** The name it is given, where it had none. */
      name: string | null;
      sources: string[];
      first: string | null;
      /** The places at the top of its text of the files that go from it. */
      drop: number[];
      toFiles: ToFile[];
    }
  | {
      id: string;
      as: 'image';
      name: string | null;
      image: SnippetImage;
      sources: string[];
      caption: string | null;
      toFiles: ToFile[];
    }
  | { id: string; as: 'stack'; name: string; snippets: MadeSnippet[]; toFiles: ToFile[] }
  | { id: string; as: 'gone'; toFiles: ToFile[] };

/** A plain record as it is read from the document. */
function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

/** The sources of what pieces hold, the passages' and the pictures', in the order met, each once; none for what has none. */
function sourcesOf(pieces: Piece[], parts: Parts): string[] {
  const out: string[] = [];
  for (const met of metOf(pieces)) {
    const source =
      'passage' in met
        ? str(record(parts.passages.get(met.passage))?.source)
        : str(record(parts.files.get(met.hash))?.source);
    if (source && !out.includes(source)) out.push(source);
  }
  return out;
}

/** The passages whose words pieces hold. */
function passagesIn(pieces: Piece[]): Set<string> {
  const out = new Set<string>();
  for (const met of metOf(pieces)) if ('passage' in met) out.add(met.passage);
  return out;
}

/**
 * The first reading of a text made of a note: where it is one passage and
 * nothing else, and no other part of the note holds words of that passage,
 * how the passage read when it was taken. None otherwise.
 */
function firstOf(unit: Unit, units: Unit[], parts: Parts): string | null {
  if (unit.kind !== 'text' || unit.pieces.length !== 1) return null;
  const piece = unit.pieces[0];
  if (piece.kind !== 'passage') return null;
  const elsewhere = units.some(
    (other) =>
      other !== unit && other.kind === 'text' && passagesIn(other.pieces).has(piece.passage),
  );
  if (elsewhere) return null;
  const text = str(record(parts.passages.get(piece.passage))?.text);
  return text || null;
}

/** The image a figure shows, with what the writer said it shows where they said anything. */
function imageOfFigure(piece: FigurePiece): SnippetImage {
  const block = piece.blocks[0];
  const alt = block?.kind === 'figure' ? block.alt.trim() : '';
  return {
    hash: piece.hash,
    extension: piece.extension,
    name: piece.name,
    ...(alt ? { alt } : {}),
  };
}

/** What was said under a figure, as plain words; none where nothing was. */
function captionOf(piece: FigurePiece): string | null {
  const block = piece.blocks[0];
  if (block?.kind !== 'figure') return null;
  const words = inlineText(block.caption).replace(/\s+/g, ' ').trim();
  return words || null;
}

/** The source of the file a figure shows, as a list. */
function figureSources(piece: FigurePiece, parts: Parts): string[] {
  const source = str(record(parts.files.get(piece.hash))?.source);
  return source ? [source] : [];
}

/** Whether a time as the document keeps it is one. */
const isTime = (value: unknown): value is string =>
  typeof value === 'string' && !!value && !Number.isNaN(new Date(value).getTime());

/**
 * The time a note is named by where it has no name: when it was collected;
 * where it says none, the earliest time known of anything of it (what became
 * of it, when its passages and its files were taken), which is the same on
 * every device; none where nothing of it says a time.
 */
function timeOf(note: Y.Map<unknown>, pieces: Piece[], parts: Parts): string {
  const made = note.get('made');
  if (isTime(made)) return made;
  const times: string[] = [];
  const went = note.get('went');
  if (went instanceof Y.Array)
    for (const w of went.toArray() as unknown[]) {
      const when = record(w)?.when;
      if (isTime(when)) times.push(when);
    }
  for (const met of metOf(pieces)) {
    const taken =
      'passage' in met
        ? record(parts.passages.get(met.passage))?.taken
        : record(parts.files.get(met.hash))?.taken;
    if (isTime(taken)) times.push(taken);
  }
  if (!times.length) return '';
  return times.reduce((a, b) => (new Date(b).getTime() < new Date(a).getTime() ? b : a));
}

/** What a note of the old shape becomes, read from it and from what the document says of its passages and files. Nothing is changed. */
export function reshapingOf(id: string, note: Y.Map<unknown>, parts: Parts): Reshaping {
  const body = note.get('body');
  const pieces = piecesOf(body instanceof Y.XmlFragment ? body : null);

  const toFiles: ToFile[] = [];
  const drop: number[] = [];
  const units: Unit[] = [];
  for (const piece of pieces) {
    if (piece.kind === 'file') {
      drop.push(piece.from);
      if (piece.hash && !toFiles.some((f) => f.hash === piece.hash)) {
        const source = str(record(parts.files.get(piece.hash))?.source);
        toFiles.push({
          hash: piece.hash,
          name: piece.name,
          extension: piece.extension,
          source: source || null,
        });
      }
      continue;
    }
    if (piece.kind === 'figure') {
      units.push({ kind: 'image', piece });
      continue;
    }
    // The writer's own words and passages that stand together, files apart, are one text.
    const last = units.at(-1);
    if (last?.kind === 'text') {
      last.to = piece.to;
      last.pieces.push(piece);
    } else units.push({ kind: 'text', from: piece.from, to: piece.to, pieces: [piece] });
  }

  const given = str(note.get('name')).trim();
  const base = given || nameFor(timeOf(note, pieces, parts));
  const name = given ? null : base || null;

  if (!units.length)
    // A note that held only files is gone; one that held nothing is an empty text.
    return toFiles.length
      ? { id, as: 'gone', toFiles }
      : { id, as: 'text', name, sources: [], first: null, drop, toFiles };

  if (units.length === 1) {
    const [unit] = units;
    if (unit.kind === 'text')
      return {
        id,
        as: 'text',
        name,
        sources: sourcesOf(unit.pieces, parts),
        first: firstOf(unit, units, parts),
        drop,
        toFiles,
      };
    return {
      id,
      as: 'image',
      name,
      image: imageOfFigure(unit.piece),
      sources: figureSources(unit.piece, parts),
      caption: captionOf(unit.piece),
      toFiles,
    };
  }

  const snippets = units.map((unit, i): MadeSnippet => {
    const made = { id: `${id}-${i + 1}`, name: base ? `${base} ${i + 1}` : '' };
    if (unit.kind === 'image') {
      const caption = captionOf(unit.piece);
      return {
        ...made,
        kind: 'image',
        image: imageOfFigure(unit.piece),
        sources: figureSources(unit.piece, parts),
        ...(caption ? { caption } : {}),
      };
    }
    const first = firstOf(unit, units, parts);
    return {
      ...made,
      kind: 'text',
      from: unit.from,
      to: unit.to,
      sources: sourcesOf(unit.pieces, parts),
      ...(first ? { first } : {}),
    };
  });
  return { id, as: 'stack', name: base, snippets, toFiles };
}

/** A paragraph to write in, as the editor makes an empty one. */
function emptyParagraph(): Y.XmlElement {
  const el = new Y.XmlElement('paragraph');
  el.setAttribute('kind', 'text');
  el.setAttribute('indent', 0 as unknown as string);
  el.insert(0, [new Y.XmlText()]);
  return el;
}

/** The parts of a text from `from` to `to`, its files left out, as copies without the mark `taken`. */
function copiesOf(body: Y.XmlFragment, from: number, to: number): (Y.XmlElement | Y.XmlText)[] {
  return body
    .slice(from, to)
    .flatMap((child): (Y.XmlElement | Y.XmlText)[] =>
      child instanceof Y.XmlElement
        ? child.nodeName === 'file'
          ? []
          : [copyUntaken(child)]
        : child instanceof Y.XmlText
          ? [copyUntaken(child)]
          : [],
    );
}

/** A copy of a set of tags, as a snippet keeps them. */
function tagsCopied(value: unknown): Y.Map<boolean> {
  const tags = new Y.Map<boolean>();
  if (value instanceof Y.Map)
    for (const [tag, on] of value) if (on === true && tag) tags.set(tag, true);
  return tags;
}

/** A copy of what became of a note, every record as it is kept. */
function wentCopied(value: unknown): Y.Array<unknown> {
  const list = new Y.Array<unknown>();
  if (value instanceof Y.Array) {
    const kept = (value.toArray() as unknown[]).filter((w) => w && typeof w === 'object');
    if (kept.length) list.push(kept.map((w) => ({ ...(w as object) })));
  }
  return list;
}

/** Sets a key of a map to what another map has under it, where it has anything. */
function carry(to: Y.Map<unknown>, from: Y.Map<unknown>, key: string) {
  const value = from.get(key);
  if (value !== undefined && value !== null && value !== '')
    to.set(key, typeof value === 'object' ? { ...(value as object) } : value);
}

/** Brings one note of the old shape to the new, as `reshapingOf` reads it. Within a change. */
function apply(r: Reshaping, note: Y.Map<unknown>, parts: Parts) {
  for (const f of r.toFiles)
    if (!parts.toFiles.has(f.hash))
      parts.toFiles.set(f.hash, {
        name: f.name,
        extension: f.extension,
        ...(f.source ? { source: f.source } : {}),
      });

  switch (r.as) {
    case 'gone':
      parts.snippets.delete(r.id);
      return;

    case 'text': {
      const body = note.get('body');
      if (body instanceof Y.XmlFragment) {
        for (const at of [...r.drop].sort((a, b) => b - a)) body.delete(at, 1);
        unmarkAll(body);
        if (!body.length) body.insert(0, [emptyParagraph()]);
      } else {
        const made = new Y.XmlFragment();
        note.set('body', made);
        made.insert(0, [emptyParagraph()]);
      }
      note.set('kind', 'text');
      if (r.name) note.set('name', r.name);
      if (r.sources.length) note.set('sources', r.sources);
      if (r.first) note.set('first', r.first);
      return;
    }

    case 'image':
      note.delete('body');
      note.set('kind', 'image');
      note.set('image', { ...r.image });
      if (r.name) note.set('name', r.name);
      if (r.sources.length) note.set('sources', r.sources);
      if (r.caption) note.set('about', { caption: r.caption });
      return;

    case 'stack': {
      const body = note.get('body');
      if (!parts.stacks.has(r.id)) {
        const stack = new Y.Map<unknown>();
        if (r.name) stack.set('name', r.name);
        for (const key of ['made', 'box', 'at', 'width', 'in', 'order']) carry(stack, note, key);
        stack.set('went', wentCopied(note.get('went')));
        parts.stacks.set(r.id, stack);
      }
      const orders = generateNKeysBetween(null, null, r.snippets.length);
      r.snippets.forEach((made, i) => {
        // Made already, by an earlier reading of the same note: as it is now.
        if (parts.snippets.has(made.id)) return;
        const snippet = new Y.Map<unknown>();
        snippet.set('kind', made.kind);
        // Where nothing of the note says a time, unnamed, as the interface shows one without a name.
        if (made.name) snippet.set('name', made.name);
        carry(snippet, note, 'made');
        carry(snippet, note, 'box');
        snippet.set('tags', tagsCopied(note.get('tags')));
        if (note.get('seen') === false) snippet.set('seen', false);
        snippet.set('in', r.id);
        snippet.set('order', orders[i]);
        if (made.sources.length) snippet.set('sources', made.sources);
        if (made.first) snippet.set('first', made.first);
        if (made.image) snippet.set('image', { ...made.image });
        if (made.caption) snippet.set('about', { caption: made.caption });
        let text: Y.XmlFragment | null = null;
        if (made.kind === 'text') {
          text = new Y.XmlFragment();
          snippet.set('body', text);
        }
        parts.snippets.set(made.id, snippet);
        if (text) {
          const copies =
            body instanceof Y.XmlFragment ? copiesOf(body, made.from ?? 0, made.to ?? 0) : [];
          text.insert(0, copies.length ? copies : [emptyParagraph()]);
        }
      });
      parts.snippets.delete(r.id);
      return;
    }
  }
}

/**
 * Brings the notes given to the new shape, those that are still of the old;
 * gives the ids of those it brought. To be called within a change, of the
 * origin that is saved and not undone, after the form of the document has
 * been raised in a change of its own.
 */
export function reshapeNotes(ids: Iterable<string>, parts: Parts): string[] {
  const done: string[] = [];
  for (const id of ids) {
    const note = parts.snippets.get(id);
    if (!isOldShape(note)) continue;
    apply(reshapingOf(id, note, parts), note, parts);
    done.push(id);
  }
  return done;
}
