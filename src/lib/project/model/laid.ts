/**
 * One design laid over another, as the core lays them (`laid_over` and `put_at` in
 * `crates/pages/src/read/design.rs`), for what the window is to know at once: which option of a choice
 * a document has, and what the design comes to with another. The pages themselves are never made of
 * what is laid here.
 */

import type { DesignChanges } from '$lib/api/pages';
import { isWithScripts } from '$lib/fonts/said';
import { asStep, fromStep } from './design-paths';

export type Said = Record<string, unknown>;

export const isRecord = (value: unknown): value is Said =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** What a length was asked to be more, where it was that and not fixed. */
const askedMore = (value: unknown): number | null =>
  isRecord(value) && Object.keys(value).length === 1 && typeof value.by === 'number'
    ? value.by
    : null;

/** Whether a value is what something is said to be, and no set of things that each are said: a font is one with those for scripts beside it. */
export const isLeaf = (value: unknown): boolean =>
  !isRecord(value) || askedMore(value) !== null || isWithScripts(value);

/** What a length is a part of another by: one that is fixed ends that. */
const PART_OF: Readonly<Record<string, string>> = { size: 'scale', lineSpacing: 'lineScale' };

/** A design, or a piece of one, laid over another. A null is a value; what a box carries is one thing or another. */
export function laidOver(under: unknown, said: unknown): unknown {
  if (!isRecord(under) || !isRecord(said) || isWithScripts(said)) return structuredClone(said);
  const out: Said = { ...under };
  for (const [name, value] of Object.entries(said)) {
    const part = PART_OF[name];
    if (part && typeof value === 'number' && !(part in said)) delete out[part];
    out[name] =
      name in out && name !== 'carries' ? laidOver(out[name], value) : structuredClone(value);
  }
  return out;
}

const more = (before: unknown, by: number): unknown => {
  if (typeof before === 'number') return before + by;
  const asked = askedMore(before);
  return { by: asked === null ? by : asked + by };
};

/** Puts a value at a path of a design, which is changed; not where there is something else than a set on the way. */
export function putAt(design: Said, path: string, value: unknown) {
  const names = path.split('/').map(fromStep);
  const last = names.pop()!;
  let at = design;
  for (const name of names) {
    if (!(name in at)) at[name] = {};
    const next = at[name];
    if (!isRecord(next)) return;
    at = next;
  }
  if (PART_OF[last] && typeof value === 'number') delete at[PART_OF[last]];
  const by = askedMore(value);
  at[last] = by === null ? structuredClone(value) : more(at[last], by);
}

/** Takes away what stands at a path of a design, which is changed. */
export function takeAt(design: Said, path: string) {
  const names = path.split('/').map(fromStep);
  const last = names.pop()!;
  const over = names.reduce<unknown>((at, name) => (isRecord(at) ? at[name] : undefined), design);
  if (isRecord(over)) delete over[last];
}

/** What stands at a path of a design. */
export const valueAt = (design: unknown, path: string): unknown =>
  path
    .split('/')
    .map(fromStep)
    .reduce<unknown>(
      (at, name) => (isRecord(at) && Object.hasOwn(at, name) ? at[name] : undefined),
      design,
    );

/** A design with what is said otherwise laid in, each change at its path, in the order the core lays them. */
export function withChanges(design: Said, changes: DesignChanges): Said {
  const out = structuredClone(design);
  for (const path of Object.keys(changes).sort()) putAt(out, path, changes[path]);
  return out;
}

/** Every value that a piece of design says, by its path; an empty set is one. */
export function* saidAll(piece: unknown, path = ''): Generator<[path: string, value: unknown]> {
  if (isLeaf(piece) || !Object.keys(piece as Said).length || path.endsWith('/carries')) {
    if (path) yield [path, piece];
    return;
  }
  for (const [name, value] of Object.entries(piece as Said))
    yield* saidAll(value, path ? `${path}/${asStep(name)}` : asStep(name));
}

/** Whether two values are the same: numbers where they are near. What is not said is not the same as null, which lets go of what is said further out. */
export function isSame(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-6;
  if (isRecord(a) && isRecord(b))
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((name) =>
      isSame(a[name], b[name]),
    );
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((one, i) => isSame(one, b[i]));
  return a === b;
}

/** Whether what stands at a path is there as a whole or is not there: a box, a design of pages, which pages an element has. */
export const isWhole = (path: string): boolean =>
  /(^|\/)boxes\/[^/]+$|^(pages|uses)\/[^/]+$/.test(path);

/** The paths at which two designs differ, each as far out as what stands there is one thing. */
export function* differing(a: unknown, b: unknown, path = ''): Generator<string> {
  const sets = [a, b].filter((one) => one !== undefined);
  const goesIn =
    sets.every((one) => !isLeaf(one)) &&
    !path.endsWith('/carries') &&
    (sets.length === 2 || !isWhole(path));
  if (!goesIn) {
    // A box that was let go of is there no more than one that never was.
    const none = isWhole(path) && (a ?? null) === null && (b ?? null) === null;
    if (!none && !isSame(a, b)) yield path;
    return;
  }
  const names = new Set(sets.flatMap((one) => Object.keys(one as Said)));
  for (const name of names)
    yield* differing(
      (a as Said | undefined)?.[name],
      (b as Said | undefined)?.[name],
      path ? `${path}/${asStep(name)}` : asStep(name),
    );
}
