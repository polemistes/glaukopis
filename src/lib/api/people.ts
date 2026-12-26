/**
 * The people of a document, as the core has them too.
 */

export interface Person {
  name: string;
  affiliation?: string;
  email?: string;
  orcid?: string;
}

/** What a person did for a document: wrote it, edited it, translated it, made its images, or what the writer calls it. */
export type Role = 'author' | 'editor' | 'translator' | 'illustrator' | 'other';

/** A person who had a part in a document, and which. */
export type Contributor = Person & {
  role: Role;
  /** Where the role is `other`: what it is in the writer's own words, *Photographer*, *foreword by*, printed as it is before the name. */
  called?: string;
};
