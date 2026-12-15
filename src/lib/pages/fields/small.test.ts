import { describe, expect, it } from 'vitest';
import { dashId, dashOf } from './dashes';
import { divisionRead, divisionWritten } from './divisions';
import { formsOf, formTold } from './forms';
import { nameSaid, nameTold } from './names';
import { added as panelAdded, panelsOf, spineAt, widened, without } from './panels';
import { SHAPES, shapeId } from './shapes';
import { added, inOrder, type Tab } from './tabs';

describe('the dashes of a line', () => {
  it('go by how thick it is, and are known again', () => {
    expect(dashOf('dotted', 0.5)).toEqual([0.5, 1]);
    for (const width of [0.25, 0.5, 2])
      for (const id of ['whole', 'dashed', 'dotted'] as const)
        expect(dashId(dashOf(id, width), width), `${id} ${width}`).toBe(id);
    expect(dashId([4, 1, 1, 1], 0.5)).toBeNull();
    expect(dashId([0, 0], 0.5)).toBe('whole');
  });
});

describe('a division', () => {
  it('is written in as few words as it can be', () => {
    expect(divisionWritten(divisionRead('section'))).toBe('section');
    expect(divisionWritten(divisionRead({ name: 'section', said: false }))).toBe('section');
    const part = { name: 'part', said: true };
    expect(divisionWritten(divisionRead(part))).toEqual(part);
  });
});

describe('the forms of a font', () => {
  it('are those that are nobody else’s to say, in one order', () => {
    const has = ['ss02', 'kern', 'liga', 'cv01', 'ss01', 'smcp', 'onum', 'zero', 'mark', 'swsh'];
    expect(formsOf(has, [])).toEqual(['swsh', 'zero', 'ss01', 'ss02', 'cv01']);
    // One that is on is there, though this font has it not: else it could not be turned off.
    expect(formsOf(['zero'], ['ss05'])).toEqual(['zero', 'ss05']);
  });

  it('have the names of the font, or plain ones', () => {
    expect(formTold('ss01', { ss01: 'Open figures' })).toBe('Open figures');
    expect(formTold('ss07', {})).toBe('Set 7');
    expect(formTold('cv12', {})).toBe('Letter variant 12');
    expect(formTold('zero', {})).toBe('Slashed zero');
    expect(formTold('abcd', {})).toBe('abcd');
  });
});

describe('the name of a colour', () => {
  it('is told in the language of the window where it comes with the program', () => {
    expect(nameTold('accent')).toBe('Accent');
    expect(nameTold('Deep')).toBe('Deep');
    expect(nameTold('constructor')).toBe('constructor');
  });

  it('has nothing in it that ends it where it stands among others', () => {
    expect(nameSaid(' Dyp rød ')).toBe('Dyp-rød');
    expect(nameSaid('a,b/(c)~@%')).toBe('abc');
    expect(nameSaid(' , ')).toBeNull();
  });
});

describe('a shape', () => {
  it('is one of those offered, or its own', () => {
    for (const [id, shape] of SHAPES) expect(shapeId(structuredClone(shape))).toBe(id);
    expect(
      shapeId({
        points: [
          [0, 0],
          [1, 1],
          [0, 0.5],
        ],
      }),
    ).toBeNull();
  });
});

describe('tabs', () => {
  it('are in the order in which a line comes to them, with the end of it last', () => {
    const tab = (at: number): Tab => ({ at, align: 'start', fill: '', past: false });
    expect(inOrder([tab(0), tab(80), tab(20)]).map(({ at }) => at)).toEqual([20, 80, 0]);
    const more = added([tab(72), tab(0)]);
    expect(more.map(({ at }) => at)).toEqual([72, expect.closeTo(72 + 720 / 25.4, 3), 0]);
  });
});

describe('the panels of a page', () => {
  it('are read from what is told, and nothing else', () => {
    expect(panelsOf([200, 'spine', 200, 'fold', -1])).toEqual([200, 'spine', 200]);
    expect(panelsOf(null)).toEqual([]);
  });

  it('begin as the page in two halves, and go on as wide as the last', () => {
    expect(panelAdded([], 600)).toEqual([300, 300]);
    expect(panelAdded([200, 'spine'], 600)).toEqual([200, 'spine', 200]);
    expect(without([200, 'spine', 200], 1)).toEqual([200, 200]);
    expect(widened([200, 200], 1, 150.123456)).toEqual([200, 150.1235]);
  });

  it('have one spine at the most, which is given the width it came to where it is a panel again', () => {
    expect(spineAt([200, 30, 200], 1, null)).toEqual([200, 'spine', 200]);
    expect(spineAt([200, 'spine', 200], 2, 34)).toEqual([200, 34, 'spine']);
    expect(spineAt([200, 'spine', 200], 1, 34)).toEqual([200, 34, 200]);
  });
});
