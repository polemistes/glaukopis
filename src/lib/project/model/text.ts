/**
 * Reading the text of elements straight from the project document, without an
 * editor. The shape is that of `project/model/schema.ts`, as y-prosemirror stores it:
 * nodes are XML elements named after their type, text is XML text whose
 * formatting attributes are the marks.
 *
 * A text is paragraphs, each of a kind and with the settings of the stretch
 * it stands in, holding lines parted by line breaks, with a line mark at the
 * start of a line where the writer said something of it; page and column
 * breaks; and what is not text: figures, formulas, tables, rows and texts
 * side by side. Old shapes are not read well, only without
 * falling over: a `passage` is read as the paragraphs it holds, standing
 * where it stands, and the number and the margin an old paragraph kept
 * become a line mark at its start. A note within a note, which no editor makes, is read as its words
 * (`notesInBrackets`). Nothing here reads the words of the interface: it runs in the thread of the search as well.
 */

import * as Y from 'yjs';
import { figureWidth, flow, pointingOf, saysOf, stand, tableWidth } from './schema';
import type { CiteItem } from '$lib/api/text';
import { numberingsTurnedIn, numberSaidIn, numbersSaidIn, saysSame } from './numberings-read';
import { hasSign, isDraft, isOfWords, ordinaryIn, ordinaryKind, type BasedKind } from './families';
import { asksOf, joinedOutline, outlineOf } from './outline';
import type {
  InlineField,
  InlineText,
  InlineLineMark,
  Inline,
  ParagraphBlock,
  BreakBlock,
  Block,
  TableCell,
} from '$lib/api/text';

/**
 * Something that stands in a text and may have a number in the
 * document: a figure, an equation, a count. Kept with each element, in the order
 * they stand in, so that they can be numbered without reading the texts.
 */
export interface SetOff {
  kind: 'figure' | 'equation' | 'table' | 'count';
  id: string;
  /** What tells it from the others, in words: the formula of an equation, what comes after a count. Of a figure and a table nothing: that is their captions (`captions.ts`). */
  words: string;
  /** Of a count: the words before it in its paragraph. */
  before?: string;
  /** Of a figure: its picture. */
  file?: string;
  extension?: string;
  name?: string;
  /** Of a count: it stands in a draft note, and has no number. */
  draft?: true;
}

/** Words in a text that are made a target, which a cross-reference says the page of. */
export interface TargetWords {
  /** What a cross-reference names them by. */
  id: string;
  words: string;
  /** All of them stand in draft notes, and so on no page. */
  draft?: true;
}

/** A paragraph of a kind, the ordinary one where none is given, with what is said of it beyond its words. */
export function paragraph(
  content: Inline[],
  name = ordinaryKind(),
  more: Pick<ParagraphBlock, 'indent' | 'numberings' | 'new' | 'done' | 'short'> | number = 0,
): ParagraphBlock {
  const said = typeof more === 'number' ? { indent: more } : more;
  return {
    kind: 'paragraph',
    name,
    indent: said.indent ?? 0,
    ...(said.numberings ? { numberings: said.numberings } : {}),
    ...(said.new ? { new: true as const } : {}),
    ...(said.done ? { done: true as const } : {}),
    ...(said.short ? { short: said.short } : {}),
    content,
  };
}

/** A line mark that says what is given; nothing said, nothing written but the kind. */
export function linemark(said: Omit<InlineLineMark, 'kind'> = {}): InlineLineMark {
  return {
    kind: 'linemark',
    ...(said.number?.trim() ? { number: said.number.trim() } : {}),
    ...(said.margin?.trim() ? { margin: said.margin.trim() } : {}),
    ...(said.indent ? { indent: said.indent } : {}),
    ...(said.continues ? { continues: true as const } : {}),
    ...(said.numbers ? { numbers: said.numbers } : {}),
  };
}

/** Whether a line mark says anything. */
export const saysAnything = (m: InlineLineMark): boolean =>
  !!(m.number || m.margin || m.indent || m.continues || m.numbers);

/** A break of the page or of the column. */
export function pagebreak(what: BreakBlock['what'] = 'page'): BreakBlock {
  return { kind: 'break', what };
}

