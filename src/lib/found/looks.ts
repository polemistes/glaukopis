/**
 * How a citation looks that is made of text: as that text did, where the writer gave it its looks and not the program
 * that wrote it.
 */

import type { InlineText } from '$lib/api/text';

type Marks = InlineText['marks'];

/** What is only ever given by hand. */
const BY_HAND = ['underline', 'strike', 'ground'];
/** What a reference style gives as well: a title that stands for a work, *ibid.*, the number of one. */
const BY_STYLES = ['em', 'strong'];

/**
 * The marks that a citation has which is made of the pieces of text given: those that both the first and the last of
 * them have, since a title in the middle has its own. What a style could have given the whole of it as well is taken
 * where it begins with a bracket, which no style sets so, or where the words right beside it (`beside`) have it too.
 */
export function looksOf(
  pieces: readonly Pick<InlineText, 'text' | 'marks'>[],
  beside: readonly (Marks | undefined)[],
): Marks | undefined {
  const said = pieces.filter(({ text }) => text.trim());
  const [first, last] = [said[0], said.at(-1)];
  if (!first || !last) return undefined;
  const isBracketed = /^\s*[([{]/.test(first.text);
  const has = (name: string) =>
    !!first.marks[name] && JSON.stringify(first.marks[name]) === JSON.stringify(last.marks[name]);
  const names = [
    ...BY_HAND.filter(has),
    ...BY_STYLES.filter(
      (name) => has(name) && (isBracketed || beside.some((marks) => marks?.[name])),
    ),
  ];
  return names.length
    ? Object.fromEntries(names.map((name) => [name, first.marks[name]]))
    : undefined;
}
