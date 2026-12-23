/**
 * The sign before a paragraph, or how something is numbered, by an example: `•`,
 * `a)`, `§ 1.1`. `@` and a name stands for a word of the document, `@chapter I`,
 * so that the sign is right in every language; here it is shown as that word.
 * What the writer types is kept as it is typed. The core reads them in
 * `crates/pages/src/read/counting.rs`.
 */

/** What the words said by a name after `@` come to in the document. */
export type Words = Readonly<Record<string, string>>;

const NAMED = /@([\p{L}-]+)/gu;

/** A sign as it is printed, where the words of it are known. */
export const signTold = (sign: string, words: Words = {}) =>
  sign.replace(NAMED, (said, name: string) => (Object.hasOwn(words, name) ? words[name] : said));

/**
 * A sign as it is written by hand: as it was typed, whatever words of the
 * document are in it, which are never read back to a name. Where nothing was
 * changed in what was shown, it stays as it was (`was`), so that the words
 * that came with it by their names follow the language of the document until
 * the writer writes in the field.
 */
export function signSaid(written: string, was = '', words: Words = {}): string {
  const text = written.trim();
  return text === signTold(was, words).trim() ? was : text;
}

/** What is offered where nothing else is: signs, numbers, and numbers with each of the words given. */
export function signsOffered(words: Words = {}): string[] {
  const plain = ['•', '–', '1.', '1)', '(1)', 'a.', 'a)', 'A.', 'i.', 'I.', '1.1', '§ 1', '*'];
  return [...plain, ...Object.keys(words).flatMap((name) => [`@${name} 1`, `@${name} I`])];
}
