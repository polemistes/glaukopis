/**
 * Writing text into the project document without an editor: from the blocks
 * that `text.ts` reads to the elements of XML that y-prosemirror keeps for
 * the editors, written as the editors would write them: an element named
 * after each node with the attributes the node has, and a text of XML for
 * each run of words, whose formatting attributes are the marks. The inverse
 * of `readBody` and `readTitle`. Only the shape texts are written in now is
 * written: paragraphs with their kind, indent and stretch
 * settings, line marks at the start of lines, and page and column breaks.
 *
 * What the schema has no place for is not written, as anything but paragraphs
 * and images in a cell; of a note within a note its words are (`notesInBrackets`).
 */

import { ySyncPluginKey } from 'y-prosemirror';
import * as Y from 'yjs';
import { ordinaryKind } from './families';
import { FORM_OF_IMAGE_IN_CELL, formOfMark, formOfNode, formOfSaid, raiseForm } from './form';
import { bodySchema, figureWidth, foundAttrs, GROUND, TARGET, tableWidth } from './schema';
import { colourOf } from '$lib/util/colours';
import { numberingsTurnedIn, numberSaidIn, numbersSaidIn } from './numberings-read';
import { newId } from '$lib/util/id';
import { blocksText, indentOf, notesInBrackets } from './text';
import type {
  Block,
  FigureBlock,
  Inline,
  InlineField,
  InlineText,
  InlineLineMark,
  ParagraphBlock,
  TableCell,
} from '$lib/api/text';

/** Where a line stands: in the text, in a note, or in a name. */
type Line = 'text' | 'note' | 'name';

type Child = Y.XmlElement | Y.XmlText;

/** The marks of the text of an element, as `project/model/schema.ts` has them. */
const BODY_MARKS = new Set([
  'em',
  'strong',
  'smallcaps',
  'sup',
  'sub',
  'strike',
  'underline',
  'code',
  'kind',
  'lang',
  'link',
  'found',
  // The ground of words, a highlight: of every text.
  GROUND,
  TARGET,
]);

/** The marks a name can have. */
const TITLE_MARKS = new Set(['em', 'smallcaps', 'sup', 'sub']);

/**
 * The form of the texts that the marks of the words and the fields written since
 * `blockElements` began need, and what each element it made needs by them:
 * the elements are not in a document yet, and cannot be asked.
 */
let needed = 1;
const needs = new WeakMap<Y.XmlElement, number>();

/**
 * The marks of a run of words as attributes of its text, each what the
 * mark holds, as y-prosemirror writes them. A mark that is not known, or
 * that lacks what it needs, is left out; raised and lowered at once is not
 * a thing, and the last said holds.
 */
function attributesOf(marks: InlineText['marks'], known: Set<string>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [named, value] of Object.entries(marks ?? {})) {
    // Raised and lowered text was once kept by y-prosemirror under its name
    // and something more: "sup--2fdn…".
    const name = named.split('--')[0];
    if (!known.has(name) || value == null || (value as unknown) === false) continue;
    const held = typeof value === 'object' ? value : {};
    if (name === 'link') {
      const href = held.href;
      if (typeof href !== 'string' || !href) continue;
      out.link = { href };
    } else if (name === 'found') {
      // A citation that was found: what is known of it goes with the text.
      const found = foundAttrs(value);
      if (found) out.found = found;
    } else if (name === 'kind') {
      // A kind of words, with the language of a foreign word.
      const kind = held.name;
      if (typeof kind !== 'string' || !kind) continue;
      out.kind = { name: kind, lang: typeof held.lang === 'string' ? held.lang : '' };
    } else if (name === 'lang') {
      // The language of a passage.
      const tag = held.tag;
      if (typeof tag !== 'string' || !tag.trim()) continue;
      out.lang = { tag: tag.trim() };
    } else if (name === TARGET) {
      const id = held.id;
      if (typeof id !== 'string' || !id) continue;
      out.target = { id };
      needed = Math.max(needed, formOfMark(name));
    } else if (name === GROUND) {
      const colour = colourOf(value);
      if (colour) {
        out.ground = { value: colour };
        needed = Math.max(needed, formOfMark(name));
      }
    } else {
      if (name === 'sup') delete out.sub;
      if (name === 'sub') delete out.sup;
      out[name] = {};
    }
  }
  return out;
}

/** An element with these attributes, those that are nothing left out, holding these children. */
function element(
  name: string,
  attrs: Record<string, unknown> = {},
  children: Child[] = [],
): Y.XmlElement {
  needed = Math.max(needed, formOfNode(name), formOfSaid(attrs));
  const el = new Y.XmlElement(name);
  for (const [key, value] of Object.entries(attrs))
    if (value !== null && value !== undefined) el.setAttribute(key, value as unknown as string);
  if (children.length) el.insert(0, children);
  return el;
}

