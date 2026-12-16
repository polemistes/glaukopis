import { afterEach, describe, expect, it, vi } from 'vitest';

// The fields are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { all, clear, key, leave, named, one, open, press, say, settled, show, stubBrowser, write } =
  await import('./testing');
const { menuState } = await import('$lib/ui/menu.svelte');
const { borderSides, tableLines } = await import('./sides');
const { default: DashField } = await import('./DashField.svelte');
const { default: DesignsField } = await import('./DesignsField.svelte');
const { default: DivisionsField } = await import('./DivisionsField.svelte');
const { default: ShapeField } = await import('./ShapeField.svelte');
const { default: SidesField } = await import('./SidesField.svelte');
const { default: SignField } = await import('./SignField.svelte');
const { default: TabsField } = await import('./TabsField.svelte');
const { default: WidthsField } = await import('./WidthsField.svelte');
stubBrowser();
afterEach(() => {
  clear();
  menuState.close();
});

const pressed = () =>
  all('[aria-pressed="true"]').map((el) => el.getAttribute('aria-label') ?? el.textContent!.trim());

describe('the sides of a border', () => {
  const side = (said: string) => one(`[data-side="${said}"]`);

  it('are all there where nothing is said, and said so again', () => {
    const { told } = show(SidesField, { value: '', of: borderSides(), emptyIsAll: true });
    expect(pressed()).toEqual(['Top', 'Bottom', 'Left', 'Right']);
    press(side('top'));
    press(side('end'));
    press(side('end'));
    press(side('top'));
    expect(told).toEqual(['bottom start end', 'bottom start', 'bottom start end', '']);
  });

  it('are never none, which would say all', () => {
    const { told } = show(SidesField, { value: 'top', of: borderSides(), emptyIsAll: true });
    expect(side('top').getAttribute('aria-disabled')).toBe('true');
    press(side('top'));
    expect(told).toEqual([]);
    expect(pressed()).toEqual(['Top']);
  });

  it('are none where that can be, as of the lines of a table', () => {
    const { told } = show(SidesField, { value: 'head', of: tableLines() });
    press(side('rows'));
    press(side('head'));
    press(side('rows'));
    expect(told).toEqual(['head rows', 'rows', '']);
  });
});

describe('the strokes of a line', () => {
  it('are offered by how thick it is, or written', async () => {
    const { told } = show(DashField, { value: [], width: 1 });
    await open();
    expect(pressed()).toEqual(['Whole']);
    press(one('[data-dash="dotted"]'));
    say(named('Strokes and gaps'), '4 1,5 1');
    say(named('Strokes and gaps'), '');
    expect(told).toEqual([[1, 2], [4, 1.5, 1], []]);
    say(named('Strokes and gaps'), 'x');
    say(named('Strokes and gaps'), '0 0');
    expect(named('Strokes and gaps').getAttribute('aria-invalid')).toBe('true');
    expect(told).toHaveLength(3);
  });

  it('of other lengths are called its own', () => {
    show(DashField, { value: [4, 1, 1, 1] });
    expect(one('.face').textContent).toContain('Own');
  });
});

describe('tabs', () => {
  const tabs = [
    { at: 72, align: 'start', fill: '', past: false },
    { at: 0, align: 'end', fill: '.', past: true },
  ];

  it('are told by where they are, the last where the line ends', () => {
    show(TabsField, { value: tabs });
    expect(all<HTMLInputElement>('[aria-label="Position"]').map((el) => el.value)).toEqual([
      '25.4 mm',
      'Line end',
    ]);
  });

  it('are changed each by itself', () => {
    const { told } = show(TabsField, { value: tabs.slice(1), unit: 'pt' });
    say(named('Position'), '100');
    press(named('Centred at the tab'));
    say(named('Fill'), ' – ');
    press(one<HTMLInputElement>('input[type="checkbox"]'));
    say(named('Position'), 'line end');
    expect(told).toEqual([
      [{ at: 100, align: 'end', fill: '.', past: true }],
      [{ at: 100, align: 'middle', fill: '.', past: true }],
      [{ at: 100, align: 'middle', fill: '–', past: true }],
      [{ at: 100, align: 'middle', fill: '–', past: false }],
      [{ at: 0, align: 'middle', fill: '–', past: false }],
    ]);
    say(named('Position'), '-4');
    expect(named('Position').getAttribute('aria-invalid')).toBe('true');
  });

  it('are added in their order, and taken away', () => {
    const { told } = show(TabsField, { value: tabs });
    press(one('[data-add]'));
    press(named('Remove the tab'));
    const at = told.map((of) => (of as { at: number }[]).map((tab) => Math.round(tab.at)));
    expect(at).toEqual([
      [72, 100, 0],
      [100, 0],
    ]);
  });
});

describe('a sign', () => {
  it('is shown with the words of the document, and what is typed is kept as it was typed', async () => {
    const { told } = show(SignField, {
      value: '@chapter I',
      words: { chapter: 'Chapter' },
      none: 'None',
    });
    expect(one('.face .sign').textContent).toBe('Chapter I');
    await open();
    expect(pressed()).toEqual(['Chapter I']);
    say(named('Own'), 'Chapter 1:');
    press(one('[data-sign="a)"]'));
    expect(all('.popover')).toEqual([]);
    await open();
    press(one('[data-sign=""]'));
    // A word of the document typed is never read back to its name.
    expect(told).toEqual(['Chapter 1:', 'a)', '']);
    expect(one('.face .sign').textContent).toBe('None');
  });

  it('is never none where there is no word for that', async () => {
    const { told } = show(SignField, { value: '•', offered: ['•', '–'] });
    await open();
    expect(all('[data-sign]')).toHaveLength(2);
    say(named('Own'), ' ');
    expect(named('Own').getAttribute('aria-invalid')).toBe('true');
    expect(told).toEqual([]);
  });
});

