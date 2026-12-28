import { afterEach, expect, it, vi } from 'vitest';
import type { TextHolder } from '$lib/editor/holder';

// The places are mounted and pressed, so with the browser's Svelte.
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
/** What was written before, and is there as the place is opened. */
const before = vi.hoisted(() => ({
  doc: {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'The owl' }] }],
  },
  words: 'The owl',
}));
vi.mock('$lib/api/notewindow', async (original) => ({
  ...(await original<object>()),
  noteWindowStart: async () => ({ unsent: before }),
  noteWindowKeep: async () => {},
}));
/** The holder of the text that is written, as the place has it. */
const held = vi.hoisted(() => ({ holder: null as TextHolder | null }));
vi.mock('$lib/notebook/window/holder', async (original) => {
  const { snippetHolder } = await original<typeof import('$lib/notebook/window/holder')>();
  return {
    snippetHolder: (...of: Parameters<typeof snippetHolder>) =>
      (held.holder = snippetHolder(...of)),
  };
});

const { flushSync, mount, unmount } = await import('svelte');
const { viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { paragraph } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { closedHere, openHere } = await import('$lib/projects/elsewhere');
const { default: DocumentPlace } = await import('./DocumentPlace.svelte');
const { default: WritePlace } = await import('./WritePlace.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
});

/** A place mounted on the page, and the ways to it once its text is there. */
async function shown(show: (target: HTMLElement) => object) {
  const target = document.createElement('div');
  document.body.append(target);
  const place = show(target);
  done = () => {
    void unmount(place);
    target.remove();
  };
  await vi.waitFor(() => {
    flushSync();
    expect(target.querySelector('.ProseMirror')?.textContent).toBe('The owl');
  });
  const view = viewsByDom.get(target.querySelector<HTMLElement>('.ProseMirror')!)!;
  // jsdom has no places for the editor to ask for.
  view.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
  const tool = (name: string) =>
    target.querySelector<HTMLButtonElement>(`[data-phone-tool="${name}"]`)!;
  /** Which of Undo and Redo can be pressed. */
  const can = () => {
    flushSync();
    return ['undo', 'redo'].map((name) => !tool(name).disabled);
  };
  const press = (name: string) => {
    flushSync();
    tool(name).click();
  };
  return { view, press, can };
}

/** A letter that is written and deleted in one step leaves nothing to take back. */
function writtenAndDeleted({ view, press, can }: Awaited<ReturnType<typeof shown>>) {
  view.dispatch(view.state.tr.insertText('s', 8));
  view.dispatch(view.state.tr.delete(8, 9));
  expect(can()).toEqual([true, false]);
  press('undo');
  expect(can()).toEqual([false, false]);
  // What was written can be taken back, and brought again.
  view.dispatch(view.state.tr.insertText('s', 8));
  press('undo');
  expect([view.state.doc.textContent, can()]).toEqual(['The owl', [false, true]]);
  press('redo');
  expect([view.state.doc.textContent, can()]).toEqual(['The owls', [true, false]]);
}

it('Undo is grey in a document once it found nothing to take back', async () => {
  const project = new Project(null);
  project.begin('Owls');
  writeBody(project.fragment(PROJECT, 'body')!, [
    paragraph([{ kind: 'text', text: 'The owl', marks: {} }]),
  ]);
  project.undoManager.clear();
  openHere('owls', project);
  const place = await shown((target) => mount(DocumentPlace, { target, props: { id: 'owls' } }));
  writtenAndDeleted(place);
  closedHere('owls', project);
});

it('Undo is grey in a text that is written once it found nothing to take back', async () => {
  const place = await shown((target) => mount(WritePlace, { target }));
  // What was there as the place was opened is no step here.
  held.holder!.undoManager.clear();
  writtenAndDeleted(place);
});
