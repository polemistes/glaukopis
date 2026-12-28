/**
 * Words with fields in them, as a design says them: `{number} {name}`, a tab
 * and `{page}`. A field, and a tab, is one thing among the letters: it is put in and
 * taken away whole.
 */

import { Schema, Slice, type Node } from 'prosemirror-model';
import type { EditorProps, EditorView } from 'prosemirror-view';
import { t } from '$lib/i18n';

/** A field that can be put in. */
export interface FieldOf {
  /** As it stands in the words, with what is about it: `{page}`; or a tab, `\t`. */
  said: string;
  name: string;
}

const TAB = '\t';
/** A tab, as one of the fields that are offered. */
export const tabField = (): FieldOf => ({ said: TAB, name: t('dials-tab') });

export const schema = new Schema({
  nodes: {
    doc: { content: 'inline*' },
    text: { group: 'inline' },
    field: {
      group: 'inline',
      inline: true,
      atom: true,
      attrs: { said: {}, name: {} },
      leafText: (node) => node.attrs.said,
      // A count has a menu (`FieldsText.svelte`).
      toDOM: ({ attrs }) => [
        'span',
        {
          class: 'in-words',
          'data-said': attrs.said,
          ...(countOf(attrs.said) ? { role: 'button', 'aria-haspopup': 'menu' } : {}),
        },
        attrs.name,
      ],
    },
  },
});

/** What stands in a field: what it says, and the words right before it and right after it, `{number||.}`. */
const within = (said: string) => said.replace(/^\{|\}$/g, '').split('|');

/** A count as it stands in the words: how it is written, by an example, and the words that go with it. */
export interface CountSaid {
  written: string;
  before: string;
  after: string;
}
/** That of a field; nothing of one that is no count. */
export function countOf(said: string): CountSaid | null {
  const [what, before = '', after = ''] = within(said);
  const [is, written = ''] = /^\s*count(?:-(.+?))?\s*$/.exec(what) ?? [];
  return is === undefined ? null : { written, before, after };
}
/** The same the other way. The words that go with it have none of the signs that tell a field from the words about it. */
export function countSaid({ written, before, after }: CountSaid): string {
  const [first, last] = [before, after].map((words) => words.replace(/[{}|]/g, ''));
  return `{count${written && `-${written}`}${first || last ? `|${first}|${last}` : ''}}`;
}

/**
 * One field, by the name it has among those offered, with the words that go with it; another is told by what stands in it. A
 * count that is written otherwise than in figures has the form of its number after its name.
 */
export function fieldNode(said: string, fields: readonly FieldOf[]): Node {
  const [what, before = '', after = ''] = within(said);
  const { written } = countOf(said) ?? {};
  const is = written ? 'count' : what.trim();
  const known = fields.find((of) => of.said === said || within(of.said)[0].trim() === is);
  const name =
    said === TAB ? (fields.find((of) => of.said === TAB) ?? tabField()).name : known?.name;
  const called = name && written ? t('adjust-field-written', { field: name, form: written }) : name;
  return schema.nodes.field.create({ said, name: before + (called || what.trim()) + after });
}

/** Words with the fields in them as things of their own, on one line. */
export function wordsRead(value: string, fields: readonly FieldOf[]): Node {
  const parts = value.replace(/[\r\n]+/g, ' ').split(/(\{[^{}]+\}|\t)/);
  return schema.node(
    'doc',
    null,
    parts.flatMap((part, i) =>
      i % 2 ? [fieldNode(part, fields)] : part ? [schema.text(part)] : [],
    ),
  );
}

/** The same as a design says them. */
export const wordsWritten = (doc: Node): string => doc.textBetween(0, doc.content.size);

/** What an editor of such words copies and has pasted into it: the words alone, whatever they looked like, with their fields. */
export const wordsMoved = (fields: () => readonly FieldOf[]): Partial<EditorProps> => {
  const read = (text: string) => new Slice(wordsRead(text, fields()).content, 0, 0);
  return {
    clipboardTextSerializer: (slice) => slice.content.textBetween(0, slice.content.size),
    clipboardTextParser: read,
    handlePaste(of, event) {
      const text = event.clipboardData?.getData('text/plain');
      if (text === undefined) return false;
      of.dispatch(of.state.tr.replaceSelection(read(text)));
      return true;
    },
  };
};

/** Puts a field in, in the place of what is selected. */
export const putField = (view: EditorView, { said }: FieldOf, fields: readonly FieldOf[]) =>
  view.dispatch(
    view.state.tr.replaceSelectionWith(fieldNode(said, fields), false).scrollIntoView(),
  );

/** Said of a change that brings what was written elsewhere, as in another field of the same words or by undo. */
export const FROM_OUTSIDE = 'from outside';

/** Has an editor show other words, changed no more than they are: the cursor stays among the letters that it was among. */
export function showWords(view: EditorView, words: string, fields: readonly FieldOf[]) {
  const { doc, tr } = view.state;
  const next = wordsRead(words, fields);
  const start = doc.content.findDiffStart(next.content);
  const end = doc.content.findDiffEnd(next.content);
  if (start === null || !end) return;
  // Where the same letters stand on both sides of what is new, the two ends pass each other.
  const over = Math.max(0, start - Math.min(end.a, end.b));
  tr.replace(start, end.a + over, next.slice(start, end.b + over));
  view.dispatch(tr.setMeta(FROM_OUTSIDE, true));
}
