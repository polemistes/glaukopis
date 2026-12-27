/**
 * What a PDF of a document is made for where it is exported (`Made` of
 * `api/pages.ts`): a screen, a printing press, an archive or a booklet; for a
 * press, which, and what is printed outside its pages; for a booklet, as
 * `booklet.ts` asks it. It is kept with the
 * document (`DocumentSettings.print`), so that it is asked the same the next
 * time and on another computer; what is not said is as it is here.
 */

import type { Lack, Made, PageOf, Side } from '$lib/api/pages';
import { files } from '$lib/files/store.svelte';
import { listed, t } from '$lib/i18n';
import type { PrintAsked } from '$lib/project/model/types';
import { bookletAskedOf, bookletOf, type BookletAsked } from './booklet';

/**
 * A press that comes with Glaukopis (`resources/press/`), by the name of its
 * file: what it is for, by a message of `export.ftl`, and the standard it is
 * of, which is the same in every language. In the order they are offered.
 */
export interface IncludedPress {
  name: string;
  words: string;
  standard: string;
}

/** The presses that come with Glaukopis, the usual one in Europe first. */
export const PRESSES: readonly IncludedPress[] = [
  { name: 'FOGRA39L_coated', words: 'export-press-coated', standard: 'FOGRA39' },
  { name: 'FOGRA27L_coated', words: 'export-press-coated-older', standard: 'FOGRA27' },
  { name: 'FOGRA47L_uncoated', words: 'export-press-uncoated', standard: 'FOGRA47' },
  { name: 'FOGRA29L_uncoated', words: 'export-press-uncoated-older', standard: 'FOGRA29' },
  { name: 'FOGRA30L_uncoated_yellowish', words: 'export-press-yellowish', standard: 'FOGRA30' },
  { name: 'FOGRA28L_webcoated', words: 'export-press-web', standard: 'FOGRA28' },
  { name: 'FOGRA45L_lwc', words: 'export-press-lightweight', standard: 'FOGRA45' },
  { name: 'FOGRA40L_SC_paper', words: 'export-press-supercalendered', standard: 'FOGRA40' },
  { name: 'IFRA26S_2004_newsprint', words: 'export-press-newsprint', standard: 'IFRA26' },
  {
    name: 'SNAP_TR002_newsprint',
    words: 'export-press-newsprint-america',
    standard: 'SNAP TR002',
  },
  {
    name: 'GRACoL_TR006_coated',
    words: 'export-press-coated-america',
    standard: 'GRACoL TR006',
  },
  { name: 'SWOP_TR003_coated_3', words: 'export-press-web-america', standard: 'SWOP TR003' },
  {
    name: 'SWOP_TR005_coated_5',
    words: 'export-press-web-america-lower',
    standard: 'SWOP TR005',
  },
];

/** What is asked where nothing was said. */
export interface Asked {
  for: 'screen' | 'print' | 'archive' | 'booklet';
  press: { included: string } | { own: string };
  cut: boolean;
  folds: boolean;
  blackOver: boolean;
  booklet: BookletAsked;
}

/**
 * What is asked, from what the document says: a screen, and for a press the
 * usual one in Europe, with the marks for cutting and folding, and black
 * printed over, as presses ask. A press of the writer's own that the project
 * no longer carries, or one that does not come with Glaukopis, is the usual.
 */
export function askedOf(said: PrintAsked | undefined, carried: readonly string[] = []): Asked {
  const press = said?.press;
  const known =
    press &&
    (('own' in press && carried.includes(press.own)) ||
      ('included' in press && PRESSES.some((p) => p.name === press.included)));
  return {
    for:
      said?.for === 'print' || said?.for === 'archive' || said?.for === 'booklet'
        ? said.for
        : 'screen',
    press: known ? press : { included: PRESSES[0].name },
    cut: said?.cut ?? true,
    folds: said?.folds ?? true,
    blackOver: said?.blackOver ?? true,
    booklet: bookletAskedOf(said?.booklet),
  };
}

/**
 * What the core is asked to make, of what is asked. `ownAt` is where the file
 * of a profile of the writer's own is on this computer, by its hash; `folded`
 * whether a page of the document is folded, without which no mark of a fold
 * is asked for.
 */
export function madeOf(asked: Asked, ownAt: (hash: string) => string, folded: boolean): Made {
  if (asked.for === 'booklet') return { for: 'booklet', ...bookletOf(asked.booklet) };
  if (asked.for !== 'print') return { for: asked.for };
  const profile =
    'own' in asked.press ? { own: ownAt(asked.press.own) } : { included: asked.press.included };
  return {
    for: 'print',
    press: { profile, blackOver: asked.blackOver },
    marks: { cut: asked.cut, folds: asked.folds && folded },
  };
}

