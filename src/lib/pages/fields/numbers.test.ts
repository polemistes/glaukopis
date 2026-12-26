import { afterEach, describe, expect, it } from 'vitest';
import { languages } from '$lib/i18n';
import { lengthTold } from '../told';
import { lengthSaid, lengthShown, numberRead, numbersRead, shareTold } from './numbers';

afterEach(() => void (languages.current = 'en'));

describe('what is written', () => {
  it('is a number with a comma or a point, and its unit after it or not', () => {
    expect(numberRead('145')).toBe(145);
    expect(numberRead(' 1,5 % ')).toBe(1.5);
    expect(numberRead('.5')).toBe(0.5);
    expect(numberRead('5 letters')).toBe(5);
    expect(numberRead('−2')).toBe(-2);
    expect(numberRead('-0')).toBe(0);
    for (const none of ['', 'five', '1 2', '1.2.3', '%', '5 of 6'])
      expect(numberRead(none), none).toBeNull();
  });

  it('is several numbers with a space between', () => {
    expect(numbersRead('3  2,5')).toEqual([3, 2.5]);
    expect(numbersRead('')).toEqual([]);
    expect(numbersRead('3 -2')).toBeNull();
    expect(numbersRead('3 x')).toBeNull();
  });

  it('is a length, which may be less than nought', () => {
    expect(lengthSaid('10 pt', 'mm')).toBe(10);
    expect(lengthSaid('-10', 'pt')).toBe(-10);
    expect(lengthSaid('– 2.54 cm', 'pt')).toBeCloseTo(-72);
    expect(lengthSaid('wide', 'pt')).toBeNull();
  });
});

describe('what is shown', () => {
  it('has the decimals that make a thin line what it is', () => {
    expect(lengthShown(0.25, 'pt')).toBe('0.25 pt');
    expect(lengthShown(10.28, 'pt')).toBe('10.3 pt');
    expect(lengthShown(72, 'mm')).toBe('25.4 mm');
  });

  it('has no sign before nought, however little less than that it is', () => {
    expect(lengthShown(-0.001, 'mm')).toBe('0 mm');
    expect(lengthShown(-0.001, 'pt')).toBe('0 pt');
    expect(lengthShown(-0.5, 'mm')).toBe('-0.18 mm');
    expect(lengthShown(-0.04, 'pt')).toBe('-0.04 pt');
    expect(lengthTold(-0.04, 'pt')).toBe('0 pt');
  });

  it('is in the way of the language', () => {
    expect(shareTold(1.455)).toBe('145.5 %');
    languages.current = 'nb';
    expect(shareTold(1.455)).toBe('145,5 %');
  });
});
