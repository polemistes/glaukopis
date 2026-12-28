/**
 * What stands in a text for what is not text: a citation in its neutral
 * short form ("Nagy 1979, 45"), and the words that point to a figure, a
 * table, an equation or a part ("Figure 3", "(2)"). One rule, without the
 * interface: the editor gives it the words of the interface and of the
 * document's format and language (`editor/base/references.svelte.ts`,
 * `figures/numbering.svelte.ts`), and the search through everything, in a
 * worker that has neither, is given the same words with what it is asked
 * (`search/everything.ts`). Each had its own copy of the rule before, and
 * the search's said "Figure" and "Table" where the document said
 * otherwise.
 */

import { LOCATOR_LABELS } from './schema';
import type { CiteItem, CiteMode } from '$lib/api/text';
import type { RefForm } from '$lib/api/text';

// ---- citations ----

/** A work cited, as much of it as a citation shows. */
export interface CitedWork {
  authors: string;
  year: string;
  title: string;
  key: string;
}

/** The words a citation is shown with, in the language of its text. */
export interface CitationWords {
  /** For a work that is not known. */
  readonly missing: string;
  /** For a citation of no work. */
  readonly empty: string;
  /** For a work without a year: "n.d.". */
  readonly noDate: string;
  /** What a kind of locator is called: "p.", "ch.", "§". */
  locator(kind: string): string;
}

/** The first words of a title, to stand for a work without authors. */
function shortTitle(title: string): string {
  const main = title.split(/[:.?!]\s/)[0];
  const words = main.split(/\s+/);
  return words.length > 5 ? `${words.slice(0, 5).join(' ')}…` : main;
}

/** Who a work is by, as a citation names it: its authors, else its title in short, else its key. */
export function whoOf(work: CitedWork): string {
  return work.authors.replace(/ \(eds?\.\)$/, '') || shortTitle(work.title) || work.key;
}

/** A work in short, without a locator: "Nagy 1979". */
export function workText(work: CitedWork, words: Pick<CitationWords, 'noDate'>): string {
  return `${whoOf(work)} ${work.year || words.noDate}`;
}

/** One cited work in short: "Nagy 1979, 45". */
export function itemText(
  item: CiteItem,
  work: CitedWork | null,
  words: CitationWords,
  suppressAuthor = false,
): string {
  if (!work) return words.missing;
  const parts: string[] = [];
  if (item.prefix) parts.push(item.prefix.trim());
  const year = work.year || words.noDate;
  parts.push(item.suppressAuthor || suppressAuthor ? year : `${whoOf(work)} ${year}`);
  let out = parts.join(' ');
  if (item.locator) {
    const label = item.label && item.label !== 'page' ? words.locator(item.label) : '';
    out += `, ${label ? `${label} ` : ''}${item.locator}`;
  }
  // Words that begin with a sign of their own stand close to what is before them.
  const after = item.suffix?.trim();
  if (after) out += /^[,;:.!?)]/.test(after) ? after : ` ${after}`;
  return out;
}

/**
 * A citation as the text shows it. The reference style is applied in the
 * preview; in the text a neutral short form stands for it.
 */
export function citationText(
  items: CiteItem[],
  mode: CiteMode,
  lookup: (id: string) => CitedWork | null,
  words: CitationWords,
): string {
  if (!items.length) return words.empty;
  if (mode === 'intext') {
    const [first, ...rest] = items;
    const work = lookup(first.id);
    const who = work
      ? work.authors.replace(/ \(eds?\.\)$/, '') || shortTitle(work.title)
      : words.missing;
    const inside = [
      itemText(first, work, words, true),
      ...rest.map((i) => itemText(i, lookup(i.id), words)),
    ].join('; ');
    return `${who} (${inside})`;
  }
  return `(${items.map((i) => itemText(i, lookup(i.id), words)).join('; ')})`;
}

// ---- words that point ----

export type PointedKind = 'figure' | 'table' | 'equation' | 'count' | 'part' | 'words';

/** So many letters there are of what is said of something, at the most, where it is only named by that. */
const IN_SHORT = 40;
export function inShort(words: string): string {
  const all = words.trim().replace(/\s+/g, ' ');
  if (all.length <= IN_SHORT) return all;
  return `${all.slice(0, IN_SHORT).replace(/\s+\S*$/, '')}…`;
}

