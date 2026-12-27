/**
 * The settings that several boxes have together, as one has them: those that each of them has, whatever sort of box it
 * is, and that can be said of one on its page. Where they are not alike the value is nothing. Plain functions, tested on their own.
 */

import type { Dial } from '../adjusting';
import type { Group } from './groups';

/** Whether it can be said of each by itself: not of a box on all its pages, nor of a text in all its boxes. */
const isOfOne = (dial: Dial) => dial.here.length > 0 && !dial.ofAll && !dial.ofText;

const same = (a: Dial, b: Dial) =>
  JSON.stringify([a.value, a.named ?? null]) === JSON.stringify([b.value, b.named ?? null]);

/** The groups of the first of some boxes, with what all of them have; `all` are the groups of each. */
export function sharedBy(all: readonly (readonly Group[])[]): Group[] {
  const [first, ...others] = all;
  const dialsOf = (groups: readonly Group[]) => groups.flatMap(({ dials }) => dials);
  const rest = others.map(dialsOf);
  const shared = (dial: Dial): Dial[] => {
    const each = [dial, ...rest.flatMap((dials) => dials.find(({ id }) => id === dial.id) ?? [])];
    if (each.length < all.length || !each.every(isOfOne)) return [];
    // What is nothing to one of them is not a setting that they have together.
    if (each.some(({ off }) => off) && !each.every(({ off }) => off)) return [];
    if (each.every((other) => same(dial, other))) return [dial];
    const { named: _named, part: _part, ...of } = dial;
    return [{ ...of, value: null, mixed: true }];
  };
  const groups = (first ?? []).map((group) => ({ ...group, dials: group.dials.flatMap(shared) }));
  const columns = dialsOf(groups).find(({ id }) => id === 'columns');
  return groups.flatMap((group) => {
    // How wide each column is, is nothing where they have not as many.
    const dials = group.dials.filter(({ id }) => id !== 'widths' || !columns?.mixed);
    if (!dials.length) return [];
    return [{ ...group, dials, told: dials.some(({ mixed }) => mixed) ? '' : group.told }];
  });
}

/** What is said of one of several of a setting that is made of parts, as the line at one side: where one part alone was given, the others are as it has them. */
export const withPart = (dial: Dial, value: unknown): unknown =>
  dial.of === 'edge' && dial.value && value && typeof value === 'object'
    ? { ...(dial.value as object), ...value }
    : value;
