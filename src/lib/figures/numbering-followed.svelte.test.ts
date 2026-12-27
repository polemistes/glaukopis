import { describe, expect, it, vi } from 'vitest';
import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import { bodySchema } from '$lib/project/model/schema';
import { Project } from '$lib/project/model/project.svelte';
import { cleanType } from '$lib/project/model/changing/held-types';
import { PROJECT } from '$lib/project/model/types';
import type { DesignNumbers, NumbersAsked } from '$lib/api/design';

/** The core tells the numbers: here it counts the figures it is sent. */
vi.mock('$lib/api/design', () => ({
  designNumbers: async ({ document }: NumbersAsked): Promise<DesignNumbers> => {
    const figures = document.sections.flatMap((s) => s.blocks).filter((b) => b.kind === 'figure');
    const things = figures.map((b, i) => {
      const number = String(i + 1);
      return [b.id, { whole: `Figure ${number}.`, called: `Figure ${number}`, number }];
    });
    return {
      elements: {},
      fields: {},
      things: Object.fromEntries(things),
      is: {},
      notes: { at: 'foot', anew: [] },
      made: {},
    };
  },
}));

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
const { numbering } = await import('./numbering.svelte');
const { documents } = await import('$lib/document/documents.svelte');

const { paragraph, figure } = bodySchema.nodes;
const fig = (id: string) =>
  figure.create({ id, file: 'a'.repeat(64), extension: 'png', name: `${id}.png` });
const text = (words: string) => paragraph.create(null, bodySchema.text(words));

function write(p: Project, element: string, ...blocks: ReturnType<typeof text>[]) {
  p.transact(() =>
    prosemirrorToYXmlFragment(bodySchema.node('doc', null, blocks), p.fragment(element, 'body')!),
  );
}

/** The project tells of its changes, and the core has answered what was asked of it, however soon after the last. */
const told = async () => {
  await new Promise((done) => setTimeout(done, 200));
  flushSync();
};

describe('what shows the numbers of a document', () => {
  it('is done again when a number changes, not for every word typed', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const top = p.addChild(PROJECT, { title: 'Wrath' })!;
    const a = p.addChild(top, { title: 'The word' })!;
    const b = p.addChild(top, { title: 'The shield' })!;
    write(p, a, text('Text.'), fig('f1'));
    write(p, b, fig('f2'), text('After.'));

    // Ten figures on the screen, each showing its number.
    const shown: (string | null | undefined)[] = [];
    let runs = 0;
    const stop = $effect.root(() => {
      for (let i = 0; i < 10; i++)
        $effect(() => {
          runs++;
          shown[i] = numbering.of(p, top).byId.get('f2')?.number;
        });
    });
    flushSync();
    expect(runs).toBe(10);
    expect(shown[0]).toBeNull();
    await told();
    expect(runs).toBe(20);
    expect(shown[0]).toBe('2');
    runs = 0;

    for (const words of ['After', 'After,', 'After, and', 'After, and more.']) {
      write(p, b, fig('f2'), text(words));
      await told();
    }
    expect(runs).toBe(0);

    write(p, a, text('Text.'), fig('f0'), fig('f1'));
    await told();
    expect(shown.every((n) => n === '3')).toBe(true);
    stop();
  });

  it('is told whether the reference style makes notes of the citations, also where that is known later', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    p.setDocument(PROJECT, { style: 'in-notes' });
    const seen: (boolean | undefined)[] = [];
    const stop = $effect.root(() => {
      $effect(() => void seen.push(numbering.of(p, PROJECT).counted.cited));
    });
    flushSync();
    const style = { id: 'in-notes', title: '', own: false, bibliography: true };
    documents.styles = [{ ...style, kind: 'note' }];
    flushSync();
    p.setDocument(PROJECT, { style: 'in-text' });
    await told();
    stop();
    expect(seen.filter((one, i) => one !== seen[i - 1])).toEqual([false, true, false]);
  });

  it('says which levels were told of, also where none of the elements is one', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const type = cleanType({ id: 'novel', name: 'Novel' })!;
    const seen: (string[] | undefined)[] = [];
    const stop = $effect.root(() => {
      $effect(() => void seen.push(numbering.of(p, PROJECT).divided));
    });
    flushSync();
    await told();
    p.holdType(PROJECT, { type, design: { levels: ['chapter'] } as never });
    await told();
    stop();
    expect(seen).toEqual([undefined, [], ['chapter']]);
  });
});