/**
 * The children of an element that holds inline content: a text of XML for
 * each run of words, an element for what is not words.
 */
function inlineChildren(inlines: Inline[], line: Line, known = BODY_MARKS): Child[] {
  const out: Child[] = [];
  let text: Y.XmlText | null = null;
  let at = 0;
  for (const i of inlines) {
    if (i.kind === 'text') {
      if (!i.text) continue;
      if (!text) {
        text = new Y.XmlText();
        at = 0;
        out.push(text);
      }
      text.insert(at, i.text, attributesOf(i.marks, known));
      at += i.text.length;
      continue;
    }
    text = null;
    switch (i.kind) {
      case 'break':
        out.push(element('hard_break'));
        break;
      case 'math':
        if (i.tex.trim())
          out.push(element('math', { tex: i.tex.trim(), marks: marksSaid(i.marks, known) }));
        break;
      case 'citation': {
        const items = i.items.filter((item) => item && typeof item.id === 'string' && item.id);
        if (items.length)
          out.push(
            element('citation', {
              items,
              mode: i.mode === 'intext' ? 'intext' : 'normal',
              marks: marksSaid(i.marks, known),
            }),
          );
        break;
      }
      case 'crossref':
        if (i.target)
          out.push(
            element('crossref', {
              target: i.target,
              form: i.form,
              numbering: i.form === 'numbering' ? i.numbering : null,
              marks: marksSaid(i.marks, known),
            }),
          );
        break;
      case 'place':
        // A number stands in the text, and in no note.
        if (line === 'text' && i.numbering)
          out.push(
            element('place', {
              numbering: i.numbering,
              said: numberSaidIn(i.said),
              marks: marksSaid(i.marks, known),
            }),
          );
        break;
      case 'field':
        out.push(fieldElement(i, known));
        break;
      case 'linemark':
        // A line is a line of the text, not of a note.
        if (line === 'text') out.push(lineMarkElement(i));
        break;
      case 'footnote':
        if (line === 'text')
          out.push(
            element(
              'footnote',
              { place: i.place ?? '' },
              inlineChildren(notesInBrackets(i.content), 'note'),
            ),
          );
        break;
    }
  }
  return out;
}

/** The marks of what is no words, as a field or a citation, as the plugin of the editors keeps them (`editor/base/field-marks.ts`). */
function marksSaid(said: InlineText['marks'] | undefined, known: Set<string>) {
  const marks = Object.entries(attributesOf(said ?? {}, known)).map(([name, held]) => [
    name,
    Object.keys(held as object).length ? held : true,
  ]);
  return marks.length ? Object.fromEntries(marks) : null;
}

function fieldElement(f: InlineField, known: Set<string>): Y.XmlElement {
  needed = Math.max(needed, formOfNode('field'));
  return element('field', {
    says: f.says,
    of: f.of || null,
    written: f.written || null,
    id: f.id || null,
    marks: marksSaid(f.marks, known),
    before: f.before || null,
    after: f.after || null,
  });
}

/** A line mark: what it says, and nothing of what it does not. */
function lineMarkElement(m: InlineLineMark): Y.XmlElement {
  const indent = indentOf(m.indent);
  return element('linemark', {
    number: m.number?.trim() || null,
    margin: m.margin?.trim() || null,
    indent: indent > 0 ? indent : null,
    continues: m.continues ? true : null,
    numbers: numbersSaidIn(m.numbers),
  });
}

/**
 * A paragraph as the editors write one: its kind and indent always; which
 * numberings are started and stopped at it, whether it begins a new run, whether a point to tick is ticked and what stands for a caption in a
 * list only where said.
 */
function paragraphElement(p: ParagraphBlock): Y.XmlElement {
  return element(
    'paragraph',
    {
      kind: p.name || ordinaryKind(),
      indent: indentOf(p.indent),
      numberings: numberingsTurnedIn(p.numberings),
      new: p.new ? true : null,
      done: p.done ? true : null,
      short: p.short?.trim() || null,
    },
    inlineChildren(p.content, 'text'),
  );
}

const flowOf = (wrap: boolean | undefined) => (wrap === undefined ? '' : wrap ? 'around' : 'apart');

const emptyParagraph = () => element('paragraph', { kind: ordinaryKind(), indent: 0 });

