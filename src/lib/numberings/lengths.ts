/** Numbers and lengths as they are written in the settings of a numbering. Lengths are kept in points, and shown in millimetres. */

const PT_PER_MM = 72 / 25.4;

/** A number that was written, with a comma or a point; nothing where it is none. */
export function numberRead(written: string): number | null {
  const text = written.trim().replace(',', '.').replace(/^[−–]/, '-');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(text)) return null;
  return Number(text);
}

export const mmTold = (points: number): string => String(Number((points / PT_PER_MM).toFixed(2)));

export const pointsOf = (mm: number): number => Number((mm * PT_PER_MM).toFixed(3));
