/**
 * A page of the row that an element or the document has, as the design says it: the name of its design, or with
 * that whether it comes again before the next one (`InRow` in `crates/pages/src/read/sheet.rs`).
 */
export type InRow = string | { design: string; repeats?: 'not' | 'one' | 'two' };

export const designOf = (one: InRow): string => (typeof one === 'string' ? one : one.design);

/** The same page with another design. */
export const withDesign = (one: InRow, design: string): InRow =>
  typeof one === 'string' ? design : { ...one, design };

/** Which of a row comes again: the first of which that is said; else the last, unless it is said that it does not. */
export function repeating(row: readonly InRow[]): number {
  const said = row.findIndex(
    (one) => typeof one !== 'string' && (one.repeats === 'one' || one.repeats === 'two'),
  );
  if (said >= 0) return said;
  const last = row.at(-1);
  return typeof last === 'object' && last.repeats === 'not' ? -1 : row.length - 1;
}
