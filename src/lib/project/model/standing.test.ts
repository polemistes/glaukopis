import { describe, expect, it } from 'vitest';
import type { Design } from '$lib/api/pages';
import type { Template } from '$lib/api/templates';
import { newForBox } from '$lib/document/boxes';
import { buildDocument, countWords, outlineDocument, walkPrinted } from './document';
import { Project } from './project.svelte';
import { standingOf, standings } from './standing';
import { PROJECT } from './types';

/** A document of three elements of three words, the second with one under it. */
function paper() {
  const p = new Project(null);
  p.begin('The paper');
  const add = (over: string, title: string) =>
    p.addChild(over, { title, body: 'Three words more.' })!;
  const [lead, talk, last] = ['Lead', 'Talk', 'Last'].map((title) => add(PROJECT, title));
  const under = add(talk, 'Asked');
  return { p, lead, talk, under, last };
}

const box = (element: string, more = {}) => ({ carries: { element }, ...more });
const draw = (p: Project, element: string) =>
  p.adjust(PROJECT, { on: 'box', box: 'b1', drawn: true, said: box(element) })!;
const at = (p: Project, id: string) => standingOf(p, PROJECT, id);
/** Whether an element says of itself that it is *Only in boxes*. */
const only = (p: Project, id: string) => p.node(id)!.onlyInBoxes;

/** One change of the writer's. */
function change(p: Project, does: () => void) {
  p.checkpoint();
  p.transact(does);
  p.checkpoint();
}

