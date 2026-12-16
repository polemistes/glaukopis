/**
 * What there is to know of the pages of a document, in words: for the sign in
 * the bar of the pages, and for who has written them as a file.
 */

import type { PageOf, Trouble } from '$lib/api/pages';
import type { FontTold } from '$lib/document/carrying-fonts';
import { languages, t } from '$lib/i18n';

/** Something that can be done of what there is to know: a word, and what it does. */
export interface Choice {
  label: string;
  run: () => void;
}

/** Something to know; of a page, where it is of one; and what can be chosen of it. */
export interface Remark {
  page?: number;
  words: string;
  choices?: Choice[];
}

/** Bytes in megabytes, as the writer reads them: whole, and never nought for something. */
const megabytes = (bytes: number) => Math.max(1, Math.round(bytes / (1024 * 1024)));

/**
 * What the writer is told of a font that a document carries only as the
 * writer says: why, and whether it does. A sentence or two: the first is what
 * a message that asks says, the second its detail.
 */
export function fontWords(told: FontTold): string[] {
  const font = told.family;
  if (told.chosen === false) return [t('pages-font-left-out', { font })];
  const out: string[] = [];
  if (told.restricted) {
    out.push(t(told.chosen ? 'pages-font-restricted-kept' : 'pages-font-restricted', { font }));
    // Not carried until the writer says so: of no size to tell.
    if (!told.chosen) return out;
  }
  const size = megabytes(told.size);
  if (told.server)
    out.push(
      t('pages-font-server', {
        font,
        size,
        host: told.server.host,
        most: megabytes(told.server.most),
      }),
    );
  else if (told.large) out.push(t('pages-font-large', { font, size }));
  return out;
}

/**
 * The lines of the fonts that a document carries only as the writer says, each
 * with what can be said of it: to keep it in the document, where it is not,
 * and to leave it out, where it is or nothing is said yet.
 */
function ofFontsTold(
  fonts: readonly FontTold[],
  choose?: (family: string, carried: boolean) => void,
): Remark[] {
  return fonts.flatMap((told) => {
    const carried = told.chosen ?? !told.restricted;
    const choices: Choice[] = [];
    if (choose && !carried)
      choices.push({ label: t('pages-font-keep'), run: () => choose(told.family, true) });
    if (choose && told.chosen !== false)
      choices.push({ label: t('pages-font-leave-out'), run: () => choose(told.family, false) });
    return fontWords(told).map((words, n) => ({
      words,
      ...(n === 0 && choices.length ? { choices } : {}),
    }));
  });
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
    default:
      return null;
  }
}

/**
 * What there is to know: of the pages first, in their order, then of all of
 * them, the fonts first, with those that are carried only as the writer says
 * (`fonts`, and how that is said, `choose`). The works that were not found are one.
 */
export function remarksOf(
  pages: readonly PageOf[],
  trouble: readonly Trouble[],
  fonts: readonly FontTold[] = [],
  choose?: (family: string, carried: boolean) => void,
): Remark[] {
  const called = (page: number) => pages[page - 1]?.label || String(page);
  const ofPages = trouble
    .filter((x) => x.kind === 'picture' || x.kind === 'over')
    .sort((a, b) => a.page - b.page)
    .map((x) => {
      const page = called(x.page);
      if (x.kind === 'over')
        return {
          page: x.page,
          words: x.box ? t('pages-too-much', { page, box: x.box }) : t('pages-no-box', { page }),
        };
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
    ...ofFontsTold(fonts, choose),
    ...(works ? [{ words: t('pages-works-gone', { count: works }) }] : []),
    ...trouble.flatMap((x) => (x.kind === 'said' ? [{ words: x.words }] : [])),
  ];
}
