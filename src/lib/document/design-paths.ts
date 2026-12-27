/**
 * Where something stands in the design of a document, told by its path: the
 * names from the outermost in, `pages/text/boxes/number/foot`. A name in it
 * has `~1` for a `/` of its own and `~0` for a `~`, as the core reads them.
 */

import { fromStep, isRecord } from '$lib/project/model/page-designs';

export { asStep, fromStep } from '$lib/project/model/page-designs';

/**
 * What the changes of a design come to at a path: each that is said there,
 * above it or under it laid on the one before, in the order the core lays
 * them (that of their paths). Nothing where nothing is said there.
 */
export function saidIn(changes: Readonly<Record<string, unknown>>, path: string): unknown {
  const root: Record<string, unknown> = {};
  const touches = (key: string) =>
    key === path || key.startsWith(`${path}/`) || path.startsWith(`${key}/`);
  for (const key of Object.keys(changes).sort()) {
    if (!touches(key)) continue;
    const steps = key.split('/').map(fromStep);
    let at = root;
    for (const step of steps.slice(0, -1)) {
      if (!isRecord(at[step])) at[step] = {};
      at = at[step] as Record<string, unknown>;
    }
    at[steps[steps.length - 1]] = structuredClone(changes[key]);
  }
  return path
    .split('/')
    .map(fromStep)
    .reduce<unknown>((at, step) => (isRecord(at) ? at[step] : undefined), root);
}
