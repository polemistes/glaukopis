import { describe, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import type { Block } from '$lib/api/text';
import type { NumberAt } from '$lib/project/model/numberings';
import { linemark, paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { dropNumber, mayDrop } from './moving';
import { alongWith } from './numbers';
import { lines, projectOf, shown, verse, words } from './testing';

const L: Numbering = { id: 'L', numbers: 'lines', every: 1 };

/** Something of the first numbering, in the text itself. */
const FIRST = { n: 0, spot: { steps: [], at: 0 } } as unknown as NumberAt;

/** Drags the number of one line to another, by how manieth they are of all the lines, and tells what the lines then have. */
function dragged(texts: Block[][], of: Numbering, from: number, to: number) {
  const { p } = projectOf(...texts);
  p.addNumberings(PROJECT, [of]);
  const all = () => alongWith(p, PROJECT, FIRST);
  dropNumber(p, PROJECT, all()[from], all()[to]);
  const after = lines(p);
  p.undo();
  return { after, undone: lines(p) };
}

describe('a number that is dragged', () => {
  it('down leaves what it passes without a number, and the count goes on from where it is let go', () => {
    const { after, undone } = dragged([[verse('a', 'b', 'c', 'd')], [verse('e')]], L, 1, 2);
    expect(after).toEqual(['1', '-', '2', '3', '4']);
    expect(undone).toEqual(['1', '2', '3', '4', '5']);
    // Over to another element, past all that is between.
    expect(dragged([[verse('a', 'b', 'c')], [verse('d', 'e')]], L, 1, 4).after).toEqual([
      '1',
      '-',
      '-',
      '-',
      '2',
    ]);
  });

  it('up has the numbers that it passes skipped', () => {
    const { after, undone } = dragged([[verse('a', 'b', 'c', 'd', 'e')]], L, 3, 1);
    expect(after).toEqual(['1', '4!', '5', '6', '7']);
    expect(undone).toEqual(['1', '2', '3', '4', '5']);
  });

  it('takes with it what was typed, and what was said of it by hand', () => {
    const typed = verse(
      'a',
      [linemark({ numbers: { L: { number: '40', position: 'right' } } }), words('b')],
      'c',
      'd',
    );
    const { p, ids } = projectOf([typed]);
    p.addNumberings(PROJECT, [L]);
    const all = () => alongWith(p, PROJECT, FIRST);
    dropNumber(p, PROJECT, all()[1], all()[2]);
    expect(lines(p)).toEqual(['1', '-', '40!', '41']);
    expect(p.numberSaid({ element: ids[0], ...all()[2].number.spot }, L)).toEqual({
      number: '40',
      position: 'right',
    });
    dropNumber(p, PROJECT, all()[2], all()[0]);
    expect(lines(p)).toEqual(['40!', '-', '41', '42']);
  });

  it('past lines that were counted as one with it, or not at all, gives none of them its number twice', () => {
    const joined = [linemark({ numbers: { L: { joined: true } } }), words('b')];
    expect(dragged([[verse('a', joined, joined, 'c')]], L, 0, 3).after).toEqual([
      '-',
      '-',
      '-',
      '1',
    ]);
    // To one of them, the ones after it are counted with it still.
    expect(dragged([[verse('a', joined, joined, 'c')]], L, 0, 1).after).toEqual([
      '-',
      '1',
      '1!',
      '2',
    ]);
    // An empty line that it is let go at is counted.
    expect(dragged([[verse('a', '', 'c')]], L, 0, 1).after).toEqual(['-', '1!', '2']);
  });

  it('past a place where the count begins again is the number that it was', () => {
    const again: Numbering = { ...L, again: 'start' };
    const started = { L: { from: true } };
    const texts = [[verse('a', 'b'), { ...verse('c', 'd'), numberings: started }]];
    expect(dragged(texts, again, 1, 3).after).toEqual(['1', '-', '-', '2!']);
    // The first of a stretch has the beginning go with it, both ways.
    expect(dragged(texts, again, 2, 3).after).toEqual(['1', '2', '-', '1']);
    expect(dragged(texts, again, 2, 1).after).toEqual(['1', '1!', '2!', '3']);
  });

  it('is of a paragraph as of a line', () => {
    const texts = [['a', 'b', 'c'].map((text) => paragraph([words(text)]))];
    expect(dragged(texts, { id: 'P', numbers: 'paragraphs' }, 0, 2).after).toEqual(['-', '-', '1']);
  });

  it('is let go of only at another line of the same numbering and the same text', () => {
    const sides: Block = { kind: 'parallel', left: [verse('a', 'b')], right: [verse('c')] };
    const { p, ids } = projectOf([sides]);
    p.addNumberings(PROJECT, [L]);
    const all = shown(p, ids[0]).map((number) => ({ element: ids[0], number }));
    expect(all.map((one) => mayDrop(all[0], one))).toEqual([false, true, false]);
  });

  it('at a place is moved to another, and changes no other', () => {
    const at = (numbering: string) => ({ kind: 'place' as const, numbering });
    const { p, ids } = projectOf([paragraph([at('P'), words('ab '), at('P'), words('cd')])]);
    p.addNumberings(PROJECT, [{ id: 'P', numbers: 'places' }]);
    const [, second] = shown(p, ids[0]);
    const to = { ...second, spot: { ...second.spot, at: 2 } };
    const element = ids[0];
    dropNumber(p, PROJECT, { element, number: second }, { element, number: to });
    expect(shown(p, ids[0]).map((one) => one.spot.at)).toEqual([0, 2]);
  });
});
