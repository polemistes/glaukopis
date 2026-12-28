import type { EditorView } from 'prosemirror-view';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import type { Block } from '$lib/api/text';

// An editor is mounted, so with the browser's Svelte: the tests otherwise run with the server's.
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
const { AllSelection, TextSelection } = await import('prosemirror-state');
const { PROJECT } = await import('$lib/project/model/types');
const { linemark, paragraph } = await import('$lib/project/model/text');
const { projectOf, verse, words } = await import('$lib/numberings/testing');
const { menuState } = await import('$lib/ui/menu.svelte');
const { numberField, sayTyped } = await import('$lib/numberings/field.svelte');
const { holderOf } = await import('./project-holder');
const { numbersSelected, paragraphsSelected } = await import('./numbered');
const { hooksOf } = await import('./base/ui.svelte');
const { default: RichText } = await import('./RichText.svelte');
const { press, type } = await import('./testing');

const L: Numbering = { id: 'L', name: 'Verse', numbers: 'lines', every: 2 };

let shown: ReturnType<typeof mount>[] = [];
beforeEach(() => {
  numberField.asked = null;
});
afterEach(() => {
  for (const one of shown) unmount(one);
  shown = [];
  menuState.close();
  document.body.innerHTML = '';
});

/** What is done after the change that is seen: the project tells of it a moment later. */
const told = async () => {
  await new Promise((done) => setTimeout(done, 5));
  flushSync();
};

/** An editor in the first of some texts of a project, each in an element of its own. */
async function editor(numberings: Numbering[], ...texts: Block[][]) {
  const { p, ids } = projectOf(...texts);
  p.addNumberings(PROJECT, numberings);
  const text = mount(RichText, {
    target: document.body,
    props: {
      holder: holderOf(p),
      fragment: p.fragment(ids[0], 'body')!,
      kind: 'body' as const,
      element: ids[0],
      at: PROJECT,
    },
  });
  shown.push(text);
  await told();
  const view = (text as { getView(): EditorView }).getView();
  return { p, ids, view };
}

/** The numbers as they are drawn, paragraph by paragraph: in brackets where they are not printed, `!` after one something is said of. */
const drawn = (view: EditorView): string[] =>
  [...view.dom.querySelectorAll('p')].map((p) =>
    [...p.querySelectorAll<HTMLElement>('.line-number')]
      .map(({ dataset: { n, side, unshown, set } }) => {
        const words = unshown === undefined ? n : `(${n})`;
        return `${words}${set === undefined ? '' : '!'}${side === 'left' ? '' : ` ${side}`}`;
      })
      .join(' '),
  );
const numberAt = (view: EditorView, n: number) =>
  view.dom.querySelectorAll<HTMLElement>('.line-number')[n];
const cursor = (view: EditorView, pos: number, to = pos) =>
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos, to)));

