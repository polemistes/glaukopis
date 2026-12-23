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
  /** The labels of the menu on a cell, each with whether it is checked. */
  const labels = () => {
    tools.now = tableNow(view.state);
    const all = tools.all();
    const from = all.findIndex((one) => one.kind === 'heading' && one.label === 'Label');
    // The items of the menu up to the next line, each a choice.
    const items = all.slice(from + 1) as {
      kind?: string;
      label: string;
      checked?: boolean;
      action?: () => void;
    }[];
    return items.slice(
      0,
      items.findIndex((one) => one.kind === 'separator'),
    );
  };
  /** The label the table has. */
  const label = () => {
    let found: unknown;
    view.state.doc.descendants((node) => {
      if (node.type.name === 'tabular') found = node.attrs.label;
      return found === undefined;
    });
    return found;
  };
  return { labels, label };
}

describe('the label of a table in the menu of its cells', () => {
  it('is chosen there as in its panel, and a new one is written in the panel', () => {
    const { labels, label } = setUp();
    const shown = () => labels().map((one) => `${one.label}${one.checked ? ' ✓' : ''}`);
    expect(shown()).toEqual(['No label ✓', 'Figure', 'Table', 'New label…']);
    labels().find((one) => one.label === 'Table')!.action!();
    expect(label()).toBe('table');
    expect(shown()).toEqual(['No label', 'Figure', 'Table ✓', 'New label…']);
    labels().find((one) => one.label === 'No label')!.action!();
    expect(label()).toBe('');
  });
});