function cellElement(cell: TableCell): Y.XmlElement {
  // A cell holds paragraphs, of whatever kind, and images; what else stands in it is written as the text it has.
  const content: Y.XmlElement[] = [];
  for (const block of cell.content) {
    if (block.kind === 'paragraph') content.push(paragraphElement(block));
    else if (block.kind === 'figure') {
      content.push(figureElement(block));
      needed = Math.max(needed, FORM_OF_IMAGE_IN_CELL);
    } else if (block.kind === 'break') continue;
    else {
      for (const line of blocksText([block]).split('\n')) {
        if (line.trim())
          content.push(
            paragraphElement({
              kind: 'paragraph',
              name: ordinaryKind(),
              indent: 0,
              content: [{ kind: 'text', text: line.trim(), marks: {} }],
            }),
          );
      }
    }
  }
  if (!content.length) content.push(emptyParagraph());
  return element(
    cell.header ? 'table_header' : 'table_cell',
    {
      colspan: Math.max(1, Math.round(cell.colspan) || 1),
      rowspan: Math.max(1, Math.round(cell.rowspan) || 1),
      align: cell.align ?? '',
    },
    content,
  );
}

const figureElement = (block: FigureBlock): Y.XmlElement =>
  element('figure', {
    id: block.id || newId(),
    file: block.file,
    extension: block.extension,
    name: block.name,
    alt: block.alt,
    width: figureWidth(block.width),
    align: block.align ?? '',
    flow: flowOf(block.wrap),
  });

/** What stands by itself: an equation, a figure, a table; and, in a row of them, a caption. Nothing of one that holds nothing. */
function setOff(block: Block): Y.XmlElement | null {
  switch (block.kind) {
    case 'paragraph':
      return paragraphElement(block);
    case 'equation':
      if (!block.tex.trim()) return null;
      return element('equation', {
        id: block.id || newId(),
        tex: block.tex.trim(),
        align: block.align ?? '',
      });
    case 'figure':
      return figureElement(block);
    case 'table': {
      const rows = block.rows
        .filter((row) => row.length)
        .map((row) => element('table_row', {}, row.map(cellElement)));
      if (!rows.length) return null;
      return element(
        'tabular',
        {
          id: block.id || newId(),
          align: block.align ?? '',
          flow: flowOf(block.wrap),
          width: tableWidth(block.width),
        },
        [element('table', {}, rows)],
      );
    }
    default:
      return null;
  }
}

/**
 * A text as the elements of XML the project keeps it in. Figures, equations
 * and tables that have no id are given one.
 */
export function blockElements(blocks: readonly Block[]): Y.XmlElement[] {
  // What the marks of the words and the fields written here need of the form of the texts: said of each element made (`sayFormOf`).
  needed = 1;
  const out = plainElements(blocks);
  if (needed > 1) for (const made of out) needs.set(made, needed);
  return out;
}

/** Blocks as the elements they are kept in. */
function plainElements(blocks: readonly Block[]): Y.XmlElement[] {
  const out: Y.XmlElement[] = [];
  for (const block of blocks) {
    switch (block.kind) {
      case 'paragraph':
        out.push(paragraphElement(block));
        break;
      case 'break':
        out.push(element('pagebreak', { what: block.what === 'column' ? 'column' : 'page' }));
        break;
      case 'parallel': {
        const side = (list: Block[]) => {
          const content = plainElements(list);
          return element('parallel_side', {}, content.length ? content : [emptyParagraph()]);
        };
        out.push(element('parallel', {}, [side(block.left), side(block.right)]));
        break;
      }
      case 'row': {
        const items = block.items.flatMap((item) => setOff(item) ?? []);
        // One thing alone stands as it would without the row, with its captions.
        if (items.filter((el) => el.nodeName !== 'paragraph').length < 2) out.push(...items);
        else out.push(element('row', {}, items));
        break;
      }
      default: {
        const el = setOff(block);
        if (el) out.push(el);
      }
    }
  }
  return out;
}

/** Where what is written in a paragraph begins: after the mark of its first line. */
function startOf(paragraph: Y.XmlElement): number {
  const first = paragraph.get(0);
  return first instanceof Y.XmlElement && first.nodeName === 'linemark' ? 1 : 0;
}

/**
 * Puts words and fields at the beginning of a paragraph of a text, before what stands in it, which stays as it was
 * written; but after the mark of its first line.
 */
export function beginWith(text: Y.XmlFragment, paragraph: Y.XmlElement, begins: readonly Inline[]) {
  const at = startOf(paragraph);
  const before = [...begins];
  needed = 1;
  // Words that come right before others are of the same run, as an editor has them.
  const next = paragraph.get(at);
  const joined: InlineText[] = [];
  while (next instanceof Y.XmlText && before.at(-1)?.kind === 'text')
    joined.push(before.pop() as InlineText);
  const said = joined.map(({ text, marks }) => ({ text, marks: attributesOf(marks, BODY_MARKS) }));
  const made = inlineChildren(before, 'text');
  if (text.doc) raiseForm(text.doc, needed);
  for (const { text, marks } of said) (next as Y.XmlText).insert(0, text, marks);
  if (made.length) paragraph.insert(at, made);
}

