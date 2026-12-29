import { describe, expect, it } from 'vitest';
import type { Template } from '$lib/api/templates';
import { designOfType, typeOf } from '$lib/document/typed';
import { writeBody } from '../blocks';
import { kindsAt } from '../document-kinds';
import { Project } from '../project.svelte';
import { paragraph } from '../text';
import { PROJECT } from '../types';

/** A letter with a chapter that is typeset as poems, in which there is a poem with an element under it. */
function aProject() {
  const p = new Project(null);
  p.begin('Wrath');
  const held = (id: string) => ({ type: typeOf(id) as Template, design: designOfType(id) });
  p.holdType(PROJECT, held('letter'), true);
  const chapter = p.addChild(PROJECT, { title: 'Chapter' })!;
  p.setDocument(chapter, { template: 'poems' });
  p.holdType(chapter, held('poems'), true);
  const poem = p.addChild(chapter, { title: 'Poem' })!;
  const under = p.addChild(poem, { title: 'Under' })!;
  p.transact(() => {
    writeBody(p.fragment(poem, 'body')!, [paragraph([]), paragraph([], 'gone')]);
    writeBody(p.fragment(under, 'body')!, [paragraph([], 'line')]);
  });
  p.sayDesign(chapter, { 'styles/line/colour': '#aa0000' });
  p.checkpoint();
  return { p, chapter, poem };
}
const ids = (p: Project, at: string) => kindsAt(p, at).map(({ id }) => id);

describe('the kinds that go along with texts into another document of the project', () => {
  it('are those that they are of, as the document has them that they leave, in the same step of undo', () => {
    for (const way of ['move', 'copy'] as const) {
      const { p, poem } = aProject();
      p[way]([poem], PROJECT);
      expect(ids(p, PROJECT), way).toContain('line');
      expect(ids(p, PROJECT), way).not.toContain('draft');
      expect(p.designSaid(PROJECT)['styles/line/colour'], way).toBe('#aa0000');
      p.undo();
      expect(p.designSaid(PROJECT), way).toEqual({});
    }
  });

  it('are none where what is moved has kinds of its own, or stays in its document', () => {
    const { p, chapter, poem } = aProject();
    const other = p.addChild(PROJECT, { title: 'Other' })!;
    p.move([chapter], other);
    expect(p.designSaid(PROJECT)).toEqual({});
    const before = p.designSaid(chapter);
    p.move([poem], chapter, 0);
    expect(p.designSaid(chapter)).toEqual(before);
  });
});
