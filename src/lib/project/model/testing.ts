/** Texts as no editor writes them now, for the tests. */

import * as Y from 'yjs';
import type { Block } from '$lib/api/text';
import { writeBody } from './blocks';
import { paragraph } from './text';

/**
 * Writes *Sing*, with a note that has a note within it, as one that was pasted there came to stand once:
 * *See: The wrath*, the note with these words, *of Achilles*.
 */
export function noteInNote(body: Y.XmlFragment, words: string) {
  const text = (words: string) => ({ kind: 'text' as const, text: words, marks: {} });
  const note = { kind: 'footnote' as const, content: [text('See: The wrath')] };
  writeBody(body, [paragraph([text('Sing'), note])] satisfies Block[]);
  const outer = (body.get(0) as Y.XmlElement).get(1) as Y.XmlElement;
  const inner = new Y.XmlElement('footnote');
  outer.insert(1, [inner, new Y.XmlText(' of Achilles')]);
  if (words) inner.insert(0, [new Y.XmlText(words)]);
}
