import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NotebookFile } from '$lib/api/notebook';
import { fromBase64 } from '$lib/util/base64';

const api = vi.hoisted(() => ({
  notebookTakePiece: vi.fn(),
  notebookTakeWhole: vi.fn(),
  notebookTakeDropped: vi.fn(),
}));
vi.mock('$lib/api/notebook', () => ({
  ...api,
  notebookTakeFiles: vi.fn(),
  notebookTakeImage: vi.fn(),
}));

const { makeImages, MOST, PIECE, seemsPicture, takeFile, takePictures } = await import('./taking');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');

/** What the core says of a file taken in, as the store keeps it; `hash` is one letter, repeated, to tell files apart. */
function taken(
  name: string,
  picture: boolean,
  hash = 'a',
  when = '2026-11-15T14:03:22',
): NotebookFile {
  const file = {
    hash: hash.repeat(64),
    name,
    size: 10,
    width: null,
    alt: '',
  } as NotebookFile['file'];
  return {
    file,
    shown: picture ? file : null,
    time: null,
    taken: when,
    place: null,
  };
}

/** A file of these bytes, made of a few pieces that differ, so that a piece out of its order shows. */
function fileOf(size: number, name = 'plate.png'): File {
  const bytes = new Uint8Array(size);
  for (let i = 0; i < size; i++) bytes[i] = (i * 7 + (i >> 10)) & 0xff;
  return new File([bytes], name, { type: 'image/png' });
}

/** Whether two lists of bytes are the same: looked at one by one, since a large list compared whole is slow. */
function same(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

beforeEach(() => {
  vi.clearAllMocks();
  api.notebookTakePiece.mockResolvedValue(undefined);
  api.notebookTakeDropped.mockResolvedValue(undefined);
  api.notebookTakeWhole.mockResolvedValue(taken('plate.png', true));
});

describe('a file taken in, in pieces', () => {
  it('is sent as three pieces, in order, under one ticket, and then asked for whole', async () => {
    const file = fileOf(Math.round(2.5 * PIECE));
    const got = await takeFile(file);
    expect(got.file.name).toBe('plate.png');
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(3);
    const calls = api.notebookTakePiece.mock.calls as [string, string, string][];
    const tickets = new Set(calls.map((c) => c[0]));
    expect(tickets.size).toBe(1);
    const [ticket] = [...tickets];
    expect(ticket).toMatch(/^[A-Za-z0-9]{1,64}$/);
    expect(calls.every((c) => c[1] === 'plate.png')).toBe(true);
    const sent = calls.map((c) => fromBase64(c[2]));
    expect(sent.map((p) => p.length)).toEqual([PIECE, PIECE, PIECE / 2]);
    // Put together in the order they were sent, they are the file.
    const whole = new Uint8Array(file.size);
    let at = 0;
    for (const piece of sent) {
      whole.set(piece, at);
      at += piece.length;
    }
    expect(same(whole, new Uint8Array(await file.arrayBuffer()))).toBe(true);
    expect(api.notebookTakeWhole).toHaveBeenCalledTimes(1);
    expect(api.notebookTakeWhole).toHaveBeenCalledWith(ticket, 'plate.png');
    expect(api.notebookTakeDropped).not.toHaveBeenCalled();
  });

  it('is sent as one piece where it is smaller than one, and called file where it has no name', async () => {
    await takeFile(fileOf(1000, ''));
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(1);
    expect(api.notebookTakePiece.mock.calls[0][1]).toBe('file');
    expect(api.notebookTakeWhole.mock.calls[0][1]).toBe('file');
  });

  it('is refused with its name alone where it is empty, before anything is sent', async () => {
    await expect(takeFile(new File([], 'nothing.txt'))).rejects.toThrow(/^nothing\.txt$/);
    expect(api.notebookTakePiece).not.toHaveBeenCalled();
    expect(api.notebookTakeWhole).not.toHaveBeenCalled();
    expect(api.notebookTakeDropped).not.toHaveBeenCalled();
  });

  it('is refused with words where it is larger than a snippet takes, before anything is sent', async () => {
    const film = { name: 'film.mov', size: MOST + 1, slice: vi.fn() } as unknown as File;
    await expect(takeFile(film)).rejects.toThrow('film.mov is larger than 50 MB');
    expect(film.slice).not.toHaveBeenCalled();
    expect(api.notebookTakePiece).not.toHaveBeenCalled();
    expect(api.notebookTakeDropped).not.toHaveBeenCalled();
  });

  it('is taken at the most the core takes', async () => {
    // Not read whole: only its size is asked of it, and what is sent is counted.
    const most = {
      name: 'big.bin',
      size: MOST,
      slice: () => ({ arrayBuffer: async () => new ArrayBuffer(8) }),
    } as unknown as File;
    await takeFile(most);
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(MOST / PIECE);
    expect(api.notebookTakeWhole).toHaveBeenCalledTimes(1);
  });

  it('drops the ticket where a piece fails, and sends nothing more', async () => {
    api.notebookTakePiece
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('the store is full'));
    await expect(takeFile(fileOf(3 * PIECE))).rejects.toThrow('the store is full');
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(2);
    expect(api.notebookTakeWhole).not.toHaveBeenCalled();
    expect(api.notebookTakeDropped).toHaveBeenCalledTimes(1);
    const [ticket] = api.notebookTakePiece.mock.calls[0];
    expect(api.notebookTakeDropped).toHaveBeenCalledWith(ticket);
  });

  it('drops the ticket where the whole cannot be taken, and passes the failure on', async () => {
    api.notebookTakeWhole.mockRejectedValueOnce(new Error('not a file'));
    await expect(takeFile(fileOf(100))).rejects.toThrow('not a file');
    expect(api.notebookTakeDropped).toHaveBeenCalledTimes(1);
  });

  it('is told of as it was where dropping the ticket fails too', async () => {
    api.notebookTakePiece.mockRejectedValueOnce(new Error('first'));
    api.notebookTakeDropped.mockRejectedValueOnce(new Error('second'));
    await expect(takeFile(fileOf(100))).rejects.toThrow('first');
  });
});

