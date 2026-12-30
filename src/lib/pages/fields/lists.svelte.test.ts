import { afterEach, describe, expect, it, vi } from 'vitest';

// The fields are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { all, clear, key, named, one, open, press, say, show, stubBrowser } =
  await import('./testing');
const { menuState } = await import('$lib/ui/menu.svelte');
const { borderSides, tableLines } = await import('./sides');
const { default: DashField } = await import('./DashField.svelte');
const { default: DesignsField } = await import('./DesignsField.svelte');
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
    expect(pressed()).toEqual(['Solid']);
    press(one('[data-dash="dotted"]'));
    say(named('Dash pattern'), '4 1,5 1');
    say(named('Dash pattern'), '');
    expect(told).toEqual([[1, 2], [4, 1.5, 1], []]);
    say(named('Dash pattern'), 'x');
    say(named('Dash pattern'), '0 0');
    expect(named('Dash pattern').getAttribute('aria-invalid')).toBe('true');
    expect(told).toHaveLength(3);
  });

  it('of other lengths are called its own', () => {
    show(DashField, { value: [4, 1, 1, 1] });
    expect(one('.face').textContent).toContain('Custom');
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
    press(named('Centre'));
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
    say(named('Custom'), 'Chapter 1:');
    press(one('[data-sign="a)"]'));
    expect(all('.popover')).toEqual([]);
    await open();
    press(one('[data-sign=""]'));
    // A word of the document typed is never read back to its name.
    expect(told).toEqual(['Chapter 1:', 'a)', '']);
    expect(one('.face .sign').textContent).toBe('None');
  });

  it('that stands about words has its spaces, and the quotation mark of the language of the text', async () => {
    const { told } = show(SignField, {
      value: '@quotation-mark',
      words: { 'quotation-mark': '«' },
      offered: ['@quotation-mark', '– '],
      none: 'None',
      exact: true,
    });
    expect(one('.face .sign').textContent).toBe('«');
    await open();
    say(named('Custom'), '« ');
    say(named('Custom'), '–');
    press(one('[data-sign="– "]'));
    expect(told).toEqual(['« ', '–', '– ']);
  });

  it('is never none where there is no word for that', async () => {
    const { told } = show(SignField, { value: '•', offered: ['•', '–'] });
    await open();
    expect(all('[data-sign]')).toHaveLength(2);
    say(named('Custom'), ' ');
    expect(named('Custom').getAttribute('aria-invalid')).toBe('true');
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
  const drawn = (...all: [number, number][]) => ({
    runs: [{ points: all.map(([x, y]) => ({ x, y })) }],
  });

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
      drawn([0.5, 0], [1, 1], [0, 1]),
      drawn([0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]),
    ]);
    press(checked());
    expect(told).toHaveLength(3);
  });

  it('of other points is its own', () => {
    show(ShapeField, { value: drawn([0, 0], [1, 0.5], [0, 1]) });
    expect(one('[aria-checked="true"]').getAttribute('aria-label')).toBe('Own shape');
    expect(one('[aria-checked="true"] path').getAttribute('d')).toBe('M0 0L1 0.5L0 1L0 0Z');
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

  it('may have one that repeats with others after it, and one that a page has for itself', () => {
    const again = { design: 'text', repeats: 'one' };
    const { told } = show(DesignsField, { value: ['quiet', again, 'page-x'], designs });
    const names = all('.designs .name').map((el) => el.textContent);
    expect(names).toEqual(['Page 2', 'From page 3', 'After them']);
    const selects = all<HTMLSelectElement>('select');
    expect(selects.map((one) => one.selectedOptions[0].textContent!.trim())).toEqual([
      'Quiet',
      'Text',
      'Custom',
    ]);
    selects[1].value = 'quiet';
    selects[1].dispatchEvent(new Event('change', { bubbles: true }));
    expect(told).toEqual([['quiet', { design: 'quiet', repeats: 'one' }, 'page-x']]);
  });

  it('are called by the numbers of their pages where those are laid by hand', () => {
    const again = { design: 'text', repeats: 'one' };
    const value = ['page-a', again, 'page-b', 'page-c', 'quiet'];
    const numbers = { 'page-a': '2', 'page-b': '7', 'page-c': '8', text: '3' };
    show(DesignsField, { value, designs, numbers });
    const names = all('.designs .name').map((el) => el.textContent);
    expect(names).toEqual(['Page 2', 'From page 3', 'Page 7', 'Page 8', 'After them']);
  });

  it('are two where two repeat together, which may have the designs of pages before them', () => {
    const value = ['page-b', { design: 'page-a', repeats: 'two' }, 'page-b', 'text'];
    show(DesignsField, { value, designs, numbers: { 'page-a': '1', 'page-b': '2' } });
    const names = all('.designs .name').map((el) => el.textContent);
    expect(names).toEqual(['Page 2', 'From page 3', 'From page 4', 'After them']);
  });

  it('may be none', () => {
    const { told } = show(DesignsField, { value: [], designs });
    press(one('[data-add]'));
    press(named('Remove From page 2'));
    expect(told).toEqual([['text'], []]);
  });
});
