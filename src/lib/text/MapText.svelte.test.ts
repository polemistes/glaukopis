import { NodeSelection, TextSelection, type EditorState, type Selection } from 'prosemirror-state';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { Block } from '$lib/api/text';
import type { Found, ProjectFound } from '$lib/search/everything';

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
const { passageGone, selectedPassage } = await import('$lib/comments/marks');
const { hooksOf, viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { Folding } = await import('$lib/opened/folding.svelte');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { menuState } = await import('$lib/ui/menu.svelte');
const { default: MapText } = await import('./MapText.svelte');
const { everything, takeJump } = await import('$lib/search/everything.svelte');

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
  const elsewhere: string[] = [];
  const folding = new Folding();
  const project = new Project(null);
  project.begin('Book');
  const id = project.addChild(PROJECT, { title: 'One' })!;
  project.transact(() => writeBody(project.fragment(id, 'body')!, blocks));
  shown = mount(MapText, {
    target: document.body,
    props: {
      ...{ project, projectId: 'book', at: PROJECT, documentAt: PROJECT, folding },
      ...{ onkeep: () => {}, onenter: () => {}, onelsewhere: (id: string) => elsewhere.push(id) },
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
  return { project, id, view, press, folding, elsewhere };
}

describe('a paragraph made an element', () => {
  it('takes along what stands last in the text and has no words, and leaves none of it', async () => {
    const { project, id, press } = await written(para('Before.'), image);
    const made = await press((state) => NodeSelection.create(state.doc, 9));
    const kinds = (of: string) => project.blocksOf(of).map((b) => b.kind);
    expect([kinds(id), kinds(made)]).toEqual([['paragraph'], ['figure']]);
  });

  it('takes along the comments on the words that go into its text', async () => {
    const texts = ['One two three', 'Four five', 'Six seven'].map(para);
    const { project, id, view, press } = await written(...texts);
    const doc = view.state.doc;
    const on = (from: number, to: number) => {
      view.dispatch(view.state.tr.setSelection(TextSelection.create(doc, from, to)));
      return project.comment(id, selectedPassage(view)!, 'Is it?')!;
    };
    // On *One*, on *three*, on *Four five*, on *seven*, and on the element itself.
    const [first, third, whole, last] = [on(1, 4), on(9, 14), on(16, 25), on(31, 36)];
    const itself = project.comment(id, null, 'All of it.')!;
    // And one that begins in what stays: it goes with the rest of its words.
    const across = on(1, 20);
    // On *two* itself, which can have none on a part of it when it is a name: it is on the element.
    const name = on(5, 8);
    // Two is selected, and becomes the name.
    const made = await press((state) => TextSelection.create(state.doc, 5, 8));
    expect(project.node(made)!.title).toBe('two');
    const of = (thread: string) => {
      const { element, passage } = project.comments.get(thread)!;
      if (!passage) return [element === made, null];
      const [from, to] = [passage.from, passage.to].map((place) =>
        Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(place), project.doc)!,
      );
      expect(passageGone(project.doc, passage)).toBe(false);
      return [element === made, from.type.toString().slice(from.index, to.index)];
    };
    expect(of(first)).toEqual([false, 'One']);
    expect(of(third)).toEqual([true, 'three']);
    expect(of(whole)).toEqual([true, 'Four five']);
    expect(of(last)).toEqual([true, 'seven']);
    expect(of(itself)).toEqual([false, null]);
    expect(of(across)[0]).toBe(true);
    const nameOn = () => project.comments.get(name)!.element;
    expect(nameOn()).toBe(made);
    project.undo();
    expect(nameOn()).toBe(id);
    project.redo();
    expect(nameOn()).toBe(made);
  });
});

describe('what the search through everything finds', () => {
  const found = {
    ...{ where: 'text', tree: null, element: PROJECT, part: 'body', passage: 0, start: 0, end: 4 },
  } as unknown as Found;
  /** It is chosen in the list, in the text of a document itself. */
  const choose = async (project: string) => {
    everything.go({ project } as ProjectFound, found);
    flushSync();
    await tick();
  };

  it('is gone to in the text of its own document, and waits while that of another is shown', async () => {
    await written(para('The sea'));
    await choose('other');
    expect(takeJump('other', PROJECT)).toMatchObject({ project: 'other', element: PROJECT });
    await choose('book');
    expect(takeJump('book', PROJECT)).toBeNull();
  });
});

describe('what a cross-reference refers to', () => {
  it('is unfolded where it is gone to, and is shown by another where it is not in view', async () => {
    const { project, id, view, folding, elsewhere } = await written(para('See figure 1.'));
    const over = project.addChild(PROJECT, { title: 'Two' })!;
    const holding = project.addChild(over, { title: 'Three' })!;
    project.transact(() => writeBody(project.fragment(holding, 'body')!, [image]));
    folding.fold(over);
    folding.fold(holding);
    const goTo = hooksOf.get(view)!.goTo!;
    goTo(over, over);
    // Its name is seen, and what is under that is left as it is.
    expect([over, holding].map((one) => folding.has(one))).toEqual([true, true]);
    goTo(holding, 'f');
    expect([over, holding].map((one) => folding.has(one))).toEqual([false, false]);
    expect(elsewhere).toEqual([]);
    project.remove([holding]);
    flushSync();
    goTo(holding, 'f');
    expect(elsewhere).toEqual([holding]);
    expect(id).not.toBe(holding);
  });
});

it('opens on a name the menu of the element, and nothing of the paragraph that the cursor is in', async () => {
  const { id, view } = await written(para('One two three'));
  view.hasFocus = () => true;
  const section = document.querySelector(`[data-section="${id}"]`)!;
  const menuOn = (at: string) => {
    const press = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    section.querySelector(at)!.dispatchEvent(press);
    return menuState.current!.items.flatMap((item) => ('label' in item ? [item.label] : []));
  };
  const makes = expect.stringMatching(/^Make the \w+ an element$/);
  expect(menuOn('.body p')).toContainEqual(makes);
  expect(menuOn('.heading')).not.toContainEqual(makes);
});

it('puts the cursor in the line that was pressed beside, in either margin, and not at the end of the text', async () => {
  const { id, view } = await written(para('One two three'), para('Four'));
  view.dispatch(view.state.tr.setSelection(TextSelection.atStart(view.state.doc)));
  const section = document.querySelector(`[data-section="${id}"]`)!;
  const box = (of: string | null, top: number, height: number) => {
    const el = of ? section.querySelector(`:scope > .content > ${of}`)! : section;
    el.getBoundingClientRect = () => new DOMRect(100, top, 600, height);
  };
  box(null, 100, 200);
  box('.heading', 100, 30);
  box('.body', 140, 160);
  const asked = vi.fn(() => ({ pos: 9, inside: 0 }));
  view.posAtCoords = asked;
  const press = (on: string, clientX: number, clientY: number) => {
    const at = { button: 0, clientX, clientY, bubbles: true, cancelable: true };
    document.querySelector(on)!.dispatchEvent(new MouseEvent('mousedown', at));
    return view.state.selection.from;
  };
  expect(press('.page', 730, 150)).toBe(9);
  expect(asked).toHaveBeenLastCalledWith({ left: 699, top: 150 });
  // Under it, at its end.
  const end = TextSelection.atEnd(view.state.doc).from;
  expect(press('.page', 730, 350)).toBe(end);
  // And in that at the left, where the associations stand.
  expect(press('.margin svg', 40, 160)).toBe(9);
  expect(asked).toHaveBeenLastCalledWith({ left: 101, top: 160 });
});

describe('the menu of a paragraph', () => {
  const labels = () =>
    (menuState.current?.items ?? []).flatMap((item) => ('label' in item ? [item.label] : []));
  const itemsOf = (label: string) => {
    const item = menuState.current!.items.find((one) => 'label' in one && one.label === label);
    return item?.kind === 'submenu' ? item.items : [];
  };
  const rightPress = async (at: Element) => {
    const how = { bubbles: true, cancelable: true, button: 2 };
    const section = at.closest('[data-section]')!;
    at.dispatchEvent(new MouseEvent('mousedown', how));
    await tick();
    flushSync();
    // The press gives a text that was only drawn its editor, which stands there when the menu is asked for.
    const under = at.isConnected ? at : section.querySelector('.body .ProseMirror p')!;
    under.dispatchEvent(new MouseEvent('contextmenu', how));
  };

  it('has the numberings that reach it, the number of its line, and an annotation, also as the press gives the text its editor', async () => {
    const { project, id, view } = await written(para('One.'), para('Two.'));
    project.addNumberings(PROJECT, [{ id: 'P', name: 'Paragraphs', numbers: 'paragraphs' }]);
    await new Promise((done) => setTimeout(done, 5));
    flushSync();
    view.posAtCoords = () => ({ pos: 8, inside: 7 });
    await rightPress(view.dom.querySelectorAll('p')[1]);
    expect(labels()).toEqual(expect.arrayContaining(['Numbering', 'This number', 'Annotation…']));
    expect(itemsOf('Numbering')[0]).toMatchObject({ label: 'Paragraphs', checked: true });
    menuState.close();
    // Another text, which is only drawn.
    const other = project.addChild(PROJECT, { title: 'Two' })!;
    project.transact(() => writeBody(project.fragment(other, 'body')!, [para('Three.')]));
    await new Promise((done) => setTimeout(done, 5));
    flushSync();
    const drawn = document.querySelector(`[data-section="${other}"] .prose.body.static`)!;
    expect(drawn.querySelector<HTMLElement>('.line-number')?.dataset.n).toBe('3');
    await rightPress(drawn.querySelector('p')!);
    const [joined] = itemsOf('This number');
    (joined as { action: () => void }).action();
    expect(project.blocksOf(other)[0]).toMatchObject({
      content: [{ kind: 'linemark', numbers: { P: { joined: true } } }, {}],
    });
    expect(id).not.toBe(other);
  });
});

describe('an element moved with Alt and the arrows in the text, and Ctrl+Z', () => {
  it.each([
    ['down', 'ArrowDown', 'Two One Three'],
    ['up', 'ArrowUp', 'Two One Three'],
    ['under the one before it', 'ArrowRight', 'One(Two) Three'],
  ] as const)(
    'takes back the move %s and not the words written before it, and does it again',
    async (way, key, moved) => {
      const { project, id: one } = await written(para('Sing'));
      const two = project.addChild(PROJECT, { title: 'Two' })!;
      project.addChild(PROJECT, { title: 'Three' });
      project.transact(() => writeBody(project.fragment(two, 'body')!, [para('Sing')]));
      project.checkpoint();
      const names = (under = PROJECT): string =>
        (project.tree().children.get(under) ?? [])
          .map((id) => `${project.node(id)!.title}${names(id) && `(${names(id)})`}`)
          .join(' ');
      const settle = async () => {
        for (let n = 0; n < 3; n++) {
          flushSync();
          await tick();
        }
      };
      const id = way === 'down' ? one : two;
      shown!.toNew(id);
      await settle();
      const body = () =>
        document.querySelector<HTMLElement>(
          `[data-section="${id}"] [data-part="body"] .ProseMirror`,
        )!;
      const view = viewsByDom.get(body())!;
      view.focus();
      // Written at the end of its text, and the element moved at once after it.
      view.dispatch(view.state.tr.insertText(', goddess', 5));
      const press = async (key: string, how: KeyboardEventInit) => {
        const init = { key, bubbles: true, cancelable: true, ...how };
        body().dispatchEvent(new KeyboardEvent('keydown', init));
        await settle();
      };
      const now = () => [names(), viewsByDom.get(body())!.state.doc.textContent];
      await press(key, { altKey: true });
      expect(now()).toEqual([moved, 'Sing, goddess']);
      await press('z', { ctrlKey: true });
      expect(now()).toEqual(['One Two Three', 'Sing, goddess']);
      await press('z', { ctrlKey: true, shiftKey: true });
      expect(now()).toEqual([moved, 'Sing, goddess']);
      await press('z', { ctrlKey: true });
      await press('z', { ctrlKey: true });
      expect(now()).toEqual(['One Two Three', 'Sing']);
    },
  );
});