describe('the numbers along a text where one writes', () => {
  it('stand at the start of their lines, those that are not printed too, and follow the count of the document', async () => {
    const { p, ids, view } = await editor([L], [verse('a', 'b', 'c'), verse('d')], [verse('e')]);
    expect(drawn(view)).toEqual(['(1) 2 (3)', '4']);
    // Told at once, before anything of the change is seen.
    cursor(view, 2);
    press(view, 'Enter', { shiftKey: true });
    expect(drawn(view)).toEqual(['(1) () 2 (3)', '4']);
    type(view, 'x');
    await told();
    expect(drawn(view)).toEqual(['(1) 2 (3) 4', '(5)']);
    press(view, 'Enter');
    type(view, 'y');
    await told();
    expect(drawn(view)).toEqual(['(1) 2', '(3) 4', '(5)']);
    p.changeNumbering(PROJECT, 'L', { every: 1 });
    await told();
    expect(drawn(view).join(' ')).not.toContain('(');
    // What is said of a line in another element that is counted before it.
    p.sayNumber({ element: ids[0], steps: [{ block: 0 }], at: 0 }, L, { number: '10' });
    await told();
    expect(drawn(view)[0]).toMatch(/^10! 11/);
  });

  it('are not drawn anew where only words are written, also in a paragraph of many lines', async () => {
    const { view } = await editor([L], [verse('a', 'b', 'c')]);
    const before = [...view.dom.querySelectorAll('.line-number')];
    const { doc } = view.state;
    const spy = vi.spyOn(Object.getPrototypeOf(view), 'updateState');
    cursor(view, 2);
    type(view, 'more');
    // The cursor and four letters, and nothing for the numbers.
    expect(spy).toHaveBeenCalledTimes(5);
    await told();
    expect(spy).toHaveBeenCalledTimes(5);
    spy.mockRestore();
    expect(view.state.doc).not.toBe(doc);
    expect([...view.dom.querySelectorAll('.line-number')]).toEqual(before);
    // One that is pressed after that is the one that stands there now.
    numberAt(view, 1).click();
    expect(numberField.asked?.number).toMatchObject({ label: '2', spot: { at: 6 } });
  });

  it('are kept where a change takes the paragraph with it, as another kind of it does', async () => {
    const { view } = await editor([L], [verse('a', 'b')]);
    const { attrs } = view.state.doc.child(0);
    view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { ...attrs, indent: 2 }));
    expect(drawn(view)).toEqual(['(1) 2']);
    await told();
    expect(drawn(view)).toEqual(['(1) 2']);
  });

  it('stand in either margin, before the words after how far the line is set in, and over them', async () => {
    const line = [linemark({ indent: 2, numbers: { T: { number: '7' } } }), words('b')];
    const { view } = await editor(
      [
        { id: 'R', numbers: 'lines', every: 1, position: 'right' },
        { id: 'T', numbers: 'lines', every: 1, position: 'text' },
        { id: 'A', numbers: 'paragraphs', position: 'above', text: 'Stanza %n' },
        { id: 'G', numbers: 'page-lines' },
      ],
      [verse(line, 'c')],
    );
    expect(drawn(view)).toEqual(['Stanza 1 above 1 right 7! text 2 right 8 text']);
    const [p] = view.dom.querySelectorAll('p');
    const order = [...p.children].flatMap(
      (el) => /line-number|run-line|linemark/.exec(el.className) ?? [],
    );
    expect(order.slice(0, 5)).toEqual([
      'line-number',
      'run-line',
      'line-number',
      'linemark',
      'line-number',
    ]);
    const around = view.dom.closest<HTMLElement>('.rich-text')!;
    expect([around.dataset.numberSides, around.dataset.annotations]).toEqual(['right', 'left']);
  });

  it('of a place in a margin stands at the place', async () => {
    const at = { kind: 'place' as const, numbering: 'P' };
    const { view } = await editor(
      [
        { id: 'P', numbers: 'places', position: 'left' },
        { id: 'Q', numbers: 'places' },
        { id: 'O', numbers: 'places', position: 'above' },
      ],
      [
        paragraph([words('ab '), at, words('cd'), { ...at, numbering: 'Q' }]),
        paragraph([words('e '), { ...at, numbering: 'O' }, words('f')]),
      ],
    );
    // In the text it is seen where it is put, and drawn there.
    expect(drawn(view)).toEqual(['1', '1 above']);
    const number = numberAt(view, 0);
    expect(number.dataset.place).toBe('');
    expect((number.previousElementSibling as HTMLElement).dataset.numbering).toBe('P');
    // Words before it that are taken away leave it where it is.
    view.dispatch(view.state.tr.delete(2, 4));
    expect(drawn(view)[0]).toBe('1');
    await told();
    number.click();
    expect(numberField.asked?.number.spot.at).toBe(1);
  });
});