describe('what is a picture before it is sent', () => {
  const named = (name: string, type: string) => new File([new Uint8Array(4)], name, { type });

  it('is what the system says is an image', () => {
    expect(seemsPicture(named('photo.jpg', 'image/jpeg'))).toBe(true);
    expect(seemsPicture(named('photo.heic', 'image/heic'))).toBe(true);
    expect(seemsPicture(named('whatever', 'image/png'))).toBe(true);
  });

  it('is not what the system says is something else, whatever its name ends in', () => {
    expect(seemsPicture(named('paper.pdf', 'application/pdf'))).toBe(false);
    expect(seemsPicture(named('film.mov', 'video/quicktime'))).toBe(false);
    expect(seemsPicture(named('trick.png', 'text/plain'))).toBe(false);
  });

  it('is by its ending where the system says nothing of its kind', () => {
    expect(seemsPicture(named('photo.HEIC', ''))).toBe(true);
    expect(seemsPicture(named('plate.png', ''))).toBe(true);
    expect(seemsPicture(named('scan.bin', ''))).toBe(false);
    expect(seemsPicture(named('paper', ''))).toBe(false);
  });
});

describe('pictures taken in, made image snippets', () => {
  it('makes an image snippet of a photograph, named by the time it was taken, with itself as its source', () => {
    const notebook = new Notebook();
    const file = taken('IMG_0001.jpg', true);
    const made = makeImages(notebook, [file], 'camera');
    expect(made).not.toBeNull();
    const snippet = notebook.snippet(made!.unit)!;
    expect(made!.snippets).toEqual([snippet.id]);
    expect(snippet.kind).toBe('image');
    expect(snippet.image).toMatchObject({
      hash: 'a'.repeat(64),
      extension: 'jpg',
      name: 'IMG_0001.jpg',
    });
    // Named by the time of the photograph, in the time of this device.
    expect(snippet.name).toBe('2026-11-15 14:03:22');
    expect(new Date(snippet.made).getTime()).toBe(new Date('2026-11-15T14:03:22').getTime());
    expect(snippet.about).toEqual({ way: 'camera' });
    expect(snippet.sources).toHaveLength(1);
    expect(notebook.sources.get(snippet.sources[0]!)).toMatchObject({
      sort: 'file',
      name: 'IMG_0001.jpg',
      taken: '2026-11-15T14:03:22',
    });
    expect(notebook.files.get(file.file.hash)?.name).toBe('IMG_0001.jpg');
  });

  it('is a picture chosen where it is not a photograph: the way is file, and the time is the time it is made', () => {
    const notebook = new Notebook();
    const file = { ...taken('plate.png', true), taken: null };
    const before = Date.now();
    const made = makeImages(notebook, [file], 'file');
    const snippet = notebook.snippet(made!.unit)!;
    expect(snippet.about.way).toBe('file');
    expect(new Date(snippet.made).getTime()).toBeGreaterThanOrEqual(before);
    expect(snippet.name).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });

  it('begins the name with what the setting says names begin with', () => {
    const notebook = new Notebook();
    notebook.setPrefix('Owl');
    const made = makeImages(notebook, [taken('IMG_0001.jpg', true)], 'camera');
    expect(notebook.snippet(made!.unit)!.name).toBe('Owl 2026-11-15 14:03:22');
  });

  it('numbers the name of the second of one second', () => {
    const notebook = new Notebook();
    makeImages(notebook, [taken('a.jpg', true, 'a')], 'camera');
    const second = makeImages(notebook, [taken('b.jpg', true, 'b')], 'camera');
    expect(notebook.snippet(second!.unit)!.name).toBe('2026-11-15 14:03:22 2');
  });

  it('lies in the box that receives where it is made beside none', () => {
    const notebook = new Notebook();
    const box = notebook.addBox('Ideas');
    notebook.receiveIn(box);
    const made = makeImages(notebook, [taken('a.jpg', true)], 'camera');
    expect(notebook.snippet(made!.unit)!.box).toBe(box);
  });

  it('is one stack of several pictures, in the order they were given, named by the time', () => {
    const notebook = new Notebook();
    const files = [taken('1.jpg', true, 'a'), taken('2.jpg', true, 'b'), taken('3.jpg', true, 'c')];
    const made = makeImages(notebook, files, 'file');
    expect(made!.snippets).toHaveLength(3);
    expect(notebook.stacks.has(made!.unit)).toBe(true);
    const stack = notebook.stacks.get(made!.unit)!;
    expect(stack.snippets).toEqual(made!.snippets);
    expect(notebook.snippets.get(stack.snippets[0])!.image!.name).toBe('1.jpg');
    expect(notebook.snippets.get(stack.snippets[2])!.image!.name).toBe('3.jpg');
    expect(stack.name).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}( \d+)?$/);
    expect(stack.in).toBeNull();
  });

  it('is none where no file shows a picture, and one that does not is left out of the rest', () => {
    const notebook = new Notebook();
    expect(makeImages(notebook, [taken('paper.pdf', false)], 'file')).toBeNull();
    expect(notebook.snippets.size).toBe(0);
    const made = makeImages(
      notebook,
      [taken('paper.pdf', false, 'p'), taken('plate.png', true, 'q')],
      'file',
    );
    expect(made!.snippets).toHaveLength(1);
    expect(notebook.stacks.size).toBe(0);
    expect(notebook.files.has('p'.repeat(64))).toBe(false);
  });

  it('lies loose in the box of the snippet it is made beside, not in the box that receives', () => {
    const notebook = new Notebook();
    const box = notebook.addBox('Later');
    const text = notebook.addTextSnippet({ box });
    const made = makeImages(notebook, [taken('a.jpg', true)], 'camera', text);
    const image = notebook.snippet(made!.unit)!;
    expect(image.box).toBe(box);
    expect(image.in).toBeNull();
  });

  it('lies in the stack of the snippet it is made beside, after it and before the one that follows it', () => {
    const notebook = new Notebook();
    const [first, second] = [notebook.addTextSnippet(), notebook.addTextSnippet()];
    const stack = notebook.stack([first, second])!;
    const made = makeImages(notebook, [taken('a.jpg', true)], 'camera', first);
    expect(notebook.snippet(made!.unit)!.in).toBe(stack);
    expect(notebook.stacks.get(stack)!.snippets).toEqual([first, made!.unit, second]);
  });

  it('lies at the end of the stack where it is made beside the last snippet of it', () => {
    const notebook = new Notebook();
    const [first, second] = [notebook.addTextSnippet(), notebook.addTextSnippet()];
    const stack = notebook.stack([first, second])!;
    const made = makeImages(notebook, [taken('a.jpg', true)], 'camera', second);
    expect(notebook.stacks.get(stack)!.snippets).toEqual([first, second, made!.unit]);
  });

  it('is a stack in the stack of the snippet it is made beside, where there are several', () => {
    const notebook = new Notebook();
    const text = notebook.addTextSnippet();
    const outer = notebook.stack([text, notebook.addTextSnippet()])!;
    const made = makeImages(
      notebook,
      [taken('1.jpg', true, 'a'), taken('2.jpg', true, 'b')],
      'file',
      text,
    );
    expect(notebook.stacks.get(made!.unit)!.in).toBe(outer);
    expect(notebook.stacks.get(outer)!.stacks).toEqual([made!.unit]);
  });

  it('lies loose where the snippet it was made beside is gone meanwhile', () => {
    const notebook = new Notebook();
    const text = notebook.addTextSnippet();
    notebook.deleteSnippets([text]);
    const made = makeImages(notebook, [taken('a.jpg', true)], 'camera', text);
    expect(notebook.snippet(made!.unit)!.in).toBeNull();
  });

  it('is undone by one step where it is one picture', () => {
    const notebook = new Notebook();
    notebook.undoManager.clear();
    const made = makeImages(notebook, [taken('a.jpg', true)], 'camera');
    expect(notebook.snippet(made!.unit)).toBeDefined();
    notebook.undo();
    expect(notebook.snippets.size).toBe(0);
  });

  it('says the form of Snippets first, in a change of its own', () => {
    const notebook = new Notebook();
    const updates: Uint8Array[] = [];
    notebook.doc.on('update', (update: Uint8Array) => updates.push(update));
    makeImages(notebook, [taken('a.jpg', true)], 'camera');
    // The first change is the form, which holds no snippet; the snippet comes after.
    expect(updates.length).toBeGreaterThan(1);
    expect(notebook.snippets.size).toBe(1);
  });
});

