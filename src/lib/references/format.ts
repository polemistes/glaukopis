/** Words for things of the library. */

import type { Reason, SummaryLite } from '$lib/api/library';
import { languages, listed, t } from '$lib/i18n';

/**
 * A message one of whose variables is shown otherwise than as words, as a
 * piece of code or in bold: the words before it and after it, which the
 * language puts where they belong. `say` says the message with what it is
 * given in place of that variable:
 *
 *     wordsAround((file) => t('library-zotero-not-found', { file }))
 */
export function wordsAround(say: (variable: string) => string): [string, string] {
  const mark = '\u{E000}';
  const said = say(mark);
  const at = said.indexOf(mark);
  return at < 0 ? [said, ''] : [said.slice(0, at), said.slice(at + mark.length)];
}

/** "Nagy 1979", "Nagy and Lord 1996", "The Oxford Classical Dictionary 2012". */
export function shortLabel(s: { authors: string; year: string; title: string }): string {
  const who =
    s.authors.replace(/ \(eds?\.\)$/, '') || truncate(s.title, 32) || t('library-untitled');
  return s.year ? `${who} ${s.year}` : who;
}

/**
 * A text cut to so many characters, at a word where one ends near enough,
 * with an ellipsis. Counted by characters, not by the halves JavaScript
 * keeps a sign outside the first plane in (Linear B, Gothic, cuneiform, the
 * letters of mathematics), so that no sign is cut in two.
 */
export function truncate(text: string, length: number): string {
  const signs = Array.from(text);
  if (signs.length <= length) return text;
  const cut = signs.slice(0, length);
  const space = cut.lastIndexOf(' ');
  return (
    (space > length * 0.6 ? cut.slice(0, space) : cut).join('').replace(/[\s,;:.–-]+$/, '') + '…'
  );
}

export function reasonWords(reasons: Reason[]): string {
  const words = (r: Reason): string => {
    if (typeof r !== 'string') {
      // What agreed of the title, the author and the year, each as far as it did.
      return t('library-reason-alike', r.alike);
    }
    switch (r) {
      case 'doi':
        return t('library-reason-doi');
      case 'isbn':
        return t('library-reason-isbn');
      case 'identical':
        return t('library-reason-identical');
      case 'file':
        return t('library-reason-file');
      case 'name':
        return t('library-reason-name');
      case 'first-page':
        return t('library-reason-first-page');
      case 'folder':
        return t('library-reason-folder');
      case 'searched':
        return t('library-reason-searched');
      case 'words':
        return t('library-reason-words');
    }
  };
  const list = reasons.map(words);
  if (list.length <= 1) return list[0] ?? '';
  return t('library-reasons', {
    others: listed(list.slice(0, -1)),
    last: list[list.length - 1],
  });
}

export function describe(s: SummaryLite): string {
  const parts = [s.authors, s.year].filter(Boolean).join(' ');
  return [parts, s.title].filter(Boolean).join(', ');
}

export function fileSize(bytes: number): string {
  // Written in the way of the language, with as many decimals as before, and not grouped.
  const size = (n: number, decimals = 0) =>
    n.toLocaleString(languages.current, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: false,
    });
  if (bytes < 1024) return t('library-size-bytes', { size: size(bytes) });
  if (bytes < 1024 * 1024)
    return t('library-size-kilobytes', { size: size(Math.round(bytes / 1024)) });
  return t('library-size-megabytes', { size: size(bytes / 1024 / 1024, 1) });
}

export function dateWords(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(languages.current, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
