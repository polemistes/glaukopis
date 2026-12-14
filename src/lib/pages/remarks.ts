/**
 * What there is to know of the pages of a document, in words: for the sign in
 * the bar of the pages, and for who has written them as a file.
 */

import type { PageOf, Trouble } from '$lib/api/pages';
import { languages, t } from '$lib/i18n';

/** Something to know; of a page, where it is of one. */
export interface Remark {
  page?: number;
  words: string;
}

/** So many letters that a font has not are shown; the core tells one more, where there are more (`LETTERS` in `pages/told.rs`). */
const LETTERS = 12;

/** What there is to know of a font; nothing where it is not of one. */
function ofFont(x: Trouble): string | null {
  switch (x.kind) {
    case 'font':
      return t('pages-font-gone', { font: x.family, instead: x.instead });
    case 'letters': {
      const letters = [...x.letters];
      return t('pages-font-letters', {
        font: x.family,
        letters: letters.slice(0, LETTERS).join(' ') + (letters.length > LETTERS ? ' …' : ''),
        others: new Intl.ListFormat(languages.current, { type: 'conjunction' }).format(x.set_in),
      });
    }
    case 'kept':
      return t('pages-font-kept', { font: x.family });
    default:
      return null;
  }
}

/** What there is to know: of the pages first, in their order, then of all of them, the fonts first. The works that were not found are one. */
export function remarksOf(pages: readonly PageOf[], trouble: readonly Trouble[]): Remark[] {
  const called = (page: number) => pages[page - 1]?.label || String(page);
  const ofPages = trouble
    .filter((x) => x.kind === 'picture' || x.kind === 'over')
    .sort((a, b) => a.page - b.page)
    .map((x) => {
      const page = called(x.page);
      if (x.kind === 'over')
        return { page: x.page, words: t('pages-too-much', { page, box: x.box }) };
      return {
        page: x.page,
        words: x.name
          ? t('pages-picture-gone', { page, name: x.name })
          : t('pages-picture-gone-nameless', { page }),
      };
    });
  const works = trouble.filter((x) => x.kind === 'work').length;
  return [
    ...ofPages,
    ...trouble.flatMap((x) => ofFont(x) ?? []).map((words) => ({ words })),
    ...(works ? [{ words: t('pages-works-gone', { count: works }) }] : []),
    ...trouble.flatMap((x) => (x.kind === 'said' ? [{ words: x.words }] : [])),
  ];
}
