/**
 * Fonts shown in the window, in their own letters. The web view knows those
 * that are installed on the computer, and not those that come with Glaukopis
 * or that a document carries: the upright letters of these are asked of the
 * core and put in the page as they come to be shown, each once, and stay there.
 *
 * They are there by a name of their own and not by that of the family: the
 * computer may have the same font with its italic and its bold, which the page
 * would lose where the upright took the name, also where the interface itself
 * is set in it (`--font-mono`).
 */

import { fontsFile } from '$lib/api/pages';
import { familyKey, filesOf, fonts, type Carried } from './fonts.svelte';

/** Those that the interface is set in, which are in the page already (`main.ts`). */
const OF_INTERFACE: Readonly<Record<string, string>> = {
  inter: 'Inter Variable',
  literata: 'Literata Variable',
};

const quoted = (name: string) => `"${name.replace(/["\\]/g, '\\$&')}"`;

/** The names that letters have in the page, by their family and the files that a document carries of it: another document may carry others. */
const names = new Map<string, string>();
function nameOf(family: string, files: readonly string[]): string {
  const key = familyKey(family);
  const known = [key, ...files].join('\n');
  const name = OF_INTERFACE[key] ?? names.get(known) ?? `glaukopis-letters-${names.size + 1}`;
  names.set(known, name);
  return name;
}

/** What words are set in, as the stylesheet says it, to be shown in the letters of a family; in those of the interface where it has none. */
export function inLetters(family: string, carried: readonly Carried[] = []): string {
  const whose = fonts.whose(family, carried);
  const files = whose === 'document' ? filesOf(family, carried) : [];
  const own = whose === 'computer' ? [] : [quoted(nameOf(family, files))];
  return [...own, quoted(family), 'var(--font-ui)'].join(', ');
}

/** The names that were asked for. */
const asked = new Set<string>();

/** Puts the letters of a family in the page, where the web view does not know them: the first time it is asked. */
export async function bringLetters(family: string, carried: readonly Carried[] = []) {
  const whose = fonts.whose(family, carried);
  if (!whose || whose === 'computer' || typeof FontFace === 'undefined') return;
  if (familyKey(family) in OF_INTERFACE) return;
  const files = whose === 'document' ? filesOf(family, carried) : [];
  const name = nameOf(family, files);
  if (asked.has(name)) return;
  asked.add(name);
  try {
    const bytes = await fontsFile(family, files);
    if (bytes.byteLength) document.fonts.add(await new FontFace(name, bytes).load());
  } catch (error) {
    console.warn('the letters of a font could not be shown', family, error);
  }
}

/**
 * Sets the text that is written in the font the writer has chosen for it, or
 * in that of the interface. One that comes with Glaukopis is brought where the
 * computer has not the same.
 */
export async function setEditorFont(font: string | null) {
  const { style } = document.documentElement;
  if (!font) {
    style.removeProperty('--font-editor');
    return;
  }
  style.setProperty(
    '--font-editor',
    `${quoted(font)}, ${quoted(nameOf(font, []))}, var(--font-text)`,
  );
  try {
    await fonts.listed();
    await bringLetters(font);
  } catch (error) {
    console.warn('the font of the editor could not be looked for', error);
  }
}
