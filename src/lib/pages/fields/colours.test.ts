import { describe, expect, it } from 'vitest';
import {
  colourMeant,
  colourRead,
  colourSaid,
  colourWritten,
  groundDrawn,
  shadingRead,
  shadingWritten,
} from './colours';

const colours = { text: '#000000', accent: '#1d5c7c', round: '@accent' };

describe('a colour', () => {
  it('is read and written as the core does', () => {
    expect(colourRead('#1D5C7C')).toEqual({ of: 'screen', hex: '#1d5c7c', shows: 1 });
    expect(colourRead('#fff')).toEqual({ of: 'screen', hex: '#ffffff', shows: 1 });
    expect(colourRead('#1a2b3c80')).toMatchObject({ hex: '#1a2b3c', shows: 128 / 255 });
    expect(colourRead('cmyk(0, 100, 50%, 10)')).toEqual({ of: 'inks', inks: [0, 100, 50, 10] });
    expect(colourRead(' @accent ')).toEqual({ of: 'name', name: 'accent' });
    for (const none of [
      '',
      '#12',
      '#12345',
      'red',
      'cmyk(1,2,3)',
      'cmyk(1,2,,3)',
      '@',
      '@a b',
      'linear(0, #fff, #000)',
    ])
      expect(colourRead(none), none).toBeNull();
    for (const said of ['#1d5c7c', '#1a2b3c80', 'cmyk(0, 12.5, 50, 10)', '@accent'])
      expect(colourWritten(colourRead(said)!), said).toBe(said);
  });

  it('that shows whole says nothing of it', () => {
    expect(colourWritten(colourRead('#1a2b3cff')!)).toBe('#1a2b3c');
  });

  it('is written by hand as people write it', () => {
    expect(colourSaid('1D5C7C')).toBe('#1d5c7c');
    expect(colourSaid('fff')).toBe('#ffffff');
    expect(colourSaid('cmyk(0,100,80,10)')).toBe('cmyk(0, 100, 80, 10)');
    expect(colourSaid('blue')).toBeNull();
  });

  it('is meant by its name', () => {
    expect(colourMeant('@accent', colours)).toMatchObject({ hex: '#1d5c7c' });
    expect(colourMeant('@gone', colours)).toBeNull();
    expect(colourMeant('@toString', colours)).toBeNull();
    // One name does not lead to another.
    expect(colourMeant('@round', colours)).toBeNull();
  });
});

describe('a shading', () => {
  it('is read and written with its direction and its places', () => {
    const linear = shadingRead('linear(90, @accent 20%, #ffffff)')!;
    expect(linear).toEqual({
      of: 'linear',
      angle: 90,
      stops: [
        { colour: '@accent', place: 20 },
        { colour: '#ffffff', place: null },
      ],
    });
    expect(shadingWritten(linear)).toBe('linear(90, @accent 20%, #ffffff)');
    const round = shadingRead('round(#fff, cmyk(0, 10, 20, 30) 50%, #000)')!;
    expect(round.stops.map((stop) => stop.colour)).toEqual([
      '#ffffff',
      'cmyk(0, 10, 20, 30)',
      '#000000',
    ]);
    expect(shadingWritten(round)).toBe('round(#ffffff, cmyk(0, 10, 20, 30) 50%, #000000)');
  });

  it('is none where there is one colour, or one that cannot be read, or no direction', () => {
    for (const none of [
      'round(#fff)',
      'linear(0, #fff)',
      'linear(#fff, #000)',
      'round(#fff, red)',
      '#fff',
    ])
      expect(shadingRead(none), none).toBeNull();
  });
});

describe('a ground', () => {
  it('is drawn as it is said, with the names looked up', () => {
    expect(groundDrawn('@accent', colours)).toBe('#1d5c7c');
    expect(groundDrawn('cmyk(0, 100, 100, 0)', colours)).toBe('#ff0000');
    // To the right is nought here, and upwards in CSS.
    expect(groundDrawn('linear(0, @accent, #fff 80%)', colours)).toBe(
      'linear-gradient(90deg, #1d5c7c, #ffffff 80%)',
    );
    expect(groundDrawn('round(#fff, #000)', colours)).toContain('radial-gradient(');
    expect(groundDrawn('linear(0, @gone, #fff)', colours)).toBeNull();
    expect(groundDrawn('nonsense', colours)).toBeNull();
  });
});
