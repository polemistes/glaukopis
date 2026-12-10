/**
 * What is known of how a thing came, in words (record 0142): the way it
 * came, the window, the program, the device and what else was kept with it
 * when it was taken in, and what a page said of itself. Nothing explained,
 * and what this version cannot say is not shown.
 */

import { t } from '$lib/i18n';
import type { About, AboutPage, Way } from './model/types';

/** The words of the ways a thing came. */
const WAY_WORDS: Record<Way, string> = {
  written: 'notebook-way-written',
  pasted: 'notebook-way-pasted',
  file: 'notebook-way-file',
  selection: 'notebook-way-selection',
  area: 'notebook-way-area',
  image: 'notebook-way-image',
  page: 'notebook-way-page',
  window: 'notebook-way-window',
  shared: 'notebook-way-shared',
  camera: 'notebook-way-camera',
  screen: 'notebook-way-screen',
  read: 'notebook-way-read',
  import: 'notebook-way-import',
};

/** What is known of a thing that is shown, in this order, by its name; the rest is not shown. */
const ABOUT_WORDS: [string, string][] = [
  ['way', 'notebook-about-way'],
  ['windows', 'notebook-about-window'],
  ['program', 'notebook-about-program'],
  ['device', 'notebook-about-device'],
  ['writer', 'notebook-about-writer'],
  ['app', 'notebook-about-app'],
  ['camera', 'notebook-about-camera'],
  ['pixels', 'notebook-about-pixels'],
  ['turned', 'notebook-about-turned'],
  ['caption', 'notebook-about-caption'],
];

/** What a page said of itself, and what more was found of what was taken from it, in this order, by its name. */
const PAGE_WORDS: [keyof AboutPage, string][] = [
  ['author', 'notebook-about-author'],
  ['published', 'notebook-about-published'],
  ['site', 'notebook-about-site'],
  ['language', 'notebook-about-language'],
  ['doi', 'notebook-about-doi'],
  ['back', 'notebook-about-back'],
  ['image', 'notebook-about-image'],
];

/** A value of what is known, as it is said: words as they are, a size as its width and height. */
function aboutValue(key: string, value: unknown): string {
  if (key === 'way') return WAY_WORDS[value as Way] ? t(WAY_WORDS[value as Way]) : '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (value && typeof value === 'object') {
    const v = value as { width?: unknown; height?: unknown };
    if (typeof v.width === 'number' && typeof v.height === 'number')
      return `${v.width} × ${v.height}`;
  }
  return '';
}

/** What is known of how an element came, each a name and a value, as the list *About* says it (record 0142). */
export function aboutWords(known: About): { name: string; value: string }[] {
  const lines: { name: string; value: string }[] = [];
  const about = known as Record<string, unknown>;
  for (const [key, word] of ABOUT_WORDS) {
    if (key === 'windows') {
      for (const w of known.windows ?? []) {
        const program = w.program?.trim() ?? '';
        const title = w.title?.trim() ?? '';
        const value =
          program && title ? t('notebook-about-window-of', { title, program }) : title || program;
        if (value) lines.push({ name: t(word), value });
      }
      continue;
    }
    const value = aboutValue(key, about[key]);
    if (value) lines.push({ name: t(word), value });
  }
  const page = known.page ?? {};
  for (const [key, word] of PAGE_WORDS) {
    const value = page[key]?.trim();
    if (value) lines.push({ name: t(word), value });
  }
  return lines;
}