describe('where an element stands', () => {
  it('a box that shows it takes it out of the text, with what is under it, and it is printed', () => {
    const { p, lead, talk, under } = paper();
    expect([at(p, talk), countWords(p, PROJECT).text]).toEqual(['text', 12]);
    draw(p, talk);
    expect([at(p, lead), at(p, talk), at(p, under)]).toEqual(['text', 'box', 'box']);
    // It is counted as before, and handed over where it was written: the pages take it out of the text.
    expect(countWords(p, PROJECT).text).toBe(12);
    const { sections, boxed } = buildDocument(p, PROJECT);
    expect([sections.length, boxed]).toEqual([4, undefined]);
  });

  it('what loses its last box is only in boxes, and undo brings back both in one step', () => {
    const { p, talk, under } = paper();
    let id = '';
    change(p, () => (id = draw(p, talk)));
    change(p, () => p.letAdjustmentGo(PROJECT, id));
    expect([at(p, talk), at(p, under), only(p, talk)]).toEqual(['boxes', 'boxes', true]);
    expect([p.node(under)!.onlyInBoxes, p.node(talk)!.excluded]).toEqual([false, false]);
    p.undo();
    expect([at(p, talk), only(p, talk)]).toEqual(['box', false]);
    p.undo();
    expect(at(p, talk)).toBe('text');
    p.redo();
    p.redo();
    expect(at(p, talk)).toBe('boxes');
    // Given a box again it stays that, and loses it again without a word.
    change(p, () => (id = draw(p, talk)));
    expect([at(p, talk), only(p, talk)]).toEqual(['box', true]);
    change(p, () => p.letAdjustmentGo(PROJECT, id));
    expect([at(p, talk), only(p, talk)]).toEqual(['boxes', true]);
    p.setOnlyInBoxes(talk, false);
    expect([at(p, talk), at(p, under)]).toEqual(['text', 'text']);
  });

  it('a box that is given another in the place of what it had, and one of two boxes', () => {
    const { p, lead, talk } = paper();
    const id = draw(p, talk);
    const other = p.adjust(PROJECT, { on: 'box', box: 'b2', drawn: true, said: box(talk) })!;
    p.adjust(PROJECT, { on: 'box', box: 'b1', drawn: true, said: box(lead) }, id);
    expect([at(p, lead), at(p, talk)]).toEqual(['box', 'box']);
    p.letAdjustmentGo(PROJECT, other);
    expect([at(p, lead), at(p, talk)]).toEqual(['box', 'boxes']);
  });

  it('only in boxes it and all under it are in no running text, and each is printed where a box shows it', () => {
    const { p, talk, under } = paper();
    p.setOnlyInBoxes(talk, true);
    expect([at(p, talk), at(p, under), countWords(p, PROJECT).text]).toEqual(['boxes', 'boxes', 6]);
    draw(p, under);
    expect([at(p, talk), at(p, under), countWords(p, PROJECT).text]).toEqual(['boxes', 'box', 9]);
    const { sections, boxed } = buildDocument(p, PROJECT);
    expect([sections.length, boxed?.map((one) => one.element)]).toEqual([2, [under]]);
  });

  it('not printed nothing of it is, in a box neither, and an element is one of the two or neither', () => {
    const { p, talk, under } = paper();
    draw(p, under);
    p.setOnlyInBoxes(talk, true);
    p.setExcluded(talk, true);
    expect([at(p, talk), at(p, under), only(p, talk)]).toEqual(['out', 'out', false]);
    expect(buildDocument(p, PROJECT).boxed).toBeUndefined();
    p.setOnlyInBoxes(talk, true);
    expect([at(p, under), p.node(talk)!.excluded]).toEqual(['box', false]);
    p.setExcluded(under, true);
    expect(at(p, under)).toBe('out');
    // Nothing is said of what loses its box where it is not printed already.
    p.sayDesign(PROJECT, {});
    p.letAdjustmentGo(PROJECT, p.adjustmentsOf(PROJECT)[0].id);
    expect([p.node(under)!.excluded, only(p, under)]).toEqual([true, false]);
  });

  it('what is typeset by itself has its own pages though it is only in boxes of what it stands in', () => {
    const { p, talk } = paper();
    p.setDocument(talk, { template: 'article' });
    p.setOnlyInBoxes(talk, true);
    expect(countWords(p, talk).text).toBe(6);
    expect(buildDocument(p, talk).sections).toHaveLength(2);
    p.setExcluded(talk, true);
    expect(countWords(p, talk).text).toBe(0);
  });

  it('a box that goes with something that is not printed is on no page, nor is what it shows', () => {
    const { p, lead, talk } = paper();
    const from = { steps: [{ block: 0 }], at: 2 };
    p.adjust(talk, { on: 'box', box: 'b1', drawn: true, from, said: box(lead) });
    expect([at(p, lead), at(p, talk)]).toEqual(['box', 'text']);
    p.setExcluded(talk, true);
    expect([at(p, lead), only(p, lead)]).toEqual(['boxes', false]);
    const { sections, boxed } = buildDocument(p, PROJECT);
    expect([sections.map((one) => one.element), boxed]).toEqual([
      [p.tree().sequence.at(-1)],
      undefined,
    ]);
    // It is there again with that, and is not in the text by itself where that is taken away.
    p.setExcluded(talk, false);
    expect(at(p, lead)).toBe('box');
    p.remove([talk]);
    expect([at(p, lead), only(p, lead)]).toEqual(['boxes', true]);
  });

  it('what is made for boxes is printed where a box shows it, and a header is counted with nothing', () => {
    const { p } = paper();
    const [shown, head, left] = ['One two', 'Head of all', 'No box has it'].map((words) =>
      newForBox(p, PROJECT, {
        blocks: [
          {
            kind: 'paragraph',
            name: 'text',
            indent: 0,
            content: [{ kind: 'text', text: words, marks: {} }],
          },
        ],
      }),
    );
    p.sayDesign(PROJECT, { 'pages/text/boxes/head': box(head, { same: true }) });
    draw(p, shown);
    expect([shown, head, left, p.node(PROJECT)!.newTextsIn!].map((id) => at(p, id))).toEqual([
      'box',
      'again',
      'boxes',
      'boxes',
    ]);
    expect(countWords(p, PROJECT).text).toBe(14);
    expect([...standings(p, PROJECT).values()].filter((is) => is === 'text')).toHaveLength(5);
    // All that has a number is told of what stands there too, and nothing is said of it that has no box.
    const { boxed } = outlineDocument(p, PROJECT);
    expect(boxed?.map((one) => one.element)).toEqual([shown, head]);
    const seen: [string, boolean][] = [];
    walkPrinted(p, PROJECT, ({ id }, inBox) => seen.push([id, inBox]));
    expect(seen.filter(([, inBox]) => inBox).map(([id]) => id)).toEqual([shown, head]);
    // It says nothing of itself: that it is only in boxes follows from where it stands.
    p.sayDesign(PROJECT, { 'pages/text/boxes/head': null });
    expect([at(p, head), only(p, head)]).toEqual(['boxes', false]);
  });
});

