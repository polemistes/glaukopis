import { afterEach, describe, expect, it, vi } from 'vitest';

import type { FontHas } from '$lib/api/pages';

// The fields are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const COMPUTER = ['Zapf', ...Array.from({ length: 900 }, (_, i) => `Font ${i + 1}`), 'Alpha'];
const GLAUKOPIS = ['Libertinus Serif', 'Andika'];
const isForFormulas = (name: string) => ['Andika', 'Zapf'].includes(name);
vi.mock('$lib/api/documents', () => ({
  fontsList: vi.fn(async () => [
    ...GLAUKOPIS.map((name) => ({ name, whose: 'glaukopis', formulas: isForFormulas(name) })),
    ...COMPUTER.map((name) => ({ name, whose: 'computer', formulas: isForFormulas(name) })),
  ]),
}));
const has: Record<string, FontHas | null> = {};
vi.mock('$lib/api/pages', () => ({
  pagesFont: vi.fn(async (family: string) => {
    if (family === 'Broken') throw new Error('not told');
    return has[family] ?? null;
  }),
  fontsFile: vi.fn(async () => new ArrayBuffer(8)),
}));

const { all, clear, key, named, one, open, press, settled, show, stubBrowser, write } =
  await import('./testing');
const { fontsFile, pagesFont } = await import('$lib/api/pages');
const { menuState } = await import('$lib/ui/menu.svelte');
const { fontHas } = await import('./font-has.svelte');
const { default: FontField } = await import('$lib/ui/FontField.svelte');
const { default: FontsList } = await import('./FontsList.svelte');
const { default: FormsField } = await import('./FormsField.svelte');
const { default: WeightField } = await import('./WeightField.svelte');
stubBrowser();
// As high as the list is, so that what is in view is.
Object.defineProperty(HTMLElement.prototype, 'clientHeight', { value: 285, configurable: true });
afterEach(() => {
  clear();
  fontHas.forget();
  vi.mocked(pagesFont).mockClear();
  for (const family of Object.keys(has)) delete has[family];
});

const font = (said: Partial<FontHas>): FontHas => ({
  weights: [400, 700],
  widths: [1],
  italic: true,
  features: [],
  names: {},
  formulas: false,
  ...said,
});
const said = (el: HTMLElement) => el.textContent!.replace(/\s+/g, ' ').trim();
const rows = () => all('.font').map(said);
/** The same, with the headings they are under. */
const lines = () =>
  all('[data-fonts-of], .font').map((el) => ('fontsOf' in el.dataset ? `# ${said(el)}` : said(el)));
/** The row that the keyboard is on. */
const at = () => said(one(`#${CSS.escape(sought().getAttribute('aria-activedescendant')!)}`));
const sought = () => named('Find a font');

