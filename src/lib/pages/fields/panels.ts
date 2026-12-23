/**
 * The panels of a page, as a design of pages says them (`Panel` in `crates/pages/src/read/sheet.rs`): the parts between
 * its edges and where it is folded, each by its width in points from the inner edge, or the word
 * `spine`, which is as wide as the spine of the book comes to.
 */

export type Panel = number | 'spine';

const MM = 72 / 25.4;
/** Kept no more exact than anyone can see. */
const rounded = (points: number) => Math.round(points * 1e4) / 1e4;

/** The panels said of a page, as they are told; none where what is told is no such list. */
export const panelsOf = (value: unknown): Panel[] =>
  Array.isArray(value)
    ? value.filter((one): one is Panel => one === 'spine' || (typeof one === 'number' && one > 0))
    : [];

/**
 * One more panel: on a page that has none, the page as it is in two halves; else one as wide as the
 * last that has a width, after the others.
 */
export function added(panels: readonly Panel[], width: number): Panel[] {
  if (!panels.length) return [rounded(width / 2), rounded(width / 2)];
  const last = [...panels].reverse().find((one): one is number => one !== 'spine');
  return [...panels, last ?? rounded(width / 2)];
}

/** Without one of them; a page of one panel is a page of that width, and is said so. */
export const without = (panels: readonly Panel[], i: number): Panel[] =>
  panels.filter((_, n) => n !== i);

/**
 * One of them made the spine, or the spine made a panel as wide as it came to (a centimetre where
 * that is not known). There is one spine at the most: another that was is given the width it came to.
 */
export function spineAt(panels: readonly Panel[], i: number, spine: number | null): Panel[] {
  const wide = spine && spine > 0 ? spine : 10 * MM;
  if (panels[i] === 'spine') return panels.map((one, n) => (n === i ? wide : one));
  return panels.map((one, n) => (n === i ? 'spine' : one === 'spine' ? wide : one));
}

/** One of them given another width. */
export const widened = (panels: readonly Panel[], i: number, width: number): Panel[] =>
  panels.map((one, n) => (n === i ? rounded(width) : one));
