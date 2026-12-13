/**
 * The features of a font that are other forms of its letters, to be chosen by
 * whoever writes. Not among them are those with settings of their own, as
 * ligatures, small capitals and old-style figures, and those a script needs to
 * be written at all.
 */

import { t } from '$lib/i18n';

const PLAIN: Record<string, () => string> = {
  swsh: () => t('dials-form-swsh'),
  cswh: () => t('dials-form-cswh'),
  salt: () => t('dials-form-salt'),
  titl: () => t('dials-form-titl'),
  hist: () => t('dials-form-hist'),
  zero: () => t('dials-form-zero'),
  frac: () => t('dials-form-frac'),
  afrc: () => t('dials-form-afrc'),
  ordn: () => t('dials-form-ordn'),
  sups: () => t('dials-form-sups'),
  subs: () => t('dials-form-subs'),
  sinf: () => t('dials-form-sinf'),
  case: () => t('dials-form-case'),
  cpsp: () => t('dials-form-cpsp'),
  c2sc: () => t('dials-form-c2sc'),
  pcap: () => t('dials-form-pcap'),
  c2pc: () => t('dials-form-c2pc'),
  unic: () => t('dials-form-unic'),
  ornm: () => t('dials-form-ornm'),
  nalt: () => t('dials-form-nalt'),
};
const ORDER = Object.keys(PLAIN);
const numbered = (form: string) => /^(ss|cv)(\d\d)$/.exec(form);

/** Those of a font's features that are offered, and those that are on though the font has them not, in one order. */
export function formsOf(features: readonly string[], on: readonly string[]): string[] {
  const has = features.filter((form) => ORDER.includes(form) || numbered(form));
  const place = (form: string) => {
    const at = ORDER.indexOf(form);
    return at >= 0 ? at : ORDER.length + (form.startsWith('ss') ? 0 : 1);
  };
  return [...new Set([...has, ...on])].sort(
    (a, b) => place(a) - place(b) || (a < b ? -1 : a > b ? 1 : 0),
  );
}

/** A form by the name that the font gives it, or a plain one. */
export function formTold(form: string, names: Readonly<Record<string, string>>): string {
  const own = Object.hasOwn(names, form) ? names[form].trim() : '';
  if (own) return own;
  const of = numbered(form);
  if (of) {
    const number = Number(of[2]);
    return of[1] === 'ss' ? t('dials-form-set', { number }) : t('dials-form-letter', { number });
  }
  return Object.hasOwn(PLAIN, form) ? PLAIN[form]() : form;
}
