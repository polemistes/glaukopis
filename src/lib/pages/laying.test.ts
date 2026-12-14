import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { designPath, laying, saidAlone, writeLaid } from './laying';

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

  it('name what they make by a new id that the core takes', () => {
    const made = laying('make', { name: 'Two texts' });
    expect(made).toMatchObject({ do: 'make', name: 'Two texts' });
    expect('id' in made && /^[A-Za-z0-9_-]+$/.test(made.id)).toBe(true);
    expect(laying('away')).toEqual({ do: 'away' });
  });

  it('say what is of one page alone in its own design, as a path is escaped', () => {
    expect(saidAlone({ design: 'page-a', own: true }, 'boxes/b1')).toBe('pages/page-a/boxes/b1');
    expect(saidAlone({ design: 'text' }, 'top')).toBeNull();
    expect(designPath('a/b~c')).toBe('pages/a~1b~0c');
  });
});