/** Whether any of the pages is folded. */
export const anyFolded = (pages: readonly PageOf[]) => pages.some((page) => !!page.folds?.length);

/** Points in a millimetre. */
const MILLIMETRE = 72 / 25.4;

/**
 * How far the pages are printed past their edge, in millimetres, to a tenth:
 * the least of the pages, so that what is said holds of all; none where any
 * page is not printed past its edge at all.
 */
export function pastOf(pages: readonly PageOf[]): number | null {
  if (!pages.length) return null;
  const least = Math.min(...pages.map((page) => page.past ?? 0));
  return least > 0 ? Math.round((least / MILLIMETRE) * 10) / 10 : null;
}

/** The numbers of pages in a few words: those that follow each other as one stretch, `4–9`. */
export function stretches(numbers: readonly number[]): string[] {
  const sorted = [...new Set(numbers)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < sorted.length;) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    out.push(j > i + 1 ? `${sorted[i]}–${sorted[j]}` : String(sorted[i]));
    if (j === i + 1) out.push(String(sorted[j]));
    i = j + 1;
  }
  return out;
}

/** The edges in the order they are said. */
const SIDES: readonly Side[] = ['top', 'foot', 'left', 'right', 'outer'];

/**
 * What a document lacks, as it is said: lacks of the same kind said once,
 * with every page they are on, in the order of their first page. `first` is
 * the page that a line takes the writer to, and `at` where on it.
 */
export interface LackSaid {
  /** What it is known by: two images may have one name, and be said in the same words. */
  key: string;
  pages: number[];
  first: { page: number; at: [number, number, number, number] };
  what: Lack['what'];
}

/** The lacks of a document, those of the same kind together. */
export function lacksSaid(lacks: readonly Lack[]): LackSaid[] {
  const out = new Map<string, LackSaid>();
  for (const lack of lacks) {
    const { what } = lack;
    const key =
      what.kind === 'notSharp'
        ? `sharp ${what.file ?? what.name ?? ''} ${Math.round(what.dots)}`
        : what.kind === 'words'
          ? `words ${sidesOf(what).join(' ')}`
          : `edge ${sidesOf(what).join(' ')} ${what.past}`;
    const had = out.get(key);
    if (had) {
      if (!had.pages.includes(lack.page)) had.pages.push(lack.page);
    } else out.set(key, { key, pages: [lack.page], first: { page: lack.page, at: lack.at }, what });
  }
  return [...out.values()].sort((a, b) => a.first.page - b.first.page);
}

/** The edges a lack reaches, in the order they are said. */
export const sidesOf = (what: { sides: readonly Side[] }) =>
  SIDES.filter((side) => what.sides.includes(side));

/** So near to the edge where a page is cut, in millimetres, words may be cut off (`SAFE` of `crates/pages/src/tell/lacks.rs`). */
export const SAFE_MM = 3;

/** So many dots to an inch a press asks of a picture. */
export const ASKED_DOTS = 300;

/** A lack in words, beginning with the pages it is on. */
export function lackWords({ pages, what }: LackSaid): string {
  const on = t('export-lack-pages', { count: pages.length, pages: listed(stretches(pages)) });
  if (what.kind === 'notSharp') {
    const dots = Math.round(what.dots);
    // Called by what the document calls it, or else by the name of its file in the library.
    const name = what.name ?? files.get(what.file)?.name;
    return name
      ? t('export-lack-not-sharp', { pages: on, name, dots, asked: ASKED_DOTS })
      : t('export-lack-not-sharp-nameless', { pages: on, dots, asked: ASKED_DOTS });
  }
  const sides = listed(sidesOf(what).map(sideWords));
  if (what.kind === 'words') return t('export-lack-words', { pages: on, sides, mm: SAFE_MM });
  return what.past
    ? t('export-lack-edge', { pages: on, sides })
    : t('export-lack-edge-nowhere', { pages: on, sides });
}

/** An edge of a page in words, as a lack says it. */
function sideWords(side: Side): string {
  switch (side) {
    case 'top':
      return t('export-side-top');
    case 'foot':
      return t('export-side-foot');
    case 'left':
      return t('export-side-left');
    case 'right':
      return t('export-side-right');
    case 'outer':
      return t('export-side-outer');
  }
}
