/**
 * What there is to know of the pages of a document, in words: for the sign in
 * the bar of the pages, and for who has written them as a file.
 */

import type { PageOf, Trouble } from '$lib/api/pages';
import { t } from '$lib/i18n';

/** Something to know; of a page, where it is of one. */
export interface Remark {
  page?: number;
  words: string;
}

/** What there is to know: of the pages first, in their order, then of all of them. The works that were not found are one. */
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
    ...(works ? [{ words: t('pages-works-gone', { count: works }) }] : []),
    ...trouble.flatMap((x) => (x.kind === 'said' ? [{ words: x.words }] : [])),
  ];
}