/** So many letters a part of a paragraph has, what is no text being as one. */
const lettersIn = (part: unknown): number => (part instanceof Y.XmlText ? part.length : 1);

/** So many letters there are in a paragraph of a text, after the mark of its first line. */
export const lettersOf = (paragraph: Y.XmlElement): number =>
  paragraph
    .toArray()
    .slice(startOf(paragraph))
    .reduce((sum, part) => sum + lettersIn(part), 0);

/** Takes so many letters from the beginning of a paragraph of a text, but not the mark of its first line. */
export function cutBeginning(paragraph: Y.XmlElement, letters: number) {
  const at = startOf(paragraph);
  for (let left = letters; left > 0;) {
    const part = paragraph.get(at);
    if (part instanceof Y.XmlText && part.length > left) return part.delete(0, left);
    left -= lettersIn(part);
    paragraph.delete(at, 1);
  }
}

/** A name as the element the project keeps it in: one line of text, with the marks a name can have. */
export function nameElement(name: Inline[]): Y.XmlElement {
  const words: Inline[] = [];
  for (const i of name) {
    // A name is one line: what is not text is written as the text it has, or not at all.
    const text =
      i.kind === 'text' ? i.text : i.kind === 'math' ? i.tex : i.kind === 'break' ? ' ' : '';
    const clean = text.replace(/\s+/g, ' ');
    if (clean) words.push({ kind: 'text', text: clean, marks: i.kind === 'text' ? i.marks : {} });
  }
  return element('title', {}, inlineChildren(words, 'name', TITLE_MARKS));
}

/**
 * Has the document of a text say the form of what is about to be written
 * into the text, where an earlier form does not know it: asked
 * by whatever writes elements into a text without an editor, before it
 * writes them. An editor asks it itself (`saysForm`).
 */
export function sayFormOf(text: Y.XmlFragment, elements: readonly Y.XmlElement[]) {
  if (!text.doc) return;
  let form = 1;
  for (const made of elements) form = Math.max(form, needs.get(made) ?? 1);
  raiseForm(text.doc, form);
}

/**
 * Puts elements in a place of the project in place of what stood there, in
 * one transaction, as the editors write: so that undo takes it back where
 * it is not within a transaction of the project's already.
 */
function replace(fragment: Y.XmlFragment, elements: Y.XmlElement[]) {
  const write = () => {
    sayFormOf(fragment, elements);
    if (fragment.length) fragment.delete(0, fragment.length);
    fragment.insert(0, elements);
  };
  if (fragment.doc) fragment.doc.transact(write, ySyncPluginKey);
  else write();
}

/**
 * Writes a text into the place the project has for it, in place of what
 * stood there. Nothing is written of a text that is empty.
 */
export function writeBody(fragment: Y.XmlFragment, blocks: Block[]) {
  if (!blocks.length) return;
  const elements = blockElements(blocks);
  replace(fragment, elements.length ? elements : [emptyParagraph()]);
}

/**
 * Takes the marks that no text has any more off its words, as the font of a sheet of rich text on words that came out
 * of it: an editor would take the words out of the document with them. On a sheet they stand until it is made ordinary
 * text (`sheets.ts`).
 */
function unknownMarksOff(parent: Y.XmlElement | Y.XmlFragment) {
  for (const part of parent.toArray() as unknown[]) {
    if (part instanceof Y.XmlElement) {
      if (part.nodeName !== 'rich') unknownMarksOff(part);
    } else if (part instanceof Y.XmlText) {
      let at = 0;
      for (const run of part.toDelta() as { insert: unknown; attributes?: object }[]) {
        const length = typeof run.insert === 'string' ? run.insert.length : 1;
        for (const name of Object.keys(run.attributes ?? {}))
          if (!(name.split('--')[0] in bodySchema.marks)) part.format(at, length, { [name]: null });
        at += length;
      }
    }
  }
}

/**
 * Puts the parts of a text into the place the project has for it as they stand, in place of what stood there: copies of
 * what a document of an earlier version holds, neither read nor written anew, so that what is no longer read goes along,
 * but for marks that no text has (`unknownMarksOff`). `blocks` are the same text as it is read, and say what form of the
 * texts it needs.
 */
export function putParts(
  fragment: Y.XmlFragment,
  parts: (Y.XmlElement | Y.XmlText)[],
  blocks: readonly Block[],
) {
  if (!parts.length) return;
  sayFormOf(fragment, blockElements(blocks));
  if (fragment.length) fragment.delete(0, fragment.length);
  fragment.insert(0, parts);
  unknownMarksOff(fragment);
}

/** Writes a name into the place the project has for it, in place of what stood there. */
export function writeName(fragment: Y.XmlFragment, name: Inline[]) {
  replace(fragment, [nameElement(name)]);
}
