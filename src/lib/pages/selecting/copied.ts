/**
 * What is copied of the words selected on the pages: a slice of text as the
 * editor's schema has it, taken from the document by the places the words
 * came from and never from what is drawn. So the hyphen of a word divided at
 * the end of a line is no letter of it, the end of a line no break, and what
 * is copied goes through the same function as a copy from the text does
 * (`copiedOf` of `editor/clipboard.ts`).
 *
 * The texts of an element that follow each other are one stretch of its
 * text, with all that stands between them: the paragraphs, the lists, the
 * tables, the notes at their signs. The name of an element, the words of a
 * note read where it is printed, and what the program makes (a contents, a
 * number of a page) are each a paragraph of their own words.
 */

import { Fragment, Slice, type Node, type Schema } from 'prosemirror-model';
import type { Step } from '$lib/api/pages';
import { selectedAt } from '$lib/editor/base/places';
import { isMade } from '$lib/project/model/spots';
import type { Stretch } from './selecting';

/** The texts that what is copied is taken from. */
export interface Texts {
  /** The schema of the text of an element, which what is copied is in. */
  schema: Schema;
  /** The text of an element as an editor holds it; nothing where it has none. */
  body(element: string): Node | null;
  /** Its name, as the editor of a name holds it. */
  title(element: string): Node | null;
  /** The words of what the program made there, as they are printed. */
  made(stretch: Stretch): Promise<string>;
}

const inNote = (steps: readonly Step[]) =>
  steps.some((step) => typeof step === 'object' && 'note' in step);

/** What is copied of one text or of following texts of an element: from a place in a text to another. */
interface Cut {
  doc: Node;
  from: number;
  to: number;
}

/** Words as a text of their own: a paragraph of them. */
function paragraphOf(schema: Schema, content: Fragment): Node {
  return schema.topNodeType.create(null, schema.nodes.paragraph.create(null, content));
}

/** The inline content of a line as the schema of a text has it: what it does not know is left out, and the words stay. */
function inSchema(schema: Schema, content: Fragment): Fragment {
  const nodes: Node[] = [];
  content.forEach((node) => {
    if (!node.isText) {
      if (node.textContent) nodes.push(schema.text(node.textContent));
      return;
    }
    const marks = node.marks.flatMap((mark) => {
      const type = schema.marks[mark.type.name];
      return type ? [type.create(mark.attrs)] : [];
    });
    nodes.push(schema.text(node.text!, marks));
  });
  return Fragment.from(nodes);
}

/** The groups of stretches that are each one cut: the following stretches of one element's text, and each else alone. */
function grouped(stretches: readonly Stretch[]): Stretch[][] {
  const out: Stretch[][] = [];
  /** The group of the text of an element that the last stretch was in; none after anything else. */
  let text: Stretch[] | null = null;
  for (const one of stretches) {
    const { element, steps } = one.place;
    const ofText = !!element && steps[0] !== 'name' && !isMade(steps) && !inNote(steps);
    if (ofText && text?.[0].place.element === element) text.push(one);
    else {
      const group = [one];
      out.push(group);
      text = ofText ? group : null;
    }
  }
  return out;
}

/** The cut of a group of stretches; nothing where the text is not there. */
async function cutOf(texts: Texts, group: readonly Stretch[]): Promise<Cut | null> {
  const { schema } = texts;
  const first = group[0];
  const { element, steps } = first.place;
  if (isMade(steps) || !element) {
    const words = await texts.made(first);
    if (!words) return null;
    return {
      doc: paragraphOf(schema, Fragment.from(schema.text(words))),
      from: 1,
      to: 1 + words.length,
    };
  }
  if (steps[0] === 'name' && !inNote(steps)) {
    const title = texts.title(element);
    const line = title?.firstChild;
    const at = title && selectedAt(title, steps, first.from, first.to);
    if (!line || !at || at.from >= at.to) return null;
    // The name is one line: it is a paragraph of the same words, at the same places.
    return { doc: paragraphOf(schema, inSchema(schema, line.content)), from: at.from, to: at.to };
  }
  const doc = steps[0] === 'name' ? texts.title(element) : texts.body(element);
  if (!doc) return null;
  if (inNote(steps)) {
    const at = selectedAt(doc, steps, first.from, first.to);
    const note = at?.note !== undefined ? doc.nodeAt(at.note) : null;
    if (!at || !note || at.from >= at.to) return null;
    return {
      doc: paragraphOf(schema, inSchema(schema, note.content)),
      from: 1 + at.from,
      to: 1 + at.to,
    };
  }
  let [from, to] = [Infinity, -Infinity];
  for (const one of group) {
    const at = selectedAt(doc, one.place.steps, one.from, one.to);
    if (!at || at.note !== undefined) continue;
    from = Math.min(from, at.from);
    to = Math.max(to, at.to);
  }
  return from < to ? { doc, from, to } : null;
}

/**
 * The slice of text that is copied of the stretches selected, in the order
 * they were read; nothing where nothing of them is there to be copied.
 */
export async function sliceOf(texts: Texts, stretches: readonly Stretch[]): Promise<Slice | null> {
  const cuts: Cut[] = [];
  for (const group of grouped(stretches)) {
    const cut = await cutOf(texts, group);
    if (cut) cuts.push(cut);
  }
  if (!cuts.length) return null;
  // Of one text, as an editor copies what is selected: with all that it stands in, open at both ends.
  if (cuts.length === 1) return cuts[0].doc.slice(cuts[0].from, cuts[0].to, true);
  const [first, last] = [cuts[0], cuts.at(-1)!];
  let content = Fragment.empty;
  for (const { doc, from, to } of cuts) content = content.append(doc.cut(from, to).content);
  return new Slice(content, first.doc.resolve(first.from).depth, last.doc.resolve(last.to).depth);
}
