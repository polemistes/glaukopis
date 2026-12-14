/**
 * How many of each division a document comes to, by the rules of its type:
 * *No parts · 12 chapters*. Which element is which the core has told
 * (`Numbers.divisions`); it is only counted here.
 */

import { has, languages, primary, t } from '$lib/i18n';
import type { Numbers } from '$lib/figures/numbering.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { divisionsAt, type Division } from './divisions';

export interface Comes extends Division {
  count: number;
}

const plain = (name: string) => name.trim().toLowerCase();

/**
 * How many elements of the document at `at` are each of its divisions, from
 * the outermost in: none where the document is divided into nothing; nothing
 * while that is still to be told of the type it has now.
 */
export function comesTo(
  project: Project,
  at: string,
  { divisions, divided }: Pick<Numbers, 'divisions' | 'divided'>,
): Comes[] | undefined {
  const all = divisionsAt(project, at);
  if (!all.length) return [];
  if (all.map(({ name }) => name).join('\n') !== divided?.join('\n')) return undefined;
  const are = Object.values(divisions).map(plain);
  return all.map((division) => ({
    ...division,
    count: are.filter((name) => name === plain(division.name)).length,
  }));
}

/**
 * That in words. *12 chapters* where the document is in the language of the
 * interface; else the word of the document with the number, *Kapittel: 12*,
 * as it is of a division that its design has a name of its own for.
 */
export function comesToWords(
  { name, word, count }: Comes,
  language: string | null | undefined,
): string {
  const id = `chooser-comes-to-${plain(name).replace(/\s+/g, '-')}`;
  const same = primary(language || 'en') === primary(languages.current);
  if (same && has(id)) return t(id, { count });
  return t('chooser-comes-to', { word, count });
}
