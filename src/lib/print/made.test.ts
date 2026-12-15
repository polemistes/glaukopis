import { describe, expect, it } from 'vitest';
import type { Lack, PageOf } from '$lib/api/pages';
import { t } from '$lib/i18n';
import {
  PRESSES,
  askedOf,
  lackWords,
  lacksSaid,
  madeOf,
  pastOf,
  stretches,
  type Asked,
} from './made';

const page = (more: Partial<PageOf> = {}): PageOf => ({
  stamp: 1,
  width: 400,
  height: 600,
  label: '',
  ...more,
});
const hash = 'a'.repeat(64);

describe('what a PDF is asked for', () => {
  it('is a screen where nothing is said, and for a press the usual one in Europe, with its marks and black printed over', () => {
    expect(askedOf(undefined)).toEqual({
      for: 'screen',
      press: { included: 'FOGRA39L_coated' },
      cut: true,
      folds: true,
      blackOver: true,
      booklet: { paper: '', moved: false, by: 'weight', grams: 80, millimetres: 0.1 },
    });
    expect(PRESSES[0].standard).toBe('FOGRA39');
  });

  it('is what the document said, but a press that is not there is the usual one', () => {
    const said = { for: 'print' as const, press: { own: hash }, cut: false, blackOver: false };
    expect(askedOf(said, [hash])).toEqual({
      ...said,
      folds: true,
      booklet: askedOf(undefined).booklet,
    });
    expect(askedOf(said, []).press).toEqual({ included: 'FOGRA39L_coated' });
    expect(askedOf({ press: { included: 'Gone' } }).press).toEqual({
      included: 'FOGRA39L_coated',
    });
    expect(askedOf({ for: 'archive' }).for).toBe('archive');
  });

  it('is made for a press by the file of the profile, with no marks of folds where nothing is folded', () => {
    const asked: Asked = { ...askedOf(undefined), for: 'print', press: { own: hash } };
    const at = (h: string) => `/library/${h}/Press.icc`;
    expect(madeOf(asked, at, false)).toEqual({
      for: 'print',
      press: { profile: { own: `/library/${hash}/Press.icc` }, blackOver: true },
      marks: { cut: true, folds: false },
    });
    expect(madeOf({ ...asked, press: { included: 'IFRA26S_2004_newsprint' } }, at, true)).toEqual({
      for: 'print',
      press: { profile: { included: 'IFRA26S_2004_newsprint' }, blackOver: true },
      marks: { cut: true, folds: true },
    });
    expect(madeOf({ ...asked, for: 'archive' }, at, true)).toEqual({ for: 'archive' });
    expect(madeOf({ ...asked, for: 'screen' }, at, true)).toEqual({ for: 'screen' });
  });

  it('offers every press that comes with Glaukopis, each by words of its own', () => {
    // Named, not read: those in the folder of the presses.
    const files = Object.keys(import.meta.glob('/resources/press/*.icc')).map((path) =>
      path.slice('/resources/press/'.length, -'.icc'.length),
    );
    expect(PRESSES.map((p) => p.name).sort()).toEqual(files.sort());
    // Said in English, and so in Bokmål too, which has every word English has (`i18n.test.ts`).
    const words = PRESSES.map((press) => t(press.words));
    for (const [i, press] of PRESSES.entries()) expect(words[i]).not.toBe(press.words);
    expect(new Set(words.map((w, i) => `${w} ${PRESSES[i].standard}`)).size).toBe(PRESSES.length);
  });
});

describe('what is said of the pages for a press', () => {
  it('is how far they are printed past their edge, in millimetres, as the least of them is', () => {
    expect(pastOf([page({ past: 8.5039 }), page({ past: 14.17 })])).toBe(3);
    expect(pastOf([page({ past: 8.5 }), page()])).toBeNull();
    expect(pastOf([])).toBeNull();
  });

  it('says pages that follow each other as one stretch', () => {
    expect(stretches([9, 4, 5, 6, 7, 2, 12, 13])).toEqual(['2', '4–7', '9', '12', '13']);
    expect(stretches([3])).toEqual(['3']);
  });

  it('says a lack of the same kind once, with all its pages, in the order of the first', () => {
    const lack = (page: number, what: Lack['what']): Lack => ({ page, at: [0, 0, 10, 10], what });
    const sea = { kind: 'notSharp' as const, dots: 143.4, file: null, name: 'sea.jpg' };
    const foot = { kind: 'atTheEdge' as const, sides: ['foot' as const], past: true };
    const said = lacksSaid([
      lack(5, foot),
      lack(4, sea),
      lack(7, sea),
      lack(6, foot),
      lack(9, { ...foot, sides: ['left', 'top'], past: false }),
      lack(2, { kind: 'notSharp', dots: 90, file: null, name: null }),
      lack(10, { kind: 'words', sides: ['top', 'outer'] }),
      lack(11, { kind: 'words', sides: ['outer', 'top'] }),
    ]);
    expect(said.map(lackWords)).toEqual([
      'Page 2: a picture has 90 dots to an inch, and a press asks for 300.',
      'Pages 4, 7: a picture, sea.jpg, has 143 dots to an inch, and a press asks for 300.',
      'Pages 5, 6: something reaches the foot of the page and is not printed past it.',
      'Page 9: something reaches the top, the left side of the page, and the pages are not printed past their edge.',
      'Pages 10, 11: words stand within 3 mm of the top, the outer side of the page, where it is cut, and may be cut off.',
    ]);
    expect(said[1].first).toEqual({ page: 4, at: [0, 0, 10, 10] });
  });
});
