/**
 * At which side of the spine a page stands, and which page faces it, as the core has it (`at_left`,
 * `opens` and `faced_by` in `crates/pages/src/read/sheet.rs`): asked here, and worked out nowhere else.
 */

/** What says at which side the pages of a document stand. */
export interface Sides {
  /** No page faces another. */
  single: boolean;
  /** The first page stands at the left, and not at the right. */
  firstLeft?: boolean;
  /** The book is bound at the right: of two that face each other the one at the right comes first. */
  boundRight?: boolean;
}

/** Whether a page, counted from 1, stands at the left of two that face each other. */
export const atLeft = (n: number, { single, firstLeft = false }: Sides) =>
  !single && (n % 2 === 0) !== firstLeft;

/** Whether it is the first of two that face each other, as they are read. */
export const opens = (n: number, sides: Sides) =>
  !sides.single && atLeft(n, sides) !== !!sides.boundRight;

/** The page that faces it, of so many as there are; nothing where none does. */
export function facedBy(n: number, sides: Sides, count = Infinity): number | null {
  if (sides.single) return null;
  if (opens(n, sides)) return n < count ? n + 1 : null;
  return n > 1 ? n - 1 : null;
}
