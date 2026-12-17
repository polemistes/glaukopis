/**
 * Words with fields in them, as a design says them: `{number} {name}`, a tab
 * and `{page}`. A field, and a tab, is one thing among the letters: it is put in and
 * taken away whole. Where the words may have lines, as those of a box, a new
 * line is one thing too, written as a line ends.
 */

import { Schema, type Node } from 'prosemirror-model';
import { t } from '$lib/i18n';

/** A field that can be put in. */
export interface FieldOf {
  /** As it stands in the words, with what is about it: `{page}`; or a tab, `\t`. */
  said: string;
  name: string;
}

export const TAB = '\t';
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
      toDOM: ({ attrs }) => ['span', { class: 'in-words', 'data-said': attrs.said }, attrs.name],
    },
    line: {
      group: 'inline',
      inline: true,
      selectable: false,
      leafText: () => '\n',
      toDOM: () => ['br'],
    },
  },
});

/** A new line, where the words may have lines. */
export const lineNode = (): Node => schema.nodes.line.create();

const within = (said: string) => said.replace(/^\{|\}$/g, '').trim();

/** One field, by the name it has among those offered; another is told by what stands in it. */
export function fieldNode(said: string, fields: readonly FieldOf[]): Node {
  const known = fields.find((of) => of.said === said || within(of.said) === within(said));
  const name =
    said === TAB ? (fields.find((of) => of.said === TAB) ?? tabField()).name : known?.name;
  return schema.nodes.field.create({ said, name: name || within(said) });
}

/** Words with the fields in them as things of their own; and their lines, where they may have some, else a space for each. */
export function wordsRead(value: string, fields: readonly FieldOf[], lines = false): Node {
  const said = lines ? value.replace(/\r\n?/g, '\n') : value.replace(/[\r\n]+/g, ' ');
  const parts = said.split(/(\{[^{}]+\}|\t|\n)/);
  return schema.node(
    'doc',
    null,
    parts.flatMap((part, i) =>
      part === '\n'
        ? [lineNode()]
        : i % 2
          ? [fieldNode(part, fields)]
          : part
            ? [schema.text(part)]
            : [],
    ),
  );
}

/** The same as a design says them. */
export const wordsWritten = (doc: Node): string => doc.textBetween(0, doc.content.size);
