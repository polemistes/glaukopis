import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NotebookFile } from '$lib/api/notebook';
import { fromBase64 } from '$lib/util/base64';

const api = vi.hoisted(() => ({
  notebookTakePiece: vi.fn(),
  notebookTakeWhole: vi.fn(),
  notebookTakeDropped: vi.fn(),
  notebookTakeFacts: vi.fn(),
}));
vi.mock('$lib/api/notebook', () => api);

const { drawSmaller, HEAD, isPhotograph, jpegName, madeSmaller, photographName, smallerSize } =
  await import('./smaller');
const { takePicture } = await import('./taking');

const SMALLER = { smaller: true, longest: 3000, quality: 85 };
const AS_THEY_ARE = { smaller: false, longest: 3000, quality: 85 };

const photograph = (name = 'IMG_1.jpg', type = 'image/jpeg', size = 1000) =>
  new File([new Uint8Array(size)], name, { type });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the size of a photograph made smaller', () => {
  it('is the longest side the setting says, the other in proportion', () => {
    expect(smallerSize(4000, 3000, 3000)).toEqual({ width: 3000, height: 2250 });
    expect(smallerSize(3000, 4000, 3000)).toEqual({ width: 2250, height: 3000 });
    expect(smallerSize(4032, 1816, 1600)).toEqual({ width: 1600, height: 721 });
  });

  it('is none where the photograph is not larger: it is never made larger', () => {
    expect(smallerSize(3000, 2000, 3000)).toBeNull();
    expect(smallerSize(1200, 900, 3000)).toBeNull();
  });
});

describe('what the setting reaches', () => {
  it('is photographs, by their kind, else by the ending of their names; never a PNG', () => {
    expect(isPhotograph(photograph('a.jpg', 'image/jpeg'))).toBe(true);
    expect(isPhotograph(photograph('a.heic', 'image/heic'))).toBe(true);
    expect(isPhotograph(photograph('a.HEIF', ''))).toBe(true);
    expect(isPhotograph(photograph('a.jpeg', ''))).toBe(true);
    expect(isPhotograph(photograph('screen.png', 'image/png'))).toBe(false);
    expect(isPhotograph(photograph('screen.png', ''))).toBe(false);
    expect(isPhotograph(photograph('a.webp', 'image/webp'))).toBe(false);
  });

  it('names a photograph made smaller as it was, with the ending of a JPEG', () => {
    expect(jpegName('IMG_1.HEIC')).toBe('IMG_1.jpg');
    expect(jpegName('IMG_1.jpeg')).toBe('IMG_1.jpg');
    expect(jpegName('noending')).toBe('noending.jpg');
    expect(photographName(new Date(2026, 10, 25, 14, 3, 7), 3)).toBe(
      'photograph-2026-11-25-140307-3.jpg',
    );
  });
});

describe('a photograph made smaller', () => {
  it('is a JPEG of the setting’s size and quality, named as it was', async () => {
    const draw = vi.fn(async () => new Blob([new Uint8Array(10)], { type: 'image/jpeg' }));
    const made = await madeSmaller(photograph('IMG_1.HEIC', 'image/heic'), SMALLER, draw);
    expect(draw).toHaveBeenCalledWith(expect.any(File), 3000, 85);
    expect(made.name).toBe('IMG_1.jpg');
    expect(made.type).toBe('image/jpeg');
    expect(made.size).toBe(10);
  });

  it('is the photograph as it came where the setting says as they are, where it is a PNG, and where it cannot be read or is not larger', async () => {
    const draw = vi.fn(async () => null);
    const jpeg = photograph();
    expect(await madeSmaller(jpeg, AS_THEY_ARE, draw)).toBe(jpeg);
    const png = photograph('screen.png', 'image/png');
    expect(await madeSmaller(png, SMALLER, draw)).toBe(png);
    expect(draw).not.toHaveBeenCalled();
    expect(await madeSmaller(jpeg, SMALLER, draw)).toBe(jpeg);
    expect(draw).toHaveBeenCalledTimes(1);
    const failing = vi.fn(async () => {
      throw new Error('unreadable');
    });
    expect(await madeSmaller(jpeg, SMALLER, failing)).toBe(jpeg);
  });
});

