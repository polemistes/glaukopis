import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';
import {
  bookletAskedOf,
  bookletKept,
  bookletOf,
  millimetresOf,
  paperOfSystem,
  paperPoints,
  papersOffered,
  sidesOf,
  toldLines,
} from './booklet';
import { askedOf, madeOf } from './made';

const A4 = { width: 595.28, height: 841.89 };
const near = (a: { width: number; height: number }, b: { width: number; height: number }) =>
  Math.abs(a.width - b.width) < 0.01 && Math.abs(a.height - b.height) < 0.01;

describe('what a booklet is asked', () => {
  it('moves nothing where nothing is said, with ordinary paper ready, and waits for the paper of the system', () => {
    expect(bookletAskedOf(undefined)).toEqual({
      paper: '',
      moved: false,
      by: 'weight',
      grams: 80,
      millimetres: 0.1,
    });
  });

  it('is what the document said, and what it said that cannot be is as where nothing is', () => {
    const said = {
      paper: 'a5',
      moved: true,
      by: 'thickness' as const,
      grams: 120,
      millimetres: 0.12,
    };
    expect(bookletAskedOf(said)).toEqual(said);
    expect(bookletAskedOf({ paper: 'a7', grams: -3, millimetres: Number.NaN })).toEqual(
      bookletAskedOf(undefined),
    );
  });

  it('is kept with the document as it is asked, and read back the same', () => {
    const asked = {
      paper: 'letter',
      moved: true,
      by: 'weight' as const,
      grams: 100,
      millimetres: 0.1,
    };
    expect(bookletAskedOf(bookletKept(asked))).toEqual(asked);
  });

  it('is kept in what a PDF is made for beside a press, and read back', () => {
    const said = { for: 'booklet' as const, booklet: { paper: 'a4', moved: true } };
    const asked = askedOf(said);
    expect(asked.for).toBe('booklet');
    expect(asked.booklet).toEqual({ ...bookletAskedOf(undefined), paper: 'a4', moved: true });
  });
});

describe('the paper of a booklet', () => {
  it('is that of the system by its name, either way round; another by its size; A4 where the system says none', () => {
    expect(paperOfSystem(A4)).toBe('a4');
    expect(paperOfSystem({ width: 792, height: 612 })).toBe('letter');
    expect(paperOfSystem(null)).toBe('a4');
    const own = paperOfSystem({ width: 600, height: 900 });
    expect(own).toBe('size:600x900');
    expect(paperPoints(own)).toEqual({ width: 600, height: 900 });
  });

  it('is offered among those that have a name, and one of the system’s with none beside them, by its size', () => {
    expect(papersOffered('a4').map((p) => p.value)).toEqual(['a4', 'letter', 'a5', 'b5', 'legal']);
    expect(papersOffered('a4')[0].label).toBe('A4');
    const offered = papersOffered('size:600x850');
    expect(offered).toHaveLength(6);
    expect(offered[5].label).toBe(t('export-booklet-paper-size', { width: 212, height: 300 }));
  });
});

describe('what the core is asked to make of a booklet', () => {
  const asked = bookletAskedOf({ paper: 'a4' });

  it('is the paper in points, and nothing moved unless that is chosen', () => {
    const booklet = bookletOf(asked);
    expect(near(booklet.paper, A4)).toBe(true);
    expect(booklet.moved).toBeNull();
  });

  it('moves by the weight of the paper, or by its thickness as it is said', () => {
    expect(bookletOf({ ...asked, moved: true, grams: 120 }).moved).toEqual({
      by: 'weight',
      grams: 120,
    });
    expect(bookletOf({ ...asked, moved: true, by: 'thickness', millimetres: 0.14 }).moved).toEqual({
      by: 'said',
      millimetres: 0.14,
    });
  });

  it('is on A4 while the paper of the system is not yet known', () => {
    expect(near(bookletOf(bookletAskedOf(undefined)).paper, A4)).toBe(true);
  });

  it('is what a PDF for a booklet is made of', () => {
    const made = madeOf(
      { ...askedOf(undefined), for: 'booklet', booklet: { ...asked, moved: true } },
      () => '',
      false,
    );
    expect(made).toMatchObject({ for: 'booklet', moved: { by: 'weight', grams: 80 } });
    expect(made.for === 'booklet' && near(made.paper, A4)).toBe(true);
  });
});

describe('the sides of the sheets printed', () => {
  it('are all in turn on a printer that prints on both sides', () => {
    expect(sidesOf(3, 'both')).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('are the fronts first, and then the backs in the order of the sheets', () => {
    expect(sidesOf(3, 'fronts')).toEqual([1, 3, 5]);
    expect(sidesOf(3, 'backs')).toEqual([2, 4, 6]);
    expect(sidesOf(1, 'backs')).toEqual([2]);
  });
});

describe('what a booklet comes to', () => {
  const told = { sheets: 3, width: 841.89, height: 595.28, smaller: 1, empty: 0, moved: 0 };

  it('is so many pages on so many sheets, and no more where nothing else is', () => {
    expect(toldLines(told)).toEqual([t('export-booklet-sheets', { pages: 12, sheets: 3 })]);
    expect(t('export-booklet-sheets', { pages: 12, sheets: 3 })).toBe('12 pages on 3 sheets');
    expect(t('export-booklet-sheets', { pages: 3, sheets: 1 })).toBe('3 pages on one sheet');
  });

  it('says how much smaller the pages are made, the empty pages at the end, and how far the innermost are moved', () => {
    const lines = toldLines({ ...told, smaller: 0.7071, empty: 2, moved: 2 * 0.1 * (72 / 25.4) });
    expect(lines).toEqual([
      '10 pages on 3 sheets',
      'The pages are made smaller, to 71% of their size, to fit half the sheet.',
      '2 empty pages at the end.',
      'The innermost pages are moved 0.2 mm towards the fold.',
    ]);
  });

  it('says a move of less than a tenth of a millimetre in hundredths', () => {
    expect(millimetresOf(0.04 * (72 / 25.4))).toBe(0.04);
    expect(millimetresOf(1.26 * (72 / 25.4))).toBe(1.3);
    expect(millimetresOf(0)).toBe(0);
  });
});