describe('the widths of columns', () => {
  const parts = () => all<HTMLInputElement>('.column input').map((el) => el.value);

  it('are parts of each other, and nothing where they are alike', () => {
    const { told } = show(WidthsField, { value: [], count: 3 });
    expect(parts()).toEqual(['1', '1', '1']);
    say(named('Column 2'), '2,5');
    press(named('Equal widths'));
    say(named('Column 1'), '2');
    say(named('Column 1'), '1');
    expect(told).toEqual([[1, 2.5, 1], [], [2, 1, 1], []]);
    say(named('Column 1'), '0');
    expect(named('Column 1').getAttribute('aria-invalid')).toBe('true');
  });

  it('are as many as there are columns, whatever was said', () => {
    show(WidthsField, { value: [2, 1, 4], count: 2 });
    expect(parts()).toEqual(['2', '1']);
    clear();
    show(WidthsField, { value: [2], count: 2 });
    expect(parts()).toEqual(['2', '1']);
  });
});

describe('a shape', () => {
  it('is one of a few, gone through by the arrows', () => {
    const { told } = show(ShapeField, { value: 'square' });
    const checked = () => one('[aria-checked="true"]');
    checked().focus();
    key('ArrowRight');
    expect(document.activeElement).toBe(checked());
    press(named('Triangle'));
    key('ArrowLeft', checked());
    expect(told).toEqual([
      'round',
      {
        points: [
          [0.5, 0],
          [1, 1],
          [0, 1],
        ],
      },
      {
        points: [
          [0.5, 0],
          [1, 0.5],
          [0.5, 1],
          [0, 0.5],
        ],
      },
    ]);
    press(checked());
    expect(told).toHaveLength(3);
  });

  it('of other points is its own', () => {
    show(ShapeField, {
      value: {
        points: [
          [0, 0],
          [1, 0.5],
          [0, 1],
        ],
      },
    });
    expect(one('[aria-checked="true"]').getAttribute('aria-label')).toBe('Own shape');
    expect(one('[aria-checked="true"] polygon').getAttribute('points')).toBe('0,0 1,0.5 0,1');
  });
});

describe('the divisions of a document', () => {
  const names = [
    { name: 'part', label: 'Part' },
    { name: 'chapter', label: 'Chapter' },
    { name: 'section', label: 'Section' },
  ];
  const value = [{ name: 'part', said: true }, 'chapter'];
  const menu = () =>
    (menuState.current?.items ?? []).flatMap((item) => ('action' in item ? [item] : []));

  it('say in a few words what is said of them, and more when they are opened', () => {
    const { told } = show(DivisionsField, { value, names });
    expect(all('.called').map((el) => el.textContent)).toEqual(['Part', 'Chapter']);
    expect(all('.says').map((el) => el.textContent!.trim())).toEqual(['where chosen', '']);
    press(one('[data-division="chapter"] .name'));
    press(one('[data-says="through"]'));
    press(one('[data-says="through"]'));
    expect(told).toEqual([
      [
        { name: 'part', said: true },
        { name: 'chapter', through: true },
      ],
      [{ name: 'part', said: true }, 'chapter'],
    ]);
  });

  it('are moved and taken away', () => {
    const { told } = show(DivisionsField, { value, names });
    expect(named<HTMLButtonElement>('Move Part outwards').disabled).toBe(true);
    press(named('Move Part inwards'));
    press(named('Remove Chapter'));
    expect(told).toEqual([
      ['chapter', { name: 'part', said: true }],
      [{ name: 'part', said: true }],
    ]);
  });

  it('are added from those there are, or with a name of the writer’s', async () => {
    const { told } = show(DivisionsField, { value, names });
    press(one('[data-add]'));
    expect(menu().map((item) => item.label)).toEqual(['Section', 'A name of your own…']);
    menu()[1].action();
    await settled();
    say(named('Name'), 'Chapter');
    expect(named('Name').getAttribute('aria-invalid')).toBe('true');
    say(named('Name'), 'Canto');
    expect(told).toEqual([[...value, 'Canto']]);
    // A part that there is, is that part, however it is written.
    press(one('[data-add]'));
    menu()[1].action();
    await settled();
    say(named('Name'), 'section');
    expect(told[1]).toEqual([...value, 'Canto', 'section']);
    press(one('[data-add]'));
    await settled();
    write(named('Name'), 'Stanza');
    key('Escape');
    leave(one('[data-add]'));
    expect(told).toHaveLength(2);
  });
});

describe('the designs of the pages that follow', () => {
  const designs = [
    { name: 'text', label: 'Text' },
    { name: 'quiet', label: 'Quiet' },
  ];

  it('are one for each page, the last for all the rest', () => {
    const { told } = show(DesignsField, { value: ['quiet', 'text'], designs });
    expect(all('.designs .name').map((el) => el.textContent)).toEqual(['Page 2', 'From page 3']);
    const select = one<HTMLSelectElement>('select');
    select.value = 'text';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    press(one('[data-add]'));
    press(named('Remove Page 2'));
    expect(told).toEqual([
      ['text', 'text'],
      ['text', 'text', 'text'],
      ['text', 'text'],
    ]);
  });

  it('may be none', () => {
    const { told } = show(DesignsField, { value: [], designs });
    press(one('[data-add]'));
    press(named('Remove From page 2'));
    expect(told).toEqual([['text'], []]);
  });
});
