import { describe, expect, it } from 'vitest';
import { elementMenu } from '$lib/project/elements';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { cleanType, type HeldType } from '$lib/project/model/changing/held-types';
import { divisionsAt, divisionsOffered, makeDivision, whatIs } from './divisions';
import { idleUnder } from './idle';

const held = (design: HeldType['design']): HeldType => ({
  type: cleanType({ id: 'novel', name: 'Novel' })!,
  design,
});
const NOVEL = {
  divisions: [{ name: 'part', said: true }, 'chapter', { name: 'Canto' }],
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

/** What the menu of an element offers it to be, down to the first line. */
function offered(p: Project, id: string) {
  const menu = elementMenu(p, [id], {});
  const part = menu.find((item) => item.kind === 'submenu' && item.label === 'Part');
  const items = part?.kind === 'submenu' ? part.items : [];
  const end = items.findIndex((item) => item.kind === 'separator');
  return items.slice(0, end) as { label: string; checked?: boolean; action: () => void }[];
}

describe('what a document type divides a document into', () => {
  it('is told in the language of the document, and by its name where there is no word for it', () => {
    expect(divisionsAt(novel('nb').p, PROJECT).map((d) => d.word)).toEqual([
      'Del',
      'Kapittel',
      'Canto',
    ]);
    expect(divisionsAt(novel('xx').p, PROJECT).map((d) => d.word)).toEqual([
      'Part',
      'Chapter',
      'Canto',
    ]);
    const plain = new Project(null);
    plain.begin('No type');
    expect(divisionsAt(plain, PROJECT)).toEqual([]);
  });

  it('is offered among the parts an element can be, and is then a part of the document', () => {
    const { p, one } = novel('nb');
    expect(offered(p, one).map((i) => i.label)).toEqual(['Del', 'Kapittel', 'Canto']);
    offered(p, one)[0].action();
    expect(p.kinds.map((k) => k.name)).toEqual(['Del']);
    expect(p.node(one)?.kind).toBe(p.kinds[0].id);
    expect(offered(p, one).map((i) => [i.label, i.checked])).toEqual([
      ['Del', true],
      ['Kapittel', undefined],
      ['Canto', undefined],
    ]);
    // One step of undo.
    p.undo();
    expect(p.kinds).toEqual([]);
    expect(p.node(one)?.kind).toBeFalsy();
  });

  it('is not offered twice where the document has a part of that name, however it is written', () => {
    const { p, one } = novel('nb');
    p.createKind({ name: 'kapittel', colour: 'teal', template: '' });
    p.createKind({ name: 'Part', colour: 'teal', template: '' });
    expect(divisionsOffered(p, one).map((d) => d.word)).toEqual(['Canto']);
    makeDivision(p, [one], divisionsOffered(p, one)[0]);
    expect(p.kinds.map((k) => [k.name, k.colour])).toEqual([
      ['kapittel', 'teal'],
      ['Part', 'teal'],
      ['Canto', expect.not.stringMatching('teal')],
    ]);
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

describe('what an element is', () => {
  it('is what the writer says, else its division by its place, in the language of the document', () => {
    const { p, one } = novel('nb');
    const deep = p.addChild(one, { title: 'Spring' })!;
    const told = { [one]: 'chapter' };
    expect(whatIs(p, PROJECT, one, told)).toEqual({ word: 'Kapittel', said: false });
    expect(whatIs(p, PROJECT, deep, told)).toBeNull();
    p.setKind([one], 'abstract');
    expect(whatIs(p, PROJECT, one, told)).toEqual({ word: 'Abstract', said: true });
  });
});