/** Steps of indentation as they are kept: none to eight. */
export function indentOf(value: unknown): number {
  return Math.max(0, Math.min(8, Math.round(Number(value)) || 0));
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/** Marks as they are kept, by the names the schema has: one that holds nothing as `true`. */
function marksOf(held: unknown): InlineText['marks'] {
  const marks: InlineText['marks'] = {};
  if (!held || typeof held !== 'object') return marks;
  for (const [name, value] of Object.entries(held)) {
    if (value == null || value === false) continue;
    marks[plainMark(name)] = typeof value === 'object' ? (value as Record<string, unknown>) : true;
  }
  return marks;
}

/** The marks that something in a line which is no words says it has; nothing where it says none. */
function marksSaid(thing: Y.XmlElement): { marks?: InlineText['marks'] } {
  const marks = marksOf(thing.getAttribute('marks') as unknown);
  return Object.keys(marks).length ? { marks } : {};
}

/** A field with what it says and no more; nothing where it says what no field does. */
export function field(said: {
  says: unknown;
  of?: unknown;
  written?: unknown;
  id?: unknown;
  marks?: unknown;
  before?: unknown;
  after?: unknown;
}): InlineField | null {
  const says = saysOf(said.says);
  if (!says) return null;
  const [of, written, id] = [text(said.of), text(said.written), text(said.id)];
  const [before, after] = [text(said.before), text(said.after)];
  const marks = marksOf(said.marks);
  return {
    kind: 'field',
    says,
    ...(of ? { of } : {}),
    ...(written ? { written } : {}),
    ...(id ? { id } : {}),
    ...(Object.keys(marks).length ? { marks } : {}),
    ...(before ? { before } : {}),
    ...(after ? { after } : {}),
  };
}

/**
 * The name of a mark as the schema has it. y-prosemirror keeps a mark that may
 * overlap itself under its name and eight signs after `--`; raised and lowered
 * text were once kept so.
 */
function plainMark(name: string): string {
  return /^(.*)--[a-zA-Z0-9+/=]{8}$/.exec(name)?.[1] ?? name;
}

/**
 * What a note holds, with the words of a note that stands in it in brackets there, as where text is copied: no note can stand
 * within another, but one may have come there. So every text is read, and written; what tells of a place in a note counts
 * the same (`spots.ts`, and the readers of the search).
 */
export function notesInBrackets(content: Inline[]): Inline[] {
  if (!content.some((i) => i.kind === 'footnote')) return content;
  const out: Inline[] = [];
  const put = (i: Inline) => {
    const last = out.at(-1);
    if (i.kind === 'text' && last?.kind === 'text' && saysSame(last.marks, i.marks))
      out[out.length - 1] = { ...last, text: last.text + i.text };
    else out.push(i);
  };
  const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });
  for (const i of content) {
    if (i.kind !== 'footnote') put(i);
    else if (i.content.length)
      [words(' ['), ...notesInBrackets(i.content), words(']')].forEach(put);
  }
  return out;
}

function inlinesOf(parent: Y.XmlElement | Y.XmlFragment): Inline[] {
  const out: Inline[] = [];
  for (const child of parent.toArray()) {
    if (child instanceof Y.XmlText) {
      for (const op of child.toDelta() as {
        insert: unknown;
        attributes?: Record<string, unknown>;
      }[]) {
        if (typeof op.insert !== 'string' || !op.insert) continue;
        out.push({ kind: 'text', text: op.insert, marks: marksOf(op.attributes) });
      }
    } else if (child instanceof Y.XmlElement) {
      switch (child.nodeName) {
        case 'citation': {
          const items = child.getAttribute('items') as unknown;
          out.push({
            kind: 'citation',
            items: Array.isArray(items)
              ? (items as CiteItem[]).filter((i) => i && typeof i.id === 'string')
              : [],
            mode: (child.getAttribute('mode') as unknown) === 'intext' ? 'intext' : 'normal',
            ...marksSaid(child),
          });
          break;
        }
        case 'footnote': {
          const place = child.getAttribute('place') as unknown;
          out.push({
            kind: 'footnote',
            content: notesInBrackets(inlinesOf(child)),
            ...(place === 'foot' || place === 'end' ? { place } : {}),
          });
          break;
        }
        case 'hard_break':
          out.push({ kind: 'break' });
          break;
        case 'math': {
          const tex = text(child.getAttribute('tex') as unknown).trim();
          if (tex) out.push({ kind: 'math', tex, ...marksSaid(child) });
          break;
        }
        case 'crossref': {
          const target = text(child.getAttribute('target') as unknown);
          if (target)
            out.push({
              kind: 'crossref',
              target,
              ...pointingOf(child.getAttribute('form'), child.getAttribute('numbering')),
              ...marksSaid(child),
            });
          break;
        }
        case 'place': {
          const numbering = text(child.getAttribute('numbering') as unknown);
          const said = numberSaidIn(child.getAttribute('said') as unknown);
          if (numbering)
            out.push({ kind: 'place', numbering, ...(said ? { said } : {}), ...marksSaid(child) });
          break;
        }
        case 'field': {
          const got = field(child.getAttributes() as unknown as Parameters<typeof field>[0]);
          if (got) out.push(got);
          break;
        }
        case 'linemark':
          out.push(lineMarkOf(child));
          break;
        default:
          out.push(...inlinesOf(child));
      }
    }
  }
  return out;
}

