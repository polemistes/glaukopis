import { describe, expect, it } from 'vitest';
import {
  colourKept,
  colourMeant,
  colourRead,
  colourSaid,
  colourWritten,
  groundDrawn,
  inkNamed,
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

describe('a special ink', () => {
  it('is read and written by its name, its look and how much of it is laid', () => {
    expect(colourRead(' ink( PANTONE 185 C , cmyk(0, 91, 76, 0) ) ')).toEqual({
      of: 'special',
      name: 'PANTONE 185 C',
      look: { of: 'inks', inks: [0, 91, 76, 0] },
      tint: 1,
    });
    expect(colourRead('ink(Gold, #c9a227, 40%)')).toMatchObject({
      look: { of: 'screen', hex: '#c9a227' },
      tint: 0.4,
    });
    for (const said of ['ink(PANTONE 185 C, cmyk(0, 91, 76, 0))', 'ink(Gold, #c9a22780, 40%)'])
      expect(colourWritten(colourRead(said)!), said).toBe(said);
    for (const none of [
      'ink()',
      'ink(Gold)',
      'ink(, #fff)',
      'ink(Gold, red)',
      'ink(Gold, @accent)',
      'ink(All, #fff)',
      'ink(none, #000)',
      'ink(Gold, over(#fff))',
    ])
      expect(colourRead(none), none).toBeNull();
  });

  it('is named with no comma or bracket, and never all or none', () => {
    expect(['PANTONE 185 C', 'Gold', 'Allure'].map(inkNamed)).toEqual([true, true, true]);
    expect(['', ' ', 'a, b', 'a(b)', 'All', 'NONE'].map(inkNamed)).toEqual(Array(6).fill(false));
  });

  it('is drawn by its look, lighter where less of it is laid', () => {
    expect(groundDrawn('ink(Gold, #c9a227)', colours)).toBe('#c9a227');
    expect(groundDrawn('ink(Gold, #000000, 50%)', colours)).toBe('#808080');
    expect(groundDrawn('ink(Red, cmyk(0, 100, 100, 0), 50%)', colours)).toBe('#ff8080');
    expect(groundDrawn('linear(0, ink(Gold, #000000), #fff)', colours)).toBe(
      'linear-gradient(90deg, #000000, #ffffff)',
    );
  });
});

describe('how a colour is printed', () => {
  it('is over what is under it or cut out of it, the last that is said holding', () => {
    expect(colourRead('over(#123456)')).toEqual({
      of: 'screen',
      hex: '#123456',
      shows: 1,
      printed: 'over',
    });
    expect(colourRead('out(ink(Gold, #c9a227, 50%))')).toMatchObject({
      of: 'special',
      printed: 'out',
    });
    expect(colourRead('over(out(@accent))')).toMatchObject({ of: 'name', printed: 'over' });
    for (const said of ['over(#123456)', 'out(ink(Gold, #c9a227, 50%))', 'over(@accent)'])
      expect(colourWritten(colourRead(said)!), said).toBe(said);
    expect(colourRead('over(nothing)')).toBeNull();
    expect(groundDrawn('over(@accent)', colours)).toBe('#1d5c7c');
  });

  it('is kept, and a special ink stays one, where another colour is chosen', () => {
    const gold = colourRead('over(ink(Gold, #c9a227, 40%))');
    const kept = (said: string) => colourWritten(colourKept(gold, colourRead(said)!));
    expect(kept('#ffffff')).toBe('over(ink(Gold, #ffffff, 40%))');
    expect(kept('cmyk(0, 20, 90, 10)')).toBe('over(ink(Gold, cmyk(0, 20, 90, 10), 40%))');
    expect(kept('@accent')).toBe('over(@accent)');
    expect(colourWritten(colourKept(colourRead('#000'), colourRead('#fff')!))).toBe('#ffffff');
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
