import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import type { PageOf } from '$lib/api/pages';
import {
  designPath,
  laying,
  letAloneGo,
  letGoneGo,
  ownDesignIn,
  writeFollowing,
  writeLaid,
} from './laying';

describe('pages laid by hand', () => {
  it('are written as the core says, all that was said of a design that is let go first', () => {
    const project = new Project(null);
    project.begin('The North');
    project.sayDesign(PROJECT, {
      'pages/page-a': { own: true, based: 'text' },
      'pages/page-a/boxes/one/carries': { element: 'x' },
      'pages/page-ab/top': 20,
      'styles/text/size': 11,
    });
    writeLaid(project, PROJECT, {
      letGo: ['page-a'],
      say: { 'uses/all/then': ['page-b', 'text'], 'pages/page-b': { own: true } },
      page: 2,
    });
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/page-ab/top': 20,
      'styles/text/size': 11,
      'uses/all/then': ['page-b', 'text'],
      'pages/page-b': { own: true },
    });
  });

  it('are given a design of their own, which is known by its name', () => {
    const say = {
      'uses/all/then': ['page-b', 'text'],
      'pages/page-b': { own: true, based: 'text' },
    };
    expect(ownDesignIn({ say, page: 2 })).toBe('page-b');
    expect(ownDesignIn({ say: { 'pages/design-b': { name: 'Two' } }, page: 2 })).toBeNull();
  });

  it('name what they make by a new id that the core takes', () => {
    const made = laying('make', { name: 'Two texts' });
    expect(made).toMatchObject({ do: 'make', name: 'Two texts' });
    expect('id' in made && /^[A-Za-z0-9_-]+$/.test(made.id)).toBe(true);
    expect(laying('away')).toEqual({ do: 'away' });
  });

  it('follow the text by a letter, and do so no longer where they are moved or put into the row', () => {
    const project = new Project(null);
    project.begin('The North');
    const [one, two] = ['The ice lay still.', 'It broke.'].map((body) =>
      project.addChild(PROJECT, { title: 'A text', body })!,
    );
    const letter = (element: string, at: number) => ({ element, steps: [{ block: 0 }], at });
    const follows = (element: string) => ({
      say: {},
      page: 2,
      follows: { design: 'page-a', from: letter(element, 4), order: 1.5 },
    });
    const said = () =>
      [one, two].flatMap((id) =>
        project.adjustmentsOf(id).map(({ on, from, said }) => [id, on, from!.at, said]),
      );
    const page = (element: string) => ({ design: 'page-a', own: true, follows: element });
    writeFollowing(project, PROJECT, laying('follow'), follows(one), { design: 'page-a' });
    expect(said()).toEqual([[one, 'after', 4, { design: 'page-a', order: 1.5 }]]);
    // Another beside it has its own.
    const other = follows(one);
    other.follows.design = 'page-b';
    writeFollowing(project, PROJECT, laying('after'), other, page(one));
    expect(said().length).toBe(2);
    writeFollowing(project, PROJECT, { do: 'move', count: 1, to: 4 }, follows(two), page(one));
    expect(said().map(([id, , , of]) => [id, (of as { design: string }).design])).toEqual([
      [one, 'page-b'],
      [two, 'page-a'],
    ]);
    writeFollowing(project, PROJECT, { do: 'stay' }, { say: {}, page: 3 }, page(two));
    expect(said().length).toBe(1);
  });

  it('let go of what was said of them alone where that is said in a design now, but not of a box drawn there', () => {
    const project = new Project(null);
    project.begin('The North');
    const one = project.addChild(PROJECT, { title: 'A text', body: 'The ice lay still.' })!;
    const from = { steps: [{ block: 0 }], at: 0 };
    const ids = [
      { on: 'page', from, said: { top: 90 } } as const,
      { on: 'box', box: 'head', from, said: { here: 'out' } } as const,
      { on: 'box', box: 'b1', drawn: true, from, said: { carries: 'nothing' } } as const,
    ].map((said) => project.adjust(one, said)!);
    const page = { adjusted: ids } as unknown as PageOf;
    letAloneGo(project, { say: {}, page: 1 }, [page]);
    expect(project.adjustmentsOf(one)).toHaveLength(3);
    letAloneGo(project, { say: {}, page: 1, alone: [1] }, [page]);
    expect(project.adjustmentsOf(one).map((said) => said.box)).toEqual(['b1']);
  });

  it('take the boxes along that were drawn on them and have no text to follow, where they are deleted', () => {
    const project = new Project(null);
    project.begin('The North');
    const from = { steps: ['name' as const], at: 0 };
    const box = { on: 'box', drawn: true, said: { carries: 'nothing' } } as const;
    const ids = [
      { ...box, box: 'b1' },
      { ...box, box: 'b2', from },
      { ...box, box: 'b3' },
      { on: 'page', said: { top: 90 } } as const,
    ].map((said) => project.adjust(PROJECT, said)!);
    const pages = [[ids[0], ids[1], ids[3]], [ids[2]]].map(
      (adjusted) => ({ adjusted }) as unknown as PageOf,
    );
    const left = () =>
      project
        .adjustmentsOf(PROJECT)
        .map((said) => said.box ?? said.on)
        .sort();
    letGoneGo(project, PROJECT, { say: {}, page: 1 }, pages);
    expect(left()).toHaveLength(4);
    letGoneGo(project, PROJECT, { say: {}, page: 1, gone: [1] }, pages);
    expect(left()).toEqual(['b2', 'b3', 'page']);
  });

  it('have designs whose names are escaped in a path', () => {
    expect(designPath('a/b~c')).toBe('pages/a~1b~0c');
  });
});
