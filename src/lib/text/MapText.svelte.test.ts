import { NodeSelection, type EditorState, type Selection } from 'prosemirror-state';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Block } from '$lib/api/text';

// The text is mounted and written in, so with the browser's Svelte: see `Outline.svelte.test.ts`.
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
// jsdom lays nothing out, and has no place to scroll to.
Element.prototype.scrollIntoView = () => {};
Element.prototype.scrollTo = () => {};
Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect = () => new DOMRect();
document.elementFromPoint = () => null;
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, { IntersectionObserver: Observer, ResizeObserver: Observer });

const { flushSync, mount, tick, unmount } = await import('svelte');
const { viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { Folding } = await import('$lib/opened/folding.svelte');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { default: MapText } = await import('./MapText.svelte');

let shown: ReturnType<typeof MapText> | null = null;
afterEach(async () => {
  if (shown) await unmount(shown);
  shown = null;
  document.body.innerHTML = '';
});

const para = (text: string): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content: text ? [{ kind: 'text', text, marks: {} }] : [],
});
const image: Block = {
  ...{ kind: 'figure', id: 'f', file: 'a'.repeat(64), extension: 'png' },
  ...{ name: '', alt: '', width: 100 },
};

/** A document with one element in it, that has these blocks as its text, and is written in. */
async function written(...blocks: Block[]) {
  const project = new Project(null);
  project.begin('Book');
  const id = project.addChild(PROJECT, { title: 'One' })!;
  project.transact(() => writeBody(project.fragment(id, 'body')!, blocks));
  shown = mount(MapText, {
    target: document.body,
    props: {
      ...{ project, at: PROJECT, documentAt: PROJECT, folding: new Folding() },
      ...{ onkeep: () => {}, onenter: () => {} },
    },
  }) as ReturnType<typeof MapText>;
  flushSync();
  shown.toNew(id);
  await tick();
  flushSync();
  const body = document.querySelector<HTMLElement>(
    `[data-section="${id}"] [data-part="body"] .ProseMirror`,
  )!;
  const view = viewsByDom.get(body)!;
  /** Makes an element of what is selected, or of where the cursor is, and says which it is. */
  const press = async (select: (state: EditorState) => Selection) => {
    view.dispatch(view.state.tr.setSelection(select(view.state)));
    const how = { key: 'Enter', altKey: true, bubbles: true, cancelable: true };
    body.dispatchEvent(new KeyboardEvent('keydown', how));
    await tick();
    flushSync();
    return project
      .tree(PROJECT)
      .children.get(PROJECT)!
      .find((one) => one !== id)!;
  };
  return { project, id, press };
}

describe('a paragraph made an element', () => {
  it('takes along what stands last in the text and has no words, and leaves none of it', async () => {
    const { project, id, press } = await written(para('Before.'), image);
    const made = await press((state) => NodeSelection.create(state.doc, 9));
    const kinds = (of: string) => project.blocksOf(of).map((b) => b.kind);
    expect([kinds(id), kinds(made)]).toEqual([['paragraph'], ['figure']]);
  });
});