const elementsOf = (parent: Y.XmlElement | Y.XmlFragment): Y.XmlElement[] =>
  parent.toArray().filter((c): c is Y.XmlElement => c instanceof Y.XmlElement);

/** What a line mark, or an old paragraph, says of its line: the defaults left out. */
function saidOf(el: Y.XmlElement): Omit<InlineLineMark, 'kind' | 'indent'> {
  return {
    number: text(el.getAttribute('number') as unknown),
    ...((el.getAttribute('continues') as unknown) === true ? { continues: true as const } : {}),
    margin: text(el.getAttribute('margin') as unknown),
  };
}

/** A line mark from the element y-prosemirror keeps it in. */
function lineMarkOf(el: Y.XmlElement): InlineLineMark {
  return linemark({
    ...saidOf(el),
    indent: indentOf(el.getAttribute('indent') as unknown),
    numbers: numbersSaidIn(el.getAttribute('numbers') as unknown) ?? undefined,
  });
}

/**
 * A paragraph from an element that holds inline content, with what is said
 * of it: its kind, its indent, and which numberings are started and stopped at it.
 * A paragraph of the shape before kept a number and its margin words on itself: those
 * become a line mark at its start, where it has none.
 */
function paragraphOf(el: Y.XmlElement): ParagraphBlock {
  const name = text(el.getAttribute('kind') as unknown).trim() || ordinaryKind();
  const content = inlinesOf(el);
  const old = linemark(saidOf(el));
  if (saysAnything(old) && content[0]?.kind !== 'linemark') content.unshift(old);
  return paragraph(content, name, {
    indent: indentOf(el.getAttribute('indent') as unknown),
    numberings: numberingsTurnedIn(el.getAttribute('numberings') as unknown) ?? undefined,
    new: (el.getAttribute('new') as unknown) === true ? true : undefined,
    done: (el.getAttribute('done') as unknown) === true ? true : undefined,
    short: text(el.getAttribute('short') as unknown).trim() || undefined,
  });
}