describe('a font', () => {
  const fonts = { text: 'Libertinus Serif', heading: 'Alpha' };

  it('is shown in its own letters, by the family that its name comes to', () => {
    show(FontField, { value: 'Alpha', named: '@heading', fonts });
    const family = one('.face .family');
    expect(family.textContent).toBe('Alpha');
    expect(family.style.fontFamily).toContain('Alpha');
  });

  it('is chosen among the document’s and the computer’s, of which few are drawn', async () => {
    const { told } = show(FontField, { value: 'Alpha', fonts, none: 'As the text' });
    await open();
    await settled();
    expect(lines().slice(0, 8)).toEqual([
      'As the text',
      'Libertinus Serif Text',
      'Alpha Headings',
      '# Glaukopis',
      'Andika',
      'Libertinus Serif',
      '# This computer',
      'Alpha',
    ]);
    expect(rows().length).toBeLessThan(60);
    press(all('.font')[2]);
    expect(told).toEqual(['@heading']);
    expect(all('.popover')).toEqual([]);
    await open();
    press(all('.font')[0]);
    expect(told).toEqual(['@heading', null]);
  });

  it('is found by a part of its name, and chosen by the keyboard', async () => {
    const { told } = show(FontField, { value: 'Alpha', fonts });
    await open();
    await settled();
    expect(document.activeElement).toBe(sought());
    write(sought(), '90 font');
    expect(rows().slice(0, 3)).toEqual(['Font 190', 'Font 290', 'Font 390']);
    expect(rows()).toHaveLength(10);
    expect(key('ArrowDown')).toBe(false);
    key('ArrowDown');
    key('ArrowUp');
    expect(at()).toBe('Font 290');
    expect(told).toEqual([]);
    key('Enter');
    expect(told).toEqual(['Font 290']);
    await settled();
    expect(document.activeElement).toBe(one('.face'));
  });

  it('is found by the name the document has it by, or not at all', async () => {
    const { told } = show(FontField, { value: 'Alpha', fonts });
    await open();
    await settled();
    write(sought(), 'headings');
    expect(rows()).toEqual(['Alpha Headings']);
    write(sought(), 'nowhere');
    expect(rows()).toEqual([]);
    expect(one('.fonts p').textContent).toBe('No such font');
    key('Enter');
    key('Escape');
    expect(told).toEqual([]);
    expect(all('.popover')).toEqual([]);
  });

  it('is one of those the document carries, each told once, and the headings are passed over by the keys', async () => {
    const carried = [
      { hash: 'a1', family: 'Font 7' },
      { hash: 'a2', family: 'Font 7' },
      { hash: 'b1', family: 'Brill' },
      { hash: 'c1', family: 'Andika' },
    ];
    const { told } = show(FontField, { value: 'Andika', carried });
    await open();
    await settled();
    expect(lines().slice(0, 8)).toEqual([
      '# Glaukopis',
      'Andika',
      'Libertinus Serif',
      '# This document',
      'Brill',
      'Font 7',
      '# This computer',
      'Alpha',
    ]);
    expect(at()).toBe('Andika');
    key('ArrowUp');
    expect(at()).toBe('Andika');
    key('ArrowDown');
    key('ArrowDown');
    expect(at()).toBe('Brill');
    key('ArrowUp');
    expect(at()).toBe('Libertinus Serif');
    write(sought(), 'font 7');
    expect(lines().slice(0, 3)).toEqual(['# This document', 'Font 7', '# This computer']);
    expect(at()).toBe('Font 7');
    key('Enter');
    expect(told).toEqual(['Font 7']);
  });

  it('is marked where it is not there, with what is used in its place', async () => {
    show(FontField, { value: 'Gone', instead: { gone: 'Libertinus Serif' } });
    await settled();
    const words = 'The font is not on this computer: Libertinus Serif is used instead';
    expect(one('.face [role="img"]').getAttribute('aria-label')).toBe(words);
    await open();
    expect(one('[data-font-gone]').textContent).toBe(words);
    expect(lines().slice(0, 2)).toEqual(['Gone', '# Glaukopis']);
    expect(at()).toBe('Gone');
    clear();
    // What the pages have in its place is not told where there are none.
    show(FontField, { value: 'Gone' });
    await settled();
    expect(one('.face [role="img"]').getAttribute('aria-label')).toBe(
      'The font is not on this computer',
    );
    clear();
    show(FontField, { value: 'alpha' });
    await settled();
    expect(all('.face [role="img"]')).toEqual([]);
  });

  it('has its letters brought where the web view does not know them, those in view and the one chosen', async () => {
    vi.stubGlobal(
      'FontFace',
      class {
        load = async () => this;
      },
    );
    Object.defineProperty(document, 'fonts', { value: { add: () => {} }, configurable: true });
    const asked = () => vi.mocked(fontsFile).mock.calls.map(([family]) => family);
    show(FontField, { value: 'Libertinus Serif' });
    await settled();
    expect(asked()).toEqual(['Libertinus Serif']);
    await open();
    await settled();
    expect(asked()).toEqual(['Libertinus Serif', 'Andika']);
    vi.unstubAllGlobals();
    stubBrowser();
  });

  it('is not told where it is the one there was', async () => {
    const { told } = show(FontField, { value: 'Alpha', named: '@heading', fonts });
    await open();
    await settled();
    key('Enter');
    expect(told).toEqual([]);
  });
});

