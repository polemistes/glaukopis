/**
 * What the writer wrote in a document, read alike from the shapes of earlier versions and from those of this one: so that a
 * document that was brought forward can be held against what it was. Beside the words there stands what is among them, as a
 * citation, an image or an inline number, so that none of it is lost either.
 *
 * What the program prints by itself is none of it: the number of a caption with the word before it, and the numbers of
 * lines, but those that were typed where a stretch had no others. An empty paragraph says nothing.
 */

import * as Y from 'yjs';
import { CAPTION_NUMBER, captionSide, type BasedKind } from '../families';
import type { Part } from '../made-alike';
import { bodySchema, titleSchema } from '../schema';
import { readBasedKinds } from '../text';

type Holder = Y.XmlFragment | Y.XmlElement;

/** What stands in each text of a document, paragraph by paragraph, by the ids of the elements. */
export type Words = Map<string, { title: string[]; body: string[] }>;

const partsOf = (holder: Holder): Part[] =>
  (holder.toArray() as unknown[]).filter(
    (part): part is Part => part instanceof Y.XmlElement || part instanceof Y.XmlText,
  );

const said = (of: Y.XmlElement, name: string): unknown => of.getAttribute(name);
const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** The parts that hold a line of words; each of the others is a thing, or holds others. */
const LINES = new Set(['paragraph', 'title', 'verse_line', 'script', 'table_caption']);

/** What is known where words stand. */
interface Where {
  note?: boolean;
  /** In a caption, where the program puts a number. */
  caption?: boolean;
  /** In a paragraph that had no numbers but those that were typed at its lines. */
  given?: boolean;
}

function lineOf(holder: Holder, where: Where): string {
  let out = '';
  const parts = partsOf(holder);
  parts.forEach((part, n) => {
    if (part instanceof Y.XmlText) {
      const isCount = (of: Part | undefined) =>
        of instanceof Y.XmlElement && of.nodeName === 'field' && said(of, 'says') === 'count';
      for (const run of part.toDelta() as { insert: unknown; attributes?: { kind?: unknown } }[]) {
        if (typeof run.insert !== 'string') continue;
        const kind = (run.attributes?.kind as { name?: unknown } | undefined)?.name;
        if (where.caption && kind === CAPTION_NUMBER) continue;
        out += run.insert;
      }
      // The brackets about the number of an equation, which are its whole caption.
      if (where.caption && out === '(' && isCount(parts[n + 1])) out = '';
      if (where.caption && out === ')' && isCount(parts[n - 1])) out = '';
    } else out += thingIn(part, where);
  });
  return where.caption ? out.trim() : out;
}

/** What stands among words and is none. */
function thingIn(part: Y.XmlElement, where: Where): string {
  switch (part.nodeName) {
    case 'hard_break':
      return '\n';
    case 'footnote':
      return `[${lineOf(part, { note: true })}]`;
    case 'math':
      return `{math ${trimmed(said(part, 'tex'))}}`;
    case 'citation':
      return `{citation ${JSON.stringify(said(part, 'items') ?? [])}}`;
    case 'crossref':
      return `{to ${trimmed(said(part, 'target'))}}`;
    case 'refmark': {
      const label = trimmed(said(part, 'label'));
      // In a note it is words now.
      return where.note || !label ? label : `{number ${label}}`;
    }
    case 'place':
      return `{number ${trimmed((said(part, 'said') as { number?: unknown } | undefined)?.number)}}`;
    case 'field':
      return where.caption && said(part, 'says') === 'count'
        ? ''
        : `{${trimmed(said(part, 'says'))}}`;
    case 'linemark': {
      const [margin, number] = [trimmed(said(part, 'margin')), trimmed(said(part, 'number'))];
      return (margin && `{beside ${margin}}`) + (where.given && number ? `{number ${number}}` : '');
    }
    default:
      return lineOf(part, where);
  }
}

/** What is told of a thing that stands by itself: enough to find it again. */
const THINGS: Readonly<Record<string, string>> = {
  figure: 'file',
  tabular: 'id',
  equation: 'tex',
  file: 'hash',
};

