/** By what it is told whether a text is what it was, as whether the original of a copy has changed since the copy was made. */

import type { Block } from '$lib/api/text';

/**
 * A text in few signs, by which it is told whether two texts are the same:
 * its length, and two numbers made of all its signs.
 */
function printOf(text: string): string {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b + c, 0x85ebca6b) ^ (b >>> 13);
  }
  return `${text.length}.${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}`;
}

/**
 * A name and a text in few signs. The ids by which things in the text are pointed to are not among it: they come as
 * something points there, and nothing is written then.
 */
export function fingerprintOf(titleHtml: string, blocks: readonly Block[]): string {
  const text = JSON.stringify(blocks, function (key, value) {
    return key === 'id' && 'kind' in this ? undefined : value;
  });
  return printOf(`${titleHtml}\n${text}`);
}
