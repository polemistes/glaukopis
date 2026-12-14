import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { madeOf, type Target } from '../adjusting';
import { told } from '../told/said';
import { endPage, endsThePage, letPageEndGo, pageEndsAt } from './ending';

function document() {
  const project = new Project(null);
  project.begin('The speech');
  const a = project.addChild(PROJECT, {
    title: 'The speech',
    body: 'How you, men of Athens, have been affected by my accusers, I do not know',
  })!;
  return { project, a };
}

const at = (n: number) => ({ steps: [{ block: 0 }], at: n });

describe('where a page ends, said by hand', () => {
  it('is said of a line, in no surroundings, and is found again at that line alone', () => {
    const { project, a } = document();
    const line: Target = { on: 'line', element: a, from: at(0), to: at(40) };
    const other: Target = { on: 'line', element: a, from: at(41), to: at(72) };
    project.transact(() => endPage(project, line));
    const [one] = project.adjustmentsOf(a);
    expect(one).toMatchObject({ on: 'line', from: at(0), to: at(40), said: { pageEnds: true } });
    expect(one.asked).toBeUndefined();
    expect(endsThePage(one)).toBe(true);
    expect(pageEndsAt(project, line, undefined)).toHaveLength(1);
    expect(pageEndsAt(project, other, undefined)).toHaveLength(0);
    expect(told({ project, called: {} }, one).said).toBe('The page ends here');
    letPageEndGo(project, pageEndsAt(project, line, undefined));
    expect(project.adjustmentsOf(a)).toEqual([]);
  });

  it('is nothing that the words of a line are said in', () => {
    const { project, a } = document();
    const line: Target = { on: 'line', element: a, from: at(0), to: at(40) };
    project.transact(() => endPage(project, line));
    project.adjust(a, { on: 'line', from: at(0), to: at(40), said: { spaces: { over: 0.2 } } });
    const all = project.adjustmentsOf(a);
    // What the bar says of the spaces of the line is kept apart from it.
    expect(
      madeOf(
        line,
        all.filter((one) => !endsThePage(one)),
        undefined,
      ),
    ).toHaveLength(1);
    expect(pageEndsAt(project, line, undefined)).toHaveLength(1);
  });
});