describe('a number pressed where one writes', () => {
  it('opens the field over it, and the text keeps its cursor', async () => {
    const { p, ids, view } = await editor([L], [verse('a', 'b', 'c')]);
    const number = numberAt(view, 1);
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    number.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    number.click();
    const asked = numberField.asked!;
    expect(asked.project).toBe(p);
    expect([asked.at, asked.element]).toEqual([PROJECT, ids[0]]);
    sayTyped(asked, '312');
    await told();
    expect(drawn(view)).toEqual(['(1) 312! (313)']);
  });

  it('has its menu, which is of all the lines selected where it is among them', async () => {
    const { view } = await editor([L], [verse('a', 'b', 'c', 'd')]);
    const menu = (n: number) => {
      numberAt(view, n).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
      const items = menuState.current!.items;
      return items.find((one) => 'label' in one && one.label === 'Part of the one before') as {
        action: () => void;
      };
    };
    cursor(view, 4, 6);
    menu(3).action();
    await told();
    expect(drawn(view)).toEqual(['(1) 2 (3) (3)!']);
    menu(1).action();
    await told();
    expect(drawn(view)).toEqual(['(1) (1)! (1)! (1)!']);
  });
});

describe('a line that is copied', () => {
  it('has nothing with it of what was said by hand of its number, and one that is cut has', async () => {
    const line = [linemark({ margin: 'x', numbers: { L: { number: '7' } } }), words('a')];
    const said = [linemark({ numbers: { L: { shown: true } } }), words('b')];
    const { view } = await editor([L], [verse(line, said)]);
    view.dispatch(view.state.tr.setSelection(new AllSelection(view.state.doc)));
    const taken = (by: 'copy' | 'cut') => {
      let html = '';
      const clipboardData = {
        clearData: () => {},
        setData: (type: string, data: string) => (html = type === 'text/html' ? data : html),
      };
      const event = new Event(by, { bubbles: true, cancelable: true });
      view.dom.dispatchEvent(Object.assign(event, { clipboardData }));
      return html.match(/data-(numbers|margin)=/g);
    };
    expect(taken('copy')).toEqual(['data-margin=']);
    await told();
    expect(taken('cut')).toEqual(['data-margin=', 'data-numbers=', 'data-numbers=']);
  });
});

describe('what is selected', () => {
  it('is told as its paragraphs with their kinds, and the numbers of its lines', async () => {
    const S: Numbering = { id: 'S', numbers: 'paragraphs' };
    const { view } = await editor(
      [L, S],
      [verse('a', 'b', 'c'), paragraph([words('d')]), verse('e')],
    );
    const numbers = () =>
      numbersSelected(view.state, hooksOf.get(view)!.numbered!()).map((n) => `${n.n}:${n.label}`);
    cursor(view, 4);
    expect(numbers()).toEqual(['1:1', '0:2']);
    cursor(view, 4, 9);
    expect(numbers()).toEqual(['1:1', '0:2', '0:3', '0:4', '1:2']);
    expect(paragraphsSelected(view.state)).toEqual({
      paragraphs: [{ steps: [{ block: 0 }] }, { steps: [{ block: 1 }] }],
      kinds: ['line', 'text'],
    });
  });

  it('has a menu of numberings, by which one is turned on for it alone', async () => {
    const { p, ids, view } = await editor(
      [{ ...L, chosen: true, every: 1 }],
      [paragraph([words('a')]), paragraph([words('b')])],
    );
    expect(drawn(view)).toEqual(['', '']);
    const item = hooksOf.get(view)!.numberingItem!([{ steps: [{ block: 1 }] }], ['text']);
    if (item?.kind !== 'submenu') throw new Error('no menu');
    (item.items[0] as { action: () => void }).action();
    await told();
    expect(p.blocksOf(ids[0])[1]).toMatchObject({ numberings: { L: true } });
    expect(drawn(view)).toEqual(['', '1']);
    // Text has a bracket where one is turned on for it alone.
    expect(view.dom.querySelector('.run-label')?.textContent).toBe('Text · numbered');
    expect(view.dom.querySelectorAll('p')[1].hasAttribute('data-run-numbers')).toBe(true);
  });
});