/** The blocks an element of a text stands for. */
export function blocksOfElement(child: Y.XmlElement): Block[] {
  switch (child.nodeName) {
    case 'paragraph':
    case 'title':
      return [paragraphOf(child)];
    case 'passage':
      // A passage as texts were once written: what it holds, standing where it stands.
      if (child.toArray().some((c) => c instanceof Y.XmlElement && c.nodeName === 'paragraph'))
        return blocksOf(child);
      return [paragraph(inlinesOf(child))];
    case 'pagebreak':
      return [pagebreak((child.getAttribute('what') as unknown) === 'column' ? 'column' : 'page')];
    case 'rich':
      // A sheet of rich text, as an earlier moment of a project may hold (`sheets.ts`): what stands on it.
      return blocksOf(child);
    case 'parallel': {
      const sides = elementsOf(child).filter((c) => c.nodeName === 'parallel_side');
      return [
        {
          kind: 'parallel',
          left: sides[0] ? blocksOf(sides[0]) : [],
          right: sides[1] ? blocksOf(sides[1]) : [],
        },
      ];
    }
    case 'equation': {
      const tex = text(child.getAttribute('tex') as unknown).trim();
      const to = stand(child.getAttribute('align') as unknown);
      if (!tex) return [];
      return [
        {
          kind: 'equation',
          id: text(child.getAttribute('id') as unknown),
          tex,
          ...(to ? { align: to } : {}),
        },
      ];
    }
    case 'tabular': {
      const parts = elementsOf(child);
      const table = parts.find((c) => c.nodeName === 'table');
      const rows = (table ? elementsOf(table) : [])
        .map((row) =>
          elementsOf(row).map((cell): TableCell => {
            const to = stand(cell.getAttribute('align') as unknown);
            return {
              // A cell holds paragraphs, of whatever kind.
              content: blocksOf(cell),
              colspan: Math.max(1, Number(cell.getAttribute('colspan') as unknown) || 1),
              rowspan: Math.max(1, Number(cell.getAttribute('rowspan') as unknown) || 1),
              header: cell.nodeName === 'table_header',
              ...(to ? { align: to } : {}),
            };
          }),
        )
        .filter((row) => row.length);
      if (!rows.length) return [];
      const to = stand(child.getAttribute('align') as unknown);
      const around = flow(child.getAttribute('flow') as unknown);
      return [
        {
          kind: 'table',
          id: text(child.getAttribute('id') as unknown),
          rows,
          width: tableWidth(child.getAttribute('width') as unknown),
          ...(to ? { align: to } : {}),
          ...(around ? { wrap: around === 'around' } : {}),
        },
      ];
    }
    case 'row': {
      const items = blocksOf(child);
      // One alone stands as it would without the row, with its captions.
      if (items.filter((b) => b.kind !== 'paragraph').length < 2) return items;
      return [{ kind: 'row', items }];
    }
    case 'figure': {
      const to = stand(child.getAttribute('align') as unknown);
      const around = flow(child.getAttribute('flow') as unknown);
      return [
        {
          kind: 'figure',
          ...(to ? { align: to } : {}),
          ...(around ? { wrap: around === 'around' } : {}),
          id: text(child.getAttribute('id') as unknown),
          file: text(child.getAttribute('file') as unknown),
          extension: text(child.getAttribute('extension') as unknown),
          name: text(child.getAttribute('name') as unknown),
          alt: text(child.getAttribute('alt') as unknown),
          width: figureWidth(child.getAttribute('width') as unknown),
        },
      ];
    }
    default:
      // Something a later version added, or an earlier one had: keep its text.
      return [paragraph(inlinesOf(child))];
  }
}

/** The blocks of the elements a part of a text holds, in order. */
function blocksOf(parent: Y.XmlElement | Y.XmlFragment): Block[] {
  return elementsOf(parent).flatMap(blocksOfElement);
}

/**
 * The text of an element as blocks. Empty paragraphs of the ordinary kind at the end are
 * dropped. `own` are the kinds of the document, which say which kind that is.
 */
export function readBody(
  fragment: Y.XmlFragment | undefined,
  own: readonly BasedKind[] = [],
): Block[] {
  if (!fragment) return [];
  return trimmed(blocksOf(fragment), own);
}

/** The blocks, without the empty paragraphs of the ordinary kind at the end. */
function trimmed(blocks: Block[], own: readonly BasedKind[]): Block[] {
  const ordinary = ordinaryIn(own);
  while (blocks.length) {
    const last = blocks[blocks.length - 1];
    if (last.kind === 'paragraph' && last.name === ordinary && !last.content.length) blocks.pop();
    else break;
  }
  return blocks;
}

/** Of each list of kinds that was asked about, what the reading of a text goes by in it. */
const read = new WeakMap<readonly BasedKind[], string>();

/**
 * All that a text is read by in a list of kinds, in few signs: which of them are draft notes, and which print a sign where
 * they have no words. By two lists of which this is the same, every text reads the same.
 */
export function readingBy(own: readonly BasedKind[]): string {
  let by = read.get(own);
  if (by === undefined) {
    const told = (is: typeof isDraft) => own.flatMap(({ id }) => (is(id, own) ? [id] : [])).sort();
    // One of a kind that the document does not have is as the ordinary kind.
    const [drafts, signs] = [told(isDraft), told(hasSign)];
    const ordinary = ordinaryIn(own);
    const others = drafts.includes(ordinary) || signs.includes(ordinary);
    const all = others ? own.map(({ id }) => id).sort() : [ordinary];
    read.set(own, (by = JSON.stringify([drafts, signs, all])));
  }
  return by;
}

