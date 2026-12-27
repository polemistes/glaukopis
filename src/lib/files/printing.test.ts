import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileFacts } from '$lib/api/viewer';

const api = vi.hoisted(() => ({
  filePage: vi.fn(async () => new Uint8Array([1])),
  fileRead: vi.fn(async () => new TextEncoder().encode('<svg/>')),
  printPages: vi.fn(async () => {}),
  made: [] as Blob[],
}));
vi.mock('$lib/api/viewer', () => ({ filePage: api.filePage }));
vi.mock('$lib/api/system', () => ({ fileRead: api.fileRead }));
vi.mock('$lib/api/files', async (original) => ({
  ...(await original<typeof import('$lib/api/files')>()),
  filePath: async (hash: string) => `/store/${hash}`,
}));
vi.mock('$lib/api/printing', () => ({ printPaper: async () => null }));
vi.mock('./print-pages', () => ({ printPages: api.printPages }));

const { printFile } = await import('./printing');

const image = (name: string): FileFacts =>
  ({ name, picture: true, locked: false, pages: 1, sizes: [[600, 300]], labels: [] }) as never;

describe('an image printed', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.made = [];
    URL.createObjectURL = (blob) => `blob:${api.made.push(blob as Blob)}`;
    URL.revokeObjectURL = () => {};
  });

  it('is a drawing as it is, which has no pixels to draw anew', async () => {
    const printed = await printFile('a', image('three circles.svg'), 1, 1);
    expect(printed).toEqual({ count: 1, width: 144, height: 72 });
    expect(api.filePage).not.toHaveBeenCalled();
    expect(api.fileRead).toHaveBeenCalledWith('/store/a');
    expect(api.made.map((blob) => blob.type)).toEqual(['image/svg+xml']);
  });

  it('is a photograph drawn at its own size', async () => {
    await printFile('b', image('field.jpg'), 1, 1);
    expect(api.filePage).toHaveBeenCalledWith('b', 1, 600, expect.any(String));
    expect(api.fileRead).not.toHaveBeenCalled();
  });
});
