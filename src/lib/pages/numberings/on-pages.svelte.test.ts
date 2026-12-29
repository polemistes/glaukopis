import { TextSelection } from 'prosemirror-state';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LookAsked, PagesMade, PagesRequest, TextPlace } from '$lib/api/pages';
import type { Numbering } from '$lib/api/numberings';
import type { Block } from '$lib/api/text';
import type { MenuItem } from '$lib/ui/menu.svelte';
import type { Set as SetPages } from '../writing/testing';

// It is pressed and mounted, so with the browser's Svelte: see `PagesView.svelte.test.ts`.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const core = {
  /** What sets the pages as the project is now. */
  set: (() => null) as unknown as (writes?: TextPlace) => SetPages,
  is: null as SetPages | null,
  made: 0,
  /** The pages whose maps were asked for, each time. */
  maps: [] as number[][],
};
vi.mock('$lib/api/pages', () => ({
  LACKING: 'lacking',
  pagesMake: async (request: PagesRequest): Promise<PagesMade> => {
    core.is = core.set(request.writes);
    core.made++;
    const pages = core.is.maps.map((_, i) => ({
      ...{ stamp: core.made * 100 + i, width: 200, height: 160, label: String(i + 1) },
    }));
    return { pages, single: true, trouble: [] };
  },
  pagesDrawn: async (_: string, numbers: number[]) =>
    numbers.map((number) => ({ number, stamp: core.made * 100 + number - 1, svg: '<svg/>' })),
  pagesMaps: async (_: string, numbers: number[]) => {
    core.maps.push(numbers);
    return numbers.map((n) => core.is!.maps[n - 1]);
  },
  pagesFind: async () => null,
  pagesLetters: async (_: string, place: TextPlace) => core.is!.letters(place),
  pagesNearest: async (_: string, page: number, x: number, y: number) =>
    core.is!.nearest(page, x, y),
  pagesFirstIn: async () => null,
  pagesBoxes: async () => [],
  pagesLook: async (_: string, { style }: LookAsked) => ({
    look: { font: 'Alpha', size: 10, lineSpacing: 14, align: 'justified' },
    path: `styles/${style}`,
  }),
  pagesAll: async () => ({ look: { colours: {} } }),
  pagesFont: async () => null,
  pagesStop: async () => {},
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  fontsList: async () => [],
}));
vi.mock('$lib/document/documents.svelte', async (original) => ({
  ...(await original<object>()),
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
    shownAt: () => undefined,
    styleOf: () => undefined,
  },
  templateUsedCached: () => null,
  styleAsked: (_: unknown, style: string) => ({ style }),
}));
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { get: () => 260 });
Object.defineProperty(HTMLElement.prototype, 'clientHeight', { get: () => 400 });
Image.prototype.decode = async () => {};
URL.createObjectURL = () => 'blob:page';
URL.revokeObjectURL = () => {};
// Nothing is laid out here: an editor that asks where something stands is told that it does so nowhere.
Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect = () => new DOMRect();

const { flushSync, mount, unmount } = await import('svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { paragraph } = await import('$lib/project/model/text');
const { viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { setProject } = await import('$lib/editor/base/references.svelte');
const { numberDrag } = await import('$lib/numberings/dragging.svelte');
const { putting } = await import('$lib/numberings/putting.svelte');
const { lines, projectOf, shown, verse, words } = await import('$lib/numberings/testing');
const { panes } = await import('$lib/sides/panes.svelte');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { default: NumberField } = await import('$lib/numberings/NumberField.svelte');
const { Set } = await import('../writing/testing');
const { numbered } = await import('./testing');
const { default: PagesView } = await import('../PagesView.svelte');

let done = () => {};
beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(core, { made: 0, maps: [] });
  panes.marks = true;
});
afterEach(() => {
  closeMenu();
  putting.end();
  done();
  setProject(null);
  vi.useRealTimers();
});

const L: Numbering = { id: 'L', numbers: 'lines', every: 2 };
const P: Numbering = { id: 'P', numbers: 'page-lines', every: 1 };
const V: Numbering = { id: 'V', numbers: 'places' };

