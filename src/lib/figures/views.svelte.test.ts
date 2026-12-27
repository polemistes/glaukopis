import type { Node } from 'prosemirror-model';
import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortCaptionAt } from '$lib/editor/base/captions';
import { bodyPlugins } from '$lib/editor/plugins';
import { bodySchema } from '$lib/project/model/schema';
import { menuState } from '$lib/ui/menu.svelte';

// The panels are mounted and written in, so with the browser's Svelte: see `FormulaPanel.svelte.test.ts`.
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
const { FigureView, FormulaView } = await import('./views.svelte');

/** What the panel of an image or of an equation does to the text (`views.svelte.ts`). */

let view: EditorView | undefined;
afterEach(() => {
  view?.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

const { paragraph, figure, equation, row } = bodySchema.nodes;
const p = (text: string, kind = 'text') => paragraph.create({ kind }, bodySchema.text(text));
const fig = (id: string) => figure.create({ id, file: 'a'.repeat(64), extension: 'png' });
const eq = (id: string) => equation.create({ id, tex: 'a = b' });

/** An editor with these after a paragraph, in which the thing with an id is selected, and its panel open. */
function opened(id: string, ...blocks: Node[]): EditorView {
  view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({
      doc: bodySchema.node('doc', null, [p('One'), ...blocks]),
      plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} }),
    }),
    nodeViews: {
      figure: (node, v, getPos) => new FigureView(node, v, getPos),
      equation: (node, v, getPos) => new FormulaView(node, v, getPos),
    },
    handleScrollToSelection: () => true,
  });
  let at = -1;
  view.state.doc.descendants((node, pos) => {
    if (node.attrs.id === id) at = pos;
  });
  view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, at)));
  flushSync();
  return view;
}

/** What stands in the text: a thing by its id, a row in square brackets, a paragraph by its words. */
const nameOf = (n: Node): string =>
  n.type.name === 'row'
    ? `[${n.children.map(nameOf).join(' ')}]`
    : n.isTextblock
      ? n.textContent
      : n.attrs.id;
const shape = (v: EditorView) => v.state.doc.children.map(nameOf).join(' | ');
const press = (on: Element, key: string) => {
  on.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  flushSync();
};

describe('the writing goes on after a row, and not in it', () => {
  const two = (b: Node) => row.create(null, [fig('a'), b]);

  it('where the panel of an image in it is closed', () => {
    for (const id of ['a', 'b']) {
      const v = opened(id, two(fig('b')), p('Two'));
      press(document.body, 'Escape');
      expect(document.querySelector('.figure-panel')).toBeNull();
      v.dispatch(v.state.tr.insertText('x'));
      expect(shape(v)).toBe('One | [a b] | xTwo');
      v.destroy();
    }
  });

  it('where an equation in it is kept, in a paragraph that is made after what is said of the row', () => {
    const v = opened('b', two(eq('b')), p('Of both', 'caption'), fig('c'));
    press(document.querySelector('.formula-panel textarea')!, 'Enter');
    v.dispatch(v.state.tr.insertText('x'));
    expect(shape(v)).toBe('One | [a b] | Of both | x | c');
  });
});

describe('what is written in the panel of an image', () => {
  const write = (field: HTMLInputElement, words: string) => {
    field.value = words;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new FocusEvent('blur'));
    flushSync();
  };

  it('can be taken away again while it is open', () => {
    const v = opened('a', fig('a'), p('A vase from Athens', 'caption'));
    const short = document.querySelector<HTMLInputElement>('.figure-panel [data-short-caption]')!;
    write(short, 'A vase');
    expect(shortCaptionAt(v.state, 5)).toBe('A vase');
    write(short, '');
    expect(shortCaptionAt(v.state, 5)).toBe('');
    const shows = document.querySelector<HTMLInputElement>('.figure-panel #figure-alt')!;
    write(shows, 'Two women');
    expect(v.state.doc.child(1).attrs.alt).toBe('Two women');
    write(shows, ' ');
    expect(v.state.doc.child(1).attrs.alt).toBe('');
  });
});

describe('a right click on an image or an equation', () => {
  const written: string[] = [];
  vi.stubGlobal('ClipboardItem', undefined);
  vi.stubGlobal('navigator', {
    ...navigator,
    clipboard: { writeText: async (text: string) => void written.push(text) },
  });
  /** What the menu has on it, by what it is called. */
  const menuOn = (v: EditorView, at: string) => {
    const asked = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    v.dom.querySelector(at)!.dispatchEvent(asked);
    expect(asked.defaultPrevented).toBe(true);
    return new Map(
      (menuState.current?.items ?? []).flatMap((item) =>
        'label' in item && 'action' in item ? [[item.label!, item.action!]] : [],
      ),
    );
  };

  it('is about it alone, with its caption', async () => {
    const v = opened('b', fig('a'), p('A vase', 'caption'), p('Two'), eq('b'));
    const menu = menuOn(v, '.figure .picture');
    expect([...menu.keys()].slice(0, 5)).toEqual([
      'Caption',
      'Cut',
      'Copy',
      'Delete',
      'Another image…',
    ]);
    // It is selected, and its panel is not opened over the menu.
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('a');
    expect(document.querySelector('.figure-panel')).toBeNull();
    menu.get('Delete')!();
    expect(shape(v)).toBe('One | Two | b');
    menuOn(v, '.equation').get('Cut')!();
    await vi.waitFor(() => expect(shape(v)).toBe('One | Two'));
    expect(written).toHaveLength(1);
  });

  it('leaves it selected, and it opens when it is pressed then', () => {
    for (const [thing, at, panel] of [
      [fig('a'), '.figure .picture', '.figure-panel'],
      [eq('a'), '.equation', '.formula-panel'],
    ] as const) {
      const v = opened('a', thing, p('Two'));
      press(document.body, 'Escape');
      v.dispatch(v.state.tr.setSelection(TextSelection.atEnd(v.state.doc)));
      menuOn(v, at);
      expect(document.querySelector(panel)).toBeNull();
      v.dom.querySelector(at)!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      flushSync();
      expect(document.querySelector(panel)).not.toBeNull();
      v.destroy();
    }
  });

  it('gives it a caption, and takes that away', () => {
    const v = opened('a', fig('a'));
    menuOn(v, '.figure .picture').get('Caption')!();
    expect(v.state.doc.childCount).toBe(3);
    menuOn(v, '.figure .picture').get('Caption')!();
    expect(shape(v)).toBe('One | a');
  });
});
