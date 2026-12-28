import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Numbering, NumberSaid } from '$lib/api/numberings';
import type { Block, Inline } from '$lib/api/text';
import type { MenuItem } from '$lib/ui/menu.svelte';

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
vi.mock('$lib/numberings/field.svelte', () => ({ typeNumber: vi.fn() }));
vi.mock('$lib/numberings/menu', () => ({ numberMenu: vi.fn(() => []) }));

const { flushSync, mount, unmount } = await import('svelte');
const { NodeSelection, TextSelection } = await import('prosemirror-state');
const { typeNumber } = await import('$lib/numberings/field.svelte');
const { putting } = await import('$lib/numberings/putting.svelte');
const { blocksHtml } = await import('$lib/figures/html');
const { hydrate } = await import('$lib/figures/hydrate.svelte');
const { likeThis } = await import('$lib/numberings/like.svelte');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { paragraph } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { menuState } = await import('$lib/ui/menu.svelte');
const { setProject } = await import('./base/references.svelte');
const { insertNumber, likeThisItems, numberItems, numberKey } = await import('./numbers-put');
const { pressToPut } = await import('./place-numbers.svelte');
const { default: EditorHost } = await import('./EditorHost.svelte');
const { openSelected } = await import('./plugins');
const { holderOf } = await import('./project-holder');
const { default: RichText } = await import('./RichText.svelte');

const t = (text: string, marks: Record<string, true> = {}): Inline => ({
  kind: 'text',
  text,
  marks,
});
const place = (numbering = 'V', said?: NumberSaid): Inline => ({
  kind: 'place',
  numbering,
  ...(said ? { said } : {}),
});

let done: (() => void)[] = [];
afterEach(() => {
  putting.end();
  menuState.close();
  done.forEach((one) => one());
  done = [];
  document.body.innerHTML = '';
  likeThis.asked = null;
  vi.mocked(typeNumber).mockClear();
});

/** A project with a text in it, with the editor of that. */
function written(...paragraphs: Inline[][]) {
  const project = new Project(null);
  project.begin('A project');
  const id = project.addChild(PROJECT, { title: 'One' })!;
  writeBody(
    project.fragment(id, 'body')!,
    paragraphs.map((content) => paragraph(content)),
  );
  project.undoManager.clear();
  setProject(project);
  const shown = mount(RichText, {
    target: document.body,
    props: {
      holder: holderOf(project),
      fragment: project.fragment(id, 'body')!,
      kind: 'body' as const,
      element: id,
      at: PROJECT,
    },
  });
  done.push(() => {
    void unmount(shown);
    setProject(null);
  });
  flushSync();
  const view = shown.getView()!;
  view.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
  return { project, id, view, shown };
}

/** What each place in some drawn text is shown as. */
const placesOf = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>('.place-number')].map(({ dataset }) =>
    [dataset.as, dataset.words, 'set' in dataset ? 'set' : ''].filter(Boolean).join(' '),
  );
const cursor = (view: EditorView, from: number, to = from) =>
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, to)));
const contentOf = (project: InstanceType<typeof Project>, id: string, n = 0) =>
  (project.blocksOf(id)[n] as Extract<Block, { kind: 'paragraph' }>).content
    .map((i) =>
      i.kind === 'text' ? i.text : i.kind === 'place' ? `{${i.said?.number ?? ''}}` : '~',
    )
    .join('');
const told = () => new Promise((resolve) => setTimeout(resolve, 5)).then(() => flushSync());

