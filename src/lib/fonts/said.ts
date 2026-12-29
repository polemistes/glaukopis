/**
 * A font as it is said, one that a document has by a name or one that a look has: its family, and beside it the fonts
 * that letters of single scripts are set in. They are one value, which is said whole wherever any of it is.
 */

import type { FontSaid } from '$lib/api/pages';

type WithScripts = Exclude<FontSaid, string>;

const isText = (value: unknown): value is string => typeof value === 'string';

/**
 * Whether a value is a font with those for scripts beside it: that is one thing, and no set of things that are each said,
 * as the fonts of a document are, of which one may be called `family` (`is_font_with_scripts` in the core).
 */
export function isWithScripts(value: unknown): value is WithScripts {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 2) return false;
  const { family, scripts } = value as Partial<WithScripts>;
  const isSet = !!scripts && typeof scripts === 'object' && !Array.isArray(scripts);
  return isText(family) && isSet && Object.values(scripts).every(isText);
}

/** A value as a font, where it is one. */
export const fontIn = (value: unknown): FontSaid | null =>
  isText(value) || isWithScripts(value) ? value : null;

export const familyOf = (font: FontSaid): string => (typeof font === 'string' ? font : font.family);

/** The fonts for single scripts, by the four letters that Unicode has for each. */
export const scriptsOf = (font: FontSaid): Readonly<Record<string, string>> =>
  typeof font === 'string' ? {} : font.scripts;

const said = (family: string, scripts: Readonly<Record<string, string>>): FontSaid =>
  Object.keys(scripts).length ? { family, scripts } : family;

/** Whether it is one of the document's by its name, `@heading`: the fonts for scripts are said there. */
export const isByName = (font: FontSaid): boolean => familyOf(font).startsWith('@');

/** Another family in the place of its own. The fonts for scripts stay beside that, but where it is one of the document's by its name. */
export const withFamily = (font: FontSaid, family: string): FontSaid =>
  isByName(family) ? family : said(family, scriptsOf(font));

/** A font chosen for a script, or none any more. */
export function withScript(font: FontSaid, script: string, family: string | null): FontSaid {
  const { [script]: _, ...others } = scriptsOf(font);
  return said(familyOf(font), family === null ? others : { ...others, [script]: family });
}
