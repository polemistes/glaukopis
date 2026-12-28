/**
 * *Text* and *In cross-references* of a numbering as they are shown and typed: `%{Chapter}:%n`, with the number of another
 * numbering by the name of that. They are kept with its id (`%{id}`, see `patterned` in `project/model/numberings.ts`), and
 * so follow where it is called something else.
 */

import type { Numbering } from '$lib/api/numberings';
import { namedIn } from '$lib/project/model/numberings';
import { toldApart } from './names';

/** What is printed where nothing is said: the number alone. */
export const NUMBER_ALONE = '%n';

/** A numbering that is gone, or that does not reach here. */
const GONE = '?';

const SIGNS = /%(%|n|\{([^}]*)\})/g;

/**
 * The names that a pattern can have in it, by the ids of the numberings: `called` is what each is called where they are listed.
 * What one names that is not among the others is `?`.
 */
export function namesIn(
  pattern: string | undefined,
  others: readonly Numbering[],
  called: ReadonlyMap<string, string>,
) {
  const known = others.map(({ id }) => id);
  return toldApart([
    // A bracket in a name would end it.
    ...known.map(
      (id) => [id, (called.get(id) ?? GONE).replace(/\{/g, '(').replace(/\}/g, ')')] as const,
    ),
    ...namedIn(pattern)
      .filter((id) => !known.includes(id))
      .map((id) => [id, GONE] as const),
  ]);
}

/** A pattern as it is shown, with the names in the place of the ids. */
export const patternShown = (pattern: string, names: ReadonlyMap<string, string>): string =>
  pattern.replace(SIGNS, (sign, _, id: string | undefined) =>
    id === undefined ? sign : `%{${names.get(id) ?? GONE}}`,
  );

/** The same as it is kept; nothing where a name in it is that of none. */
export function patternKept(shown: string, names: ReadonlyMap<string, string>): string | null {
  const key = (name: string) => name.trim().toLocaleLowerCase();
  const ids = new Map([...names].map(([id, name]) => [key(name), id]));
  let isKnown = true;
  const kept = shown.replace(SIGNS, (sign, _, name: string | undefined) => {
    if (name === undefined) return sign;
    const id = ids.get(key(name));
    if (id === undefined) isKnown = false;
    return `%{${id}}`;
  });
  return isKnown ? kept : null;
}
