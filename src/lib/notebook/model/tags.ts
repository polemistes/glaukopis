/**
 * The tags of snippets (`docs/plans/the-notebook.md`, stage 2): words a snippet
 * has any number of, kept on it as a `Y.Map` used as a set (the tag to
 * `true`). Tags are compared as they are written: `Homer` and `homer` are
 * two. The list of all tags with how many snippets have each is kept by
 * `Notebook`, as snippets are read.
 */

import * as Y from 'yjs';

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

/** The tags a snippet has, as its document holds them: none where it has no set of them. */
export function tagsIn(snippet: Y.Map<unknown>): string[] {
  const set = snippet.get('tags');
  if (!(set instanceof Y.Map)) return [];
  const out: string[] = [];
  for (const [tag, value] of set) if (value === true && tag) out.push(tag);
  return out.sort(compareWords);
}

/**
 * How many snippets have each tag, kept up as snippets are read, one snippet at a
 * time: what a snippet had is taken away and what it has now is added.
 */
export class TagCounts {
  #counts = new Map<string, number>();
  /** Whether the counts changed since the list was last made. */
  #changed = false;

  /** A snippet had `before` and has `after`. */
  change(before: readonly string[], after: readonly string[]) {
    if (before.length === after.length && before.every((t, i) => t === after[i])) return;
    for (const tag of before) {
      const left = (this.#counts.get(tag) ?? 0) - 1;
      if (left > 0) this.#counts.set(tag, left);
      else this.#counts.delete(tag);
    }
    for (const tag of after) this.#counts.set(tag, (this.#counts.get(tag) ?? 0) + 1);
    this.#changed = true;
  }

  clear() {
    this.#counts.clear();
    this.#changed = true;
  }

  /** The list of tags with their counts, sorted as words are; null where nothing changed since it was last asked for. */
  takeList(): { tag: string; count: number }[] | null {
    if (!this.#changed) return null;
    this.#changed = false;
    return [...this.#counts]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => compareWords(a.tag, b.tag));
  }
}