describe('the drawing of a photograph made smaller', () => {
  /** The web view's reading of images and its canvas, stood in for: the picture is as large as given, upright as read. */
  function webView(width: number, height: number, readable = true) {
    const read = vi.fn(async () => {
      if (!readable) throw new Error('not a picture this web view reads');
      return { width, height, close: vi.fn() } as unknown as ImageBitmap;
    });
    vi.stubGlobal('createImageBitmap', read);
    const drawn = vi.fn();
    const context = { drawImage: drawn, imageSmoothingEnabled: false, imageSmoothingQuality: '' };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    const pressed: { type?: string; quality?: number; width?: number; height?: number } = {};
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
      this: HTMLCanvasElement,
      done: BlobCallback,
      type?: string,
      quality?: number,
    ) {
      Object.assign(pressed, { type, quality, width: this.width, height: this.height });
      done(new Blob([new Uint8Array(5)], { type: type ?? '' }));
    });
    return { read, drawn, context, pressed };
  }

  it('reads the picture upright, as the photograph says it was held, and draws it at the size and quality set', async () => {
    // A photograph held upright, 3000 by 4000 as read: its Exif turned it.
    const { read, drawn, context, pressed } = webView(3000, 4000);
    const blob = await drawSmaller(photograph(), 2000, 85);
    expect(blob).not.toBeNull();
    expect(read).toHaveBeenCalledWith(expect.any(File), { imageOrientation: 'from-image' });
    expect(pressed).toEqual({ type: 'image/jpeg', quality: 0.85, width: 1500, height: 2000 });
    expect(drawn).toHaveBeenCalledWith(expect.anything(), 0, 0, 1500, 2000);
    expect(context.imageSmoothingQuality).toBe('high');
  });

  it('draws nothing where the picture is not larger, and nothing where the web view cannot read it', async () => {
    let view = webView(1600, 1200);
    expect(await drawSmaller(photograph(), 3000, 85)).toBeNull();
    expect(view.drawn).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    view = webView(4000, 3000, false);
    expect(await drawSmaller(photograph('IMG_1.heic', 'image/heic'), 3000, 85)).toBeNull();
    expect(view.drawn).not.toHaveBeenCalled();
  });
});

describe('a picture taken in as the setting would have it', () => {
  const kept = (name: string, extra: Partial<NotebookFile> = {}): NotebookFile => {
    const file = { hash: 'a'.repeat(64), name, size: 10, width: null, alt: '' };
    return {
      file,
      shown: file,
      time: null,
      taken: null,
      place: null,
      camera: null,
      pixels: { width: 3000, height: 2250 },
      turned: null,
      ...extra,
    } as NotebookFile;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    api.notebookTakePiece.mockResolvedValue(undefined);
    api.notebookTakeWhole.mockImplementation(async (_t: string, name: string) => kept(name));
    api.notebookTakeFacts.mockResolvedValue({
      time: null,
      taken: '2026-11-20T10:00:00',
      place: { lat: 59.9, lon: 10.7 },
      camera: { make: 'Samsung', model: 'SM-S908B' },
      pixels: { width: 4000, height: 3000 },
      turned: 6,
    });
  });

  it('keeps what the photograph as it came said of itself, read first from its head, and the size of the smaller one', async () => {
    const big = photograph('IMG_1.jpg', 'image/jpeg', HEAD + 5000);
    const draw = vi.fn(async () => new Blob([new Uint8Array(10)], { type: 'image/jpeg' }));
    vi.stubGlobal('createImageBitmap', async () => ({ width: 4000, height: 3000, close() {} }));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: draw,
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done: BlobCallback) =>
      done(new Blob([new Uint8Array(10)], { type: 'image/jpeg' })),
    );
    const got = await takePicture(big, SMALLER);
    // The head alone was sent to be read, and then the smaller one, in one piece.
    const pieces = api.notebookTakePiece.mock.calls as [string, string, string][];
    expect(pieces).toHaveLength(2);
    expect(fromBase64(pieces[0][2]).length).toBe(HEAD);
    expect(pieces[0][0]).not.toBe(pieces[1][0]);
    expect(fromBase64(pieces[1][2]).length).toBe(10);
    expect(api.notebookTakeFacts).toHaveBeenCalledWith(pieces[0][0], 'IMG_1.jpg');
    expect(got).toMatchObject({
      taken: '2026-11-20T10:00:00',
      place: { lat: 59.9, lon: 10.7 },
      camera: { make: 'Samsung', model: 'SM-S908B' },
      turned: 6,
      pixels: { width: 3000, height: 2250 },
    });
  });

  it('takes a PNG in as it came, and reads nothing of it first', async () => {
    const png = photograph('screen.png', 'image/png', 50);
    await takePicture(png, SMALLER);
    expect(api.notebookTakeFacts).not.toHaveBeenCalled();
    const pieces = api.notebookTakePiece.mock.calls as [string, string, string][];
    expect(pieces).toHaveLength(1);
    expect(pieces[0][1]).toBe('screen.png');
    expect(fromBase64(pieces[0][2]).length).toBe(50);
  });

  it('takes a photograph in as it came where the setting says as they are', async () => {
    await takePicture(photograph('IMG_2.jpg', 'image/jpeg', 70), AS_THEY_ARE);
    expect(api.notebookTakeFacts).not.toHaveBeenCalled();
    expect(fromBase64((api.notebookTakePiece.mock.calls[0] as string[])[2]).length).toBe(70);
  });
});
