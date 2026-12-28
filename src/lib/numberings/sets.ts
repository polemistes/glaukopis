/**
 * Saved numberings: the numberings of an element kept together under a name, to be added to any element of any document
 * (*Saved numberings* in the list of them). They are a setting of the writer's, and so are there in all their documents
 * and on their other computers. What is added from one is the element's own from then on. What was said by hand at single
 * lines is no part of it.
 */

import type { Numbering } from '$lib/api/numberings';
import { numberingsIn, withIds } from '$lib/project/model/numberings-read';
import { settings, type NumberingSet } from '$lib/state/settings.svelte';
import { newId } from '$lib/util/id';

export type { NumberingSet };

/** The sets there are, by their names. */
export const savedSets = (): readonly NumberingSet[] =>
  [...settings.value.savedNumberings].sort((a, b) => a.name.localeCompare(b.name));

/** A name as a set is called by it. */
export const setName = (name: string): string => name.replace(/\s+/g, ' ').trim();

const key = (name: string) => setName(name).toLocaleLowerCase();
/** The set that a name calls, whatever its case and spaces. */
export const setNamed = (name: string): NumberingSet | undefined =>
  savedSets().find((one) => key(one.name) === key(name));

const write = (sets: readonly NumberingSet[]) => settings.set('savedNumberings', [...sets]);

const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** Saves some numberings as a set, in the place of one by its id where that is given. */
export function saveSet(name: string, numberings: readonly Numbering[], replacing?: string) {
  const made = {
    id: replacing ?? newId(),
    name: setName(name),
    numberings: plain([...numberings]),
  };
  write([...settings.value.savedNumberings.filter(({ id }) => id !== made.id), made]);
}

/** Calls a set something else; not where another has that name, and then false. */
export function renameSet(id: string, name: string): boolean {
  const other = setNamed(name);
  if (other && other.id !== id) return false;
  write(
    settings.value.savedNumberings.map((one) =>
      one.id === id ? { ...one, name: setName(name) } : one,
    ),
  );
  return true;
}

export const deleteSet = (id: string) =>
  write(settings.value.savedNumberings.filter((one) => one.id !== id));

/**
 * The numberings of a set as an element is given them: each with an id of its own, and what names another of the set
 * naming that by its new one. What names one that was not of the set stays as it is.
 */
export function numberingsOfSet({ numberings }: Pick<NumberingSet, 'numberings'>): Numbering[] {
  const all = numberingsIn(plain(numberings));
  const ids = new Map(all.map(({ id }) => [id, newId()]));
  return all.map((of) => withIds(of, (id) => ids.get(id) ?? id));
}
