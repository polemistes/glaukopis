/**
 * Images beside each other in a row, in the text as on the pages: a width
 * said of one is its share of the width of the text, and where one is made
 * wider or narrower the others give way, sharing what is left as they
 * shared the row before, each keeping at least a tenth of it. The pages do
 * the same (`as_asked` in `crates/pages/src/set/figure.rs`), and read the widths
 * this gives as they are said.
 */

/** The least share of the row that one of the others keeps, in hundredths, where there is room for it. */
export const LEAST_BESIDE = 10;

/**
 * The widths of all images in a row, in hundredths of the width of the text,
 * where the one at `at` is to be `wanted` wide: the others from the shares
 * they have now (`shares`, in hundredths, as they are drawn). They come to
 * no more than the whole, so that each is as wide as it says.
 */
export function givingWay(shares: readonly number[], at: number, wanted: number): number[] {
  const count = shares.length;
  if (count < 2) return [Math.round(Math.min(100, Math.max(1, wanted)))];
  const least = Math.min(LEAST_BESIDE, 100 / count);
  const others = shares.map((_, n) => n).filter((n) => n !== at);
  // The others never come to less than the least each, or than they were where they were narrower.
  const floor = (n: number) => Math.min(least, shares[n]);
  const room = 100 - others.reduce((sum, n) => sum + floor(n), 0);
  const asked = Math.min(Math.max(1, wanted), Math.max(1, room));
  const left = 100 - asked;
  const before = others.reduce((sum, n) => sum + shares[n], 0);
  // Where they filled the row they fill what is left; where they were narrower, they stay so while there is room.
  const filled = shares.reduce((sum, share) => sum + share, 0) >= 99.5;
  const by = before > 0 ? (filled ? left / before : Math.min(1, left / before)) : 0;
  const out = shares.map((share, n) => (n === at ? asked : Math.max(floor(n), share * by)));
  // What the floors took more is taken from those that are wider than theirs.
  const over = out.reduce((sum, share) => sum + share, 0) - 100;
  if (over > 0) {
    const above = others.reduce((sum, n) => sum + (out[n] - floor(n)), 0);
    for (const n of others) out[n] -= above > 0 ? ((out[n] - floor(n)) * over) / above : 0;
  }
  // Whole hundredths, the others down, so that together they are never more than the whole.
  return out.map((share, n) => Math.max(1, n === at ? Math.round(share) : Math.floor(share)));
}

/**
 * How wide the columns of a row are that has captions among what stands in it,
 * by the shares its images have of the width of the text (`--share`): so much
 * each where they have room, and as they are to each other where they have not.
 * Without captions the style sheet sees to it by itself.
 */
export function layRow(row: Element | null) {
  if (!(row instanceof HTMLElement) || !row.classList.contains('row-of')) return;
  const items = [...row.children].filter((el) => el.matches('.figure, .tabular, .equation'));
  if (items.length === row.childElementCount) return row.style.removeProperty('--columns');
  const shares = items.map((el) =>
    el.matches('.figure')
      ? parseFloat((el as HTMLElement).style.getPropertyValue('--share')) || 100
      : null,
  );
  const known = shares.filter((share) => share !== null);
  const whole = known.reduce((sum, share) => sum + share, 0) + BETWEEN * (items.length - 1);
  const fits = known.length === shares.length && whole <= 100;
  const usual = known.length ? whole / known.length : 1;
  const columns = shares.map((share) =>
    fits ? `${share}%` : `minmax(0, ${Math.round(share ?? usual)}fr)`,
  );
  row.style.setProperty('--columns', columns.join(' '));
}

/** The room between two in a row, in hundredths of its width, as the style sheet has it. */
const BETWEEN = 4;
