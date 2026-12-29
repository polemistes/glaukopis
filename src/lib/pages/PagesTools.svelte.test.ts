import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Trouble, Zoom } from '$lib/api/pages';
import type { FontTold } from '$lib/document/carrying-fonts';
import { remarksOf } from './remarks';

// The tools are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const { flushSync, mount, unmount } = await import('svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { settings } = await import('$lib/state/settings.svelte');
const { default: PagesTools } = await import('./PagesTools.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
  menuState.close();
});

/** The tools over pages that a test makes up. */
function setUp(
  said: {
    page?: number;
    labels?: string[];
    zoom?: Zoom;
    factor?: number;
    two?: boolean | null;
    trouble?: Trouble[];
    /** The fonts carried only as the writer says, and what is done when the writer says it. */
    told?: FontTold[];
    choose?: (family: string, carried: boolean) => void;
    /** What is done where a font is to be chosen for a script. */
    chooseFor?: (lacks: string, script: string, button: HTMLElement) => void;
    all?: boolean;
    kept?: boolean;
    levels?: boolean;
    panel?: boolean;
  } = {},
  props: {
    narrow?: boolean;
    tuck?: Partial<Record<'two' | 'steps' | 'keep' | 'levels' | 'add' | 'panel' | 'zoom', boolean>>;
    onwindow?: () => void;
  } = {},
) {
  const labels = said.labels ?? Array.from({ length: 340 }, (_, i) => String(i + 1));
  const view = {
    pageNow: () => said.page ?? 12,
    pageCount: () => labels.length,
    hasNone: () => false,
    labels: () => labels,
    zoomChosen: () => said.zoom ?? null,
    factor: () => said.factor ?? 1,
    twoShown: () => (said.two === undefined ? false : said.two),
    allShown: () => said.all ?? false,
    showAll: vi.fn(),
    choosingShown: () => false,
    levelsOpen: () => said.levels ?? false,
    showLevels: vi.fn(),
    panelShown: () => said.panel ?? false,
    showPanel: vi.fn(),
    remarks: () =>
      remarksOf(
        labels.map((label) => ({ stamp: 1, width: 1, height: 1, label })),
        said.trouble ?? [],
        said.told,
        said.choose,
        undefined,
        said.chooseFor,
      ),
    toPage: vi.fn(),
    zoomTo: vi.fn(),
    zoomBy: vi.fn(),
    setTwo: vi.fn(),
    focus: vi.fn(),
    spotInView: async () => null,
    adding: () => null,
    pagesToAdd: () => [],
    add: vi.fn(),
    keptShown: () => said.kept ?? false,
    setKept: vi.fn(),
  };
  const target = document.createElement('div');
  document.body.append(target);
  const tools = mount(PagesTools, { target, props: { view: view as never, ...props } });
  flushSync();
  done = () => {
    void unmount(tools);
    target.remove();
  };
  const find = <T extends HTMLElement>(what: string) => document.querySelector<T>(what);
  return {
    target,
    view,
    tools,
    find,
    field: find<HTMLInputElement>('[data-pages-go]')!,
    press(what: string) {
      find(what)!.click();
      flushSync();
    },
    /** The entries of the menu that is open, with a mark at those chosen. */
    menu: () =>
      (menuState.current?.items ?? []).flatMap((i) =>
        'action' in i ? [`${i.checked ? '* ' : ''}${i.label}`] : [],
      ),
  };
}

