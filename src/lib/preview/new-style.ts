/**
 * The styles a new style can begin from, found by the words of their names
 * as the browser of styles finds them (the core's `Styles::search`): each
 * word given begins a word of the title or of the id, letters folded, the
 * shortest titles first. Without words, every style, by its name.
 */

import type { StyleSummary } from '$lib/api/documents';

/** Words as they are compared: lower case, without accents, split at whatever is not a letter or a digit. */
const words = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

export function stylesFound(styles: readonly StyleSummary[], query: string): StyleSummary[] {
  const asked = words(query);
  const byName = (a: StyleSummary, b: StyleSummary) => a.title.localeCompare(b.title);
  if (!asked.length) return [...styles].sort(byName);
  return styles
    .filter((s) => {
      const has = words(`${s.title} ${s.id}`);
      return asked.every((w) => has.some((h) => h.startsWith(w)));
    })
    .sort((a, b) => a.title.length - b.title.length || byName(a, b));
}