describe('the designs whose boxes show something', () => {
  const type = (design: object) =>
    ({
      type: {
        id: 'own',
        name: 'own',
        group: 'own',
        outputs: [],
        contents: [],
      } as unknown as Template,
      design: design as Design,
    }) as Parameters<Project['holdType']>[1];

  it('are those that pages have, with what was changed over what the type gave', () => {
    const { p, lead, talk, last } = paper();
    const pages = {
      text: {},
      first: { boxes: { one: box(lead, { same: true }) } },
      never: { boxes: { two: box(talk) } },
      terms: { boxes: { three: box(last) } },
    };
    const uses = { all: { page: 'first', then: ['text'] }, glossary: { page: 'terms' } };
    p.setDocument(PROJECT, { template: 'own' });
    p.holdType(PROJECT, type({ pages, uses, others: ['glossary'] }), true);
    // The first page comes once: what is the same on it is no header.
    expect([at(p, lead), at(p, talk), at(p, last)]).toEqual(['box', 'text', 'text']);
    const words = p.addChild(PROJECT, { title: 'Words' })!;
    p.setAs([words], 'glossary');
    expect(at(p, last)).toBe('box');
    // A page of an element that is there, by its id; and one box that has another than its type gave it.
    p.sayDesign(PROJECT, { [`uses/#${words}`]: { page: 'never' } });
    expect(at(p, talk)).toBe('box');
    p.sayDesign(PROJECT, { 'pages/first/boxes/one/carries': { element: words } });
    expect([at(p, lead), at(p, words)]).toEqual(['boxes', 'box']);
    // Where the pages are gone their boxes are.
    p.sayDesign(PROJECT, { [`uses/#${words}`]: undefined });
    expect(at(p, talk)).toBe('boxes');
  });

  it('hold a box for many pages where one of them comes again, or several have it', () => {
    const { p, lead } = paper();
    const pages = {
      text: { boxes: { one: box(lead) } },
      more: { boxes: { one: null, two: { carries: 'nothing' } } },
    };
    p.setDocument(PROJECT, { template: 'own' });
    p.holdType(PROJECT, type({ pages, uses: { all: { page: 'text', then: ['more'] } } }), true);
    const many = (design: string, name: string) => p.isOfMany(PROJECT, design, name);
    // As on a poster, whose first page is the only one that has it.
    expect([many('text', 'one'), many('more', 'two')]).toEqual([false, true]);
    p.sayDesign(PROJECT, { 'uses/all/then': ['text', 'more'] });
    p.sayDesign(PROJECT, { 'pages/own-1': { own: true, based: 'text' }, 'uses/all/page': 'own-1' });
    expect([many('text', 'one'), many('own-1', 'one')]).toEqual([true, false]);
  });

  it('are those of the pages laid by hand too, at either side of the spine', () => {
    const { p, lead, talk } = paper();
    p.sayDesign(PROJECT, {
      'pages/own-1': { own: true, based: 'text', left: { boxes: { b: box(lead) } } },
      'pages/own-2': { own: true, based: 'text', boxes: { b: box(talk) } },
      'uses/all/page': { design: 'own-1', repeats: 'not' },
      'uses/all/then': [{ design: 'text', repeats: 'one' }],
    });
    expect([at(p, lead), at(p, talk)]).toEqual(['box', 'text']);
    // A page that follows the text has a design that no row names.
    p.adjust(PROJECT, { on: 'after', said: { design: 'own-2' } });
    expect(at(p, talk)).toBe('box');
  });
});
