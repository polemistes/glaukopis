import { afterEach, describe, expect, it, vi } from 'vitest';

// The dialogs are mounted and pressed, so with the browser's Svelte: see `Outline.svelte.test.ts`.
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
// jsdom has dialogs, but opens none over the page.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('./model/project.svelte');
const { PROJECT } = await import('./model/types');
const { default: CopyDialog } = await import('./CopyDialog.svelte');
const { default: KindDialog } = await import('./KindDialog.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
  document.body.innerHTML = '';
});

const buttons = () =>
  [...document.querySelectorAll<HTMLButtonElement>('footer button')].map((b) =>
    b.textContent!.trim(),
  );
const press = (label: string) => {
  [...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === label)!.click();
  flushSync();
};

describe('a copy beside its original', () => {
  it('can take what changed in the original where no word did', () => {
    const p = new Project(null);
    p.begin('Iliad');
    const one = p.addChild(PROJECT, { title: 'One', body: 'Sing' })!;
    const [copy] = p.copy([one], PROJECT);
    const dialog = mount(CopyDialog, {
      target: document.body,
      props: { project: p, id: copy, onclose: () => {}, ongo: () => {} },
    });
    done = () => void unmount(dialog);
    flushSync();
    // Nothing is taken where nothing has changed.
    expect(buttons()).toEqual(['Go to the original', 'Close']);
    p.addFigure(one, { hash: 'a'.repeat(64), extension: 'png', name: 'Achilles' });
    flushSync();
    expect(buttons()).toEqual([
      ...['Go to the original', 'Keep this copy as it is'],
      ...['Take the original’s name and text', 'Close'],
    ]);
    press('Take the original’s name and text');
    expect(p.blocksOf(copy).map((b) => b.kind)).toEqual(['paragraph', 'figure']);
    expect(p.copyOf(copy)!.changed).toBe(false);
  });
});

describe('a new label', () => {
  it('is made and given to the elements it was asked for in one step of undo', () => {
    const p = new Project(null);
    p.begin('Iliad');
    const one = p.addChild(PROJECT, { title: 'One' })!;
    p.checkpoint();
    p.setTitle(one, 'Achilles');
    const dialog = mount(KindDialog, {
      target: document.body,
      props: { project: p, id: null, assign: [one], onclose: () => {} },
    });
    done = () => void unmount(dialog);
    flushSync();
    const field = document.querySelector<HTMLInputElement>('.form input')!;
    field.value = 'Character';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    press('Create');
    expect([p.kinds.map((k) => k.name), !!p.node(one)!.kind]).toEqual([['Character'], true]);
    p.undo();
    expect([p.kinds, p.node(one)!.kind, p.node(one)!.title]).toEqual([[], null, 'Achilles']);
  });
});