describe('a number at a place in the text', () => {
  it('is seen as it is printed, and one that is not printed there as a sign, in an editor and in the drawn text alike', async () => {
    const line = [
      place('C'),
      place(),
      t('In the '),
      place('V', { number: '4-5' }),
      t('beginning '),
      place('V', { shown: false }),
      t('was '),
      place('gone', { number: '327a' }),
      place('gone'),
      place('G', { number: '30' }),
      place('V', { position: 'left' }),
    ];
    const { project, id, view } = written(line);
    project.addNumberings(PROJECT, [
      { id: 'C', numbers: 'places', text: '%n.', position: 'text' },
      { id: 'V', numbers: 'places', again: { at: 'C' }, first: 'never' },
      { id: 'G', numbers: 'page-lines' },
    ]);
    await told();
    const all = [
      ...['number 1.', 'sign', 'number 4-5 set', 'sign set'],
      ...['away 327a', 'away #', 'page 30 set', 'sign set'],
    ];
    expect(placesOf(view.dom)).toEqual(all);
    // It is no part of the words.
    expect(view.dom.textContent).toBe('In the beginning was ');
    const drawn = document.body.appendChild(document.createElement('div'));
    const html = blocksHtml(project.blocksOf(id));
    drawn.innerHTML = html;
    const { destroy } = hydrate(drawn, { html, project, element: id, at: PROJECT });
    done.push(destroy);
    flushSync();
    expect(placesOf(drawn)).toEqual(all);
    // A numbering that is changed is seen at once, and one that is turned off here reaches it no more.
    project.changeNumbering(PROJECT, 'C', { text: '(%n)' });
    project.turnNumbering(id, 'V', false);
    await told();
    for (const root of [view.dom, drawn])
      expect(placesOf(root).slice(0, 3)).toEqual(['number (1)', 'away #', 'away 4-5']);
  });

  it('follows what is written and put in before it, also in another element', async () => {
    const { project, id, view } = written([t('a '), place(), t('b')]);
    project.addNumberings(PROJECT, [{ id: 'V', numbers: 'places' }]);
    const before = project.addChild(PROJECT, { title: 'Before', index: 0 })!;
    writeBody(project.fragment(before, 'body')!, [paragraph([place(), t('x')])]);
    await told();
    expect(placesOf(view.dom)).toEqual(['number 2']);
    view.dispatch(view.state.tr.insertText('some words '));
    view.dispatch(
      view.state.tr.insert(1, view.state.schema.nodes.place.create({ numbering: 'V' })),
    );
    expect(placesOf(view.dom)).toEqual(['number 2', 'number 3']);
  });

  it('is changed where it is pressed or opened by Enter, and one that nothing reaches is only taken away', async () => {
    const { project, id, view } = written([t('a '), place(), t('b '), place('gone')]);
    project.addNumberings(PROJECT, [{ id: 'V', numbers: 'places' }]);
    await told();
    const [first, gone] = view.dom.querySelectorAll('.place-number');
    first.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(vi.mocked(typeNumber).mock.lastCall![0]).toMatchObject({
      element: id,
      at: PROJECT,
      number: { label: '1', spot: { steps: [{ block: 0 }], at: 2 } },
    });
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 3)));
    openSelected(view.state, undefined, view);
    expect(typeNumber).toHaveBeenCalledTimes(2);
    gone.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(typeNumber).toHaveBeenCalledTimes(2);
    gone.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    const [remove] = menuState.current!.items;
    if ('action' in remove) remove.action();
    expect(contentOf(project, id)).toBe('a {}b ');
  });
});

