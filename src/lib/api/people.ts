/**
 * The people of a document, as the core has them too.
 */

export interface Person {
  name: string;
  affiliation?: string;
  email?: string;
  orcid?: string;
}

/** What a person did for a document: wrote it, edited it, or translated it. */
export type Role = 'author' | 'editor' | 'translator';

/** A person who had a part in a document, and which. */
export type Contributor = Person & { role: Role };