/**
 * The texts of elements, read again after a change part by part: what each
 * part at the top of a text reads as (a paragraph, a table, a figure), and
 * its facts, are kept with the part until a change within it is told
 * (`changed`), or it is read by other kinds. So a keystroke in a long text reads again the paragraph
 * written in, and not the whole text: reading all of it, with its facts, on
 * every keystroke took some 38 ms in a text of 2000 paragraphs. What is
 * read is what `readBody` and `bodyFacts` give for the whole text.
 */
export class BodyReading {
  /** What was read of each part, and by what of the kinds its facts are (`readingBy`). */
  #parts = new WeakMap<Y.XmlElement, { by: string; blocks: Block[]; facts: BodyFacts }>();

  /**
   * Something within a part at the top of a text has changed, or the part
   * itself: it is read again. A change of the text itself, a part put in or
   * taken out, needs no word: a part put in has not been read.
   */
  changed(part: Y.XmlElement) {
    this.#parts.delete(part);
  }

  /** A part as it reads. Only its facts go by the kinds. */
  #part(child: Y.XmlElement, own: readonly BasedKind[]) {
    const by = readingBy(own);
    let part = this.#parts.get(child);
    if (part?.by !== by) {
      const blocks = part?.blocks ?? blocksOfElement(child);
      part = { by, blocks, facts: bodyFacts(blocks, own) };
      this.#parts.set(child, part);
    }
    return part;
  }

  /** The text, by the kinds of the document that it is in. */
  read(
    fragment: Y.XmlFragment | undefined,
    own: readonly BasedKind[],
  ): { blocks: Block[]; facts: BodyFacts } {
    const blocks: Block[] = [];
    const facts: BodyFacts[] = [];
    for (const child of fragment ? elementsOf(fragment) : []) {
      const part = this.#part(child, own);
      for (const b of part.blocks) blocks.push(b);
      facts.push(part.facts);
    }
    // The empty paragraphs at the end that are dropped say nothing of the facts.
    return { blocks: trimmed(blocks, own), facts: joinedFacts(facts) };
  }
}

/**
 * The kinds of the writer's own as the facts of kinds need them, from the
 * map the project keeps them in: for a reader that has no project, as the
 * search through projects on disk and the migration.
 */
export function readBasedKinds(map: Y.Map<unknown> | undefined): BasedKind[] {
  const out: BasedKind[] = [];
  if (!map) return out;
  for (const [id, k] of map) {
    if (!(k instanceof Y.Map)) continue;
    const basedOn = k.get('basedOn');
    out.push({ id, basedOn: typeof basedOn === 'string' ? basedOn : null });
  }
  return out;
}

/**
 * The kind of paragraph a text begins in when a kind is given: that one; the ordinary one for nothing, and for a kind of
 * words alone, which no paragraph is of. `own` are the kinds of its document.
 */
export function beginsIn(kind: string, own: readonly BasedKind[] = []): string {
  const id = kind.trim();
  return id && !isOfWords(id, own) ? id : ordinaryIn(own);
}

/** The name of an element as inline content. */
export function readTitle(fragment: Y.XmlFragment | undefined): Inline[] {
  if (!fragment) return [];
  return inlinesOf(fragment);
}

/** What is told of a field in words, by who knows what it says or is called: nothing, where nobody says. */
type FieldWords = (field: InlineField) => string;

export function inlineText(inlines: Inline[], withNotes = false, field?: FieldWords): string {
  let out = '';
  for (const i of inlines) {
    if (i.kind === 'text') out += i.text;
    else if (i.kind === 'break') out += '\n';
    else if (i.kind === 'math') out += i.tex;
    else if (i.kind === 'field') out += field?.(i) ?? '';
    else if (i.kind === 'footnote' && withNotes) out += ` [${inlineText(i.content, true, field)}]`;
  }
  return out;
}