describe('Insert › Number', () => {
  it('makes a numbering of places for the document where there is none, puts the first number, and goes on after it', async () => {
    const { project, id, view } = written([t('In the beginning')]);
    cursor(view, 4);
    expect(numberKey(view.state, undefined, view)).toBe(true);
    expect(project.node(PROJECT)!.numberings).toMatchObject([{ numbers: 'places' }]);
    expect(contentOf(project, id)).toBe('In {}the beginning');
    view.dispatch(view.state.tr.insertText('all '));
    expect(contentOf(project, id)).toBe('In {}all the beginning');
    await told();
    cursor(view, view.state.doc.content.size - 1);
    numberKey(view.state, undefined, view);
    await told();
    expect(placesOf(view.dom)).toEqual(['number 1', 'number 2']);
    project.checkpoint();
    project.undo();
    expect(contentOf(project, id)).toBe('In {}all the beginning');
  });

  it('asks which where several reach the text, by their names', () => {
    const { project, id, view } = written([t('In the beginning')]);
    project.addNumberings(PROJECT, [
      { id: 'C', name: 'Chapter', numbers: 'places' },
      { id: 'V', name: 'Verse', numbers: 'places' },
      { id: 'L', numbers: 'lines' },
    ]);
    cursor(view, 1);
    numberKey(view.state, undefined, view);
    const { items } = menuState.current!;
    expect(items.map((one) => 'label' in one && one.label)).toEqual(['Chapter', 'Verse']);
    if ('action' in items[1]) items[1].action();
    expect(project.blocksOf(id)[0]).toMatchObject({ content: [{ numbering: 'V' }, {}] });
    const [number, placing] = numberItems(view);
    expect([number.kind, placing.kind]).toEqual(['submenu', 'submenu']);
  });

  it('calls several that have no name as the list of them does, also while numbers are placed', () => {
    const { project, id, view } = written([t('In the beginning')]);
    const all = ['A', 'B', 'C'].map((id) => ({ id, numbers: 'places' as const }));
    project.addNumberings(PROJECT, all);
    // The list has the first too, where it is turned off.
    project.turnNumbering(id, 'A', false);
    cursor(view, 1);
    const [number, placing] = numberItems(view).map(
      (item) => (item as { items: MenuItem[] }).items,
    );
    const names = (items: MenuItem[]) => items.map((one) => 'label' in one && one.label);
    expect(names(number)).toEqual(['Places (2)', 'Places (3)']);
    expect(names(placing)).toEqual(['Places (2)', 'Places (3)']);
    const host = mount(EditorHost, { target: document.body, props: { project } });
    done.push(() => void unmount(host));
    flushSync();
    if ('action' in placing[1]) placing[1].action();
    flushSync();
    expect(document.querySelector('[data-asked] span')!.textContent).toBe('Places (3): 1');
  });

  it('makes a number of one that was typed and is selected, with what was typed, and stands in no note', () => {
    const { project, id, view } = written([t('the wrath [327a] of Achilles')]);
    cursor(view, 11, 17);
    expect(insertNumber(view)).toBe(true);
    expect(contentOf(project, id)).toBe('the wrath {327a}of Achilles');
    // Words that are selected are no number, and stay.
    cursor(view, 1, 4);
    insertNumber(view);
    expect(contentOf(project, id)).toBe('{}the wrath {327a}of Achilles');
    expect(project.takesPlace({ element: id, steps: [{ block: 0 }, { note: 0 }], at: 0 })).toBe(
      false,
    );
    expect(project.takesPlace({ element: id, steps: ['name'], at: 0 })).toBe(false);
  });

  it('offers to make numbers of all like it, only where one that was typed is selected', () => {
    const { id, view } = written([t('[1] a [2] b')]);
    cursor(view, 5, 6);
    expect(likeThisItems(view)).toEqual([]);
    cursor(view, 1, 4);
    const [item] = likeThisItems(view);
    if ('action' in item) item.action();
    expect(likeThis.asked).toMatchObject({ element: id, typed: { number: '1', at: 0 } });
  });
});

