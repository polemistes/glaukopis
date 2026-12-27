import { TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MenuItem } from '$lib/ui/menu.svelte';

// The tools are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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

const { flushSync, mount, unmount } = await import('svelte');
const { t } = await import('$lib/i18n');
const { Project } = await import('$lib/project/model/project.svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { editorUi } = await import('./base/ui.svelte');
const { ownKindsUi } = await import('./own-kinds.svelte');
const { editorOf, shapeOf } = await import('./testing');
const { default: WritingTools } = await import('./WritingTools.svelte');

let shown: Record<string, unknown> | null = null;
let view: EditorView | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  view?.destroy();
  shown = view = null;
  editorUi.selection = null;
  document.body.innerHTML = '';
});

/** The item of a menu by what it is called, in its submenus too. */
const find = (items: readonly MenuItem[], label: string): MenuItem | undefined =>
  items
    .flatMap((item) => [item, ...(item.kind === 'submenu' ? item.items : [])])
    .find((item) => 'label' in item && item.label === label);

describe('a kind of paragraph that is made from the menu', () => {
  it('is put on what is selected with the indents and the ticks it had, as when it is chosen', () => {
    const project = new Project(null);
    project.begin('Book');
    view = editorOf(['todo done: a', 'todo>1: b', 'todo>2 done: c'], {
      passageKinds: () => project.passageKinds,
    });
    view.setProps({ handleScrollToSelection: () => true });
    const { doc, tr } = view.state;
    view.dispatch(tr.setSelection(TextSelection.create(doc, 1, doc.content.size - 1)));
    const rect = new DOMRect();
    editorUi.selection = { view, empty: false, rect, marks: {}, kind: 'body' };
    shown = mount(WritingTools, { target: document.body, props: { project } });
    flushSync();
    document.querySelector<HTMLElement>('[data-paragraph-kind]')!.click();
    const make = find(menuState.current!.items, t('editor-kinds-make'));
    (make as { action: () => void }).action();
    const id = project.createPassageKind({ name: 'Errand', family: 'paragraph', basedOn: 'todo' })!;
    ownKindsUi.editing!.apply!(id);
    expect(shapeOf(view)).toEqual([`${id} done: a`, `${id}>1: b`, `${id}>2 done: c`]);
  });
});
