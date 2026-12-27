import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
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
const { keysFor } = await import('$lib/shell/keys.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { titleSchema } = await import('$lib/project/model/schema');
const { titlePlugins } = await import('./plugins');
const { menuState } = await import('$lib/ui/menu.svelte');
const { editorUi, hooksOf } = await import('./base/ui.svelte');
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

/** An editor of a name. */
function titleEditorOf(name: string): EditorView {
  const doc = titleSchema.node('doc', null, [
    titleSchema.node('title', null, [titleSchema.text(name)]),
  ]);
  const plugins = titlePlugins({ undo: () => {}, redo: () => {} });
  const place = document.body.appendChild(document.createElement('div'));
  return new EditorView(place, { state: EditorState.create({ doc, plugins }) });
}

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

describe('the menu +', () => {
  it('asks for an image as its key does, which stands beside it', () => {
    const project = new Project(null);
    project.begin('Book');
    const asked: EditorView[] = [];
    const hooks = {
      undo: () => {},
      redo: () => {},
      picture: (v: EditorView) => void asked.push(v),
    };
    view = editorOf(['text: a|'], hooks);
    hooksOf.set(view, hooks);
    const rect = new DOMRect();
    editorUi.selection = { view, empty: true, rect, marks: {}, kind: 'body' };
    shown = mount(WritingTools, { target: document.body, props: { project } });
    flushSync();
    document.querySelector<HTMLElement>('[data-insert]')!.click();
    const image = find(menuState.current!.items, t('editor-image')) as {
      action: () => void;
      shortcut: string;
    };
    expect(image.shortcut).toBe(keysFor('writing-picture'));
    image.action();
    const key = { key: 'p', ctrlKey: true, altKey: true, bubbles: true, cancelable: true };
    view.dom.dispatchEvent(new KeyboardEvent('keydown', key));
    expect(asked).toEqual([view, view]);
  });

  it('puts a part after the element whose name the cursor is in, and has the rest grey there', () => {
    const project = new Project(null);
    project.begin('Book');
    const chapter = project.addChild(PROJECT, { title: 'One' })!;
    project.addChild(PROJECT, { title: 'Two' });
    view = titleEditorOf('One');
    const rect = new DOMRect();
    editorUi.selection = { view, empty: true, rect, marks: {}, kind: 'title', element: chapter };
    const props = { project, at: PROJECT };
    shown = mount(WritingTools, { target: document.body, props });
    flushSync();
    document.querySelector<HTMLElement>('[data-insert]')!.click();
    const { items } = menuState.current!;
    const open = items.filter((item) => 'label' in item && !('disabled' in item && item.disabled));
    expect(open.map((item) => 'label' in item && item.label)).toEqual([t('editor-insert-part')]);
    (find(items, 'Preface') as { action: () => void }).action();
    const names = project
      .tree()
      .children.get(PROJECT)!
      .map((id) => project.node(id)!.title);
    expect(names).toEqual(['One', 'Preface', 'Two']);
  });
});
