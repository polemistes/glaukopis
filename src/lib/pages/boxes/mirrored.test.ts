import { describe, expect, it } from 'vitest';
import { cleanType } from '$lib/project/model/changing/held-types';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { boxSaidIn } from './in-design';
import { isElsewhereAtLeft, keepInPlace, mirrorSaid, sameAcross } from './mirrored';

/** So wide is the page, with 60 points at the spine and 40 at the edge. */
const sheet = { width: 400, margins: { inner: 60, outer: 40 } };
/** Where the left edge of a box so wide stands on a page at one side, for what it says there. */
function standsAt(
  { inner, outer }: { inner?: number; outer?: number },
  width: number,
  left: boolean,
  {
    width: page,
    margins = { inner: 0, outer: 0 },
  }: Partial<typeof sheet> & { width: number } = sheet,
) {
  const fromLeft = left ? outer : inner;
  const start = left ? margins.outer : margins.inner;
  const end = page - (left ? margins.inner : margins.outer);
  if (inner !== undefined || outer === undefined)
    return left ? end - (inner ?? 0) - width : start + (inner ?? 0);
  return fromLeft === undefined ? end - outer - width : start + outer;
}

describe('a box at the same place on every page', () => {
  it('is said at the other side of the spine to be as far from there as brings it to it', () => {
    for (const said of [{ inner: 10 }, { outer: 30 }, {}]) {
      const other = sameAcross(said, sheet, 80, true);
      expect(standsAt(other, 80, true)).toBeCloseTo(standsAt(said, 80, false));
      // And back again.
      expect(sameAcross(other, sheet, 80, true)).toEqual(
        'outer' in said ? said : { inner: 0, ...said },
      );
    }
    // Between its two sides, whose width follows from them.
    const both = sameAcross({ inner: 10, outer: 0 }, sheet, 290, false);
    expect(both).toEqual({ inner: -20, outer: 30 });
    expect(sameAcross(both, sheet, 290, false)).toEqual({ inner: 10, outer: 0 });
    // From the edges of the page.
    expect(sameAcross({ inner: 10 }, { width: 400 }, 80, true)).toEqual({ inner: 310 });
  });

  it('is so until it is mirrored again, and stays so as it is moved on a page at either side', () => {
    const project = new Project(null);
    project.begin('The sea');
    const type = cleanType({ id: 'essay', name: 'Essay' })!;
    const design = {
      pages: {
        text: {
          boxes: {
            mark: { carries: 'nothing', inner: 10, width: 80 },
            typed: { carries: 'nothing', inner: 5, width: 80 },
          },
          left: { boxes: { typed: { inner: 9 } } },
        },
      },
    };
    project.holdType(PROJECT, { type, design } as never);
    const is = (name = 'mark') => isElsewhereAtLeft(project, PROJECT, 'text', name);
    const say = (mirrored: boolean, name = 'mark') => {
      const [inner, outer] = mirrorSaid(project, PROJECT, 'text', name, mirrored, sheet, 80);
      const path = `pages/text/left/boxes/${name}`;
      project.sayDesign(PROJECT, { [`${path}/inner`]: inner, [`${path}/outer`]: outer });
    };
    const at = (left: boolean) =>
      standsAt(boxSaidIn(project, PROJECT, 'text', 'mark', left) as never, 80, left);
    expect(is()).toBe(false);
    expect([at(false), at(true)]).toEqual([70, 250]);
    say(false);
    expect([is(), at(false), at(true)]).toEqual([true, 70, 70]);

    const change = (changes: Record<string, unknown>) => {
      project.sayDesign(PROJECT, changes);
      keepInPlace(project, PROJECT, changes, sheet, 80);
    };
    change({ 'pages/text/boxes/mark/inner': 100 });
    expect([at(false), at(true)]).toEqual([160, 160]);
    change({ 'pages/text/left/boxes/mark/inner': 200, 'pages/text/boxes/mark/top': 1 });
    expect([at(false), at(true)]).toEqual([60, 60]);
    // What is no place of it says nothing of the other side.
    const before = project.designSaid(PROJECT);
    change({ 'pages/text/boxes/mark/top': 9 });
    expect(project.designSaid(PROJECT)).toEqual({ ...before, 'pages/text/boxes/mark/top': 9 });

    say(true);
    expect([is(), at(true)]).toEqual([false, 260]);
    // Where the type has it elsewhere at the left, it says there what it says for both.
    expect(is('typed')).toBe(true);
    say(true, 'typed');
    expect(boxSaidIn(project, PROJECT, 'text', 'typed', true)?.inner).toBe(5);
    expect(is('typed')).toBe(false);
  });
});
