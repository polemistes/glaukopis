/**
 * What there is to know of the pages of a document, in words: for the sign in
 * the bar of the pages, and for who has written them as a file.
 */

import type { PageOf, Trouble } from '$lib/api/pages';
import { fontWords, type FontTold } from '$lib/document/carrying-fonts';
import { languages, scriptName, t } from '$lib/i18n';
import { isNameOfDrawn } from './told';

/** Something that can be done of what there is to know: a word, and what it does. One that opens a menu is told where it stands. */
export interface Choice {
  label: string;
  run: (button: HTMLElement) => void;
  menu?: boolean;
}

/** Something to know; of a page, where it is of one; and what can be chosen of it. */
export interface Remark {
  page?: number;
  words: string;
  choices?: Choice[];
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

/** So many letters that a font has not are shown; the core tells one more, where there are more (`LETTERS` in `crates/pages/src/tell/told.rs`). */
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

/** Has a font chosen for a script that one lacks letters of. */
type ChooseFor = (lacks: string, script: string, button: HTMLElement) => void;

/** What there is to know of a font, with the choice of another for each script that it lacks letters of. */
function ofFontNamed(x: Trouble, chooseFor?: ChooseFor): Remark[] {
  const words = ofFont(x);
  if (words === null) return [];
  if (x.kind !== 'letters' || !chooseFor || !x.scripts?.length) return [{ words }];
  const choices = x.scripts.map((script) => ({
    label: t('pages-font-for-script', { script: scriptName(script) }),
    run: (button: HTMLElement) => chooseFor(x.family, script, button),
    menu: true,
  }));
  return [{ words, choices }];
}

/**
 * What there is to know: of the pages first, in their order, then of all of
 * them, the fonts first, with those that are carried only as the writer says
 * (`fonts`, and how that is said, `choose`). `chooseFor` has a font chosen for a
 * script that a font lacks letters of. The works that were not found are one.
 * `contains` gives the name of what a box contains, by its id.
 */
export function remarksOf(
  pages: readonly PageOf[],
  trouble: readonly Trouble[],
  fonts: readonly FontTold[] = [],
  choose?: (family: string, carried: boolean) => void,
  contains: (id: string) => string = () => '',
  chooseFor?: ChooseFor,
): Remark[] {
  /** What a box is called: by what it contains, or by its name, but where that is one the program gave a box that was drawn. */
  const boxOf = (x: Extract<Trouble, { kind: 'over' }>) =>
    (x.contains && contains(x.contains)) || (isNameOfDrawn(x.box) ? '' : x.box);
  const called = (page: number) => pages[page - 1]?.label || String(page);
  const ofPages = trouble
    .filter((x) => x.kind === 'picture' || x.kind === 'over')
    .sort((a, b) => a.page - b.page)
    .map((x) => {
      const page = called(x.page);
      if (x.kind === 'over')
        return {
          page: x.page,
          words: !x.box
            ? t('pages-no-box', { page })
            : boxOf(x)
              ? t('pages-too-much', { page, box: boxOf(x) })
              : t('pages-too-much-nameless', { page }),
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
    ...trouble.flatMap((x) => ofFontNamed(x, chooseFor)),
    ...ofFontsTold(fonts, choose),
    ...(works ? [{ words: t('pages-works-gone', { count: works }) }] : []),
    ...trouble.flatMap((x) => (x.kind === 'said' ? [{ words: x.words }] : [])),
  ];
}