/** A document with these texts on pages of six lines of twenty letters, the numbers in the margin. */
async function setUp(numberings: Numbering[], ...texts: Block[][]) {
  const target = document.body.appendChild(document.createElement('div'));
  target.dataset.sideKey = 'left';
  const { p: project, ids } = projectOf(...texts);
  project.addNumberings(PROJECT, numberings);
  project.undoManager.clear();
  setProject(project);
  core.set = (writes) => {
    const set = new Set(project, PROJECT, [], writes);
    numbered(set.maps, project, PROJECT);
    return set;
  };
  const props = { project, projectId: 'p', side: 'left', at: PROJECT, ontext: () => {} };
  const view = mount(PagesView, { target, props: { ...props, focused: true } });
  const field = mount(NumberField, { target: document.body });
  flushSync();
  const settled = async (ms = 0) => {
    for (let i = 0; i < 6; i++) {
      await vi.advanceTimersByTimeAsync(i ? 0 : ms);
      flushSync();
    }
  };
  done = () => {
    void unmount(view);
    void unmount(field);
    document.body.replaceChildren();
    flushSync();
  };
  // All of the pages is in view: nothing is laid out here.
  target.querySelector('[data-pages-scroller]')!.getBoundingClientRect = () =>
    new DOMRect(0, 0, 2000, 2000);
  view.showPanel(true);
  await settled(20);
  // The panel lies over the pages here, and is not what is looked at.
  const page = (n: number) => target.querySelector<HTMLElement>(`[data-page="${n}"]`)!;
  const scale = () => parseFloat(page(1).style.width) / 200;
  const at = (x: number, y: number, more: MouseEventInit = {}) => ({
    ...{ clientX: x * scale(), clientY: y * scale(), bubbles: true, cancelable: true, detail: 1 },
    ...more,
  });
  /** The same of all of the window, which the pages stand in a little from its corner. */
  const over = (n: number, x: number, y: number) => {
    const { left, top } = page(n).style;
    return at(x + parseFloat(left) / scale(), y + parseFloat(top) / scale());
  };
  const fire = async (type: string, n: number, x: number, y: number, more?: MouseEventInit) => {
    page(n).dispatchEvent(new MouseEvent(type, at(x, y, more)));
    await settled();
  };
  const input = () => document.querySelector<HTMLInputElement>('[data-number-field]');
  return {
    ...{ target, project, ids, settled, page, scale, fire, over, input },
    /** Where the number of the nth line of a page is, by its map. */
    numberOn: (n: number, nth: number, key = 'L') => {
      const all = core.is!.maps[n - 1].boxes.flatMap((box) =>
        box.things.flatMap(({ numbers = [] }) => numbers.filter((one) => one.numbering === key)),
      );
      const { x, y, width, height } = all[nth];
      return [x + width / 2, y + height / 2] as const;
    },
    press: async (n: number, x: number, y: number, more?: MouseEventInit) => {
      await fire('pointermove', n, x, y, more);
      for (const type of ['pointerdown', 'pointerup', 'click']) await fire(type, n, x, y, more);
    },
    type: async (value: string, key = 'Enter') => {
      const field = input()!;
      field.value = value;
      field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await settled();
    },
    /** What the panel says is taken. */
    taken: () => target.querySelector('[data-taken-name]')?.textContent?.trim(),
    /** The labels of a menu, and of those under them after a stroke; ticked ones with a sign before them. */
    menu: () => {
      const said = (items: readonly MenuItem[], over = ''): string[] =>
        items.flatMap((item) => {
          if (!('label' in item)) return [];
          const name = `${over}${'checked' in item && item.checked ? '+' : ''}${item.label}`;
          return 'items' in item ? said(item.items, `${name}/`) : [name];
        });
      return said(menuState.current?.items ?? []);
    },
    choose: async (label: string, over = '') => {
      const all = (items: readonly MenuItem[], way = ''): [string, MenuItem][] =>
        items.flatMap((item) =>
          'items' in item
            ? all(item.items, item.label)
            : 'label' in item
              ? [[`${way}/${item.label}`, item] as [string, MenuItem]]
              : [],
        );
      const found = all(menuState.current!.items).find(([way]) => way === `${over}/${label}`)![1];
      closeMenu();
      (found as { action(): void }).action();
      await settled();
    },
  };
}

/** The name of the element is on the first line of its page, so that these begin on the second. */
const POEM = verse('Sing, goddess', 'the anger', 'of Achilles', 'and its waste');

