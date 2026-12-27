/**
 * Words that a design says, in which a name after `@` is that word in the language of the document: `@figure` is
 * *Figur* there. What stands after an `@` and is no such name is as it was written, with its `@`. The pages read them
 * by the same rule (`crates/pages/src/read/counting.rs`), and both are held to `tests/named-words.json`.
 */

import { term } from '$lib/i18n';

/** A name after an `@`, words of letters with a hyphen between them: the hyphen of `@figure-1` is none of it. */
const NAMED = /@([\p{Alphabetic}-]*\p{Alphabetic})/gu;

/** What the names after an `@` come to, by the names. */
export type NamedWords = Readonly<Record<string, string>>;

/** The word that a document in a language has by a name, or the English one; nothing where there is none. */
const wordNamed = (name: string, language: string | null | undefined): string | null =>
  term(language, `document-${name}`) ?? term('en', `document-${name}`);

/** What the names in some words come to in the language of a document: those alone that are names. */
export const namesIn = (words: string, language: string | null | undefined): NamedWords =>
  Object.fromEntries(
    [...words.matchAll(NAMED)].flatMap(([, name]) => {
      const word = wordNamed(name, language);
      return word === null ? [] : [[name, word]];
    }),
  );

/** Words with what the names in them come to, where that is known. */
export const withNames = (words: string, named: NamedWords): string =>
  words.replace(NAMED, (said, name: string) => (Object.hasOwn(named, name) ? named[name] : said));

/** The words as they are read in the language of a document. */
export const inLanguage = (words: string, language: string | null | undefined): string =>
  withNames(words, namesIn(words, language));
