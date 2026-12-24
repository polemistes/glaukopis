/** Words that a document says of its design, in which a word after `@` is one of the language of the document: `@figure` is *Figur* there. */

import { term } from '$lib/i18n';

/** The words as they are read in the language of a document. */
export const inLanguage = (words: string, language: string | null | undefined): string =>
  words.replace(
    /@([\p{Alphabetic}-]+)/gu,
    (_, name: string) =>
      term(language, `document-${name}`) ?? term('en', `document-${name}`) ?? name,
  );
