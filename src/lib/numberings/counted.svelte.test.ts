import { describe, expect, it, vi } from 'vitest';
import type { Block } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';

// The tests run with the server's Svelte, in which nothing is followed;
// here the effects of the page are what is tested, so the browser's.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
const { flushSync } = await import('svelte');
const { numbersOfTexts } = await import('./counted.svelte');
const { tellUnprinted } = await import('./unprinted.svelte');

const verse = (...lines: string[]): Block =>
  paragraph(
    lines.flatMap((text, n) => [
      ...(n ? [{ kind: 'break' } as const] : []),
      { kind: 'text' as const, text, marks: {} },
    ]),
    'line',
  );

/** A project with these texts under the top, each in an element of its own. */
function project(...texts: Block[][]) {
  const p = new Project(null);
  p.begin('A project');
  const ids = texts.map((blocks) => {
    const id = p.addChild(PROJECT, { title: 'One' })!;
    writeBody(p.fragment(id, 'body')!, blocks);
    return id;
  });
  return { p, ids };
}

const labels = (p: Project, at: string, id: string) =>
  numbersOfTexts(p, at)
    .texts.get(id)
    ?.numbers.map((one) => one.label);

describe('the numbers of the texts of a document', () => {
  it('go on from one element to the next, and from its own beginning in one that is seen by itself', () => {
    const { p, ids } = project([verse('a', 'b')], [verse('c')]);
    expect(numbersOfTexts(p, PROJECT).texts.size).toBe(0);
    p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
    expect(ids.map((id) => labels(p, PROJECT, id))).toEqual([['1', '2'], ['3']]);
    expect(labels(p, ids[1], ids[1])).toEqual(['1']);
    p.turnNumbering(ids[0], 'L', false);
    expect(ids.map((id) => labels(p, PROJECT, id))).toEqual([[], ['1']]);
    const { reached } = numbersOfTexts(p, PROJECT).texts.get(ids[0])!;
    expect(reached.map((one) => [one.of.id, one.at, one.off])).toEqual([['L', PROJECT, true]]);
  });

  it('are the same objects where nothing in them is another', () => {
    const { p, ids } = project([verse('a')], [verse('b')], [verse('c', 'd')]);
    p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
    const before = numbersOfTexts(p, PROJECT);
    writeBody(p.fragment(ids[1], 'body')!, [verse('other words')]);
    const after = numbersOfTexts(p, PROJECT);
    expect(after.texts.get(ids[0])).toBe(before.texts.get(ids[0]));
    expect(after.texts.get(ids[2])).toBe(before.texts.get(ids[2]));
    writeBody(p.fragment(ids[1], 'body')!, [verse('one', 'more')]);
    expect(numbersOfTexts(p, PROJECT).texts.get(ids[0])).toBe(before.texts.get(ids[0]));
    expect(labels(p, PROJECT, ids[2])).toEqual(['4', '5']);
  });

  it('go on from what is before them once an element is deleted, moved or left out of the document', () => {
    const texts = () => [[verse('a', 'b')], [verse('c', 'd', 'e')], [verse('f', 'g')]];
    const counted = () => {
      const { p, ids } = project(...texts());
      p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
      const all = () => ids.map((id) => labels(p, PROJECT, id));
      const begun = [
        ['1', '2'],
        ['3', '4', '5'],
        ['6', '7'],
      ];
      expect(all()).toEqual(begun);
      p.undoManager.clear();
      return { p, ids, all, begun };
    };
    const deleted = counted();
    deleted.p.remove([deleted.ids[1]]);
    expect(deleted.all()).toEqual([['1', '2'], undefined, ['3', '4']]);
    deleted.p.undo();
    expect(deleted.all()).toEqual(deleted.begun);

    const moved = counted();
    moved.p.move([moved.ids[1]], PROJECT, 0);
    expect(moved.all()).toEqual([
      ['4', '5'],
      ['1', '2', '3'],
      ['6', '7'],
    ]);
    moved.p.move([moved.ids[1]], PROJECT);
    expect(moved.all()).toEqual([
      ['1', '2'],
      ['5', '6', '7'],
      ['3', '4'],
    ]);

    const leftOut = counted();
    leftOut.p.setExcluded(leftOut.ids[0], true);
    expect(leftOut.all()).toEqual([undefined, ['1', '2', '3'], ['4', '5']]);
    leftOut.p.setExcluded(leftOut.ids[0], false);
    expect(leftOut.all()).toEqual(leftOut.begun);
  });

  it('are the same objects after one that is moved or deleted where the count before them is as it was', () => {
    const { p, ids } = project([verse('a')], [verse('b', 'c')], [verse('d')], [verse('e')]);
    p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
    const at = (n: number) => numbersOfTexts(p, PROJECT).texts.get(ids[n]);
    const before = ids.map((_, n) => at(n));
    p.move([ids[1]], PROJECT, 0);
    expect(at(2)).toBe(before[2]);
    expect(at(3)).toBe(before[3]);
    p.remove([ids[3]]);
    expect(at(2)).toBe(before[2]);
  });

  it('are in the order of the document, also where a move changes none of them', () => {
    const { p, ids } = project([verse('[1] a')], [verse('[2] b')]);
    p.addNumberings(PROJECT, [{ id: 'V', numbers: 'places' }]);
    const order = () => [...numbersOfTexts(p, PROJECT).texts.keys()].filter((id) => id !== PROJECT);
    expect(order()).toEqual(ids);
    p.move([ids[1]], PROJECT, 0);
    expect(order()).toEqual([ids[1], ids[0]]);
  });

  it('are the same object where words were written in a line, and another where that moves what comes after it', () => {
    const { p, ids } = project([verse('a'), verse('b', 'c')]);
    p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
    const before = numbersOfTexts(p, PROJECT);
    writeBody(p.fragment(ids[0], 'body')!, [verse('longer'), verse('b', 'c d')]);
    expect(numbersOfTexts(p, PROJECT)).toBe(before);
    writeBody(p.fragment(ids[0], 'body')!, [verse('longer'), verse('bb', 'c d')]);
    expect(numbersOfTexts(p, PROJECT).texts.get(ids[0])!.numbers[2].spot.at).toBe(3);
  });

  it('are told of only where they are other than they were', async () => {
    /** The project tells of its changes a moment after them. */
    const told = () => new Promise((done) => setTimeout(done, 20)).then(() => flushSync());
    const { p, ids } = project([verse('a')], [verse('b')]);
    p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
    let times = 0;
    const stop = $effect.root(() => {
      $effect(() => {
        void numbersOfTexts(p, PROJECT);
        times++;
      });
    });
    flushSync();
    expect(times).toBe(1);
    await told();
    p.setCollapsed(ids[0], true);
    await told();
    expect(times).toBe(1);
    p.sayNumber(
      { element: ids[0], steps: [{ block: 0 }], at: 0 },
      { id: 'L', numbers: 'lines' },
      { number: '7' },
    );
    await told();
    expect(times).toBe(2);
    expect(labels(p, PROJECT, ids[1])).toEqual(['8']);
    stop();
  });

  it('are counted by the kinds of the document that is counted, by those that only one within it has as that says them, and anew where either says otherwise of one', () => {
    const aside = paragraph([{ kind: 'text', text: 'to myself', marks: {} }], 'aside');
    const { p, ids } = project([aside, verse('a')], [aside, verse('b')]);
    const [one, chapter] = ids;
    p.setDocument(chapter, { template: 'article' });
    p.addNumberings(PROJECT, [{ id: 'P', numbers: 'paragraphs' }]);
    const all = () => ids.map((id) => labels(p, PROJECT, id));
    expect(all()).toEqual([
      ['1', '2'],
      ['3', '4'],
    ]);
    // A kind that only a chapter which is typeset by itself has is in the whole as the chapter has it, as on its pages.
    p.sayDesign(chapter, { 'kinds/aside/name': 'Aside', 'kinds/aside/printed': false });
    expect([...all(), labels(p, chapter, chapter)]).toEqual([['1', '2'], ['3'], ['1']]);
    // Where the whole has it too it is as that says, and as the chapter does where this is seen alone.
    p.sayDesign(PROJECT, { 'kinds/aside/name': 'Aside' });
    expect([...all(), labels(p, chapter, chapter)]).toEqual([['1', '2'], ['3', '4'], ['1']]);
    p.sayDesign(PROJECT, { 'kinds/aside/printed': false });
    p.sayDesign(chapter, { 'kinds/aside/printed': true });
    expect([...all(), labels(p, chapter, chapter)]).toEqual([['1'], ['2'], ['1', '2']]);
    p.sayDesign(PROJECT, { 'kinds/aside/printed': true });
    expect(all()).toEqual([
      ['1', '2'],
      ['3', '4'],
    ]);
    // What a design says besides changes nothing of what was counted.
    const before = numbersOfTexts(p, PROJECT).texts.get(one);
    p.sayDesign(PROJECT, { 'kinds/aside/name': 'Remark', 'kinds/aside/asWritten': true });
    expect(numbersOfTexts(p, PROJECT).texts.get(one)).toBe(before);
  });

  it('are counted by its own kinds in an element that is typeset by itself where a box shows it, with what is under it', () => {
    const aside = paragraph([{ kind: 'text', text: 'to myself', marks: {} }], 'aside');
    const { p, ids } = project([aside, verse('a')], [aside, verse('b')], [aside, verse('c')]);
    const [, chapter, last] = ids;
    const section = p.addChild(chapter, { title: 'Two' })!;
    writeBody(p.fragment(section, 'body')!, [aside, verse('d')]);
    p.setDocument(chapter, { template: 'article' });
    p.sayDesign(PROJECT, { 'kinds/aside/name': 'Aside' });
    p.sayDesign(chapter, { 'kinds/aside/name': 'Aside', 'kinds/aside/printed': false });
    p.addNumberings(PROJECT, [{ id: 'P', numbers: 'paragraphs' }]);
    const all = () => [ids[0], chapter, section, last].map((id) => labels(p, PROJECT, id));
    const counted = (...numbers: string[][]) => expect(all()).toEqual(numbers);
    counted(['1', '2'], ['3', '4'], ['5', '6'], ['7', '8']);
    // One that a box takes out of the running text is counted where it was written,
    p.sayDesign(PROJECT, { 'pages/text/boxes/small/carries': { element: chapter } });
    counted(['1', '2'], ['3'], ['4'], ['5', '6']);
    // and one that only the box shows is counted by itself.
    const over = p.addChild(PROJECT, { title: 'Not printed' })!;
    p.setOnlyInBoxes(over, true);
    p.move([chapter], over);
    p.addNumberings(chapter, [{ id: 'Q', numbers: 'paragraphs' }]);
    counted(['1', '2'], ['1'], ['2'], ['3', '4']);
    // What the document says of the kind is of all else.
    p.sayDesign(PROJECT, { 'kinds/aside/printed': false });
    p.sayDesign(chapter, { 'kinds/aside/printed': true });
    counted(['1'], ['1', '2'], ['3', '4'], ['2']);
  });

  it('have the names that are printed among them where these are ticked', () => {
    const { p, ids } = project([verse('a')], [verse('b')]);
    p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines', kinds: { heading: true } }]);
    expect(ids.map((id) => labels(p, PROJECT, id))).toEqual([
      ['1', '2'],
      ['3', '4'],
    ]);
    // The core tells that the design does not print the first.
    tellUnprinted(p, PROJECT, [ids[0]]);
    expect(ids.map((id) => labels(p, PROJECT, id))).toEqual([['1'], ['2', '3']]);
  });
});