/**
 * The words that point to something, as the document calls it. Nothing,
 * when it cannot be pointed to. `on` stands in the place of the number of
 * a page, which the text does not know: the braces stand for what is on it.
 */
export function pointerText(
  pointed: Pick<Pointed, 'kind' | 'number' | 'called' | 'words' | 'unnumbered'> | undefined,
  form: RefForm,
  on: PageOf,
): string {
  if (!pointed) return '';
  const { kind, number, called, words } = pointed;
  // Words in a text have neither a number nor a name, and nothing is said of them but their page; and where they are
  // pointed to by a numbering, which is not counted here, they stand for the number themselves.
  if (kind === 'words') {
    const named = inShort(words) || '…';
    return form === 'numbering' ? named : on.pageOfWords.replace('{}', () => named);
  }
  if (form === 'page') {
    // Whose page it is, so that one can tell it from the others: a part by its name, and what has no
    // number by what is said of it.
    const named = kind === 'part' || number === null ? inShort(words) : '';
    return on.page.replace('{}', () => named || pointerText(pointed, 'full', on));
  }
  if (kind === 'part' && (number === null || form === 'name')) return words;
  if (kind === 'equation' && number === null) return '';
  // The number alone of what has none is nothing. Where none is told of yet, or is known, it is what such things are called.
  if (form === 'number' && pointed.unnumbered) return '';
  return form === 'number' && number !== null ? number : called;
}

/**
 * Where the number of a count stands in the words that point to something by it, as in *page of Figure 2*: the last
 * thing in what that is called, but for what closes it. The number of an element is none.
 */
export function countIn(
  pointed: { kind: PointedKind; number: string | null } | undefined,
  text: string,
): { from: number; to: number } | undefined {
  const { kind, number } = pointed ?? {};
  if (!number || kind === 'part' || kind === 'words') return undefined;
  const from = text.lastIndexOf(number);
  return from < 0 ? undefined : { from, to: from + number.length };
}

// ---- the words, as data, for where the interface is not ----

/**
 * The words of a document as data that a worker can be sent: those of a
 * citation, with what each kind of locator is called, and those of words
 * that point.
 */
export interface LabelWords {
  citation: { missing: string; empty: string; noDate: string; locators: Record<string, string> };
  pointer: PointerWords;
  /** The elements with a number that its words point to, by their ids, with what the document calls each: *Chapter 2*. */
  parts?: Record<string, { number: string; called: string }>;
}

/** What the search, which has not the numbers of a document that is not open, calls what is pointed to. */
export interface PointerWords extends PageOf {
  figure: string;
  table: string;
}

/** What stands in the place of the number of a page: that of something, and that of words in a text. See `pointerText`. */
export interface PageOf {
  page: string;
  pageOfWords: string;
}

/** The words of a document without a format or a language of its own, in English. */
export const PLAIN_WORDS: LabelWords = {
  citation: {
    missing: '',
    empty: '',
    noDate: 'n.d.',
    locators: Object.fromEntries(LOCATOR_LABELS.map(([kind, word]) => [kind, word])),
  },
  pointer: {
    figure: 'Figure',
    table: 'Table',
    page: 'page of {}',
    pageOfWords: 'page of “{}”',
  },
};

/** The words of a citation, from words sent as data. */
export function citationWordsOf(words: LabelWords['citation']): CitationWords {
  return { ...words, locator: (kind) => words.locators[kind] ?? '' };
}

/** Something that stands in the document and can be pointed to. */
export interface Pointed {
  id: string;
  kind: PointedKind;
  /** Its number in the document, if it has one. */
  number: string | null;
  /** The document has told that it has none, as an image without a *Count* in its caption. */
  unnumbered?: true;
  /** What the document calls it: *Figure 2*, *(3)*, *Chapter 1*. Of one without a number, what such things are called. */
  called: string;
  /** What tells it from the others: what is said of a figure, the formula, the name of a part. */
  words: string;
  /** The element it stands in, or is. */
  element: string;
  /** Of a figure: its picture. */
  file?: string;
  extension?: string;
  /** Of a count: the how manieth in its element it is, by which it is found where it has no id yet, and what it counts. */
  nth?: number;
  label?: string;
  /** Of a count that stands in the caption of something: it is that which is pointed to. */
  inCaption?: true;
}
