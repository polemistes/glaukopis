/**
 * The names by which a document has its colours and its fonts, and by which
 * they are said elsewhere: `@accent`.
 */

import { scriptName, t } from '$lib/i18n';

/** Those that come with the program and its document types, which are said in the language of the window. */
const KNOWN: Record<string, () => string> = {
  text: () => t('dials-name-text'),
  heading: () => t('dials-name-heading'),
  code: () => t('dials-name-code'),
  formula: () => t('dials-name-formula'),
  accent: () => t('dials-name-accent'),
  pale: () => t('dials-name-pale'),
  ink: () => t('dials-name-ink'),
  soft: () => t('dials-name-soft'),
  grey: () => t('dials-name-grey'),
  white: () => t('dials-name-white'),
  ground: () => t('dials-name-ground'),
  shade: () => t('dials-name-shade'),
  veil: () => t('dials-name-veil'),
  sans: () => t('dials-name-sans'),
  title: () => t('dials-name-title'),
};

/**
 * How the name of a font begins that all letters of a script are set in, before the code of that: `script:Grek`
 * (`crates/pages/src/read/scripts.rs`). No name that the writer gives can be so (`nameSaid`).
 */
const SCRIPT = 'script:';

/** The name of the font of a script, by the code of that. */
export const fontOfScript = (code: string) => `${SCRIPT}${code}`;

/** The code of the script that a font is for, by its name; nothing of any other. */
export const scriptOf = (name: string): string | null =>
  name.startsWith(SCRIPT) ? name.slice(SCRIPT.length) : null;

/** A name as it is told; one of the writer's own is told as it is, and the font of a script by the name of that. */
export function nameTold(name: string): string {
  const script = scriptOf(name);
  if (script !== null) return scriptName(script);
  return Object.hasOwn(KNOWN, name) ? KNOWN[name]() : name;
}

/**
 * A name as the writer gives it, as it is kept; nothing where it is none. What
 * stands within it must not end it where it is said among others, as in a
 * shading: a space is made a hyphen, and signs are no part of it.
 */
export function nameSaid(written: string): string | null {
  const name = written
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{M}\p{N}_.-]/gu, '');
  return /[\p{L}\p{N}]/u.test(name) ? name : null;
}
