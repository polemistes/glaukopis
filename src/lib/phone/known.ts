/**
 * What is known of a snippet, said in plain lines on the phone (stage 3 of
 * `docs/plans/snippets-and-stacks.md`, *What is known of a snippet*): where
 * it came from, one line for each of its sources, and the rest, each a name
 * and a value, nothing explained. Only what the document holds is said: a
 * line for what is not known is not there. It stays in Snippets; none of it
 * goes into a project.
 */

import { languages, t } from '$lib/i18n';
import type { SnippetRecord, Source, Way } from '$lib/notebook/model/types';

/** A line of what is known: a name and a value. `key` says which, for the scripts. */
export interface Line {
  key: string;
  name: string;
  value: string;
}

/** What each sort of source is called: spelled out, so that every word is found by its name. */
const SORTS: Record<Source['sort'], () => string> = {
  web: () => t('phone-from-web'),
  reference: () => t('phone-from-reference'),
  file: () => t('phone-from-file'),
  words: () => t('phone-from-words'),
  element: () => t('phone-from-element'),
};

/** What each way a snippet came is called. */
const WAYS: Record<Way, () => string> = {
  written: () => t('phone-way-written'),
  pasted: () => t('phone-way-pasted'),
  file: () => t('phone-way-file'),
  selection: () => t('phone-way-selection'),
  area: () => t('phone-way-area'),
  image: () => t('phone-way-image'),
  page: () => t('phone-way-page'),
  window: () => t('phone-way-window'),
  shared: () => t('phone-way-shared'),
  camera: () => t('phone-way-camera'),
  read: () => t('phone-way-read'),
  import: () => t('phone-way-import'),
};

/** What a source is, in a word: a page of the web, a reference, a file, words of the writer's; *Source* for what has none. Reactive, as `t` is. */
export function sortName(source: Source | null): string {
  return source ? SORTS[source.sort]() : t('notebook-source');
}

/** The way a snippet came, in words. Reactive, as `t` is. */
export function wayName(way: Way): string {
  return WAYS[way]();
}

/** A time as a line says it: the day and the time, in the language of the interface; nothing where it cannot be read. */
function timeOf(iso: string): string {
  const at = new Date(iso);
  if (!iso || Number.isNaN(at.getTime())) return '';
  return new Intl.DateTimeFormat(languages.current, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(at);
}

/**
 * What is known of a snippet beside where it came from, in lines: when it
 * was collected, how it came, and of what the document says of it, the
 * program an import was written in, the device, the writer, the app it was
 * shared from and what was said
 * under it. Reactive, as `t` is.
 */
export function aboutLines(snippet: SnippetRecord): Line[] {
  const lines: Line[] = [];
  const when = timeOf(snippet.made);
  if (when) lines.push({ key: 'made', name: t('phone-about-collected'), value: when });
  const { about } = snippet;
  if (about.way) lines.push({ key: 'way', name: t('phone-about-way'), value: wayName(about.way) });
  if (about.program)
    lines.push({ key: 'program', name: t('phone-about-program'), value: about.program });
  if (about.device)
    lines.push({ key: 'device', name: t('phone-about-device'), value: about.device });
  if (about.writer)
    lines.push({ key: 'writer', name: t('phone-about-writer'), value: about.writer });
  if (about.app) lines.push({ key: 'app', name: t('phone-about-app'), value: about.app });
  if (about.caption)
    lines.push({ key: 'caption', name: t('phone-about-caption'), value: about.caption });
  return lines;
}