describe('the fonts of a document', () => {
  it('are added with the font of the text', async () => {
    const said: unknown[][] = [];
    show(FontsList, {
      value: { text: 'Alpha', code: 'Mono' },
      own: [],
      onsay: (...args: unknown[]) => said.push(args),
    });
    press(one('[data-add]'));
    await settled();
    write(named('Name'), 'titles');
    key('Enter');
    expect(said).toEqual([['titles', 'Alpha']]);
  });

  it('have one for formulas, for which those made for them are offered and no others', async () => {
    has['Öland'] = font({ formulas: true });
    has.Brill = font({});
    const carried = ['Öland', 'Brill'].map((family) => ({ hash: family, family }));
    const said: unknown[][] = [];
    show(FontsList, {
      value: { formula: 'New Computer Modern Math', text: 'Alpha' },
      own: [],
      carried,
      onsay: (...args: unknown[]) => said.push(args),
    });
    await settled();
    press(all('.face')[0]);
    await settled();
    expect(lines()).toEqual([
      'New Computer Modern Math',
      '# Glaukopis',
      'Andika',
      '# This document',
      'Öland',
      '# This computer',
      'Zapf',
    ]);
    press(all('.font')[1]);
    expect(said).toEqual([['formula', 'Andika']]);
    press(all('.face')[1]);
    await settled();
    expect(rows()).toContain('Brill');
  });

  it('have each its own for single scripts right under it, by the names of these, and one for formulas has none', async () => {
    const said: unknown[][] = [];
    const scripts = vi.fn(async () => ({
      used: ['Cyrl', 'Grek', 'Latn'].map((script) => ({ script, letters: ['a'] })),
      all: ['Arab', 'Cyrl', 'Grek', 'Hebr', 'Latn', 'Thai'],
    }));
    const text = { family: 'Alpha', scripts: { Hebr: 'Font 1', Cyrl: 'Font 2' } };
    const value = { heading: 'Alpha', text, formula: 'Zapf' };
    const onsay = (...args: unknown[]) => said.push(args);
    show(FontsList, { value, own: [], onsay, scripts });
    const names = (of: string) => all(`[data-name="${of}"] .name`).map((el) => el.textContent);
    expect(names('text')).toEqual(['Text', 'Cyrillic', 'Hebrew']);
    expect([names('heading'), names('formula')]).toEqual([['Headings'], ['Formulas']]);
    // Which scripts there are is asked when the menu is opened, and not before.
    expect(scripts).not.toHaveBeenCalled();
    const add = (of: string) => one(`[data-name="${of}"] [data-add-script]`);
    expect(all('[data-add-script]')).toHaveLength(2);
    press(add('text'));
    await settled();
    const items = menuState.current!.items;
    const told = items.map((item) => ('label' in item ? item.label : '–'));
    // Those that the document has letters of, and then the others; none that this font has one for.
    expect(told).toEqual(['Greek', 'Latin', '–', 'Arabic', 'Thai']);
    (items[0] as { action: () => void }).action();
    press(named('Remove Cyrillic'));
    press(add('heading'));
    await settled();
    (menuState.current!.items[1] as { action: () => void }).action();
    const greek = { Hebr: 'Font 1', Cyrl: 'Font 2', Grek: 'Alpha' };
    expect(said).toEqual([
      ['text', { family: 'Alpha', scripts: greek }],
      ['text', { family: 'Alpha', scripts: { Hebr: 'Font 1' } }],
      ['heading', { family: 'Alpha', scripts: { Grek: 'Alpha' } }],
    ]);
  });

  it('keep those for scripts as another is chosen, for the font or for a script', async () => {
    const said: unknown[][] = [];
    const text = { family: 'Alpha', scripts: { Grek: 'Font 1' } };
    show(FontsList, { value: { text }, own: [], onsay: (...args: unknown[]) => said.push(args) });
    for (const at of [0, 1]) {
      press(all('.face')[at]);
      await settled();
      write(sought(), 'zapf');
      key('Enter');
    }
    expect(said).toEqual([
      ['text', { family: 'Zapf', scripts: { Grek: 'Font 1' } }],
      ['text', { family: 'Alpha', scripts: { Grek: 'Zapf' } }],
    ]);
  });
});

