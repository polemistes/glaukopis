/** Numbers and lengths as someone writes them in a field, and as the field shows them. */

import { t, languages } from '$lib/i18n';
import { lengthRead } from '../adjusting';
import { lengthTold } from '../told';

/** What is written without the sign before it, and whether that was a minus. */
function signed(written: string): [minus: boolean, rest: string] {
  const found = /^([-−–+])\s*(.*)$/s.exec(written.trim());
  return found ? [found[1] !== '+', found[2]] : [false, written.trim()];
}

/** A number, with a comma or a point, and what may stand after it: a word or a sign of its unit. Nothing where it is none. */
export function numberRead(written: string): number | null {
  const [minus, rest] = signed(written);
  const found = /^(\d+(?:[.,]\d*)?|[.,]\d+)\s*[^\d\s][^\d]*$|^(\d+(?:[.,]\d*)?|[.,]\d+)$/u.exec(
    rest,
  );
  if (!found) return null;
  const number = Number((found[1] ?? found[2]).replace(',', '.'));
  return minus && number ? -number : number;
}

/** Several numbers with a space or a semicolon between them; nothing where one of them is none, or is less than nought. */
export function numbersRead(written: string): number[] | null {
  const read = written
    .split(/[\s;]+/)
    .filter((part) => part !== '')
    .map((part) => (/^(\d+([.,]\d*)?|[.,]\d+)$/.test(part) ? Number(part.replace(',', '.')) : NaN));
  return read.some((number) => !Number.isFinite(number)) ? null : read;
}

/** A length in points, as `lengthRead` reads it, which may be less than nought here. */
export function lengthSaid(written: string, unit: 'mm' | 'pt'): number | null {
  const [minus, rest] = signed(written);
  const points = lengthRead(rest, unit);
  return points && minus ? -points : points;
}

const PT_PER_MM = 72 / 25.4;

/**
 * A length as the rest of the pages tells it; but one that is very small, as
 * how thick a line or a leaf of paper is, with the decimals that make it what it
 * is: a quarter of a point is not 0.3, nor a tenth of a millimetre and a little 0.1.
 */
export const lengthShown = (points: number, unit: 'mm' | 'pt') =>
  unit === 'pt' && Math.abs(points) < 3
    ? t('pages-pt', { length: numberTold(points) })
    : unit === 'mm' && Math.abs(points) < PT_PER_MM
      ? t('pages-mm', { length: numberTold(points / PT_PER_MM) })
      : lengthTold(points, unit);

/** Not more exact than it is read again. */
export const rounded = (n: number) => Math.round(n * 1e6) / 1e6;

/** A number as the language of the window writes it. */
export const numberTold = (n: number, decimals = 2) =>
  n.toLocaleString(languages.current, {
    maximumFractionDigits: decimals,
    useGrouping: false,
    // What is as good as nought has no sign before it.
    signDisplay: 'negative',
  });

/** A share of one, in per cent. */
export const shareTold = (share: number) =>
  t('dials-percent', { percent: numberTold(share * 100) });
