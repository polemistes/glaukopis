import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The tools mount their bar, so with the browser's Svelte.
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
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const { bodyPlugins } = await import('$lib/editor/plugins');
const { bodySchema } = await import('$lib/project/model/schema');
const { insertTable, tableNow } = await import('./commands');
const { TableTools } = await import('./views.svelte');

let done = () => {};
afterEach(() => done());

/** A text with a table, the cursor in its first cell, and its tools. */
function setUp() {
  const place = document.body.appendChild(document.createElement('div'));
  const plugins = bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} });
  const doc = bodySchema.node('doc', null, [bodySchema.nodes.paragraph.create()]);
  const view = new EditorView(place, {
    state: EditorState.create({ schema: bodySchema, doc, plugins }),
  });
  insertTable({ rows: [['a', 'b']], headerRow: false, headerColumn: false, caption: 'Said' })(
    view.state,
    view.dispatch,
  );
  let at = 0;
  view.state.doc.descendants((node, pos) => {
    if (!at && node.type.name === 'table_cell') at = pos + 2;
    return !at;
  });
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)));
  const tools = new TableTools(view);
  done = () => {
    tools.destroy();
    view.destroy();
    place.remove();
  };
  /** *Caption* in the menu on a cell. */
  const caption = () => {
    tools.now = tableNow(view.state);
    return (tools.all() as { label?: string; checked?: boolean; action?: () => void }[]).find(
      (one) => one.label === 'Caption',
    )!;
  };
  /** The kinds of what stands in the text. */
  const parts = () =>
    view.state.doc.content.content.map((node) => String(node.attrs.kind ?? node.type.name));
  return { caption, parts };
}

describe('the caption of a table in the menu of its cells', () => {
  it('is there or not, and is given and taken away', () => {
    const { caption, parts } = setUp();
    expect([caption().checked, parts()]).toEqual([true, ['table-caption', 'tabular']]);
    caption().action!();
    expect([caption().checked, parts()]).toEqual([false, ['tabular']]);
    caption().action!();
    expect(parts()).toEqual(['table-caption', 'tabular']);
  });
});
