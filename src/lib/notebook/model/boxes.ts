/**
 * The boxes of a tree in which things are taken in (`tree/snippets.svelte.ts`): a
 * thing lies in one box. The first, where everything lands, has the fixed id
 * `first` and no name; what is read from another program's notes lies in one of
 * its own, named after it.
 */

/** The id of the first box. */
export const FIRST_BOX = 'first';

/** A box's name as it is kept: spaces within made one, trimmed. */
export function cleanBoxName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}
