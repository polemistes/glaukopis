/**
 * The words of a snippet taken in one passage made the writer's own: the mark
 * is taken away. The text is changed in the document itself, as
 * y-prosemirror keeps it: a mark is an attribute of the runs of an `XmlText`.
 */

import * as Y from 'yjs';

/** The name of a mark as the schema has it: y-prosemirror may keep one under its name and eight signs after `--`. */
const plainMark = (name: string) => /^(.*)--[a-zA-Z0-9+/=]{8}$/.exec(name)?.[1] ?? name;

/** The attributes of a run without any mark `taken`; none where nothing else is left. */
function withoutTaken(
  attributes: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!attributes) return undefined;
  const kept = Object.entries(attributes).filter(([name]) => plainMark(name) !== 'taken');
  return kept.length ? Object.fromEntries(kept) : undefined;
}

/**
 * Takes the mark `taken` away from every word of a part of a text, whatever
 * passage it names: the words stay as they are, the writer's own. A snippet
 * of the new shape has no passages (`reshape.ts`).
 */
export function unmarkAll(container: Y.XmlElement | Y.XmlFragment) {
  for (const child of container.toArray()) {
    if (child instanceof Y.XmlElement) unmarkAll(child);
    else if (child instanceof Y.XmlText) {
      let index = 0;
      for (const op of child.toDelta() as {
        insert: unknown;
        attributes?: Record<string, unknown>;
      }[]) {
        const length = typeof op.insert === 'string' ? op.insert.length : 1;
        for (const name of Object.keys(op.attributes ?? {}))
          if (plainMark(name) === 'taken') child.format(index, length, { [name]: null });
        index += length;
      }
    }
  }
}

/**
 * A copy of a part of a text as it is, with its attributes and everything in
 * it, but without the mark `taken` on any of its words: to be put into
 * another text.
 */
export function copyUntaken<T extends Y.XmlElement | Y.XmlText>(part: T): T {
  if (part instanceof Y.XmlText) {
    const text = new Y.XmlText();
    text.applyDelta(
      (part.toDelta() as { insert: unknown; attributes?: Record<string, unknown> }[]).map((op) => {
        const attributes = withoutTaken(op.attributes);
        return attributes ? { insert: op.insert, attributes } : { insert: op.insert };
      }),
    );
    return text as T;
  }
  const element = new Y.XmlElement(part.nodeName);
  for (const [key, value] of Object.entries(part.getAttributes()))
    element.setAttribute(key, value as unknown as string);
  element.insert(
    0,
    part
      .toArray()
      .flatMap((child) =>
        child instanceof Y.XmlElement || child instanceof Y.XmlText ? [copyUntaken(child)] : [],
      ),
  );
  return element as T;
}