describe('Place numbers', () => {
  const key = (name: string) =>
    window.dispatchEvent(new KeyboardEvent('keydown', { key: name, cancelable: true }));

  it('puts the next number where the text is pressed, and what is then typed takes its place', async () => {
    const { project, id, view } = written([t('In the beginning was')]);
    project.addNumberings(PROJECT, [{ id: 'V', numbers: 'places' }]);
    const [reached] = [{ of: { id: 'V', numbers: 'places' as const }, at: PROJECT, off: false }];
    const press = (pos: number) => {
      view.posAtCoords = () => ({ pos, inside: 0 });
      return pressToPut(view, { left: 0, top: 0 });
    };
    expect(press(4)).toBe(false);
    putting.begin(project, PROJECT, reached);
    expect(putting.next).toBe('1');
    press(1);
    expect(contentOf(project, id)).toBe('{}In the beginning was');
    expect(putting.next).toBe('2');
    // On the space between two words it is the next word that is meant.
    press(4);
    expect(contentOf(project, id)).toBe('{}In {}the beginning was');
    key('1');
    key('7');
    expect(contentOf(project, id)).toBe('{}In {17}the beginning was');
    expect(putting.next).toBe('18');
    press(9);
    expect(contentOf(project, id)).toBe('{}In {17}the {}beginning was');
    // What was typed goes first, and then the number.
    press(5);
    key('Backspace');
    expect(contentOf(project, id)).toBe('{}In the {}beginning was');
    // With none that was just put, what is typed goes nowhere.
    key('9');
    expect(contentOf(project, id)).toBe('{}In the {}beginning was');
    press(10);
    // Right after one that stands there it is that which is meant.
    key('x');
    expect(contentOf(project, id)).toBe('{}In the {x}beginning was');
    key('Escape');
    expect([putting.on, press(1)]).toEqual([null, false]);
  });

  it('says which number the next press puts, by the same count', async () => {
    /** Has the numbers of a numbering be put; what is then said, and what a press at a letter puts. */
    const pressed = async (
      { project, view }: Pick<ReturnType<typeof written>, 'project' | 'view'>,
      of: Numbering,
      pos: number,
      others: Numbering[] = [],
    ) => {
      project.addNumberings(PROJECT, [...others, of]);
      await told();
      const before = placesOf(view.dom);
      putting.begin(project, PROJECT, { of, at: PROJECT, off: false });
      const says = putting.next;
      view.posAtCoords = () => ({ pos, inside: 0 });
      pressToPut(view, { left: 0, top: 0 });
      await told();
      return [says, placesOf(view.dom).find((one, n) => one !== before[n])];
    };
    const letters: Numbering = { id: 'V', numbers: 'places', form: 'a' };
    const line = t('In the beginning was');
    expect(await pressed(written([line]), letters, 1)).toEqual(['a', 'number a']);
    expect(await pressed(written([place(), line]), letters, 6)).toEqual(['b', 'number b']);
    expect(await pressed(written([place('V', { number: '*' }), line]), letters, 6)).toEqual([
      ...['a', 'number a'],
    ]);
    // Verses that begin again at each chapter, where a chapter was put after the last of them.
    const all = written(
      [place('C'), place('V', { number: '31' }), t('and it was good.')],
      [place('C'), t('Thus the heavens')],
    );
    const verse: Numbering = { id: 'V', numbers: 'places', again: { at: 'C' } };
    // The first paragraph is 18 letters long with its numbers, and has a boundary at each end.
    expect(await pressed(all, verse, 22, [{ id: 'C', numbers: 'places', text: '%n.' }])).toEqual([
      ...['1', 'number 1'],
    ]);
    expect(putting.next).toBe('2');
  });

  it('puts none where the numbering does not hold, and none on one that stands there', () => {
    const { project, id } = written([place(), t('In the beginning')]);
    project.addNumberings(PROJECT, [{ id: 'V', numbers: 'places' }]);
    putting.begin(
      project,
      PROJECT,
      project.node(PROJECT)!.numberings.map((of) => ({ of, at: PROJECT, off: false }))[0],
    );
    const spot = { element: id, steps: [{ block: 0 }], at: 1 };
    expect(putting.press(spot)).toBe(true);
    key('5');
    expect(contentOf(project, id)).toBe('{5}In the beginning');
    project.turnNumbering(id, 'V', false);
    expect(putting.press({ ...spot, at: 4 })).toBe(false);
  });
});