function* linesIn(holder: Holder, own: readonly BasedKind[]): Generator<string> {
  for (const part of partsOf(holder)) {
    if (part instanceof Y.XmlText) {
      yield part
        .toDelta()
        .map((run: { insert: unknown }) => String(run.insert))
        .join('');
      continue;
    }
    const { nodeName } = part;
    const thing = THINGS[nodeName];
    if (nodeName === 'pagebreak') yield '{break}';
    else if (nodeName === 'tabular') {
      // Its caption stood in it, before the table.
      for (const inner of partsOf(part))
        if (inner instanceof Y.XmlElement && inner.nodeName === 'table_caption')
          yield lineOf(inner, { caption: true });
      yield `{tabular ${trimmed(said(part, thing))}}`;
      for (const inner of partsOf(part))
        if (inner instanceof Y.XmlElement && inner.nodeName !== 'table_caption')
          yield* linesIn(inner, own);
    } else if (thing) {
      yield `{${nodeName} ${trimmed(said(part, thing))}}`;
      // The caption of an image stood in it.
      yield lineOf(part, { caption: true });
    } else if (LINES.has(nodeName) || isPassage(part)) {
      // Words beside a line stood on the paragraph itself for some hours, before a line had a mark.
      const margin = trimmed(said(part, 'margin'));
      yield (margin && `{beside ${margin}}`) +
        lineOf(part, {
          caption: captionSide(trimmed(said(part, 'kind')), own) !== null,
          given: said(part, 'numbering') === 'given',
        });
    } else yield* linesIn(part, own);
  }
}

/** Whether it is a passage that holds words, and no paragraphs. */
const isPassage = (part: Y.XmlElement): boolean =>
  part.nodeName === 'passage' &&
  !partsOf(part).some((one) => one instanceof Y.XmlElement && one.nodeName === 'paragraph');

const nodesOf = (doc: Y.Doc) =>
  [...doc.getMap<unknown>('nodes')].filter(
    (one): one is [string, Y.Map<unknown>] => one[1] instanceof Y.Map,
  );

/** What stands in every text of a document. */
export function wordsOf(doc: Y.Doc): Words {
  const own = readBasedKinds(doc.getMap('passageKinds'));
  const read = (text: unknown) =>
    text instanceof Y.XmlFragment ? [...linesIn(text, own)].filter((line) => line.trim()) : [];
  return new Map(
    nodesOf(doc).map(([id, n]) => [id, { title: read(n.get('title')), body: read(n.get('body')) }]),
  );
}

/**
 * The first element of which something is no longer as it was read before; nothing where all is there. An element that had
 * no name may have been given one, and there may be more elements.
 */
export function changedSince(doc: Y.Doc, before: Words): string | null {
  const now = wordsOf(doc);
  const same = (a: readonly string[], b: readonly string[] = []) =>
    a.length === b.length && a.every((line, n) => line === b[n]);
  for (const [id, { title, body }] of before) {
    const is = now.get(id);
    if (!is || !same(body, is.body) || (title.length && !same(title, is.title))) return id;
  }
  return null;
}

/**
 * The first element in which something with words in it stands that an editor of this version cannot show: it would be taken
 * out of the document for everyone, as the binding of the editor does with what its schema does not know (`form.ts`).
 */
export function notShown(doc: Y.Doc): string | null {
  for (const [id, n] of nodesOf(doc))
    for (const [name, schema] of [
      ['title', titleSchema],
      ['body', bodySchema],
    ] as const) {
      const text = n.get(name);
      if (!(text instanceof Y.XmlFragment)) continue;
      for (const part of partsOf(text))
        if (
          !isShown(part, schema) &&
          [...linesIn({ toArray: () => [part] } as never, [])].some((l) => l.trim())
        )
          return id;
    }
  return null;
}

type Schema = typeof bodySchema;

function isShown(part: Part, schema: Schema): boolean {
  try {
    nodesFor(part, schema);
    return true;
  } catch {
    return false;
  }
}

function nodesFor(part: Part, schema: Schema): ReturnType<Schema['node']>[] {
  if (part instanceof Y.XmlText)
    return (part.toDelta() as { insert: string; attributes?: Record<string, unknown> }[]).map(
      (run) =>
        schema.text(
          run.insert,
          Object.entries(run.attributes ?? {}).map(([name, value]) =>
            schema.mark(name.replace(/--[a-zA-Z0-9+/=]{8}$/, ''), value as Record<string, unknown>),
          ),
        ),
    );
  const inner = partsOf(part).flatMap((one) => nodesFor(one, schema));
  return [schema.node(part.nodeName, part.getAttributes(), inner)];
}
