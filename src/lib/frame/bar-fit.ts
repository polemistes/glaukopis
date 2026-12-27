/**
 * How much of the bar of a side goes into its menu More, so that the bar
 * stays one line. The bar is folded by levels, one group of
 * buttons at a time, the least used first:
 *
 * 1. the marks of whitespace;
 * 2. spelling;
 * 3. Find;
 * 4. undo and redo;
 * 5. the two menus of kinds show their icon and not the kind's name;
 * 6. the outline's button;
 * 7. the highlighter;
 * 8. Insert;
 * 9. bold, italic and the other marks;
 * 10. the two menus of kinds.
 *
 * While the pages of the document are shown, the first two levels are of
 * their tools, which then stand in the place of the writing tools: one page
 * or two and the borders of the boxes, with the window of their own, and the
 * steps of the zoom; at the fifth the page in view is said without how
 * many there are; at the sixth the switch that keeps the page breaks goes too, and
 * after it Levels, Add, the panel, and last how large the pages are.
 *
 * What a level needs is measured while the bar stands at it, and kept: the
 * bar goes back a level only where the room is at least what that level
 * needed when it was last measured, so that a level that does not fit is
 * never brought back only to be folded again. A level not yet measured is
 * tried once, and then known.
 */

/** The deepest level: everything that can go into More has gone. */
export const DEEPEST = 10;

/** What a level puts into More, or shows otherwise. */
export const folds = (level: number) => ({
  breaks: level >= 1,
  spelling: level >= 2,
  find: level >= 3,
  undo: level >= 4,
  narrow: level >= 5,
  outline: level >= 6,
  light: level >= 7,
  insert: level >= 8,
  marks: level >= 9,
  kinds: level >= 10,
});

/**
 * The level the bar is to stand at, given the one it stands at, what that
 * one needs now (`need`, the width of its buttons), and the room it has.
 * `needs` keeps what each level needed when it was measured, and is written
 * here.
 */
export function refit(level: number, need: number, room: number, needs: number[]): number {
  needs[level] = need;
  if (need > room) return Math.min(DEEPEST, level + 1);
  if (level === 0) return 0;
  const below = needs[level - 1];
  return below === undefined || below <= room ? level - 1 : level;
}
