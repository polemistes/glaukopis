import { expect, it } from 'vitest';
import type { Design } from '$lib/api/pages';
import type { Template } from '$lib/api/templates';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { sayFontFor } from './fonts-said';

const with_ = (family: string, scripts: Record<string, string>) => ({ family, scripts });
const greek = (family: string) => with_(family, { Grek: 'Literata' });

/** A document whose type says fonts, with a chapter in it. */
function sea(design: Design) {
  const p = new Project(null);
  p.begin('The sea');
  p.setDocument(PROJECT, { template: 'book' });
  p.holdType(PROJECT, { type: { id: 'book', name: 'Book' } as Template, design }, true);
  const chapter = p.addChild(PROJECT, { title: 'Winds', body: 'It blows.' })!;
  p.undoManager.clear();
  return { p, chapter };
}
/** Literata is chosen for Greek, where a font lacks letters of it. */
const choose = (p: Project, lacks: string, boxed: string[] = []) => {
  p.checkpoint();
  p.transact(() => sayFontFor(p, PROJECT, boxed, { lacks, script: 'Grek', font: 'Literata' }));
  p.checkpoint();
};

it('a font that lacks letters of a script has another for it wherever it is said, and no other font has', () => {
  const { p } = sea({
    fonts: { text: 'Andika', heading: 'Libertinus Serif', formula: 'Andika' },
    styles: {
      text: { font: '@text', size: 11 },
      quote: { font: 'andika' },
      note: { font: 'Libertinus Serif', dropFont: 'Andika' },
      code: { font: with_('Andika', { Cyrl: 'Inter' }) },
      // It has one for Greek, and lacks nothing.
      verse: { font: with_('Andika', { Grek: 'Inter' }) },
    },
    pages: { text: { boxes: { head: { style: { font: 'Andika' } } } } },
    numberings: { n: { numbers: 'lines', look: { font: 'Andika', italic: true } } },
  });
  p.sayDesign(PROJECT, { 'styles/aside/font': 'Andika', 'styles/quote/size': 9 });
  p.undoManager.clear();
  choose(p, 'Andika');
  expect(p.designSaid(PROJECT)).toEqual({
    'styles/quote/size': 9,
    'fonts/text': greek('Andika'),
    'styles/quote/font': greek('andika'),
    'styles/note/dropFont': greek('Andika'),
    'styles/code/font': with_('Andika', { Cyrl: 'Inter', Grek: 'Literata' }),
    'pages/text/boxes/head/style/font': greek('Andika'),
    'numberings/n/look': { font: greek('Andika'), italic: true },
    'styles/aside/font': greek('Andika'),
  });
  p.undo();
  expect(p.designSaid(PROJECT)).toEqual({ 'styles/aside/font': 'Andika', 'styles/quote/size': 9 });
});

it('where the font that lacks is that for the script, another is in its place, and the font it stands beside is as it was', () => {
  const { p } = sea({
    fonts: { text: with_('Literata', { Grek: 'Andika' }), heading: 'Andika' },
    styles: { quote: { font: with_('Inter', { Cyrl: 'Andika' }) } },
  });
  choose(p, 'Andika');
  expect(p.designSaid(PROJECT)).toEqual({
    'fonts/text': greek('Literata'),
    'fonts/heading': greek('Andika'),
  });
});

it('it is chosen where the font is said within an element, of its numberings, or at one place too, all in one step', () => {
  const { p, chapter } = sea({ fonts: { text: 'Inter' } });
  const outside = p.addChild(PROJECT, { title: 'Alone', body: 'By itself.' })!;
  p.sayWithin(chapter, {
    'styles/quote/font': 'Andika',
    'styles/quote/size': 9,
    'pages/own': { boxes: { head: { style: { font: 'Andika' } } } },
  });
  p.addNumbering(chapter, { numbers: 'lines', look: { font: 'Andika', scale: 0.8 } } as never);
  const from = { steps: [{ block: 0 }], at: 0 };
  const to = { ...from, at: 9 };
  p.adjust(chapter, { on: 'paragraph', from, to, said: { font: 'Andika', size: 12 } });
  p.adjust(outside, { on: 'box', box: 'b', drawn: true, said: { style: { font: 'Andika' } } });
  p.adjust(outside, { on: 'box', box: 'c', said: { font: 'Inter' } });
  p.undoManager.clear();
  const said = () => ({
    within: p.withinSaid(chapter),
    look: p.node(chapter)!.numberings[0].look,
    here: p.adjustmentsOf(chapter).map((one) => one.said),
    drawn: p.adjustmentsOf(outside).map((one) => one.said),
  });
  const before = said();
  choose(p, 'Andika');
  const now = said();
  expect(now.within).toEqual({
    ...before.within,
    'styles/quote/font': greek('Andika'),
    'pages/own/boxes/head/style/font': greek('Andika'),
  });
  expect(now.look).toEqual({ font: greek('Andika'), scale: 0.8 });
  expect(now.here).toEqual([{ font: greek('Andika'), size: 12 }]);
  expect(now.drawn).toHaveLength(2);
  expect(now.drawn).toContainEqual({ style: { font: greek('Andika') } });
  expect(now.drawn).toContainEqual({ font: 'Inter' });
  expect(p.designSaid(PROJECT)).toEqual({});
  p.undo();
  expect(said()).toEqual(before);
  // It was one step.
  expect(p.canUndo).toBe(false);
});

it('what a box shows with a type of its own has it said in that, and another document of the project has not', () => {
  const { p, chapter } = sea({ fonts: { text: 'Inter' } });
  const other = p.addChild(PROJECT, { title: 'A letter', body: 'Dear owl' })!;
  for (const id of [chapter, other]) {
    p.setDocument(id, { template: 'letter' });
    const type = { id: 'letter', name: 'Letter' } as Template;
    p.holdType(id, { type, design: { fonts: { text: 'Andika' } } }, true);
  }
  choose(p, 'Andika', [chapter]);
  expect(p.designSaid(chapter)).toEqual({ 'fonts/text': greek('Andika') });
  expect([p.designSaid(PROJECT), p.designSaid(other)]).toEqual([{}, {}]);
});
