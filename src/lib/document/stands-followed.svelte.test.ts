import { describe, expect, it, vi } from 'vitest';
import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import { bodySchema } from '$lib/editor/schema';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { partsInDocument } from './stands';

// The tests run with the server's Svelte, in which nothing is followed;
// here what follows the parts of a document is what is tested, so the browser's.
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

const { paragraph } = bodySchema.nodes;

/** Writes a text into an element, as the editor does. */
function write(p: Project, element: string, words: string) {
  p.transact(() =>
    prosemirrorToYXmlFragment(
      bodySchema.node('doc', null, [paragraph.create(null, bodySchema.text(words))]),
      p.fragment(element, 'body')!,
    ),
  );
}

describe('what lists the parts of a document', () => {
  it('lists them anew when the tree, a kind or what is printed changes, and not for a word typed', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    const works = p.addChild(chapter, { title: 'Works cited' })!;
    p.setKind([works], 'bibliography');

    let runs = 0;
    let listed: string[] = [];
    const stop = $effect.root(() => {
      $effect(() => {
        runs++;
        listed = [...partsInDocument(p, book).keys()];
      });
    });
    flushSync();
    expect(runs).toBe(1);
    expect(listed).toEqual(['bibliography']);

    // Words typed in a chapter and in a part, and a name changed: the list is not made anew.
    for (const words of ['Sing', 'Sing,', 'Sing, goddess', 'Sing, goddess, the wrath.']) {
      write(p, chapter, words);
      flushSync();
    }
    write(p, works, 'Homer.');
    p.setTitle(works, 'References');
    flushSync();
    expect(runs).toBe(1);

    // An element of a kind added, its kind changed, it left out and printed again: each lists them anew.
    const short = p.addChild(book, { title: 'In short' })!;
    flushSync();
    expect(runs).toBe(2);
    p.setKind([short], 'abstract');
    flushSync();
    expect(listed).toEqual(['bibliography', 'abstract']);
    p.setExcluded(chapter, true);
    flushSync();
    expect(listed).toEqual(['abstract']);
    p.setExcluded(chapter, false);
    flushSync();
    expect(listed).toEqual(['bibliography', 'abstract']);
    // A kind of the project is based on a kind of the catalogue: it is listed as that kind.
    const own = p.createKind({ name: 'Author’s note', colour: 'teal', template: '' })!;
    p.setKind([short], own);
    flushSync();
    expect(listed).toEqual(['bibliography']);
    p.updateKind(own, { basedOn: 'front-section' });
    flushSync();
    expect(listed).toEqual(['bibliography', 'front-section']);
    stop();
  });
});
