import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { cleanType, type HeldType } from '$lib/project/model/changing/held-types';
import { divisionsAt, whatIs } from './divisions';
import { idleUnder, setAsIdle } from './idle';

const held = (design: HeldType['design']): HeldType => ({
  type: cleanType({ id: 'novel', name: 'Novel' })!,
  design,
});
const NOVEL = {
  levels: ['part', 'chapter', 'canto'],
  others: ['abstract'],
  parts: { chapter: { called: 'Kapittel' } },
  styles: { text: {}, 'heading-chapter': {} },
  pages: { text: { boxes: { number: {} } }, quiet: { boxes: { number: null } } },
};

function novel(language?: string) {
  const p = new Project(null);
  p.begin('The sea');
  if (language) p.setDocument(PROJECT, { language });
  p.holdType(PROJECT, held(NOVEL));
  return { p, one: p.addChild(PROJECT, { title: 'The tides' })! };
}

describe('the levels of a document', () => {
  it('are those of its design, by their ids, called as the writer calls them, else by the words that come with them', () => {
    for (const language of ['nb', 'en', undefined])
      expect(divisionsAt(novel(language).p, PROJECT)).toEqual([
        { name: 'part', word: language === 'nb' ? 'Del' : 'Part' },
        { name: 'chapter', word: 'Kapittel' },
        { name: 'canto', word: 'canto' },
      ]);
    const plain = new Project(null);
    plain.begin('No type');
    expect(divisionsAt(plain, PROJECT)).toEqual([]);
  });
});

describe('what was adjusted in an element that another type has nothing of', () => {
  it('is what is said of a style, of pages or of a box that its design does not have', () => {
    const { p, one } = novel();
    p.sayDesign(one, {
      'styles/heading-chapter/size': 20,
      'styles/text/size': { by: 1 },
      'pages/quiet/inner': 60,
      'pages/text/outer': 60,
      'pages/text/left/boxes/head/width': 60,
      'pages/text/boxes/text/width': 90,
    });
    const other = p.addChild(PROJECT, { title: 'An article in it' })!;
    p.setDocument(other, { template: 'article' });
    p.sayDesign(other, { 'styles/heading-chapter/size': 20 });
    // The whole document's own goes with the type, and is told of by itself.
    p.sayDesign(PROJECT, { 'styles/heading-chapter/size': 20 });
    const article = { styles: { text: {} }, pages: { text: { boxes: { number: {} } } } };
    expect(Object.fromEntries(idleUnder(p, PROJECT, article))).toEqual({
      [one]: {
        'styles/heading-chapter/size': 20,
        'pages/quiet/inner': 60,
        'pages/text/left/boxes/head/width': 60,
      },
    });
    expect(
      idleUnder(p, PROJECT, { ...NOVEL, pages: { ...NOVEL.pages, x: { boxes: { head: {} } } } })
        .size,
    ).toBe(0);
  });
});

describe('what an element is set as that another type has not', () => {
  it('is told by the element, but what the program makes, which every design has', () => {
    const { p, one } = novel();
    const two = p.addChild(PROJECT, { title: 'Two' })!;
    const contents = p.addChild(PROJECT, { title: 'Contents' })!;
    const abstract = p.addChild(PROJECT, { title: 'In short' })!;
    p.setAs([one], 'chapter');
    p.setAs([two], 'interlude');
    p.setAs([contents], 'contents');
    p.setAs([abstract], 'abstract');
    const article = { levels: ['section'], others: ['abstract'] };
    expect(Object.fromEntries(setAsIdle(p, PROJECT, article))).toEqual({
      [one]: 'chapter',
      [two]: 'interlude',
    });
  });
});

describe('what an element is', () => {
  it('is what the core told, called as the design calls it, and set by hand where the writer set it so', () => {
    const { p, one } = novel('nb');
    const deep = p.addChild(one, { title: 'Spring' })!;
    const told = { [one]: 'chapter' };
    expect(whatIs(p, PROJECT, one, told)).toEqual({ id: 'chapter', word: 'Kapittel', said: false });
    expect(whatIs(p, PROJECT, deep, told)).toBeNull();
    p.setAs([one], 'abstract');
    expect(whatIs(p, PROJECT, one, { [one]: 'abstract' })).toEqual({
      id: 'abstract',
      word: 'Abstract',
      said: true,
    });
    // Set as what the design has not, it is what the core tells by its place, and nothing by hand.
    p.setAs([one], 'interlude');
    expect(whatIs(p, PROJECT, one, told)).toEqual({ id: 'chapter', word: 'Kapittel', said: false });
  });
});
