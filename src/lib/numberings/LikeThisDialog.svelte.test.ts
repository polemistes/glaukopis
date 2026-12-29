import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NumberSaid } from '$lib/api/numberings';
import type { Block, Inline } from '$lib/api/text';

// The window is mounted, so with the browser's Svelte: the tests otherwise run with the server's.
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
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const { giveKinds } = await import('$lib/document/typed');
const { flushSync, mount, unmount } = await import('svelte');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { linemark, paragraph } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { shown, words } = await import('./testing');
const { foundIn, likeAt } = await import('./typed');
const { default: LikeThisDialog } = await import('./LikeThisDialog.svelte');

let done = () => {};
afterEach(() => done());

/** The window for the number that the first text begins with, over a project with these texts, each of one paragraph. */
function asked(...texts: string[]) {
  const project = new Project(null);
  project.begin('A project');
  giveKinds(project);
  const ids = texts.map((text, n) => {
    const id = project.addChild(PROJECT, { title: `Chapter ${n + 1}` })!;
    writeBody(project.fragment(id, 'body')!, [paragraph([{ kind: 'text', text, marks: {} }])]);
    return id;
  });
  project.undoManager.clear();
  const line: Inline[] = [{ kind: 'text', text: texts[0], marks: {} }];
  const like = likeAt(line, 0, texts[0].indexOf(' '))!;
  const typed = { element: ids[0], steps: [{ block: 0 }], ...foundIn(line, like)[0] };
  const open = (at = PROJECT) => {
    const onclose = vi.fn();
    const window = mount(LikeThisDialog, {
      target: document.body,
      props: { asked: { project, at, element: ids[0], like, typed }, onclose },
    });
    flushSync();
    done = () => {
      void unmount(window);
      document.body.innerHTML = '';
    };
    return onclose;
  };
  return { project, ids, open };
}

/** The rows, each with whether it is ticked, what was typed, and which number it becomes. */
const rows = () =>
  [...document.querySelectorAll<HTMLElement>('[data-like-row]')].map((row) => [
    row.querySelector('input')!.checked,
    row.querySelector('.typed')!.textContent,
    row.querySelector('[data-like-becomes]')!.textContent,
  ]);
const press = (what: string) => {
  document.querySelector<HTMLElement>(what)!.click();
  flushSync();
};
const choose = (what: string, value: string) => {
  const select = document.querySelector<HTMLSelectElement>(what)!;
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  flushSync();
};
const textOf = (project: InstanceType<typeof Project>, id: string) =>
  project
    .blocksOf(id)
    .flatMap((b) => (b as Extract<Block, { kind: 'paragraph' }>).content)
    .map((i) =>
      i.kind === 'text' ? i.text : i.kind === 'place' ? `{${i.said?.number ?? ''}}` : '',
    )
    .join('');

