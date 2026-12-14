import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FontFamily } from '$lib/api/pages';

const THERE: FontFamily[] = [
  { name: 'Andika', whose: 'glaukopis' },
  { name: 'Literata', whose: 'glaukopis' },
  { name: 'Öland', whose: 'computer' },
  { name: 'Brill', whose: 'computer' },
  { name: 'Zapf', whose: 'computer' },
];
const core = {
  list: vi.fn(async () => THERE),
  file: vi.fn(async (_family: string, _files: readonly string[]) => new ArrayBuffer(8)),
};
vi.mock('$lib/api/documents', () => ({ fontsList: () => core.list() }));
vi.mock('$lib/api/pages', () => ({
  fontsFile: (family: string, files: readonly string[]) => core.file(family, files),
}));

const { filesOf, fonts, grouped } = await import('./fonts.svelte');
const { bringLetters, inLetters, setEditorFont } = await import('./letters');

const CARRIED = [
  { hash: 'b1', family: 'brill' },
  { hash: 'b2', family: 'Brill' },
  { hash: 'a1', family: 'Andika' },
  { hash: 'x1', family: 'Xanh' },
];

/** What has been put in the page. */
const inPage: string[] = [];
vi.stubGlobal(
  'FontFace',
  class {
    constructor(readonly family: string) {}
    load = async () => this;
  },
);
Object.defineProperty(document, 'fonts', {
  value: { add: (face: { family: string }) => inPage.push(face.family) },
});

beforeEach(() => {
  fonts.forget();
  inPage.length = 0;
  vi.clearAllMocks();
});

describe('the fonts to choose among', () => {
  it('are in three groups by their names, each family once, by whose it is', () => {
    expect(grouped(THERE, CARRIED, 'sv')).toEqual([
      { whose: 'glaukopis', families: ['Andika', 'Literata'] },
      { whose: 'document', families: ['brill', 'Xanh'] },
      { whose: 'computer', families: ['Zapf', 'Öland'] },
    ]);
    expect(grouped(THERE.slice(2), []).map((group) => group.whose)).toEqual(['computer']);
  });

  it('are listed once, and again only where they could not be', async () => {
    core.list.mockRejectedValueOnce(new Error('no'));
    await expect(fonts.listed()).rejects.toThrow('no');
    expect(fonts.whose('Nowhere')).toBeUndefined();
    await Promise.all([fonts.listed(), fonts.listed()]);
    await fonts.listed();
    expect(core.list).toHaveBeenCalledTimes(2);
    expect([fonts.whose('literata '), fonts.whose('Brill'), fonts.whose('Nowhere')]).toEqual([
      'glaukopis',
      'computer',
      null,
    ]);
    expect(fonts.whose('Brill', CARRIED)).toBe('document');
    expect(fonts.whose('Andika', CARRIED)).toBe('glaukopis');
    expect(filesOf('Brill', CARRIED)).toEqual(['b1', 'b2']);
  });
});

describe('their own letters', () => {
  it('are brought once for a font the web view does not know, under a name of their own', async () => {
    await fonts.listed();
    for (const family of ['Andika', 'andika', 'Literata', 'Zapf', 'Nowhere'])
      await bringLetters(family);
    expect(core.file.mock.calls).toEqual([['Andika', []]]);
    expect(inLetters('Andika')).toBe(`"${inPage[0]}", "Andika", var(--font-ui)`);
    expect(inPage).toHaveLength(1);
    expect(inLetters('Literata')).toContain('"Literata Variable"');
    expect(inLetters('Zapf')).toBe('"Zapf", var(--font-ui)');
  });

  it('are those that the document carries, and others where it carries others', async () => {
    await fonts.listed();
    await bringLetters('Brill', CARRIED);
    await bringLetters('Brill', CARRIED);
    const other = [{ hash: 'b3', family: 'Brill' }];
    await bringLetters('Brill', other);
    expect(core.file.mock.calls).toEqual([
      ['Brill', ['b1', 'b2']],
      ['Brill', ['b3']],
    ]);
    expect(inLetters('Brill', CARRIED)).toContain(`"${inPage[0]}"`);
    expect(inLetters('Brill', other)).toContain(`"${inPage[1]}"`);
  });

  it('are the editor’s after those of the computer, which may have an italic of their own', async () => {
    const said = () => document.documentElement.style.getPropertyValue('--font-editor');
    await setEditorFont('Andika');
    expect(said()).toMatch(/^"Andika", "glaukopis-letters-\d+", var\(--font-text\)$/);
    await setEditorFont(null);
    expect(said()).toBe('');
    expect(core.list).toHaveBeenCalledTimes(1);
  });
});