describe('a weight', () => {
  const offered = () => all<HTMLOptionElement>('option').map((of) => of.textContent);
  const choose = (value: string) => {
    const select = one<HTMLSelectElement>('select');
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };

  it('is one of those the font has, by its name or its number', async () => {
    has.Alpha = font({ weights: [300, 400, 450, 900] });
    const { told } = show(WeightField, { value: 400, family: 'Alpha' });
    await settled();
    expect(offered()).toEqual(['Light', 'Regular', '450', 'Black']);
    choose('900');
    expect(told).toEqual([900]);
  });

  it('is one of the usual where nothing is known, with the one there is among them', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    show(WeightField, { value: 350, family: 'Broken' });
    await settled();
    expect(offered()).toEqual([
      'Light',
      '350',
      'Regular',
      'Medium',
      'Semibold',
      'Bold',
      'Extra bold',
    ]);
  });

  it('asks for each font once, and for none of the document’s names', async () => {
    has.Alpha = font({});
    show(WeightField, { value: 400, family: 'Alpha' });
    show(FormsField, { value: [], family: 'Alpha' });
    show(WeightField, { value: 400, family: '@text' });
    await settled();
    expect(vi.mocked(pagesFont).mock.calls).toEqual([['Alpha', []]]);
  });

  it('asks again where the document has come to carry the font', async () => {
    has.Alpha = font({});
    show(WeightField, { value: 400, family: 'Alpha' });
    await settled();
    has.Alpha = font({ weights: [400] });
    show(FormsField, { value: [], family: 'Alpha', carried: [{ hash: 'a1', family: 'Alpha' }] });
    await settled();
    expect(vi.mocked(pagesFont).mock.calls).toEqual([
      ['Alpha', []],
      ['Alpha', ['a1']],
    ]);
    expect(offered()).toEqual(['Regular']);
  });
});

describe('the other forms of a font', () => {
  const box = (form: string) => one<HTMLInputElement>(`[data-form="${form}"]`);

  it('are turned on and off by the names the font gives them', async () => {
    has.Alpha = font({ features: ['kern', 'ss01', 'zero'], names: { ss01: 'Open figures' } });
    const { told } = show(FormsField, { value: ['ss01'], family: 'Alpha' });
    await settled();
    expect(all('.forms label').map((el) => el.textContent!.trim())).toEqual([
      'Slashed zero',
      'Open figures',
    ]);
    expect([box('zero').checked, box('ss01').checked]).toEqual([false, true]);
    press(box('zero'));
    press(box('ss01'));
    expect(told).toEqual([['ss01', 'zero'], ['zero']]);
  });

  it('are said not to be there, and the font not to be', async () => {
    has.Alpha = font({ features: ['kern'] });
    show(FormsField, { value: [], family: 'Alpha' });
    await settled();
    expect(one('.forms').textContent!.trim()).toBe('This font has no other forms');
    clear();
    show(FormsField, { value: [], family: 'Gone' });
    expect(one('.forms').textContent!.trim()).toBe('');
    await settled();
    expect(one('.forms').textContent!.trim()).toBe('The font is not on this computer');
  });
});