describe('a number on the pages', () => {
  it('is pressed and another typed, which the pages have at once, and nothing else is taken', async () => {
    const { press, numberOn, input, type, project, taken, scale } = await setUp([L], [POEM]);
    await press(1, ...numberOn(1, 1));
    expect([input()?.value, taken()]).toEqual(['2', 'A project']);
    const made = core.made;
    await type('45');
    expect([lines(project), input()]).toEqual([['1', '45!', '46', '47'], null]);
    expect(core.made).toBeGreaterThan(made);
    project.undo();
    expect(lines(project)).toEqual(['1', '2', '3', '4']);
    expect(scale()).toBeGreaterThan(0);
  });

  it('is seen in grey where it is not printed, while its line is pointed at in the margin', async () => {
    const { fire, press, numberOn, target, input, type, project } = await setUp([L], [POEM]);
    const grey = () => target.querySelector('[data-number-unshown]')?.textContent;
    await fire('pointermove', 1, ...numberOn(1, 0));
    expect([grey(), target.querySelectorAll('[data-next]').length]).toEqual(['1', 0]);
    expect(target.querySelector('.page.number')).not.toBe(null);
    await fire('pointermove', 1, ...numberOn(1, 1));
    // One that is printed is only marked.
    expect([grey(), !!target.querySelector('[data-number-pointed]')]).toEqual([undefined, true]);
    await fire('pointermove', 1, 100, 61);
    expect(target.querySelector('[data-number-pointed]')).toBe(null);
    await press(1, ...numberOn(1, 2));
    expect(input()?.value).toBe('3');
    await type('7');
    expect(lines(project)).toEqual(['1', '2', '7!', '8']);
  });

  it('leaves to the margin what is done there: a box taken with Shift, a frame drawn from it, the page', async () => {
    const { fire, press, numberOn, target, input, taken, over, settled } = await setUp([L], [POEM]);
    await press(1, ...numberOn(1, 1), { shiftKey: true });
    expect(input()).toBe(null);
    // From the room of one that is not printed a frame is drawn, as from beside it.
    const [x, y] = numberOn(1, 0);
    await fire('pointerdown', 1, x, y);
    window.dispatchEvent(new MouseEvent('pointermove', over(1, x + 60, y + 30)));
    await settled();
    expect([!!target.querySelector('[data-round]'), numberDrag.now]).toEqual([true, null]);
    window.dispatchEvent(new MouseEvent('pointerup', over(1, x + 60, y + 30)));
    await settled(1);
    await press(1, 10, y);
    expect([input(), taken()]).toEqual([null, 'Page 1']);
  });

  it('has the menu that it has in the text, that of all lines that are selected where it is among them', async () => {
    const all = await setUp([L], [POEM]);
    const { fire, numberOn, menu, choose, project, target, press } = all;
    await fire('contextmenu', 1, ...numberOn(1, 1));
    expect(menu()).toContain('+Numbered');
    expect(menu()).toContain('+Shown');
    expect(menu().at(-1)).toBe('Settings…');
    await choose('Numbered');
    expect(lines(project)).toEqual(['1', '-', '2', '3']);
    project.undo();
    // The second and the third line are selected.
    await press(1, 60, 61);
    await press(1, 60, 61);
    const view = viewsByDom.get(target.querySelector('.ProseMirror')!)!;
    const from = 1 + 'Sing, goddess '.length;
    view.dispatch(
      view.state.tr.setSelection(TextSelection.create(view.state.doc, from + 2, from + 12)),
    );
    await all.settled(20);
    await fire('contextmenu', 1, ...numberOn(1, 1));
    await choose('Numbered');
    expect(lines(project)).toEqual(['1', '-', '-', '2']);
  });

  it('is dragged to another line, by the lines that the page tells of', async () => {
    const { fire, numberOn, project, over, settled, scale, page } = await setUp([L], [POEM]);
    const [x, y] = numberOn(1, 1);
    const to = async (type: string, down: number) => {
      window.dispatchEvent(new MouseEvent(type, over(1, x, down)));
      await settled(20);
    };
    await fire('pointerdown', 1, x, y);
    await to('pointermove', y + 7);
    expect(numberDrag.now).toMatchObject({ label: '2', on: null });
    await to('pointermove', y + 30);
    const [, top] = numberOn(1, 3);
    const on = numberDrag.now!.on!;
    const middle = on.rect.top + on.rect.height / 2 - parseFloat(page(1).style.top);
    expect(middle).toBeCloseTo(top * scale(), 0);
    expect(on.line.right - on.line.left).toBeGreaterThan(on.rect.width);
    await to('pointerup', y + 30);
    expect(numberDrag.now).toBe(null);
    // What it passed has no number, and the count goes on from where it is.
    expect(lines(project)).toEqual(['1', '-', '-', '2']);
  });
});

