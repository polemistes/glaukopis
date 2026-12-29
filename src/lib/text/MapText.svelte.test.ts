import { NodeSelection, TextSelection, type EditorState, type Selection } from 'prosemirror-state';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { Numbering, NumberSaid } from '$lib/api/numberings';
import type { Spot } from '$lib/api/pages';
import type { Block, Inline } from '$lib/api/text';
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

const { giveKinds } = await import('$lib/document/typed');
const { flushSync, mount, tick, unmount } = await import('svelte');
const { passageGone, selectedPassage } = await import('$lib/comments/marks');
const { kindsCss } = await import('$lib/editor/base/kinds');
const { kindsAt } = await import('$lib/project/model/document-kinds');
const { hooksOf, viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { Folding } = await import('$lib/opened/folding.svelte');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { linemark, paragraph } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { numbersOfTexts } = await import('$lib/numberings/counted.svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { panes } = await import('$lib/sides/panes.svelte');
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
  giveKinds(project);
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

describe('the names of the kinds in the margin', () => {
  const of = (text: string, name: string) => ({ ...para(text), name });
  const names = (root: Element) =>
    [...root.querySelectorAll<HTMLElement>('.run-label')].map(
      (el) => `${el.dataset.name}: ${el.closest('p')!.textContent}`,
    );
  const later = async () => {
    await new Promise((done) => setTimeout(done, 40));
    flushSync();
  };

  it('are those of the editor in a text that is only drawn, while the marks of formatting are shown', async () => {
    const texts = [
      ...[para('a'), of('Nurse', 'speaker'), of('b', 'line'), of('c', 'line'), of('', 'break')],
      ...[of('d', 'quote'), { ...of('e', 'quote'), new: true }, of('f', 'item'), of('g', 'item')],
      {
        kind: 'parallel',
        ...{ left: [of('h', 'line'), of('i', 'line')], right: [of('j', 'line'), para('k')] },
      },
      {
        ...of('l', 'line'),
        content: [linemark({ indent: 1 }), { kind: 'text', text: 'l', marks: {} }],
      },
    ] as Block[];
    const { project, view } = await written(...texts);
    const other = project.addChild(PROJECT, { title: 'Two' })!;
    project.transact(() => writeBody(project.fragment(other, 'body')!, texts));
    await later();
    const drawn = document.querySelector(`[data-section="${other}"] .prose.body.static`)!;
    expect(names(drawn)).toEqual([
      ...['Text: a', 'Speaker: Nurse', 'Verse: b', 'Break: ', 'Quotation: d', 'Quotation: e'],
      ...['List: f', 'Verse: h', 'Verse: j', 'Text: k', 'Verse: l'],
    ]);
    expect(names(view.dom)).toEqual(names(drawn));
    // They are no part of the text, and a break in which nothing is written keeps its sign.
    expect(drawn.textContent).toBe('aNursebcdefghijkl');
    const signs = kindsCss(kindsAt(project, PROJECT)).matchAll(
      /^(.*)::before \{ content: "\* \* \*"/gm,
    );
    const asterisks = drawn.querySelector('p[data-kind="break"]')!;
    expect([...signs].some(([, one]) => asterisks.matches(one))).toBe(true);
    panes.marks = false;
    flushSync();
    expect(names(drawn)).toEqual([]);
    panes.marks = true;
    flushSync();
    expect(names(drawn)).toHaveLength(11);
    // One more numbering is said at once, and its numbers stand where they do without the names.
    const some = { id: 'L', name: 'Lines', numbers: 'lines', position: 'text', every: 1 } as const;
    project.addNumberings(PROJECT, [some]);
    await later();
    expect(names(drawn)).toContain('Speaker: Nurse');
    const order = (root: Element) =>
      [...[...root.querySelectorAll('p')].at(-1)!.querySelectorAll(':scope > span')].map(
        (el) => el.classList[0],
      );
    expect(order(drawn)).toEqual(['run-label', 'linemark', 'line-number']);
    expect(order(view.dom)).toEqual(order(drawn));
  });

  it('are those that the document of the text has, and so is what is a point of a list', async () => {
    const { project } = await written(para('One.'));
    const [other, chapter] = ['Two', 'Chapter'].map((title) =>
      project.addChild(PROJECT, { title })!,
    );
    project.setDocument(chapter, { template: 'article' });
    for (const id of [other, chapter])
      project.transact(() => writeBody(project.fragment(id, 'body')!, [of('a', 'note')]));
    project.sayDesign(PROJECT, { 'kinds/note/name': 'Note', 'kinds/note/basedOn': 'item' });
    await later();
    const drawn = [other, chapter].map((id) => {
      const text = document.querySelector(`[data-section="${id}"] .prose.body.static`)!;
      return [...names(text), text.querySelectorAll('ul > li > p[data-sign]').length];
    });
    expect(drawn).toEqual([
      ['Note: a', 1],
      ['Text: a', 0],
    ]);
  });

  it('have those of the numberings that are started and stopped with them, the same in both', async () => {
    const said = { L: { from: true, after: false }, X: { from: true } };
    const texts = [para('a'), { ...of('b', 'line'), numberings: said }] as Block[];
    const { project, view } = await written(...texts);
    const other = project.addChild(PROJECT, { title: 'Two' })!;
    project.transact(() => writeBody(project.fragment(other, 'body')!, texts));
    project.addNumberings(PROJECT, [{ id: 'L', name: 'Lines', numbers: 'lines', chosen: true }]);
    await later();
    const drawn = document.querySelector(`[data-section="${other}"] .prose.body.static`)!;
    const turns = (root: Element) =>
      [...root.querySelectorAll<HTMLElement>('[data-numbering-turn]')].map(
        (el) => `${el.closest('p')!.textContent} ${el.dataset.numberingTurn} ${el.dataset.name}`,
      );
    expect(turns(drawn)).toEqual(['b start Lines', 'b stop Lines']);
    expect(turns(view.dom)).toEqual(turns(drawn));
    project.changeNumbering(PROJECT, 'L', { name: 'Verses' });
    await later();
    expect(turns(drawn)).toEqual(['b start Verses', 'b stop Verses']);
    expect(turns(view.dom)).toEqual(turns(drawn));
    panes.marks = false;
    flushSync();
    expect(turns(drawn)).toEqual([]);
    panes.marks = true;
  });

  it('open their menu in a text that is only drawn, which gets its editor, with the cursor in the paragraphs', async () => {
    const { project } = await written(para('One.'));
    const other = project.addChild(PROJECT, { title: 'Two' })!;
    const blocks = [para('a'), of('b', 'quote'), para('c'), of('d', 'line'), of('e', 'line')];
    project.transact(() => writeBody(project.fragment(other, 'body')!, blocks));
    await later();
    const section = document.querySelector(`[data-section="${other}"]`)!;
    const name = section.querySelectorAll<HTMLElement>('.static .run-label')[3];
    name.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    await later();
    // The press alone does nothing to the text, so that it can be let go on what was pressed.
    expect(name.isConnected).toBe(true);
    // No menu of a test before this one is taken for it, and the text may take a while to get its editor.
    menuState.close();
    name.click();
    for (let n = 0; n < 50 && !menuState.current; n++) await later();
    const labels = menuState.current!.items.flatMap((one) => ('label' in one ? [one.label] : []));
    expect(labels).toEqual(
      expect.arrayContaining(['Numbering', 'Select these paragraphs', 'Make it text']),
    );
    const view = viewsByDom.get(section.querySelector('.body .ProseMirror')!)!;
    expect(view.state.selection.$from.parent.textContent).toBe('d');
    const make = menuState.current!.items.find(
      (one) => 'label' in one && one.label === 'Make it text',
    );
    (make as { action: () => void }).action();
    expect(project.blocksOf(other).map((b) => (b as { name: string }).name)).toEqual([
      ...['text', 'quote', 'text', 'text', 'text'],
    ]);
    menuState.close();
  });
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

  it('has a numbered list begin again at a point, in an editor and in a text that is drawn', async () => {
    const list = () =>
      ['One.', 'Two.'].map((words) => ({ ...para(words), name: 'numbered' }) as Block);
    const { project, id, view } = await written(...list());
    const other = project.addChild(PROJECT, { title: 'Two' })!;
    project.transact(() => writeBody(project.fragment(other, 'body')!, list()));
    await new Promise((done) => setTimeout(done, 5));
    flushSync();
    view.posAtCoords = () => ({ pos: 8, inside: 7 });
    const again = () =>
      menuState.current!.items.find((one) => 'label' in one && one.label === 'Begin again here');
    await rightPress(view.dom.querySelectorAll('p')[1]);
    expect(again()).toMatchObject({ checked: false, disabled: false });
    (again() as { action: () => void }).action();
    expect(project.blocksOf(id)[1]).toMatchObject({ new: true });
    menuState.close();
    await rightPress(document.querySelector(`[data-section="${other}"] .static p`)!);
    expect(again()).toMatchObject({ checked: false, disabled: true });
    menuState.close();
  });

  it('has a line of a kind that is not counted be given a number, in an editor and in a text that is drawn', async () => {
    const speaker = () => [paragraph([{ kind: 'text', text: 'Nurse', marks: {} }], 'speaker')];
    const { project, id, view } = await written(...speaker(), para('Two.'));
    const other = project.addChild(PROJECT, { title: 'Two' })!;
    project.transact(() => writeBody(project.fragment(other, 'body')!, speaker()));
    project.addNumberings(PROJECT, [
      { id: 'P', name: 'Paragraphs', numbers: 'paragraphs', kinds: { speaker: false } },
    ]);
    await new Promise((done) => setTimeout(done, 5));
    flushSync();
    view.posAtCoords = () => ({ pos: 2, inside: 0 });
    const drawn = document.querySelector(`[data-section="${other}"] .prose.body.static p`)!;
    for (const [element, at] of [
      [id, view.dom.querySelector('p')!] as const,
      [other, drawn] as const,
    ]) {
      await rightPress(at);
      const numbered = itemsOf('This number')[1];
      expect(numbered).toMatchObject({ label: 'Numbered', checked: false });
      (numbered as { action: () => void }).action();
      expect(project.blocksOf(element)[0]).toMatchObject({
        content: [{ kind: 'linemark', numbers: { P: { counted: true } } }, {}],
      });
      menuState.close();
    }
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

describe('an element that is divided, under the one that has the numberings', () => {
  type Shown = InstanceType<typeof Project>;
  const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });
  const mark = (id: string, said: NumberSaid): Inline => linemark({ numbers: { [id]: said } });
  const place = (numbering: string, said?: NumberSaid): Inline => ({
    ...{ kind: 'place', numbering },
    ...(said ? { said } : {}),
  });
  /** A paragraph with these lines, each its words or all that stands in it. */
  const lines = (...given: (string | Inline[])[]) =>
    paragraph(
      given.flatMap((line, n): Inline[] => [
        ...(n ? [{ kind: 'break' } as const] : []),
        ...(typeof line === 'string' ? [words(line)] : line),
      ]),
      'line',
    );
  const LINES: Numbering = { id: 'L', numbers: 'lines', every: 1 };
  const LINES_ALONE: Numbering = { ...LINES, id: 'C', chosen: true };
  const PASSAGES: Numbering = { id: 'P', numbers: 'passages' };
  /** A paragraph at which some numberings are started, and others stopped. */
  const turned = (block: Block, starts: string, stops = ''): Block => ({
    ...(block as Extract<Block, { kind: 'paragraph' }>),
    numberings: Object.fromEntries(
      [...(starts + stops)].map((id) => [id, { from: starts.includes(id) }]),
    ),
  });

  /** The words of the line, or after the place, that a number stands at. */
  function wordsAt(project: Shown, id: string, { steps, at }: Pick<Spot, 'steps' | 'at'>): string {
    if (steps[0] === 'name') return `<${project.node(id)!.title}>`;
    const block = project.blocksOf(id)[(steps[0] as { block: number }).block];
    if (block.kind !== 'paragraph') return '?';
    const line = block.content
      .map((i) => (i.kind === 'text' ? i.text : i.kind === 'break' ? '\n' : '~'))
      .join('')
      .slice(at);
    return line.split('\n')[0].replaceAll('~', '');
  }
  /** All numbers of the document, those of each numbering by its id: the words, the number, and `!` where something is said by hand. */
  function numbersOf(project: Shown): Record<string, string[]> {
    const { numberings, texts } = numbersOfTexts(project, PROJECT);
    const out: Record<string, string[]> = {};
    for (const [id, { numbers }] of texts)
      for (const one of numbers) {
        const at = wordsAt(project, id, one.spot);
        if (at)
          (out[numberings[one.n].of.id] ??= []).push(
            `${at} ${one.label ?? '-'}${one.set ? '!' : ''}`,
          );
      }
    return out;
  }
  const settled = async () => {
    await new Promise((done) => setTimeout(done, 5));
    flushSync();
  };

  /**
   * A document with numberings, an element with these blocks, and one after it with a line of its own; divided with the
   * cursor in the line that has these words, or in the first empty paragraph; or by words of it that are selected.
   */
  async function divided(
    numberings: Numbering[],
    blocks: Block[],
    name: string,
    first: (project: Shown, id: string) => void = () => {},
  ) {
    const all = await written(...blocks);
    const { project, id, press } = all;
    const after = project.addChild(PROJECT, { title: 'After' })!;
    writeBody(project.fragment(after, 'body')!, [lines('z')]);
    project.addNumberings(PROJECT, numberings);
    first(project, id);
    project.checkpoint();
    await settled();
    const before = numbersOf(project);
    const made = await press((state) => {
      let [from, to] = [-1, -1];
      state.doc.descendants((node, pos) => {
        if (from >= 0) return false;
        const at = node.isText ? node.text!.indexOf(name) : -1;
        if (name && at >= 0) {
          from = pos + at;
          to = node.text === name ? from : from + name.length;
        } else if (!name && node.isTextblock && !node.content.size) from = to = pos + 1;
        return true;
      });
      return TextSelection.create(state.doc, from, to);
    });
    await settled();
    const now = numbersOf(project);
    // The same is counted by one who opens the document now.
    const other = new Project(null);
    other.load(Y.encodeStateAsUpdate(project.doc), []);
    expect(numbersOf(other)).toEqual(now);
    /** What is said by hand of the first line of the new element. */
    const said = () => {
      const block = project.blocksOf(made)[0];
      const [it] = block?.kind === 'paragraph' ? block.content : [];
      return it?.kind === 'linemark' ? it.numbers : undefined;
    };
    /** The new element joined to the one that it was divided from, by the key that does it in an empty name. */
    const joined = async () => {
      project.removeKeeping(made);
      await settled();
      return numbersOf(project);
    };
    return { ...all, made, before, now, said, joined };
  }

  it('has no number changed where an empty line is made the element, and nothing said', async () => {
    const blocks = [lines('a', 'b'), paragraph([]), turned(lines('c', 'd'), 'EP')];
    const of: Numbering[] = [LINES, { ...LINES, id: 'E', again: 'start' }, PASSAGES];
    const { project, id, made, before, now } = await divided(of, blocks, '');
    expect(before).toEqual({
      L: ['a 1', 'b 2', 'c 3', 'd 4', 'z 5'],
      E: ['a 1', 'b 2', 'c 1', 'd 2', 'z 3'],
      P: ['a 1', 'c 2'],
    });
    expect(now).toEqual(before);
    expect([id, made].map((one) => project.node(one)!.numberings)).toEqual([[], []]);
    expect(project.blocksOf(made)).toHaveLength(1);
  });

  it('has none changed where a line is made the name, and the names of elements are counted', async () => {
    const of = { ...LINES, kinds: { heading: true } };
    const { before, now } = await divided([of], [lines('a', 'b', 'c', 'd')], 'b');
    expect(before.L).toEqual(['<One> 1', 'a 2', 'b 3', 'c 4', 'd 5', '<After> 6', 'z 7']);
    expect(now.L).toEqual(['<One> 1', 'a 2', '<b> 3', 'c 4', 'd 5', '<After> 6', 'z 7']);
  });

  it('keeps what was said by hand of the lines before it and after it, and counts the name no more', async () => {
    const blocks = [
      lines([mark('L', { number: '100' }), words('a')], 'b'),
      lines(
        'c',
        [mark('L', { joined: true }), words('d')],
        [mark('L', { number: '312' }), words('e')],
        [mark('L', { counted: false }), words('f')],
        [mark('L', { shown: false, position: 'right' }), words('g')],
        [mark('L', { again: true }), words('h')],
      ),
    ];
    const { project, made, before, now, id } = await divided([LINES], blocks, 'b');
    expect(before.L).toEqual([
      ...['a 100!', 'b 101', 'c 102', 'd 102!', 'e 312!', 'f -!', 'g 313!', 'h 1!', 'z 2'],
    ]);
    expect(now.L).toEqual([
      ...['a 100!', 'c 101', 'd 101!', 'e 312!', 'f -!', 'g 313!', 'h 1!', 'z 2'],
    ]);
    const last = numbersOfTexts(project, PROJECT).texts.get(made)!.numbers.at(-2)!;
    expect(last).toMatchObject({ label: '313', printed: null, position: 'right' });
    expect(project.blocksOf(id)).toHaveLength(1);
  });

  it('keeps where a numbering is started and stopped by hand, also at a paragraph that is itself divided', async () => {
    const blocks = [
      turned(lines('a'), 'C'),
      turned(lines('b'), '', 'LC'),
      turned(lines('c', 'd', 'e'), 'LC'),
      turned(lines('f'), '', 'LC'),
      turned(lines('g'), 'L'),
    ];
    const { before, now } = await divided([LINES, LINES_ALONE], blocks, 'd');
    expect(before).toEqual({
      L: ['a 1', 'c 2', 'd 3', 'e 4', 'g 5', 'z 6'],
      C: ['a 1', 'c 2', 'd 3', 'e 4'],
    });
    expect(now).toEqual({ L: ['a 1', 'c 2', 'e 3', 'g 4', 'z 5'], C: ['a 1', 'c 2', 'e 3'] });
  });

  it('has the numbers of places, and those that begin again at them, go on', async () => {
    const blocks = [
      paragraph([place('C', { number: '3' }), place('V'), words('a'), place('V'), words('b')]),
      paragraph([]),
      paragraph([place('V'), words('c'), place('V', { number: '7' }), words('d')]),
      paragraph([place('C'), place('V'), words('e')]),
    ];
    const of: Numbering[] = [
      { id: 'C', numbers: 'places' },
      { id: 'V', numbers: 'places', again: { at: 'C' } },
    ];
    const { before, now } = await divided(of, blocks, '');
    expect(before).toEqual({ C: ['ab 3!', 'e 4'], V: ['ab 1', 'b 2', 'cd 3', 'd 7!', 'e 1'] });
    expect(now).toEqual(before);
  });

  it('is numbered in neither part where it was turned off for the whole', async () => {
    const off = (project: Shown, id: string) => project.turnNumbering(id, 'L', false);
    const blocks = [lines('a'), paragraph([]), lines('b')];
    const { project, made, now } = await divided([LINES], blocks, '', off);
    expect(now).toEqual({ L: ['z 1'] });
    expect(project.node(made)!.numberingsOff).toEqual(['L']);
  });

  it('is not divided at a line of which something is said by hand, and that is said', async () => {
    const { toasts } = await import('$lib/ui/toast.svelte');
    const blocks = [lines('a', [mark('L', { number: '312' }), words('b')], 'c')];
    const had = toasts.list.length;
    const { project, before, now } = await divided([LINES], blocks, 'b');
    expect(before.L).toEqual(['a 1', 'b 312!', 'c 313', 'z 314']);
    expect(now).toEqual(before);
    expect(project.tree(PROJECT).children.get(PROJECT)).toHaveLength(2);
    expect(toasts.list.length).toBe(had + 1);
  });

  it('begins again in the new part where the count begins again in each element, and says nothing', async () => {
    const of: Numbering[] = [
      { ...LINES, again: 'element' },
      { ...PASSAGES, again: 'element' },
    ];
    const { now } = await divided(of, [lines('a', 'b'), lines('c', 'd', 'e')], 'c');
    expect(now).toEqual({ L: ['a 1', 'b 2', 'd 1', 'e 2', 'z 1'], P: ['a 1'] });
  });

  it('goes on within a stretch, with nothing said, and does so where the parts are joined again', async () => {
    const of: Numbering[] = [
      { ...LINES, again: 'start' },
      { ...PASSAGES, text: 'Listing %n' },
      { ...LINES, id: 'I', again: { at: 'P' } },
    ];
    const blocks = [
      ...[turned(lines('a', 'b'), 'LP'), paragraph([]), lines('c', 'd'), para('e')],
      turned(lines('f'), 'LP'),
    ];
    const { project, before, now, said, joined } = await divided(of, blocks, '');
    expect(before).toEqual({
      L: ['a 1', 'b 2', 'c 3', 'd 4', 'e 5', 'f 1', 'z 2'],
      P: ['a 1', 'f 2'],
      I: ['a 1', 'b 2', 'c 3', 'd 4', 'e 5', 'f 1', 'z 2'],
    });
    expect(now).toEqual(before);
    expect(said()).toBeUndefined();
    project.undo();
    await settled();
    expect(numbersOf(project)).toEqual(before);
    project.redo();
    await settled();
    expect(await joined()).toEqual(before);
  });

  it('goes on so from what is before a line that is made the name, and lets the writer begin again there', async () => {
    const of: Numbering[] = [{ ...LINES, again: 'start' }, PASSAGES];
    const { project, made, now } = await divided(of, [lines('a', 'b'), lines('c', 'd', 'e')], 'c');
    expect(now).toEqual({ L: ['a 1', 'b 2', 'd 3', 'e 4', 'z 5'], P: ['a 1'] });
    project.sayNumber({ element: made, steps: [{ block: 0 }], at: 0 }, of[0], { again: true });
    await settled();
    expect(numbersOf(project).L).toEqual(['a 1', 'b 2', 'd 1!', 'e 2', 'z 3']);
  });

  it('counts a paragraph, and a line, that is itself divided as one still', async () => {
    const of: Numbering[] = [LINES, { id: 'G', numbers: 'paragraphs' }];
    const { before, now } = await divided(of, [lines('a', 'b mid c', 'd'), lines('e')], 'mid');
    expect(before).toEqual({
      L: ['a 1', 'b mid c 2', 'd 3', 'e 4', 'z 5'],
      G: ['a 1', 'e 2', 'z 3'],
    });
    expect(now).toEqual({
      L: ['a 1', 'b 2', 'c 2!', 'd 3', 'e 4', 'z 5'],
      G: ['a 1', 'c 1!', 'e 2', 'z 3'],
    });
  });

  it('goes on so where it has elements under it, and the new one is the first of these', async () => {
    const under = (project: Shown, id: string) => {
      const made = project.addChild(id, { title: 'Under' })!;
      writeBody(project.fragment(made, 'body')!, [lines('u')]);
      // Its own numbering reaches what is under it.
      project.addNumberings(id, [{ ...LINES, again: 'start' }]);
    };
    const { project, id, now } = await divided([], [lines('a', 'b', 'c')], 'b', under);
    expect(now).toEqual({ L: ['a 1', 'c 2', 'u 3'] });
    expect(project.tree(PROJECT).children.get(id)).toHaveLength(2);
  });
});
