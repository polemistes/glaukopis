import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { cleanType } from '$lib/project/model/changing/held-types';
import { addLevel, asInTheType, LinesOf, pathOf, sayLine, takeLevelAway } from './lines';

/** A book with Part, Chapter and Section, and a preface and an appendix like a chapter. */
function book() {
  const p = new Project(null);
  p.begin('The sea');
  p.holdType(PROJECT, {
    type: cleanType({ id: 'book', name: 'Book' })!,
    design: {
      levels: ['part', 'chapter', 'section'],
      others: ['preface', 'appendix'],
      parts: {
        chapter: { numbered: 'always', again: 'part' },
        preface: { like: 'chapter', numbered: 'never' },
        appendix: { like: 'chapter' },
      },
      styles: { 'heading-chapter': { sign: '@chapter 1' }, 'heading-appendix': { sign: 'A' } },
      uses: { chapter: { begins: 'right' } },
    } as never,
  });
  return p;
}

describe('a line of a level', () => {
  it('is written where the design says it, by the id', () => {
    expect(pathOf('chapter', 'begins')).toBe('uses/chapter/begins');
    expect(pathOf('chapter', 'number')).toBe('styles/heading-chapter/sign');
    expect(pathOf('chapter', 'contents')).toBe('contents/has/chapter');
    expect(pathOf('chapter', 'again')).toBe('parts/chapter/again');
  });

  it('of an other part is its own, else that of the level it is like, else what nobody says', () => {
    const lines = new LinesOf(book(), PROJECT);
    expect(lines.value('preface', 'numbered')).toBe('never');
    expect(lines.value('appendix', 'numbered')).toBe('always');
    expect(lines.value('appendix', 'begins')).toBe('right');
    expect(lines.value('appendix', 'number')).toBe('A');
    expect(lines.value('preface', 'number')).toBe('@chapter 1');
    expect(lines.value('section', 'numbered')).toBe('never');
    expect(lines.value('section', 'contents')).toBe(true);
    expect(lines.over('section')).toEqual(['part', 'chapter']);
    expect(pathOf('chapter', 'room')).toBe('parts/chapter/room');
    expect(lines.value('section', 'room')).toBe(0);
  });

  it('has a contents itself and the lists in the contents only where it says so of them, whatever they are like', () => {
    const p = book();
    sayLine(p, PROJECT, 'list-of-figures', 'like', 'chapter');
    sayLine(p, PROJECT, 'chapter', 'contents', true);
    const inIt = (id: string) => new LinesOf(p, PROJECT).value(id, 'contents');
    expect(['contents', 'list-of-figures', 'bibliography'].map(inIt)).toEqual([false, false, true]);
    sayLine(p, PROJECT, 'list-of-figures', 'contents', true);
    expect(inIt('list-of-figures')).toBe(true);
  });

  it('is said, one step of undo, and made as it was in the type again', () => {
    const p = book();
    sayLine(p, PROJECT, 'chapter', 'together', 'over');
    sayLine(p, PROJECT, 'chapter', 'number', 'Canto I');
    expect(new LinesOf(p, PROJECT).value('chapter', 'together')).toBe('over');
    p.undo();
    expect(new LinesOf(p, PROJECT).value('chapter', 'number')).toBe('@chapter 1');
    asInTheType(p, PROJECT, 'chapter');
    expect(new LinesOf(p, PROJECT).value('chapter', 'together')).toBe('before');
    // Where no level says it, it is as the style of all names has it.
    p.sayDesign(PROJECT, { 'styles/heading/signOver': true });
    expect(new LinesOf(p, PROJECT).value('chapter', 'together')).toBe('over');
    p.sayDesign(PROJECT, { 'styles/heading/signOver': undefined });
  });
});

describe('a level', () => {
  it('that is added has an id that is made up, and stands where it was asked to; one taken away is gone', () => {
    const p = book();
    const id = addLevel(p, PROJECT, 'Verse', { id: 'section', under: true });
    expect(id).not.toMatch(/verse/i);
    const lines = new LinesOf(p, PROJECT);
    expect(lines.levels).toEqual(['part', 'chapter', 'section', id]);
    expect(lines.value(id, 'called')).toBe('Verse');
    takeLevelAway(p, PROJECT, 'part');
    expect(new LinesOf(p, PROJECT).levels).toEqual(['chapter', 'section', id]);
  });
});
