/** Tags, words a thing taken in has any number of, compared as they are written: `Homer` and `homer` are two. */

/** How many signs a tag has at most. */
export const MAX_TAG_LENGTH = 60;

/** A tag as it is kept: trimmed, spaces within made one, a leading `#` taken away, at most 60 signs. `''` is no tag. */
export function cleanTag(tag: string): string {
  const words = tag.replace(/\s+/g, ' ').trim().replace(/^#/, '').trim();
  return [...words].slice(0, MAX_TAG_LENGTH).join('').trim();
}

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

/** Words in the order words are sorted; those the order holds equal, as `Homer` and `homer`, as they are written. */
export function compareWords(a: string, b: string): number {
  return collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);
}
