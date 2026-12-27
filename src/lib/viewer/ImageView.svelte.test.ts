import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The view is mounted, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
const api = vi.hoisted(() => ({ fileRead: vi.fn(), filePage: vi.fn() }));
vi.mock('$lib/api/system', async (actual) => ({
  ...(await actual<typeof import('$lib/api/system')>()),
  fileRead: api.fileRead,
}));
vi.mock('$lib/api/viewer', async (actual) => ({
  ...(await actual<typeof import('$lib/api/viewer')>()),
  filePage: api.filePage,
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { default: ImageView } = await import('./ImageView.svelte');

/** What is in each URL made, and which bytes the web view reads: PNG alone, as this one is. */
const held = new Map<string, Blob>();
const PNG = 'png';
const TIFF = 'tiff';
const bytes = (words: string) => new TextEncoder().encode(words);

class ImageOfTheView {
  src = '';
  naturalWidth = 0;
  naturalHeight = 0;
  async decode() {
    if ((await held.get(this.src)?.text()) !== PNG)
      throw new Error('The source image cannot be decoded.');
    this.naturalWidth = 400;
    this.naturalHeight = 300;
  }
}

let done: (() => void) | undefined;
beforeEach(() => {
  vi.clearAllMocks();
  held.clear();
  vi.stubGlobal('Image', ImageOfTheView);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  let n = 0;
  URL.createObjectURL = (blob) => {
    held.set(`blob:${++n}`, blob as Blob);
    return `blob:${n}`;
  };
  URL.revokeObjectURL = (url) => void held.delete(url);
  HTMLCanvasElement.prototype.getContext = (() => ({
    drawImage() {},
    clearRect() {},
  })) as unknown as HTMLCanvasElement['getContext'];
});
afterEach(() => {
  done?.();
  vi.unstubAllGlobals();
});

async function settled() {
  for (let i = 0; i < 10; i++) {
    await new Promise((next) => setTimeout(next));
    await tick();
  }
  flushSync();
}

async function view(path: string) {
  const target = document.createElement('div');
  document.body.append(target);
  const props = $state({
    source: { file: 'H1', path },
    size: [400, 300] as [number, number],
    name: 'plate',
    zoom: null,
    onzoom: () => {},
  });
  const shown = mount(ImageView, { target, props });
  done = () => {
    unmount(shown);
    target.remove();
  };
  await settled();
  return { target, props };
}

const drawn = (target: HTMLElement) =>
  held.has(target.querySelector<HTMLCanvasElement>('canvas')?.dataset.drawn ?? '');

describe('an image shown', () => {
  it('is drawn as it is where the web view reads it', async () => {
    api.fileRead.mockResolvedValue(bytes(PNG));
    const { target } = await view('/store/plate.png');
    expect(drawn(target)).toBe(true);
    expect(api.filePage).not.toHaveBeenCalled();
  });

  it('is drawn by the core where the web view does not read it, as a TIFF', async () => {
    api.fileRead.mockResolvedValue(bytes(TIFF));
    api.filePage.mockResolvedValue(bytes(PNG));
    const { target } = await view('/store/plate.tiff');
    // At its own size, so that a part of it that is marked has all its pixels.
    expect(api.filePage).toHaveBeenCalledExactlyOnceWith('H1', 1, 400);
    expect(drawn(target)).toBe(true);
    expect(target.querySelector('.failed')).toBeNull();
  });

  it('says why where it cannot be drawn at all, and shows the next one', async () => {
    api.fileRead.mockResolvedValue(bytes('damaged'));
    api.filePage.mockRejectedValue({ kind: 'invalid', message: 'the image is damaged' });
    const { target, props } = await view('/store/damaged.png');
    expect(target.textContent).toContain('This page could not be drawn');
    expect(target.textContent).toContain('the image is damaged');
    // Nothing is there to mark a part of.
    expect(target.querySelector('canvas')).toBeNull();
    api.fileRead.mockResolvedValue(bytes(PNG));
    props.source = { file: 'H2', path: '/store/plate.png' };
    await settled();
    expect(target.querySelector('.failed')).toBeNull();
    expect(drawn(target)).toBe(true);
  });

  it('says so of a drawing that cannot be shown', async () => {
    api.fileRead.mockResolvedValue(bytes('<svg'));
    const { target } = await view('/store/plan.svg');
    target.querySelector('img')!.dispatchEvent(new Event('error'));
    flushSync();
    expect(target.textContent).toContain('This page could not be drawn');
    expect(api.filePage).not.toHaveBeenCalled();
  });
});
