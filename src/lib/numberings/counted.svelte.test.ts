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
