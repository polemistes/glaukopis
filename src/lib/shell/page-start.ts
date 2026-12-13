/**
 * What a window with a page of its own begins with, where it is no window of
 * the application (the window of a snippet, record 0109, and that of the pages): the language of the settings, or that of
 * the system, and the look of the settings. Either may be done again, where
 * the settings were changed.
 */

import { getCurrentWebview } from '@tauri-apps/api/webview';
import { inTauri } from '$lib/api/backend';
import { languagesInfo, type Settings } from '$lib/api/system';
import { languages, load, t } from '$lib/i18n';
import { applyOwn, clearOwn } from '$lib/theme/own';

/** The theme in effect, with "system" resolved as the system has it now. */
function themeOf(theme: Settings['theme']): string {
  if (theme !== 'system') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Speaks the language of the settings, or that of the system; the
 * language new texts are given, as the settings say.
 */
export async function speak(chosen: Settings) {
  try {
    const info = await languagesInfo();
    languages.system = info.system;
    languages.interface = info.interface;
    languages.interfaceDefault = info.interfaceDefault;
    languages.texts = info.texts;
    languages.textDefault = info.textDefault;
  } catch (error) {
    console.warn('The languages of the application could not be read: English is used', error);
  }
  const tag = languages.interface.some((l) => l.tag === chosen.language)
    ? chosen.language
    : languages.interfaceDefault;
  try {
    await load(tag);
    languages.current = tag;
    document.documentElement.lang = tag;
  } catch (error) {
    console.warn(`The words of ${tag} could not be loaded`, error);
  }
  const text = chosen.textLanguage;
  languages.newTexts = text && text !== 'system' ? text : languages.textDefault;
}

/** What the look is of: the system may go dark or light after. */
let looked: Settings | null = null;

function wear({ theme: chosen, ownTheme }: Settings) {
  const theme = themeOf(chosen);
  document.documentElement.dataset.theme = theme;
  if (theme === 'own') applyOwn(ownTheme);
  else clearOwn();
}

/** Has the look of the settings: the theme, its colours, the sizes, the font of the text. */
export function look(chosen: Settings) {
  const root = document.documentElement;
  if (!looked)
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', () => looked && wear(looked));
  looked = chosen;
  wear(chosen);
  root.style.setProperty('--text-size', `${chosen.textSize}px`);
  if (chosen.editorFont)
    root.style.setProperty('--font-editor', `"${chosen.editorFont}", var(--font-text)`);
  else root.style.removeProperty('--font-editor');
  // Words the stylesheet shows where a figure has no element for them, as the application has them.
  root.style.setProperty('--words-picture-absent', JSON.stringify(t('figures-picture-absent')));
  root.style.setProperty(
    '--words-picture-caption',
    JSON.stringify(t('figures-caption-placeholder')),
  );
  const size = chosen.interfaceSize;
  if (inTauri)
    void getCurrentWebview()
      .setZoom(size > 0 ? size : 1)
      .catch(() => {});
}
