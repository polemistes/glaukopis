/** A table as the map of a page tells of one, for the tests of what is done on the pages. */

import type { MapCell, MapLine, MapThing } from '$lib/api/pages';

/** A line of words of 40 points with a space of 10 between them, each of five letters, from a place in the text. */
export const lineOf = (x: number, y: number, from: number, words: number): MapLine => ({
  x,
  y,
  base: y + 9,
  width: words * 50 - 10,
  height: 12,
  words: Array.from({ length: words }, (_, i) => [x + i * 50, 40, from + i * 6, from + i * 6 + 5]),
});

/** So high is a row, and so far are the words from the lines about their cell. */
const [ROW, ROOM] = [24, 5];

/**
 * A table of three columns of 100 points, at the left of a column of 300, the
 * third thing in the element `a`: a row of headings, one whose middle cell
 * has nothing in it, and one whose first cell goes over two columns. What is
 * in its cells comes after it. `rows` are those that stand here.
 */
export function tableAt(y: number, rows: readonly (0 | 1 | 2)[] = [0, 1, 2]): MapThing[] {
  const steps = [{ block: 2 }];
  const cells: MapCell[] = rows.flatMap((row, i) => {
    const at = (cell: number, column: number, columns = 1): MapCell => ({
      at: [row, cell],
      column,
      ...(columns > 1 ? { columns } : {}),
      x: 50 + column * 100,
      y: y + i * ROW,
      width: columns * 100,
      height: ROW,
    });
    return row === 2 ? [at(0, 0, 2), at(1, 2)] : [at(0, 0), at(1, 1), at(2, 2)];
  });
  const table: MapThing = {
    kind: 'table',
    place: { element: 'a', steps },
    style: 'table',
    x: 50,
    y,
    width: 300,
    height: rows.length * ROW,
    cells,
  };
  const texts = cells.map((cell): MapThing => {
    const empty = cell.at[0] === 1 && cell.at[1] === 1;
    const line = lineOf(cell.x + ROOM, cell.y + ROOM, 0, empty ? 0 : 1);
    return {
      kind: 'text',
      place: { element: 'a', steps: [...steps, { cell: cell.at }, { block: 0 }] },
      style: 'text',
      x: cell.x + ROOM,
      y: cell.y + ROOM,
      width: cell.width - 2 * ROOM,
      height: 14,
      lines: [empty ? { ...line, width: 0 } : line],
    };
  });
  return [table, ...texts];
}
