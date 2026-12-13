/**
 * Lines that are not whole: how long their strokes are and the room between
 * them, in points, `[3, 2]`; nothing for a whole line. What is offered goes by
 * how thick the line is, so that a dot is as long as it is high.
 */

export type DashId = 'whole' | 'dashed' | 'dotted';

const short = (n: number) => Math.round(n * 100) / 100;

/** The dashes that are offered for a line so thick. */
export const dashOf = (id: DashId, width: number): number[] =>
  id === 'whole' ? [] : (id === 'dashed' ? [6, 4] : [1, 2]).map((n) => short(n * width));

/** What a line is; nothing of one with strokes of several lengths, which is its own. */
export function dashId(dash: readonly number[], width: number): DashId | null {
  if (!dash.some((n) => n > 0)) return 'whole';
  if (dash.length > 2) return null;
  return dash[0] <= width * 1.5 ? 'dotted' : 'dashed';
}
