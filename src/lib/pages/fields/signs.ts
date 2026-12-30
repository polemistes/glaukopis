/**
 * The sign before a paragraph, or how something is numbered, by an example: `•`,
 * `a)`, `§ 1.1`. `@` and a name stands for a word of the document, `@chapter I`,
 * so that the sign is right in every language; here it is shown as that word.
 * What the writer types is kept as it is typed. The core reads them in
 * `crates/pages/src/read/counting.rs`.
 */

import { withNames, type NamedWords } from '$lib/document/words';
import { QUOTATION_MARK } from '$lib/editor/base/kinds';

/** What the words said by a name after `@` come to in the document. */
export type Words = NamedWords;

/** A sign as it is printed, where the words of it are known. */
export const signTold = (sign: string, words: Words = {}) => withNames(sign, words);

/**
 * A sign as it is written by hand: as it was typed, whatever words of the
 * document are in it, which are never read back to a name. Where nothing was
 * changed in what was shown, it stays as it was (`was`), so that the words
 * that came with it by their names follow the language of the document until
 * the writer writes in the field. The spaces at its ends are left out, but where they are of it (`exact`).
 */
export function signSaid(written: string, was = '', words: Words = {}, exact = false): string {
  const as = (text: string) => (exact ? text : text.trim());
  return as(written) === as(signTold(was, words)) ? was : as(written);
}

/** What is offered to stand before the words of a kind and after them. */
export const ABOUT: Readonly<Record<string, readonly string[]>> = {
  signBefore: [QUOTATION_MARK, '(', '[', '– ', '— '],
  signAfter: [QUOTATION_MARK, ')', ']', ' –', ' —', ':'],
};

/** What is offered where nothing else is: signs, numbers, and numbers with each of the words given. */
export function signsOffered(words: Words = {}): string[] {
  const plain = ['•', '–', '1.', '1)', '(1)', 'a.', 'a)', 'A.', 'i.', 'I.', '1.1', '§ 1', '*'];
  return [...plain, ...Object.keys(words).flatMap((name) => [`@${name} 1`, `@${name} I`])];
}
