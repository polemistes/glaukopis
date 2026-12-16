/**
 * The document types of the writer's own that an earlier version kept on this
 * computer, each by its id with the type that comes with Glaukopis nearest to
 * it, as the computer said them when the window began (`home/shaping.ts`):
 * what a project is brought into shape with as it is opened (`migrate.ts`).
 * Nothing until they are read, and nothing where the window does not read
 * them: a project that says such a type is then brought into shape by the
 * next window that does.
 */

import type { TypesBefore } from './migrate';

let known: TypesBefore = {};

/** The types as they were last said. */
export const typesBefore = (): TypesBefore => known;

/** Says the types, as the computer read them. */
export function knowTypesBefore(types: TypesBefore) {
  known = types;
}
