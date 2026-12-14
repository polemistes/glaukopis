import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FontFile, FontUsed } from '$lib/api/pages';
import type { FileView } from '$lib/api/files';

const api = vi.hoisted(() => ({ carry: vi.fn(), list: vi.fn() }));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  fontsCarry: api.carry,
}));
vi.mock('$lib/api/files', async (original) => ({
  ...(await original<object>()),
  filesList: api.list,
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { files } = await import('$lib/files/store.svelte');
const { carriedHere, carriedLooked, carryFonts } = await import('./carrying-fonts');
const { carriedFonts } = await import('./fonts');

const hash = (n: string) => n.repeat(64);
/** What the core gives for a file of a font of this computer. */
const taken = (n: string, ...families: string[]): FontFile => ({
  from: `/fonts/${n}.ttf`,
  hash: hash(n),
  name: `${families[0]}.ttf`,
  extension: 'ttf',
  families,
});
const used = (family: string, ...files: string[]): FontUsed => ({
  family,
  whose: 'computer',
  files: files.map((n) => `/fonts/${n}.ttf`),
});

/** A document whose type has a design that names a font. */
function book(font = 'Own', design = true) {
  const p = new Project(null);
  p.begin('Wrath');
  const said = { styles: { text: { font: '@text' } }, fonts: { text: font } };
  p.holdType(PROJECT, { type: { id: 'plain' } as never, ...(design ? { design: said } : {}) });
  return p;
}
/** The same read from disk, where nothing can be undone. */
async function again(p: InstanceType<typeof Project>) {
  const { encodeStateAsUpdate } = await import('yjs');
  const q = new Project(null);
  q.load(encodeStateAsUpdate(p.doc), []);
  return q;
}

beforeEach(() => {
  api.carry
    .mockReset()
    .mockImplementation(async (files: string[]) =>
      files.map((file) => taken(file.slice(7, 8), 'Own')),
    );
});

describe('the fonts a document carries', () => {
  it('are those of the computer that its pages were set in, taken in once', async () => {
    const p = book();
    await carryFonts(p, [used('Own', 'b', 'c'), { family: 'Literata', whose: 'glaukopis' }]);
    expect(api.carry.mock.calls).toEqual([[['/fonts/b.ttf', '/fonts/c.ttf']]]);
    expect(carriedFonts(p)).toEqual([
      { hash: hash('b'), family: 'Own' },
      { hash: hash('c'), family: 'Own' },
    ]);
    expect(p.canUndo).toBe(false);
    // The pages made with them lack nothing.
    await carryFonts(p, [{ family: 'Own', whose: 'document' }]);
    expect(api.carry).toHaveBeenCalledTimes(1);
  });

  it('are not asked for again where they could not be taken in', async () => {
    const p = book();
    api.carry.mockResolvedValue([]);
    await carryFonts(p, [used('Own', 'x')]);
    await carryFonts(p, [used('Own', 'x')]);
    expect(api.carry).toHaveBeenCalledTimes(1);
    expect(p.fonts).toEqual([]);
  });

  it('are none of a document that is closed, also where it was closed meanwhile', async () => {
    const p = book();
    api.carry.mockImplementation(async () => {
      await p.close();
      return [taken('b', 'Own')];
    });
    await carryFonts(p, [used('Own', 'b')]);
    await carryFonts(p, [used('Own', 'b')]);
    expect(api.carry).toHaveBeenCalledTimes(1);
    expect(p.fonts).toEqual([]);
  });

  it('are let go where nothing names them, once nobody can want them back', async () => {
    const p = book();
    const part = p.addChild(PROJECT, { title: 'Part' })!;
    p.keepFonts([taken('a', 'Own'), taken('b', 'Brill', 'Brill Greek'), taken('c', 'Gentium')]);
    p.sayDesign(part, { 'styles/quote/font': 'brill greek' });
    await carryFonts(p);
    expect(p.fonts).toHaveLength(3);
    const later = await again(p);
    expect(later.canUndo).toBe(false);
    await carryFonts(later, [{ family: 'gentium', whose: 'document' }]);
    expect(later.fonts).toHaveLength(3);
    await carryFonts(later);
    expect(later.fonts.map((font) => font.families[0])).toEqual(['Own', 'Brill']);
    // Where what its type says is not known, nothing is let go.
    const unread = await again(book('Own', false));
    unread.keepFonts([taken('c', 'Gentium')]);
    await carryFonts(unread);
    expect(unread.fonts).toHaveLength(1);
  });

  it('are known to be on this computer when their files have come', async () => {
    const p = book();
    api.list.mockResolvedValue({ folders: [], files: [] });
    await carriedLooked(p);
    expect(api.list).not.toHaveBeenCalled();
    p.keepFonts([taken('a', 'Own')]);
    await carriedLooked(p);
    expect(carriedHere(p)).toBe('');
    const file = (exists: boolean) => ({ hash: hash('a'), exists, references: [] });
    files.put(file(false) as unknown as FileView);
    expect(carriedHere(p)).toBe('');
    files.put(file(true) as unknown as FileView);
    expect(carriedHere(p)).toBe(hash('a'));
    // And so is a picture that the design holds of its own.
    const image = { file: hash('b'), extension: 'svg', alt: '' };
    p.sayDesign(PROJECT, { 'pages/text/boxes/mark': { carries: { image } } });
    expect(carriedHere(p)).toBe(hash('a'));
    files.put({ ...file(true), hash: hash('b') } as unknown as FileView);
    expect(carriedHere(p)).toBe(`${hash('a')} ${hash('b')}`);
  });
});
