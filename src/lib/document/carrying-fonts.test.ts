import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FontFile, FontUsed } from '$lib/api/pages';
import type { FileView } from '$lib/api/files';

const api = vi.hoisted(() => ({ carry: vi.fn(), list: vi.fn(), server: vi.fn() }));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  fontsCarry: api.carry,
}));
vi.mock('$lib/api/sharing', async (original) => ({
  ...(await original<object>()),
  sharingServer: api.server,
}));
vi.mock('$lib/api/files', async (original) => ({
  ...(await original<object>()),
  filesList: api.list,
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { files } = await import('$lib/files/store.svelte');
const { carriedHere, carriedLooked, carryFonts, chooseFont, fontsTold, LARGE } =
  await import('./carrying-fonts');
const { newForBox } = await import('./boxes');
const { sayShared } = await import('$lib/project/model/shared-through');
const { toasts } = await import('$lib/ui/toast.svelte');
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
  for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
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

  it('are kept where only what a numbering says of how its numbers look names them', async () => {
    const p = book();
    p.keepFonts([taken('a', 'Own'), taken('c', 'Gentium')]);
    p.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines', look: { font: 'gentium' } }]);
    const later = await again(p);
    await carryFonts(later);
    expect(later.fonts.map((font) => font.families[0])).toEqual(['Own', 'Gentium']);
  });

  it('are kept where one is said only for a script beside another, by its name or within an element', async () => {
    const p = book();
    const part = p.addChild(PROJECT, { title: 'Part' })!;
    p.keepFonts([
      taken('a', 'Own'),
      taken('b', 'Brill'),
      taken('c', 'Gentium'),
      taken('d', 'Alef'),
    ]);
    const greek = (family: string) => ({ family: 'Own', scripts: { Grek: family } });
    p.sayDesign(PROJECT, { 'fonts/text': greek('Brill') });
    p.sayWithin(part, { 'styles/quote/font': greek('gentium') });
    const later = await again(p);
    await carryFonts(later);
    expect(later.fonts.map((font) => font.families[0])).toEqual(['Own', 'Brill', 'Gentium']);
  });

  it('are kept where only another option of a choice names them, which is chosen later', async () => {
    const p = book('Brill');
    const { type, design } = p.node(PROJECT)!.heldType!;
    const option = (id: string, text: string) => ({ id, design: { fonts: { text } } });
    const choices = [{ id: 'font', options: [option('one', 'Own'), option('two', 'Brill')] }];
    p.holdType(PROJECT, { type: { ...type, choices }, design });
    p.keepFonts([taken('a', 'Own'), taken('b', 'Brill'), taken('c', 'Gentium')]);
    const later = await again(p);
    await carryFonts(later);
    expect(later.fonts.map((font) => font.families[0])).toEqual(['Own', 'Brill']);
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
    // And so is an image in an element that a box shows.
    const image = { file: hash('b'), extension: 'svg', alt: '', name: '', caption: [], width: 50 };
    const blocks = [{ kind: 'figure' as const, id: '', ...image }];
    const mark = newForBox(p, PROJECT, { name: 'Mark', blocks });
    expect(carriedHere(p)).toBe(hash('a'));
    p.sayDesign(PROJECT, { 'pages/text/boxes/mark': { carries: { element: mark } } });
    expect(carriedHere(p)).toBe(hash('a'));
    files.put({ ...file(true), hash: hash('b') } as unknown as FileView);
    expect(carriedHere(p)).toBe(`${hash('a')} ${hash('b')}`);
    // And one behind the pages.
    p.sayDesign(PROJECT, { 'pages/text/ground': `image(${hash('c')}.jpg)` });
    files.put({ ...file(true), hash: hash('c') } as unknown as FileView);
    expect(carriedHere(p)).toBe(`${hash('a')} ${hash('b')} ${hash('c')}`);
  });

  it('are carried only after a yes where their maker does not let them be handed on, asked once', async () => {
    const p = book();
    const kept = { ...used('Own', 'b'), restricted: true, largest: 70_000 };
    await carryFonts(p, [kept]);
    expect(api.carry).not.toHaveBeenCalled();
    expect(p.fonts).toEqual([]);
    expect(toasts.list.map((toast) => [toast.action?.label, toast.also?.label])).toEqual([
      ['Keep it', 'Leave it out'],
    ]);
    // Made again, the pages ask no more.
    await carryFonts(p, [kept]);
    expect(toasts.list).toHaveLength(1);
    expect(fontsTold(p, [kept])).toEqual([
      { family: 'Own', restricted: true, size: 70_000, large: false, chosen: undefined },
    ]);
    toasts.list[0].action!.run();
    await vi.waitFor(() => expect(p.fonts).toHaveLength(1));
    expect(api.carry.mock.calls).toEqual([[['/fonts/b.ttf']]]);
    expect(fontsTold(p, [kept])[0].chosen).toBe(true);
    // What was said goes with the document.
    expect((await again(p)).fontsChosen).toEqual(new Map([['own', true]]));
  });

  it('are not asked of any more when the document is closed', async () => {
    const p = book();
    await carryFonts(p, [{ ...used('Own', 'b'), largest: LARGE + 1 }]);
    expect(toasts.list).toHaveLength(1);
    await p.close(true);
    expect(toasts.list).toEqual([]);
  });

  it('are let go where the writer leaves them out, and not taken in again', async () => {
    const p = book();
    const large = { ...used('Own', 'b'), largest: LARGE + 1 };
    await carryFonts(p, [large]);
    expect(p.fonts).toHaveLength(1);
    expect(toasts.list).toHaveLength(1);
    toasts.list[0].also!.run();
    expect(toasts.list).toEqual([]);
    expect(p.fonts).toEqual([]);
    await carryFonts(p, [large]);
    expect(api.carry).toHaveBeenCalledTimes(1);
    expect(p.fonts).toEqual([]);
    expect(fontsTold(p, [large])).toEqual([
      { family: 'Own', restricted: false, size: LARGE + 1, large: true, chosen: false },
    ]);
    // Said otherwise, it is carried again.
    chooseFont(p, 'Own', true);
    await vi.waitFor(() => expect(p.fonts).toHaveLength(1));
  });

  it('are told of where they are larger than the server the document is shared through takes', async () => {
    const p = book();
    sayShared(p, { sharing: { server: 'https://example.org', room: 'r', owner: true } });
    api.server.mockResolvedValue({ server: 'https://example.org', maxFileBytes: 1 << 20 });
    const font = { ...used('Own', 'b'), largest: 3 << 20 };
    await carryFonts(p, [font, { ...used('Small', 'c'), largest: 1000 }]);
    expect(api.server).toHaveBeenCalledTimes(1);
    expect(p.fonts).toHaveLength(2);
    expect(fontsTold(p, [font])).toEqual([
      {
        family: 'Own',
        restricted: false,
        size: 3 << 20,
        large: false,
        server: { host: 'example.org', most: 1 << 20 },
        chosen: undefined,
      },
    ]);
    expect(toasts.list.map((toast) => toast.message)).toEqual([
      '“Own” is 3 MB, and example.org takes no file larger than 1 MB: the others do not get it',
    ]);
  });
});
