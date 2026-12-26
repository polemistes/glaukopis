import { describe, expect, it } from 'vitest';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { keptOnPage, numbersOf, saidAt, sayAt, written } from './numbers';

describe('the numbers of pages', () => {
  it('are written by an example as the core writes them: the last number is the one', () => {
    expect([written('1', 7), written('i', 7), written('I', 14), written('a', 28)]).toEqual([
      '7',
      'vii',
      'XIV',
      'bb',
    ]);
    expect(written('A-1', 7)).toBe('A-7');
    expect(written('– 1 –', 3)).toBe('– 3 –');
  });

  it('are what is said of them, and nothing else', () => {
    expect(numbersOf({ shown: false, written: ' ', from: 3, holds: 'in' })).toEqual({
      shown: false,
      from: 3,
    });
  });

  it('are said of a title page by its element, since the lines of it are no letters of the writer’s', () => {
    const project = new Project(null);
    project.begin('The sea');
    const title = project.addChild(PROJECT, { title: 'Title page', body: '' })!;
    const line = (made: number, at = 0) => ({ element: title, steps: [{ made }], at });
    expect(keptOnPage(line(0))).toEqual({ element: title });
    const letter = { element: title, steps: [{ block: 1 }], at: 4 };
    const { element: _, ...from } = letter;
    expect(keptOnPage(letter)).toEqual({ element: title, from });
    // What begins further on in what was made has nothing to go by.
    expect([keptOnPage(line(7)), keptOnPage(line(0, 9)), keptOnPage(undefined)]).toEqual([
      null,
      null,
      null,
    ]);
    // Of the page alone and from it on are two things.
    const [page, on] = (['page', 'on'] as const).map((hold) => ({ hold, element: title }));
    sayAt(project, PROJECT, page, { shown: false });
    sayAt(project, PROJECT, on, { written: 'i' });
    expect(saidAt(project, PROJECT, page)).toEqual({ shown: false });
    expect(saidAt(project, PROJECT, on)).toEqual({ written: 'i' });
    expect(
      project
        .adjustmentsOf(title)
        .map((one) => one.said.holds)
        .sort(),
    ).toEqual(['on', 'page']);
  });
});