export function blocksText(blocks: Block[], withNotes = false, field?: FieldWords): string {
  const parts: string[] = [];
  const line = (inlines: Inline[]) => inlineText(inlines, withNotes, field);
  const within = (list: Block[]) => blocksText(list, withNotes, field);
  for (const b of blocks) {
    if (b.kind === 'paragraph') parts.push(line(b.content));
    else if (b.kind === 'parallel') parts.push(within(b.left), within(b.right));
    else if (b.kind === 'equation') parts.push(b.tex);
    else if (b.kind === 'row') parts.push(within(b.items));
    else if (b.kind === 'table')
      for (const row of b.rows) parts.push(row.map((cell) => within(cell.content)).join('\t'));
  }
  return parts.join('\n');
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** A name as HTML, for the labels of the diagram: only the marks a name can have. */
export function titleHtml(inlines: Inline[]): string {
  let out = '';
  for (const i of inlines) {
    if (i.kind !== 'text') continue;
    let html = escapeHtml(i.text);
    if (i.marks.em) html = `<em>${html}</em>`;
    if (i.marks.smallcaps) html = `<span class="smallcaps">${html}</span>`;
    if (i.marks.sup) html = `<sup>${html}</sup>`;
    if (i.marks.sub) html = `<sub>${html}</sub>`;
    out += html;
  }
  return out;
}

/**
 * The words of a text: letters, digits and the marks set on them, in runs,
 * with apostrophes and hyphens inside them. The marks belong to the word:
 * a vowel sign of Hindi, the vowels of Arabic and Hebrew and an accent
 * written apart from its letter (as text from a PDF often has it) would
 * otherwise end the word at every syllable. The core counts by the same
 * rule (`count_words` in crates/core/src/written/words.rs), and
 * the two are tested against the same texts in
 * crates/core/tests/fixtures/words.json.
 */
export function countWords(text: string): number {
  return text.match(WORD)?.length ?? 0;
}

const WORD = /[\p{Alphabetic}\p{N}\p{M}]+(?:['’\-][\p{Alphabetic}\p{N}\p{M}]+)*/gu;

export interface BodyFacts {
  /** The figures, the equations and the counts, in the order they stand in. */
  set: SetOff[];
  /** As much of the text as their numbers go by, and what its fields ask for: see `outline.ts`. */
  outline: Block[];
  asks: string[];
  /** The words that are made a target, each target once, in the order they stand in. */
  targets: TargetWords[];
  /** The ids of what its cross-references point to, each once. */
  pointed: string[];
  /** Without text, and without anything else that is part of a document. */
  empty: boolean;
  /** The words, but for those of draft notes, in which nothing is counted. */
  words: number;
  /** Ids of the references cited, each once, in the order of first citation. */
  cited: string[];
  /** Those of them that are cited in draft notes alone. */
  citedInDrafts: string[];
  notes: number;
  /** Of the notes, those said to stand at the foot of the page, and those at the end of the text. */
  placedNotes: PlacedNotes;
  /** The citations that stand in no note, of which a reference style may make one each. */
  citations: number;
  /** The words that stand in notes, which are among the words. */
  noteWords: number;
  /**
   * The ids of the kinds of paragraph and of words the text uses, each
   * once, in the order of first use: the kinds of its paragraphs but the
   * ordinary one, and the kinds of its words.
   */
  uses: string[];
}

/** How many notes were said to stand at each of the two places. */
export type PlacedNotes = Record<'foot' | 'end', number>;

/**
 * The facts of a text from those of its parts, in order, as `bodyFacts`
 * gives them of the whole: every block ends its text with a new line, so no
 * word runs from one part into the next, and the words are the sum.
 */
export function joinedFacts(parts: BodyFacts[]): BodyFacts {
  const set: SetOff[] = [];
  const targets = new Map<string, TargetWords>();
  const asks = new Set<string>();
  const pointed = new Set<string>();
  const cited = new Set<string>();
  /** The works that are cited in what is no draft note. */
  const inText = new Set<string>();
  const uses = new Set<string>();
  let empty = true;
  let words = 0;
  let notes = 0;
  const placedNotes: PlacedNotes = { foot: 0, end: 0 };
  let citations = 0;
  let noteWords = 0;
  for (const f of parts) {
    for (const s of f.set) set.push(s);
    // One that goes on in the next paragraph is one.
    for (const one of f.targets) {
      const had = targets.get(one.id);
      const words = [had?.words, one.words].filter(Boolean).join(' ');
      targets.set(one.id, targetOf(one.id, words, !!one.draft && (had?.draft ?? true)));
    }
    for (const ask of f.asks) asks.add(ask);
    for (const id of f.pointed) pointed.add(id);
    for (const id of f.cited) {
      cited.add(id);
      if (!f.citedInDrafts.includes(id)) inText.add(id);
    }
    for (const id of f.uses) uses.add(id);
    empty &&= f.empty;
    words += f.words;
    notes += f.notes;
    placedNotes.foot += f.placedNotes.foot;
    placedNotes.end += f.placedNotes.end;
    citations += f.citations;
    noteWords += f.noteWords;
  }
  const outline = set.length
    ? joinedOutline(
        parts.map((f) => ({ outline: f.outline, counts: f.set.some((s) => s.kind === 'count') })),
      )
    : [];
  return {
    set,
    outline,
    asks: [...asks],
    targets: [...targets.values()],
    pointed: [...pointed],
    empty,
    words,
    cited: [...cited],
    citedInDrafts: [...cited].filter((id) => !inText.has(id)),
    notes,
    placedNotes,
    citations,
    noteWords,
    uses: [...uses],
  };
}

const targetOf = (id: string, words: string, draft: boolean): TargetWords => ({
  id,
  words,
  ...(draft ? { draft: true as const } : {}),
});

/** What comes after a count in its line, without the stop and the space between the two: what tells it from the others. */
export const afterCount = (line: readonly Inline[], at: number): string =>
  inlineText(line.slice(at + 1))
    .replace(/^[\s.:)\]–—]+/, '')
    .replace(/\s+/g, ' ')
    .trim();

/** The facts of a text. `own` are the kinds of paragraph of the writer's own. */
export function bodyFacts(blocks: Block[], own: readonly BasedKind[] = []): BodyFacts {
  const cited: string[] = [];
  /** Whether what is gone through is a draft note, and what those say. */
  let draft = false;
  let drafted = '';
  const inText = new Set<string>();
  const pointed = new Set<string>();
  const uses: string[] = [];
  const use = (id: unknown) => {
    if (typeof id === 'string' && id && id !== ordinaryKind() && !uses.includes(id)) uses.push(id);
  };
  let notes = 0;
  const placedNotes: PlacedNotes = { foot: 0, end: 0 };
  let citations = 0;
  let inNote = false;
  /** What the notes say. */
  let noted = '';
  /** Figures, formulas, tables, fields, numbers at places and breaks: what is part of a document without being words. */
  let set = 0;
  const setOff: SetOff[] = [];
  const targets = new Map<string, TargetWords>();
  const targeted = (marks: InlineText['marks'] | undefined, words: string) => {
    const said = marks?.target;
    const id = said && typeof said === 'object' ? said.id : null;
    if (typeof id !== 'string' || !id) return;
    const had = targets.get(id);
    targets.set(id, targetOf(id, (had?.words ?? '') + words, draft && (had?.draft ?? true)));
  };
  const fields: InlineField[] = [];
  let text = '';
  const visitInlines = (inlines: Inline[]) => {
    for (const [at, i] of inlines.entries()) {
      if (i.kind === 'text') {
        text += i.text;
        targeted(i.marks, i.text);
        const kind = i.marks.kind;
        if (kind && typeof kind === 'object') use(kind.name);
      } else if (i.kind === 'break') text += ' ';
      else if (i.kind === 'math' || i.kind === 'crossref') {
        // A formula in the line stands for a word, and so do words that point.
        text += ' x ';
        set++;
        if (i.kind === 'crossref' && i.target) pointed.add(i.target);
        targeted(i.marks, '');
      } else if (i.kind === 'field') {
        // No word, but part of the document.
        set++;
        fields.push(i);
        targeted(i.marks, '');
        const kind = i.marks?.kind;
        if (kind && typeof kind === 'object') use(kind.name);
        if (i.says === 'count')
          setOff.push({
            kind: 'count',
            id: i.id ?? '',
            words: afterCount(inlines, at),
            before: inlineText(inlines.slice(0, at)).replace(/\s+/g, ' ').trimStart(),
            ...(draft ? { draft: true as const } : {}),
          });
      } else if (i.kind === 'place') {
        set++;
        targeted(i.marks, '');
      } else if (i.kind === 'citation') {
        targeted(i.marks, '');
        for (const { id } of i.items) {
          if (!cited.includes(id)) cited.push(id);
          if (!draft) inText.add(id);
        }
        if (!inNote && !draft) citations++;
      } else if (i.kind === 'footnote') {
        if (draft) set++;
        else {
          notes++;
          if (i.place) placedNotes[i.place]++;
        }
        text += ' ';
        const from = text.length;
        inNote = true;
        visitInlines(i.content);
        inNote = false;
        if (!draft) noted += ` ${text.slice(from)}`;
        text += ' ';
      }
    }
  };
  const visitParagraph = (p: ParagraphBlock) => {
    use(p.name);
    const from = text.length;
    draft = isDraft(p.name, own);
    // It has no words, and prints a sign.
    if (!draft && !p.content.length && hasSign(p.name, own)) set++;
    visitInlines(p.content);
    if (draft) {
      drafted += text.slice(from);
      text = text.slice(0, from);
    }
    draft = false;
  };
  const visit = (list: Block[]) => {
    for (const b of list) {
      if (b.kind === 'paragraph') visitParagraph(b);
      else if (b.kind === 'parallel') {
        visit(b.left);
        visit(b.right);
      } else if (b.kind === 'figure') {
        set++;
        setOff.push({
          kind: 'figure',
          id: b.id,
          words: '',
          file: b.file,
          extension: b.extension,
          name: b.name,
        });
      } else if (b.kind === 'equation') {
        set++;
        setOff.push({ kind: 'equation', id: b.id, words: b.tex });
      } else if (b.kind === 'table') {
        set++;
        setOff.push({ kind: 'table', id: b.id, words: '' });
        text += '\n';
        for (const row of b.rows) for (const cell of row) visit(cell.content);
      } else if (b.kind === 'row') visit(b.items);
      // A page or column break is part of the document: an element that
      // holds only one is there to begin what follows on a new page, and
      // is not empty, to be hidden, removed by Backspace or filled anew.
      else if (b.kind === 'break') set++;
      text += '\n';
    }
  };
  visit(blocks);
  return {
    set: setOff,
    targets: [...targets.values()],
    outline: outlineOf(blocks),
    asks: asksOf(fields),
    pointed: [...pointed],
    empty: !text.trim() && !drafted.trim() && !cited.length && !notes && !set,
    words: countWords(text),
    cited,
    citedInDrafts: cited.filter((id) => !inText.has(id)),
    notes,
    placedNotes,
    citations,
    noteWords: notes ? countWords(noted) : 0,
    uses,
  };
}

/** Makes the content of a name from plain text. */
export function fillTitle(fragment: Y.XmlFragment, text: string) {
  if (fragment.length) fragment.delete(0, fragment.length);
  const line = new Y.XmlElement('title');
  if (text) line.insert(0, [new Y.XmlText(text)]);
  fragment.insert(0, [line]);
}

/** An element of a paragraph of a kind, with plain words, as the editors write one. */
function paragraphElement(kind: string, words: string): Y.XmlElement {
  const el = new Y.XmlElement('paragraph');
  el.setAttribute('kind', kind);
  el.setAttribute('indent', 0 as unknown as string);
  if (words) el.insert(0, [new Y.XmlText(words)]);
  return el;
}

/**
 * Makes the content of a text from plain text: one paragraph to a line.
 * With `begins`, the kind of paragraph the text is written in: paragraphs
 * of that kind, and one empty one where there is no text, so that the
 * writing begins in it. `own` are the kinds of the writer's own.
 */
export function fillBody(
  fragment: Y.XmlFragment,
  text: string,
  begins = '',
  own: readonly BasedKind[] = [],
) {
  if (fragment.length) fragment.delete(0, fragment.length);
  const lines = text.split(/\n+/).filter((p) => p.trim());
  const kind = beginsIn(begins, own);
  if (kind === ordinaryIn(own)) {
    fragment.insert(
      0,
      lines.map((l) => paragraphElement(kind, l)),
    );
    return;
  }
  fragment.insert(
    0,
    (lines.length ? lines : ['']).map((l) => paragraphElement(kind, l)),
  );
}
