/**
 * The sign before a paragraph, or how something is numbered, by an example: `•`,
 * `a)`, `§ 1.1`. `@` and a name stands for a word of the document, `@chapter I`,
 * so that the sign is right in every language; here it is shown as that word,
 * and what is written is read back to it. The core reads them in
 * `pages/counting.rs`.
 */

/** What the words said by a name after `@` come to in the document. */
export type Words = Readonly<Record<string, string>>;

const NAMED = /@([\p{L}-]+)/gu;

/** A sign as it is printed, where the words of it are known. */
export const signTold = (sign: string, words: Words = {}) =>
  sign.replace(NAMED, (said, name: string) => (Object.hasOwn(words, name) ? words[name] : said));

/** A sign as it is written by hand, with the words of the document in it by their names. */
export function signSaid(written: string, words: Words = {}): string {
  const text = written.trim();
  const known = Object.entries(words)
    .filter(([, word]) => word.trim())
    // Of two that begin alike the longer is meant.
    .sort(([, a], [, b]) => b.length - a.length);
  const letter = (c: string | undefined) => c !== undefined && /[\p{L}\p{M}]/u.test(c);
  let out = '';
  for (let i = 0; i < text.length;) {
    const begins = !letter(text[i - 1]) && text[i - 1] !== '@';
    const found =
      begins &&
      known.find(([, word]) => text.startsWith(word, i) && !letter(text[i + word.length]));
    out += found ? `@${found[0]}` : text[i];
    i += found ? found[1].length : 1;
  }
  return out;
}

/** What is offered where nothing else is: signs, numbers, and numbers with each of the words given. */
export function signsOffered(words: Words = {}): string[] {
  const plain = ['•', '–', '1.', '1)', '(1)', 'a.', 'a)', 'A.', 'i.', 'I.', '1.1', '§ 1', '*'];
  return [...plain, ...Object.keys(words).flatMap((name) => [`@${name} 1`, `@${name} I`])];
}
