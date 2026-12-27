/**
 * What the designs of pages of a document say of the boxes on them, laid together as the core lays them
 * (`crates/pages/src/read/sheet.rs`): the design that the type gave, what was changed since over that, and each design
 * of pages over those that it is based on. Plain functions over plain data.
 */

import type { DesignChanges } from '$lib/api/pages';

/** The design of pages that all others are based on, but where they say another. */
export const TEXT = 'text';

export type Said = Record<string, unknown>;
export const isRecord = (value: unknown): value is Said =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** A name, as it stands in the path of something that a design says: `~1` for a `/` of its own, and `~0` for a `~`. */
export const asStep = (name: string) => name.replace(/~/g, '~0').replace(/\//g, '~1');

/** A name in a path, as it is. */
export const fromStep = (step: string) => step.replace(/~1/g, '/').replace(/~0/g, '~');

/** What is said at some steps into something; nothing where that is not there. */
export const saidAt = (of: unknown, ...steps: string[]): unknown =>
  steps.reduce<unknown>((there, step) => (isRecord(there) ? there[step] : undefined), of);

/**
 * Some pieces of a design by their names, as `pages`, with what was changed laid over what the type gave, in the order
 * that the core lays it, but for changes that are to be `without`.
 */
export function laidPieces<Name extends string>(
  design: Readonly<Said>,
  changes: readonly DesignChanges[],
  names: readonly Name[],
  without: (path: string) => boolean = () => false,
): Record<Name, Said> {
  const root: Said = {};
  for (const name of names) root[name] = structuredClone(design[name] ?? {});
  for (const said of changes)
    for (const path of Object.keys(said).sort()) {
      const steps = path.split('/').map(fromStep);
      if (!names.some((name) => name === steps[0]) || without(path)) continue;
      let there = root;
      for (const step of steps.slice(0, -1)) {
        if (!isRecord(there[step])) there[step] = {};
        there = there[step] as Said;
      }
      there[steps[steps.length - 1]] = structuredClone(said[path]);
    }
  for (const name of names) if (!isRecord(root[name])) root[name] = {};
  return root as Record<Name, Said>;
}

/** A design of pages and those it is based on, the nearest first. */
export function chainOf(pages: Said, design: string): string[] {
  const out: string[] = [];
  for (let name: string | null = design; name !== null && !out.includes(name);) {
    out.push(name);
    const based: unknown = saidAt(pages, name, 'based');
    name = typeof based === 'string' ? based : name === TEXT ? null : TEXT;
  }
  return out;
}

/**
 * What a design of pages says of a box, with what those it is based on say: for both sides, nothing where its pages have
 * none such; and besides at the left of the spine, where that holds over all that is said for both.
 */
export function sidesOf(
  pages: Said,
  design: string,
  name: string,
): { both: Said | null; left: Said } {
  // The box of the running text is there without a word of it, on every page that does not say it is gone.
  let out: Said | null = name === TEXT ? { carries: 'text' } : null;
  let atLeft: Said = {};
  for (const one of chainOf(pages, design).reverse()) {
    const said = saidAt(pages, one, 'boxes', name);
    if (said === null) [out, atLeft] = [null, {}];
    else if (isRecord(said)) out = { ...out, ...said };
    const there = saidAt(pages, one, 'left', 'boxes', name);
    if (isRecord(there)) atLeft = { ...atLeft, ...there };
  }
  return { both: out, left: atLeft };
}