describe('the bar while the pages are shown', () => {
  it('says the page in view, as it is printed, and how many there are', () => {
    const { field, find } = setUp({ page: 3, labels: ['i', 'ii', 'iii', '1', '2'] });
    expect(field.value).toBe('iii');
    expect(find('[data-pages-count]')?.textContent).toBe('of 5');
  });

  it('goes to the page that is written, by the number that is printed on it, and gives the pages the keys', () => {
    const { field, view } = setUp({ page: 1, labels: ['i', 'ii', '1', '2', '3'] });
    const write = (said: string) => {
      field.focus();
      field.value = said;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      flushSync();
      field.form!.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
      flushSync();
    };
    write('2');
    expect(view.toPage).toHaveBeenLastCalledWith(4);
    expect(view.focus).toHaveBeenCalled();
    // What is no page goes nowhere, and the field says again where one is.
    write('seven');
    expect(view.toPage).toHaveBeenCalledTimes(1);
    expect(field.value).toBe('i');
  });

  it('has the sizes in a menu, with the one that is shown marked', () => {
    const { press, menu, view } = setUp();
    press('[data-pages-zoom]');
    expect(menu()).toEqual([
      'All pages',
      'Fit the width',
      'Whole page',
      '50 %',
      '75 %',
      '* 100 %',
      '125 %',
      '150 %',
      '200 %',
    ]);
    const whole = menuState.current!.items.find((i) => 'label' in i && i.label === 'Whole page')!;
    if ('action' in whole) whole.action();
    expect(view.zoomTo).toHaveBeenCalledWith('page');
    press('[data-pages-larger]');
    press('[data-pages-smaller]');
    expect(view.zoomBy.mock.calls).toEqual([[1], [-1]]);
  });

  it('shows all pages from the menu of the zoom, which says so while they are shown', () => {
    const shown = setUp();
    shown.press('[data-pages-zoom]');
    const all = menuState.current!.items[0];
    if ('action' in all) all.action();
    expect(shown.view.showAll).toHaveBeenCalledWith(true);
    done();
    menuState.close();
    const { press, menu, find } = setUp({ all: true });
    expect(find('[data-pages-zoom]')?.textContent).toContain('All pages');
    press('[data-pages-zoom]');
    expect(menu().filter((i) => i.startsWith('*'))).toEqual(['* All pages']);
  });

  it('says that pages are fitted where there is no room for them as on paper', () => {
    const { press, menu, find } = setUp({ factor: 0.62 });
    expect(find('[data-pages-zoom]')?.textContent).toContain('62 %');
    press('[data-pages-zoom]');
    expect(menu().filter((i) => i.startsWith('*'))).toEqual(['* Fit the width']);
  });

  it('chooses one page or two, and offers no choice where no page faces another', () => {
    const { press, view, find } = setUp({ two: true });
    expect(find('[data-pages-two]')?.getAttribute('aria-pressed')).toBe('true');
    press('[data-pages-one]');
    expect(view.setTwo).toHaveBeenCalledWith(false);
    done();
    setUp({ two: null });
    expect(find('[data-pages-one]')).toBeNull();
  });

  it('shows the borders of all boxes, as a setting of this computer', () => {
    settings.value.pagesBorders = false;
    const { press, find } = setUp({});
    expect(find('[data-pages-borders]')?.getAttribute('aria-pressed')).toBe('false');
    press('[data-pages-borders]');
    expect(settings.value.pagesBorders).toBe(true);
    flushSync();
    expect(find('[data-pages-borders]')?.getAttribute('aria-pressed')).toBe('true');
    settings.value.pagesBorders = false;
  });

  it('gives what it has no room for to the menu More', () => {
    const { tools, find, view } = setUp({ two: true }, { tuck: { two: true, steps: true } });
    expect(find('[data-pages-one]')).toBeNull();
    expect(find('[data-pages-larger]')).toBeNull();
    const items = tools.tuckedItems('before');
    expect(items.map((i) => ('label' in i ? i.label : ''))).toEqual([
      'Zoom in',
      'Zoom out',
      'One page',
      'Two pages',
      'Show the borders of all boxes',
    ]);
    const one = items[2];
    if ('action' in one) one.action();
    expect(view.setTwo).toHaveBeenCalledWith(false);
    expect(setUp({}, { narrow: true }).target.querySelector('[data-pages-count]')).toBeNull();
  });

  it('takes the pages out into a window of their own, from the bar or from More, and not where they are in one', () => {
    const onwindow = vi.fn();
    setUp({}, { onwindow }).press('[data-pages-window]');
    expect(onwindow).toHaveBeenCalledTimes(1);
    done();
    const { tools, find } = setUp({}, { onwindow, tuck: { two: true } });
    expect(find('[data-pages-window]')).toBeNull();
    const item = tools.tuckedItems('before').at(-1)!;
    expect('label' in item && item.label).toBe('Open in new window');
    if ('action' in item) item.action();
    expect(onwindow).toHaveBeenCalledTimes(2);
    done();
    expect(setUp().find('[data-pages-window]')).toBeNull();
  });

  it('tells what there is to know of the pages, in their order, and goes to the page that is pressed', () => {
    const { find, press, view } = setUp({
      trouble: [
        { kind: 'said', words: 'A font is not installed.' },
        { kind: 'over', page: 30, box: 'margin' },
        { kind: 'work', id: 'a' },
        { kind: 'picture', page: 4, name: 'map.png', place: { element: null, steps: [] } },
        { kind: 'work', id: 'b' },
      ],
    });
    expect(find('[data-pages-trouble]')?.textContent?.trim()).toBe('4');
    press('[data-pages-trouble]');
    const told = [...document.querySelectorAll('[data-pages-told] > *')];
    expect(told.map((x) => x.textContent)).toEqual([
      'Page 4: the image “map.png” is not there',
      'Page 30: more than there is room for in “margin”',
      '2 works cited were not found, neither among your references nor in the document.',
      'A font is not installed.',
    ]);
    (told[1] as HTMLElement).click();
    flushSync();
    expect(view.toPage).toHaveBeenCalledWith(30);
    expect(find('[data-pages-told]')).toBeNull();
  });

  it('calls a full box by what it contains, and never by the name that the program gave it', () => {
    const labels = [{ stamp: 1, width: 1, height: 1, label: '1' }];
    const over = (box: string, contains?: string) => ({
      kind: 'over' as const,
      page: 1,
      box,
      ...(contains ? { contains } : {}),
      lines: 1,
      others: 0,
      wide: false,
    });
    const all = [over('b1a2B3c4d', 'x'), over('b1a2B3c4d'), over('backcover')];
    const named = (id: string) => (id === 'x' ? 'The bear' : '');
    expect(remarksOf(labels, all, [], undefined, named).map((one) => one.words)).toEqual([
      'Page 1: more than there is room for in “The bear”',
      'Page 1: more than there is room for in a box',
      'Page 1: more than there is room for in “backcover”',
    ]);
  });

  it('tells which fonts are not there, or have not all letters, and what is used instead', () => {
    const { press } = setUp({
      trouble: [
        { kind: 'work', id: 'a' },
        { kind: 'font', family: 'Brill', instead: 'Libertinus Serif' },
        {
          kind: 'letters',
          family: 'Courier Prime',
          letters: 'λש',
          set_in: ['Cardo', 'SBL Hebrew'],
        },
        { kind: 'letters', family: 'Garamond', letters: 'αβγδεζηθικλμν', set_in: ['Cardo'] },
      ],
    });
    press('[data-pages-trouble]');
    const told = [...document.querySelectorAll('[data-pages-told] > *')];
    expect(told.map((x) => x.textContent)).toEqual([
      'The font “Brill” is not there: Libertinus Serif is used instead',
      '“Courier Prime” does not have λ ש: they are set in Cardo and SBL Hebrew',
      '“Garamond” does not have α β γ δ ε ζ η θ ι κ λ μ …: they are set in Cardo',
      '1 work cited was not found, neither among your references nor in the document.',
    ]);
  });

  it('has a font chosen for each script that letters are lacking of, by the name of that', () => {
    const chooseFor = vi.fn();
    const letters = { kind: 'letters' as const, set_in: ['Cardo'] };
    const { press } = setUp({
      trouble: [
        { ...letters, family: 'Brill', letters: 'λש★', scripts: ['Grek', 'Hebr'] },
        { ...letters, family: 'Garamond', letters: '★' },
      ],
      chooseFor,
    });
    press('[data-pages-trouble]');
    const choices = [...document.querySelectorAll('[data-pages-told] > *')].map((line) =>
      [...line.querySelectorAll('button')].map((button) => button.textContent!.trim()),
    );
    expect(choices).toEqual([['Font for Greek', 'Font for Hebrew'], []]);
    press('[data-pages-choices] button');
    expect(chooseFor).toHaveBeenCalledWith(
      'Brill',
      'Grek',
      document.querySelector('[data-pages-choices] button'),
    );
  });

  it('tells of the fonts that are kept in the document only as the writer says, which it can say there', () => {
    const choose = vi.fn();
    const font = (family: string, said: Partial<FontTold>): FontTold => ({
      family,
      restricted: false,
      size: 70_000,
      large: false,
      chosen: undefined,
      ...said,
    });
    const { press } = setUp({
      told: [
        font('Minion', { restricted: true }),
        font('Brill', { restricted: true, chosen: true }),
        font('Noto Serif CJK', { size: 84 << 20, large: true }),
        font('Gentium', { size: 3 << 20, server: { host: 'example.org', most: 1 << 20 } }),
        font('Junicode', { chosen: false }),
      ],
      choose,
    });
    press('[data-pages-trouble]');
    const lines = [...document.querySelectorAll('[data-pages-told] > *')].map((line) => [
      line.querySelector('p')?.textContent ?? line.textContent,
      [...line.querySelectorAll('button')].map((button) => button.textContent),
    ]);
    expect(lines).toEqual([
      [
        'The maker of “Minion” has marked it as not to be handed on. Kept in this document, its file goes to everyone who is given the document; you may have leave for that.',
        ['Keep it', 'Leave it out'],
      ],
      [
        'The maker of “Brill” has marked it as not to be handed on: it is kept in this document, as you said',
        ['Leave it out'],
      ],
      [
        '“Noto Serif CJK” is 84 MB: kept in this document, it makes the document that much larger',
        ['Leave it out'],
      ],
      [
        '“Gentium” is 3 MB, and example.org takes no file larger than 1 MB: the others do not get it',
        ['Leave it out'],
      ],
      [
        '“Junicode” is not kept in this document: where it is not installed, another is used',
        ['Keep it'],
      ],
    ]);
    press('[data-pages-choices] button');
    expect(choose).toHaveBeenCalledWith('Minion', true);
  });

  it('has no sign where there is nothing to know', () => {
    expect(setUp().find('[data-pages-trouble]')).toBeNull();
  });

  it('puts Levels, Add, the panel and the size into More, in the narrowest room', () => {
    const { tools, target, view } = setUp(
      { levels: true },
      { tuck: { levels: true, add: true, panel: true, zoom: true } },
    );
    for (const gone of ['levels', 'add', 'panel', 'zoom'])
      expect(target.querySelector(`[data-pages-${gone}]`)).toBeNull();
    const names = (items: { label?: string }[]) => items.map((i) => i.label);
    expect(names(tools.tuckedItems('before') as never)).toEqual(['Zoom']);
    const after = tools.tuckedItems('after');
    expect(names(after as never)).toEqual(['Levels', 'Add', 'Actions and settings']);
    const [levels, add, panel] = after;
    expect(levels).toMatchObject({ checked: true });
    if (!('items' in add) || !('action' in panel)) throw new Error('no menu, or nothing to do');
    expect(names(add.items as never)).toContain('Text box');
    panel.action();
    expect(view.showPanel).toHaveBeenCalledWith(true);
  });

  it('keeps the pages by a switch, and lets them flow again', () => {
    // Found in its own bar: another test may have left one in the document.
    const switchOf = ({ target }: { target: HTMLElement }) =>
      target.querySelector<HTMLElement>('[data-pages-keep]')!;
    const off = setUp();
    expect([switchOf(off).getAttribute('aria-checked'), switchOf(off).textContent?.trim()]).toEqual(
      ['false', 'Keep page breaks'],
    );
    switchOf(off).click();
    expect(off.view.setKept).toHaveBeenCalledWith(true);
    done();
    const on = setUp({ kept: true }, { narrow: true });
    expect(switchOf(on).getAttribute('aria-checked')).toBe('true');
    // Where the bar is narrow, the switch is said by its sign alone.
    expect(switchOf(on).textContent?.trim()).toBe('');
    switchOf(on).click();
    expect(on.view.setKept).toHaveBeenCalledWith(false);
    done();
    const { tools, view, target } = setUp({ kept: true }, { tuck: { keep: true } });
    expect(target.querySelector('[data-pages-keep]')).toBeNull();
    const [item] = tools.tuckedItems('after');
    if (!('action' in item)) throw new Error('nothing in More');
    expect([item.label, item.checked]).toEqual(['Keep page breaks', true]);
    item.action();
    expect(view.setKept).toHaveBeenCalledWith(false);
  });

  it('shows what each level does beside the pages, and says so while it is shown', () => {
    const buttonOf = ({ target }: { target: HTMLElement }) =>
      target.querySelector<HTMLElement>('[data-pages-levels]')!;
    const off = setUp();
    expect(buttonOf(off).getAttribute('aria-pressed')).toBe('false');
    buttonOf(off).click();
    expect(off.view.showLevels).toHaveBeenCalledWith(true);
    done();
    const on = setUp({ levels: true });
    expect(buttonOf(on).getAttribute('aria-pressed')).toBe('true');
    buttonOf(on).click();
    expect(on.view.showLevels).toHaveBeenCalledWith(false);
  });

  it('shows the panel beside the pages, or closes it', () => {
    const buttonOf = ({ target }: { target: HTMLElement }) =>
      target.querySelector<HTMLElement>('[data-pages-panel]')!;
    const off = setUp();
    expect(buttonOf(off).dataset.pagesPanel).toBe('off');
    buttonOf(off).click();
    expect(off.view.showPanel).toHaveBeenCalledWith(true);
    done();
    const on = setUp({ panel: true });
    buttonOf(on).click();
    expect(on.view.showPanel).toHaveBeenCalledWith(false);
  });
});