/** Words that fill lines of the page: each of them has one long word and one short. */
const prose = (count: number) =>
  paragraph([words(Array.from({ length: count }, () => 'aaaaaaaaaaaa bbbbb').join(' '))]);

describe('a number of the lines of the page', () => {
  const said = (project: Awaited<ReturnType<typeof setUp>>['project'], id: string) =>
    project
      .blocksOf(id)
      .flatMap((b) => (b.kind === 'paragraph' ? b.content : []))
      .flatMap((i) => (i.kind === 'place' ? [i.said] : []));
  const printed = () =>
    core.is!.maps.map((map) =>
      map.boxes.flatMap((box) =>
        box.things.flatMap(({ numbers = [] }) => numbers.map((one) => one.printed ?? '-')),
      ),
    );

  it('is typed at the word that its line begins with, and is of the line where that falls', async () => {
    const { press, numberOn, input, type, project, ids } = await setUp([P], [prose(3)]);
    expect(printed()).toEqual([['1', '2', '3']]);
    await press(1, ...numberOn(1, 1, 'P'));
    expect(input()?.value).toBe('2');
    await type('30');
    expect(said(project, ids[0])).toEqual([{ number: '30' }]);
    expect(printed()).toEqual([['1', '30', '31']]);
    // It is found there again.
    await press(1, ...numberOn(1, 1, 'P'));
    await type('');
    expect([said(project, ids[0]), printed()]).toEqual([[], [['1', '2', '3']]]);
  });

  it('is dragged over to another page, where the lines between are read for it', async () => {
    const { fire, numberOn, project, ids, settled, over } = await setUp([P], [prose(12)]);
    // Eight lines: the name and five of them on the first page.
    expect(printed().map((all) => all.length)).toEqual([5, 6, 1]);
    const [x, y] = numberOn(1, 3, 'P');
    await fire('pointerdown', 1, x, y);
    const [, second] = numberOn(2, 1, 'P');
    window.dispatchEvent(new MouseEvent('pointermove', over(1, x + 20, y + 12)));
    await settled();
    window.dispatchEvent(new MouseEvent('pointermove', over(2, x + 20, second)));
    await settled();
    expect(numberDrag.now).toMatchObject({ label: '4', on: { to: { number: { label: '7' } } } });
    window.dispatchEvent(new MouseEvent('pointerup', over(2, x + 20, second)));
    await settled();
    expect(printed()[0]).toEqual(['1', '2', '3', '-', '-']);
    expect(printed()[1].slice(0, 3)).toEqual(['-', '4', '5']);
    project.undo();
    expect(said(project, ids[0])).toEqual([]);
  });
});

describe('a number at a place', () => {
  it('is dragged to a letter of the text, or beside it to where a line begins', async () => {
    const said = [{ kind: 'place', numbering: 'V' }] as const;
    const text = paragraph([...said, words('In the beginning was the word')]);
    const { fire, numberOn, project, ids, over, settled } = await setUp([V], [text]);
    const places = () => shown(project, ids[0]).map(({ spot }) => spot.at);
    const drag = async (x: number, y: number) => {
      await fire('pointerdown', 1, ...numberOn(1, 0, 'V'));
      for (const type of ['pointermove', 'pointerup']) {
        window.dispatchEvent(new MouseEvent(type, over(1, x, y)));
        await settled();
      }
    };
    expect(places()).toEqual([0]);
    // The third word of the first line, which begins with the number: after sixteen letters; and what follows it moves up.
    await drag(50 + 8 * 5 + 1, 61);
    expect(places()).toEqual([7]);
    // In the margin beside the second line.
    await drag(20, 75);
    const line = core.is!.maps[0].boxes[0].things[1].lines![1];
    expect(places()).toEqual([line.words[0][2]]);
    project.undo();
    expect(places()).toEqual([7]);
  });
});