describe('Make numbers of all like this', () => {
  it('has all that were found with what each becomes, and those that do not follow are not ticked', () => {
    const { project, ids, open } = asked('[1] a [2] b [1814] c [4] d', '[5] e');
    project.addNumberings(PROJECT, [{ id: 'V', numbers: 'places' }]);
    const onclose = open();
    expect(rows()).toEqual([
      [true, '[1]', '1'],
      [true, '[2]', '2'],
      [false, '[1814]', ''],
      [true, '[4]', '4'],
      [true, '[5]', '5'],
    ]);
    press('[data-like-none]');
    expect(rows().map(([ticked]) => ticked)).toEqual([false, false, false, false, false]);
    expect(document.querySelector<HTMLButtonElement>('[data-like-make]')!.disabled).toBe(true);
    press('[data-like-all]');
    press('[data-like-row]:nth-of-type(3) input');
    expect(rows()[2]).toEqual([false, '[1814]', '']);
    press('[data-like-make]');
    expect(onclose).toHaveBeenCalled();
    expect(ids.map((id) => textOf(project, id))).toEqual(['{}a {}b [1814] c {4}d', '{}e']);
    // All of it is undone at once.
    project.undo();
    expect(ids.map((id) => textOf(project, id))).toEqual(['[1] a [2] b [1814] c [4] d', '[5] e']);
  });

  it('keeps what was ticked and unticked where another numbering or another element is chosen', () => {
    const { project, ids, open } = asked('[1] a [2] b [1814] c [4] d', '[5] e');
    project.addNumberings(PROJECT, [
      { id: 'V', numbers: 'places' },
      { id: 'L', numbers: 'lines' },
    ]);
    open();
    const ticked = () => rows().map(([ticked, typed]) => (ticked ? typed : '-'));
    expect(ticked()).toEqual(['[1]', '[2]', '-', '[4]', '[5]']);
    press('[data-like-row]:nth-of-type(2) input');
    press('[data-like-row]:nth-of-type(3) input');
    choose('[data-like-numbering]', `${PROJECT}/L`);
    expect(ticked()).toEqual(['[1]', '-', '[1814]', '[4]', '[5]']);
    // Those that the new one does not reach at first come back as they were.
    press('[data-like-row]:nth-of-type(5) input');
    choose('[data-like-numbering]', 'new');
    expect(ticked()).toEqual(['[1]', '-', '[1814]', '[4]']);
    choose('[data-like-belongs]', PROJECT);
    expect(ticked()).toEqual(['[1]', '-', '[1814]', '[4]', '-']);
    press('[data-like-make]');
    expect(ids.map((id) => textOf(project, id))).toEqual(['{}a [2] b {1814}c {4}d', '[5] e']);
  });

  it('makes a new numbering with the signs that they had, of the element that is chosen', () => {
    const { project, ids, open } = asked('[1] a', '[2] b');
    open();
    // At first it is of the element of the text alone.
    expect(rows()).toEqual([[true, '[1]', '1']]);
    choose('[data-like-belongs]', PROJECT);
    expect(rows()).toHaveLength(2);
    press('[data-like-make]');
    expect(project.node(PROJECT)!.numberings).toMatchObject([{ numbers: 'places', text: '[%n]' }]);
    expect(ids.map((id) => textOf(project, id))).toEqual(['{}a', '{}b']);
    project.undo();
    expect(project.node(PROJECT)!.numberings).toEqual([]);
    expect(textOf(project, ids[1])).toBe('[2] b');
  });

  it('gives a line the number that stood in it, in a numbering of lines', () => {
    const { project, ids, open } = asked('(7) a');
    project.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
    open();
    choose('[data-like-numbering]', `${PROJECT}/L`);
    expect(rows()).toEqual([[true, '(7)', '7']]);
    press('[data-like-make]');
    expect(project.blocksOf(ids[0])).toMatchObject([
      { content: [{ kind: 'linemark', numbers: { L: { number: '7' } } }, { text: 'a' }] },
    ]);
  });

  it('gives a line the number that is shown, also where another was said of it by hand, or that it was part of the one before', () => {
    const { project, ids, open } = asked('[1] a');
    const said: (NumberSaid | undefined)[] = [
      undefined,
      { number: '50' },
      { joined: true },
      { number: '60', joined: true },
    ];
    const typed = ['[1] a', '[2] b', '[3] c', '[9] d'].map((text, n) =>
      paragraph([...(said[n] ? [linemark({ numbers: { L: said[n] } })] : []), words(text)]),
    );
    writeBody(project.fragment(ids[0], 'body')!, typed as Block[]);
    project.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines' }]);
    open();
    choose('[data-like-numbering]', `${PROJECT}/L`);
    press('[data-like-all]');
    const becomes = rows().map(([, , number]) => number);
    expect(becomes).toEqual(['1', '2', '3', '9']);
    press('[data-like-make]');
    expect(shown(project, ids[0]).map((one) => one.label)).toEqual(becomes);
    // Nothing is said of those that the count comes to by itself.
    expect(shown(project, ids[0]).map((one) => one.set)).toEqual([false, false, false, true]);
  });

  it.each(['lines', 'paragraphs'] as const)(
    'gives a number that stood alone to what comes right after it, in a numbering of %s, and leaves it where nothing can have it',
    (numbers) => {
      const { project, ids, open } = asked('[12] a', '', '[40] a');
      const body = (id: string, of: string[][]) =>
        writeBody(
          project.fragment(id, 'body')!,
          of.map(([text, kind]) => paragraph([words(text)], kind)),
        );
      const poem = [['Sing goddess'], ['[12]'], [''], ['Nurse', 'speaker'], ['of Achilles']];
      body(ids[0], [...poem, ['[13]'], ['Of the sea', 'caption'], ['Tell me, muse'], ['[15]']]);
      body(ids[2], [['[40]'], ['And so on']]);
      project.addNumberings(PROJECT, [{ id: 'L', numbers, kinds: { speaker: false } }]);
      const labels = (id: string) => shown(project, id).flatMap((one) => one.label ?? []);
      const before = textOf(project, ids[0]);
      // The third chapter is not in the document that is shown.
      open(ids[0]);
      choose('[data-like-numbering]', `${PROJECT}/L`);
      press('[data-like-all]');
      expect(rows()).toEqual([
        [true, '[12]', '12'],
        [true, '[13]', '13'],
        [false, '[15]', ''],
        [true, '[40]', '40'],
      ]);
      const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-like-row] input')];
      expect(boxes.map((box) => box.disabled)).toEqual([false, false, true, false]);
      press('[data-like-make]');
      expect(textOf(project, ids[0])).toBe(before.replace('[12]', '').replace('[13]', ''));
      expect(labels(ids[0])).toEqual(['1', '12', '13', '14']);
      expect(textOf(project, ids[2])).toBe('And so on');
      expect(labels(ids[2])).toEqual(['40']);
      project.undo();
      expect(textOf(project, ids[0])).toBe(before);
    },
  );

  it.each([
    ['its first stanza', [['Sing goddess [12]'], ['of Achilles']]],
    ['another of its stanzas', [['Sing goddess'], ['of Achilles [12]']]],
    ['a line of its own before it', [['[12]', 'text'], ['Sing goddess'], ['of Achilles']]],
    ['a line of its own in it', [['[12]'], ['Nurse', 'speaker'], ['of Achilles']]],
    ['what a speaker is called', [['Nurse [12]', 'speaker'], ['of Achilles']]],
  ])('gives a stretch the number that stood in %s, where the stretches are numbered', (_, poem) => {
    const { project, ids, open } = asked('[12] a', '');
    const body = (id: string, of: string[][]) =>
      writeBody(
        project.fragment(id, 'body')!,
        of.map(([text, kind = 'line'], n) => ({
          ...paragraph([words(text)], kind),
          ...(n ? {} : { numberings: { S: { from: true } } }),
        })),
      );
    body(ids[0], poem);
    body(ids[1], [['Tell me, muse']]);
    project.addNumberings(PROJECT, [{ id: 'S', numbers: 'passages', kinds: { speaker: false } }]);
    const numbers = () => ids.map((id) => shown(project, id).map((one) => one.label));
    expect(numbers()).toEqual([['1'], ['2']]);
    open();
    choose('[data-like-numbering]', `${PROJECT}/S`);
    press('[data-like-all]');
    expect(rows()).toEqual([[true, '[12]', '12']]);
    press('[data-like-make]');
    expect(numbers()).toEqual([['12'], ['13']]);
    expect(textOf(project, ids[0])).not.toContain('12');
    project.undo();
    expect(numbers()).toEqual([['1'], ['2']]);
    expect(textOf(project, ids[0])).toContain('[12]');
  });
});