describe('files chosen or photographed, taken in and made snippets', () => {
  const picture = (name = 'plate.png', type = 'image/png') =>
    new File([new Uint8Array(100)], name, { type });

  it('sends a picture and makes an image snippet of it, and tells nothing wrong', async () => {
    const notebook = new Notebook();
    const added = await takePictures(notebook, [picture()], 'file');
    expect(added.problems).toEqual([]);
    expect(added.count).toBe(1);
    expect(notebook.snippet(added.unit!)!.kind).toBe('image');
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(1);
  });

  it('refuses a file that is no picture in words, before any of it is sent', async () => {
    const notebook = new Notebook();
    const paper = new File([new Uint8Array(100)], 'paper.pdf', { type: 'application/pdf' });
    const added = await takePictures(notebook, [paper], 'file');
    expect(added).toEqual({
      unit: null,
      count: 0,
      problems: ['paper.pdf is not a picture. Only pictures can be added here.'],
    });
    expect(api.notebookTakePiece).not.toHaveBeenCalled();
    expect(notebook.snippets.size).toBe(0);
  });

  it('refuses a file of no kind and no ending of a picture before it is sent, and one the core shows nothing of after', async () => {
    const notebook = new Notebook();
    const first = await takePictures(notebook, [picture('mystery', '')], 'file');
    expect(first.problems).toEqual(['mystery is not a picture. Only pictures can be added here.']);
    expect(api.notebookTakePiece).not.toHaveBeenCalled();
    api.notebookTakeWhole.mockResolvedValueOnce(taken('thing.png', false));
    const second = await takePictures(notebook, [picture('thing.png')], 'file');
    expect(second.problems).toEqual([
      'thing.png is not a picture. Only pictures can be added here.',
    ]);
    expect(second.count).toBe(0);
    expect(notebook.snippets.size).toBe(0);
  });

  it('takes in the pictures that are there where another file is refused or fails, and says each', async () => {
    const notebook = new Notebook();
    api.notebookTakeWhole
      .mockResolvedValueOnce(taken('one.png', true, 'a'))
      .mockRejectedValueOnce(new Error('the store is full'))
      .mockResolvedValueOnce(taken('three.png', true, 'c'));
    const paper = new File([new Uint8Array(100)], 'paper.pdf', { type: 'application/pdf' });
    const added = await takePictures(
      notebook,
      [picture('one.png'), paper, picture('two.png'), picture('three.png')],
      'camera',
    );
    expect(added.problems).toEqual([
      'paper.pdf is not a picture. Only pictures can be added here.',
      'the store is full',
    ]);
    expect(added.count).toBe(2);
    expect(notebook.stacks.has(added.unit!)).toBe(true);
    expect(notebook.stacks.get(added.unit!)!.snippets).toHaveLength(2);
  });

  it('makes the snippets of a photograph with the way camera, and those of a picture with the way file', async () => {
    const notebook = new Notebook();
    const photo = await takePictures(notebook, [picture('a.jpg', 'image/jpeg')], 'camera');
    expect(notebook.snippet(photo.unit!)!.about.way).toBe('camera');
    api.notebookTakeWhole.mockResolvedValueOnce(taken('b.png', true, 'b'));
    const chosen = await takePictures(notebook, [picture('b.png')], 'file');
    expect(notebook.snippet(chosen.unit!)!.about.way).toBe('file');
  });

  it('makes them beside the snippet it is given', async () => {
    const notebook = new Notebook();
    const text = notebook.addTextSnippet();
    const stack = notebook.stack([text, notebook.addTextSnippet()])!;
    const added = await takePictures(notebook, [picture()], 'file', text);
    expect(notebook.snippet(added.unit!)!.in).toBe(stack);
  });
});