describe('Place numbers on the pages', () => {
  it('puts the next number at the letter that is pressed, and what is typed then takes its place', async () => {
    const all = await setUp([V], [paragraph([words('In the beginning was')])]);
    const { press, project, ids, page } = all;
    const places = () => shown(project, ids[0]).map(({ spot, label }) => [spot.at, label]);
    putting.begin(project, PROJECT, { of: V, at: PROJECT, off: false });
    // On the second letter of the second word: at that letter; and on the space before the third, at that.
    await press(1, 50 + 4 * 5 + 2, 61);
    expect(places()).toEqual([[4, '1']]);
    const key = (name: string) =>
      page(1).dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
      );
    key('1');
    key('6');
    await all.settled();
    expect(places()).toEqual([[4, '16']]);
    await press(1, 50 + 7 * 5 + 2, 61);
    expect(places()).toEqual([
      [4, '16'],
      [8, '17'],
    ]);
    expect(core.is!.maps[0].boxes[0].things[1].numbers).toHaveLength(2);
    key('Escape');
    expect(putting.on).toBe(null);
    // It is a press as any other then.
    await press(1, 52, 61);
    expect(places()).toHaveLength(2);
  });
});

describe('a text that was changed since the pages were made', () => {
  it('has its number pressed once they are made anew, where that is said at the line as it is now', async () => {
    const { press, numberOn, input, project, ids, type } = await setUp([L], [POEM]);
    const { made } = core;
    project.transact(() => {
      const text = project.fragment(ids[0], 'body')!.get(0) as { get(n: number): unknown };
      (text.get(0) as { insert(at: number, words: string): void }).insert(0, 'O ');
    });
    await press(1, ...numberOn(1, 1));
    expect([input()?.value, core.made]).toEqual(['2', made + 1]);
    await type('45');
    expect(lines(project)).toEqual(['1', '45!', '46', '47']);
  });
});

describe('what was changed by hand', () => {
  it('is marked with a thin line, with the signs of formatting', async () => {
    const { project, ids, target, settled } = await setUp([L], [POEM]);
    const marked = () => target.querySelectorAll('[data-number-set]').length;
    expect(marked()).toBe(0);
    const spot = { element: ids[0], steps: [{ block: 0 }], at: 14 };
    project.sayNumber(spot, L, { number: '9' });
    await settled(20);
    expect(marked()).toBe(1);
    panes.marks = false;
    flushSync();
    expect(marked()).toBe(0);
  });

  it('asks nothing of the pages where the document has no numbering', async () => {
    const { settled } = await setUp([], [POEM]);
    await settled(500);
    // But the one page that is read, by which it is kept in view.
    expect([...new globalThis.Set(core.maps.flat())]).toEqual([1]);
  });
});

describe('the menu of a text on the pages', () => {
  it('has the numberings of the paragraph, the numbers of its line, and what is put there', async () => {
    const { press, fire, menu, choose, project } = await setUp([L, P], [POEM]);
    // The first click takes the box, and the second puts the cursor there.
    await press(1, 60, 61);
    await press(1, 60, 61);
    await fire('contextmenu', 1, 60, 61);
    const all = menu();
    expect(all).toContain('Numbering/+Lines');
    expect(all).toContain('Numbering/+Lines on the page');
    expect(all.filter((name) => /^(Insert number|Place numbers|Annotation…)$/.test(name))).toEqual([
      ...['Insert number', 'Place numbers', 'Annotation…'],
    ]);
    // The lines that the writer broke and those of the page are of one number each.
    expect(all).toContain('These numbers/Lines/+Numbered');
    expect(all).toContain('These numbers/Lines on the page/+Numbered');
    await choose('Lines', 'Numbering');
    expect(lines(project)).toEqual([]);
  });

  it('has a line of a kind that is not counted be given a number, also of the lines of the page', async () => {
    const speaker = paragraph([words('Nurse')], 'speaker');
    const kinds = { speaker: false };
    const { press, fire, menu, choose, project, ids } = await setUp(
      [
        { ...L, kinds },
        { ...P, kinds },
      ],
      [speaker, POEM],
    );
    await press(1, 60, 61);
    await press(1, 60, 61);
    await fire('contextmenu', 1, 60, 61);
    expect(menu().filter((name) => name.endsWith('Numbered'))).toEqual([
      ...['These numbers/Lines/Numbered', 'These numbers/Lines on the page/Numbered'],
    ]);
    await choose('Numbered', 'Lines');
    expect(lines(project)).toEqual(['1!', '2', '3', '4', '5']);
    await fire('contextmenu', 1, 60, 61);
    await choose('Numbered', 'Lines on the page');
    const spot = { element: ids[0], steps: [{ block: 0 }], at: 1 };
    expect(project.numberSaid(spot, P)).toEqual({ counted: true });
  });
});
