/**
 * The small things the emoji picker (`EmojiPicker.svelte`) is made of that
 * need no page: the way the arrows move through the grid. The emojis chosen
 * last are in `state/emojis.ts`, as they are kept.
 */

/** How many emojis the grid has to a row. */
export const EMOJI_COLUMNS = 8;

/**
 * Where an arrow, Home or End moves from the emoji at `at` of `count` in a
 * grid of `columns` to a row, or null for a key that moves nowhere. Down
 * from a place with nothing under it goes to the last emoji; up from the
 * first row, and left of the first, and right of the last, stay where they are.
 */
export function movedInGrid(
  key: string,
  at: number,
  count: number,
  columns = EMOJI_COLUMNS,
): number | null {
  if (count <= 0) return null;
  const last = count - 1;
  const rowStart = at - (at % columns);
  switch (key) {
    case 'ArrowLeft':
      return Math.max(0, at - 1);
    case 'ArrowRight':
      return Math.min(last, at + 1);
    case 'ArrowUp':
      return at - columns >= 0 ? at - columns : at;
    case 'ArrowDown':
      if (at + columns <= last) return at + columns;
      return Math.floor(last / columns) > Math.floor(at / columns) ? last : at;
    case 'Home':
      return rowStart;
    case 'End':
      return Math.min(last, rowStart + columns - 1);
    default:
      return null;
  }
}
