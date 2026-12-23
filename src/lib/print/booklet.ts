/**
 * A booklet on one's own printer (`crates/pages/src/tell/booklet.rs`): the pages two to a
 * sheet on both sides, in the order in which the sheets are folded once, one
 * inside the other, and stapled through the fold. Asked where a document is
 * printed as one and where a PDF is made for one, the same in both, and kept
 * with the document (`DocumentSettings.print.booklet`), so that it is asked
 * the same the next time and on another computer.
 */

import type { Booklet, BookletTold } from '$lib/api/pages';
import { PAPER_NAMES, paperName, paperOfSize, paperSize } from '$lib/document/papers';
import { t } from '$lib/i18n';
import type { BookletKept } from '$lib/project/model/types';

/** What a booklet is asked with, as the dialogs hold it. */
export interface BookletAsked {
  /**
   * The paper, by the name `papers.ts` gives it, or `size:<width>x<height>` in
   * points for one of the system's with no name; empty until the system's is known.
   */
  paper: string;
  /** Whether the pages of the inner sheets are moved towards the fold. */
  moved: boolean;
  /** How the paper's thickness is said: by its weight, or as it is known. */
  by: 'weight' | 'thickness';
  /** Its weight, in grams a square metre, as the pack has it. */
  grams: number;
  /** Its thickness, in millimetres. */
  millimetres: number;
}

/** The weight of ordinary paper, which the field begins with. */
export const ORDINARY_GRAMS = 80;
/** How thick ordinary paper is, in millimetres, which the field of the thickness begins with. */
export const ORDINARY_MILLIMETRES = 0.1;

/** Whether a number is one that a weight or a thickness can be. */
const fine = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;

/**
 * What is asked, from what the document says: the paper said, or none until
 * the system's is known; and nothing moved, with paper of ordinary weight
 * where that is chosen.
 */
export function bookletAskedOf(said: BookletKept | undefined): BookletAsked {
  const paper = said?.paper && paperPoints(said.paper) ? said.paper : '';
  return {
    paper,
    moved: said?.moved === true,
    by: said?.by === 'thickness' ? 'thickness' : 'weight',
    grams: fine(said?.grams) ? said.grams : ORDINARY_GRAMS,
    millimetres: fine(said?.millimetres) ? said.millimetres : ORDINARY_MILLIMETRES,
  };
}

/** A paper of the system, in points, as the field holds it: by its name where it has one. */
export function paperOfSystem(paper: { width: number; height: number } | null): string {
  if (!paper || !(paper.width > 0) || !(paper.height > 0)) return 'a4';
  return (
    paperOfSize(paper.width, paper.height) ?? `size:${round(paper.width)}x${round(paper.height)}`
  );
}

const round = (n: number) => Math.round(n * 100) / 100;

/** A paper as the field holds it, in points standing; nothing for one not known. */
export function paperPoints(paper: string): { width: number; height: number } | undefined {
  const size = /^size:([\d.]+)x([\d.]+)$/.exec(paper);
  if (size) {
    const [width, height] = [Number(size[1]), Number(size[2])];
    return width > 0 && height > 0 ? { width, height } : undefined;
  }
  return paperSize(paper);
}

/** Millimetres in a point. */
const MILLIMETRES = 25.4 / 72;

/** What a paper is called, as it is offered: by its name, or by its size in millimetres. */
export function paperWords(paper: string): string {
  const name = paperName(paper);
  if (name) return name;
  const size = paperPoints(paper);
  if (!size) return paper;
  const mm = (n: number) => Math.round(n * MILLIMETRES);
  return t('export-booklet-paper-size', { width: mm(size.width), height: mm(size.height) });
}

/** The papers offered: those that have a name, and the system's where it has none. */
export function papersOffered(chosen: string): { value: string; label: string }[] {
  const names = PAPER_NAMES.includes(chosen) || !chosen ? PAPER_NAMES : [...PAPER_NAMES, chosen];
  return names.map((value) => ({ value, label: paperWords(value) }));
}

/** What the core is asked to make of what is asked. A4 where no paper is known yet. */
export function bookletOf(asked: BookletAsked): Booklet {
  const paper = paperPoints(asked.paper) ?? paperSize('a4')!;
  const moved = !asked.moved
    ? null
    : asked.by === 'weight'
      ? { by: 'weight' as const, grams: fine(asked.grams) ? asked.grams : ORDINARY_GRAMS }
      : {
          by: 'said' as const,
          millimetres: fine(asked.millimetres) ? asked.millimetres : ORDINARY_MILLIMETRES,
        };
  return { paper, moved };
}

/** What is kept with the document of what is asked. */
export const bookletKept = (asked: BookletAsked): BookletKept => ({ ...asked });

/** The way a booklet is printed: all sides, on both sides of the sheets; or the fronts, and then the backs. */
export type Printing = 'both' | 'fronts' | 'backs';

/**
 * The sides of the sheets printed, by their numbers, the front of the first
 * sheet 1 and its back 2: every side in turn; the fronts of all sheets; or
 * their backs, in the order of the sheets, since a pile that is turned over
 * has its first sheet on top again.
 */
export function sidesOf(sheets: number, printing: Printing): number[] {
  const all = Array.from({ length: 2 * sheets }, (_, i) => i + 1);
  if (printing === 'both') return all;
  return all.filter((side) => (side % 2 === 1) === (printing === 'fronts'));
}

/** Points in a millimetre. */
const MILLIMETRE = 72 / 25.4;

/** A length in millimetres, to a tenth, or to a hundredth where it is less than a tenth. */
export function millimetresOf(points: number): number {
  const mm = points / MILLIMETRE;
  const tenths = Math.round(mm * 10) / 10;
  return tenths > 0 || mm <= 0 ? tenths : Math.round(mm * 100) / 100;
}

/** What a booklet comes to, a line each. */
export function toldLines(told: BookletTold): string[] {
  const pages = 4 * told.sheets - told.empty;
  const lines = [t('export-booklet-sheets', { pages, sheets: told.sheets })];
  if (told.smaller < 0.9995)
    lines.push(t('export-booklet-smaller', { percent: Math.round(told.smaller * 100) }));
  if (told.empty) lines.push(t('export-booklet-empty', { count: told.empty }));
  if (told.moved > 0) lines.push(t('export-booklet-moved', { mm: millimetresOf(told.moved) }));
  return lines;
}
