/**
 * A passage as the project holds it, read as a node of ProseMirror with all it holds, so that the text can
 * be searched and changed where no editor is bound to it.
 */

import * as Y from 'yjs';
import type { Attrs, Mark, Node } from 'prosemirror-model';
import { bodySchema } from '$lib/project/model/schema';

/**
 * What holds a passage, as a node of ProseMirror, with all it holds. It
 * throws where the text holds what the schema does not know: such a text is
 * left as it is.
 */
export function nodeOf(holder: Y.XmlElement): Node {
  return bodySchema.node(holder.nodeName, holder.getAttributes() as Attrs, inlines(holder));
}

/**
 * The name of a mark as the schema has it: y-prosemirror keeps a mark that
 * may overlap itself under its name and eight signs more.
 */
export function markName(name: string): string {
  return /^(.*)--[a-zA-Z0-9+/=]{8}$/.exec(name)?.[1] ?? name;
}

function inlines(parent: Y.XmlElement): Node[] {
  const out: Node[] = [];
  for (const child of parent.toArray()) {
    if (child instanceof Y.XmlText) {
      for (const op of child.toDelta() as {
        insert: unknown;
        attributes?: Record<string, unknown>;
      }[]) {
        if (typeof op.insert !== 'string') throw new Error('something that is no text');
        if (!op.insert) continue;
        const marks: Mark[] = Object.entries(op.attributes ?? {}).map(([name, value]) =>
          bodySchema.mark(markName(name), value as Attrs),
        );
        out.push(bodySchema.text(op.insert, marks));
      }
    } else if (child instanceof Y.XmlElement) {
      out.push(bodySchema.node(child.nodeName, child.getAttributes() as Attrs, inlines(child)));
    }
  }
  return out;
}
