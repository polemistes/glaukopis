import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The place is mounted and pressed, so with the browser's Svelte.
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
// The core: pieces sent, and what was sent taken in as one thing collected.
const api = vi.hoisted(() => ({
  notebookTakePiece: vi.fn(async (..._: unknown[]) => {}),
  notebookTakeDropped: vi.fn(async (..._: unknown[]) => {}),
  /** The document the photographs were for. */
  into: vi.fn((_: string | undefined) => {}),
  collectedTake: vi.fn(
    async (_files: { ticket: string; name: string }[], _camera: boolean) => 'thing',
  ),
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<object>()),
  notebookTakePiece: api.notebookTakePiece,
  notebookTakeDropped: api.notebookTakeDropped,
}));
vi.mock('$lib/api/collected', async (original) => ({
  ...(await original<object>()),
  collectedTake: api.collectedTake,
}));
// What is collected made documents (`making.ts`), here only taken in as one thing.
vi.mock('./making', async () => {
  const { collectFiles } = await import('./taking');
  return {
    collectSent: vi.fn(
      async (sent: { ticket: string; name: string }[], camera: boolean, into?: string) => {
        api.into(into);
        await api.collectedTake(sent, camera);
        return [];
      },
    ),
    collect: vi.fn(async (files: File[], camera: boolean) => ({
      made: [],
      failed: (await collectFiles(files, camera)).failed,
    })),
  };
});

/** The names of the files the last taking took in, and whether as the camera's. */
const lastTaken = () => {
  const [files, camera] = api.collectedTake.mock.calls.at(-1)!;
  return { names: files.map((f) => f.name), camera };
};

const { flushSync, mount, tick, unmount } = await import('svelte');
const { cameras, openWebCamera } = await import('./camera');
const { INBOX_PLACE, places } = await import('./places.svelte');
const { default: CameraPlace } = await import('./CameraPlace.svelte');

let done = () => {};

/** The window's shape, as the phone is held: upright, or turned on its side. */
function held(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: height, configurable: true });
  window.dispatchEvent(new Event('resize'));
}

/** Whether the page is hidden, as when the phone is locked. */
let hiddenNow = false;
Object.defineProperty(document, 'hidden', { configurable: true, get: () => hiddenNow });
function locked(hidden: boolean) {
  hiddenNow = hidden;
  document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() => {
  vi.clearAllMocks();
  hiddenNow = false;
  held(400, 800);
  globalThis.URL.createObjectURL ??= () => 'blob:photograph';
  globalThis.URL.revokeObjectURL ??= () => {};
});

afterEach(() => {
  done();
  done = () => {};
  cameras.open = openWebCamera;
});

const settle = async () => {
  for (let i = 0; i < 5; i++) {
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  flushSync();
};

/** A camera that shows nothing, whose photographs are three bytes of a JPEG each. */
function aCamera() {
  const stop = vi.fn();
  const opened = vi.fn();
  cameras.open = async () => (
    opened(),
    {
      camera: {
        stream: null,
        longest: 4000,
        take: async () => new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' }),
        stop,
      },
    }
  );
  return { stop, opened };
}

async function setUp(props: { into?: string } = {}) {
  places.begin();
  places.go({ at: 'camera' });
  const target = document.createElement('div');
  document.body.append(target);
  const place = mount(CameraPlace, { target, props });
  flushSync();
  await settle();
  let mounted = true;
  const leave = () => {
    if (!mounted) return;
    mounted = false;
    unmount(place);
    target.remove();
  };
  done = leave;
  const q = <E extends HTMLElement = HTMLElement>(selector: string) =>
    target.querySelector<E>(selector);
  const press = async (selector: string) => {
    q(selector)!.click();
    flushSync();
    await settle();
  };
  return { q, press, leave };
}

describe('the camera screen', () => {
  it('stays open, counts the photographs taken, and collects them as one thing where it is left by Done', async () => {
    const { stop } = aCamera();
    const { q, press, leave } = await setUp();
    expect(q('[data-phone-camera]')!.dataset.phoneCamera).toBe('open');
    expect(q('[data-phone-camera-last]')).toBeNull();
    for (let i = 0; i < 3; i++) await press('[data-phone-shutter]');
    expect(q('[data-phone-camera-count]')!.textContent!.trim()).toBe('3 photographs');
    expect(q('[data-phone-camera-last]')).toBeTruthy();
    // Each was sent as it was taken, and none taken in yet.
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(3);
    expect(api.collectedTake).not.toHaveBeenCalled();
    await press('[data-phone-camera-done]');
    expect(places.current).toEqual(INBOX_PLACE);
    leave();
    await vi.waitFor(() => expect(stop).toHaveBeenCalled());
    await vi.waitFor(() => expect(api.collectedTake).toHaveBeenCalledTimes(1));
    const taken = lastTaken();
    expect(taken.camera).toBe(true);
    // In the order they were taken.
    expect(taken.names).toEqual([
      expect.stringMatching(/-1\.jpg$/),
      expect.stringMatching(/-2\.jpg$/),
      expect.stringMatching(/-3\.jpg$/),
    ]);
  });

  it('takes every press of the shutter, pressed faster than a photograph is taken, and all of them where it is left at once', async () => {
    let slow = 0;
    cameras.open = async () => ({
      camera: {
        stream: null,
        longest: 4000,
        take: () =>
          new Promise<Blob>((done) =>
            setTimeout(
              () => done(new Blob([new Uint8Array([0xff, 0xd8, ++slow])], { type: 'image/jpeg' })),
              20,
            ),
          ),
        stop: () => {},
      },
    });
    const { q, leave } = await setUp();
    for (let i = 0; i < 4; i++) q('[data-phone-shutter]')!.click();
    places.up();
    leave();
    await vi.waitFor(() => expect(api.collectedTake).toHaveBeenCalledTimes(1));
    expect(lastTaken().names).toHaveLength(4);
  });

  it('deletes the last photograph when it is looked at, what was sent of it thrown away', async () => {
    aCamera();
    const { q, press, leave } = await setUp();
    await press('[data-phone-shutter]');
    await press('[data-phone-shutter]');
    await press('[data-phone-camera-last]');
    expect(q('[data-phone-camera-looking]')).toBeTruthy();
    // Back closes it, and the camera is there.
    places.back();
    flushSync();
    expect(q('[data-phone-camera-looking]')).toBeNull();
    expect(places.current.at).toBe('camera');
    await press('[data-phone-camera-last]');
    await press('[data-phone-camera-delete]');
    expect(q('[data-phone-camera-looking]')).toBeNull();
    expect(q('[data-phone-camera-count]')!.textContent!.trim()).toBe('1 photograph');
    await vi.waitFor(() => expect(api.notebookTakeDropped).toHaveBeenCalledTimes(1));
    await press('[data-phone-camera-done]');
    leave();
    await vi.waitFor(() => expect(api.collectedTake).toHaveBeenCalledTimes(1));
    expect(lastTaken().names).toHaveLength(1);
  });

  it('collects nothing where nothing was taken', async () => {
    aCamera();
    const { press, leave } = await setUp();
    await press('[data-phone-camera-done]');
    leave();
    await settle();
    expect(api.collectedTake).not.toHaveBeenCalled();
    expect(api.notebookTakePiece).not.toHaveBeenCalled();
  });

  it('opens the system’s camera where there is no camera of its own, and collects its photograph as the camera’s', async () => {
    cameras.open = async () => ({ none: 'small' });
    const clicked = vi.fn();
    const field = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(clicked);
    const { q } = await setUp();
    field.mockRestore();
    expect(q('[data-phone-camera]')!.dataset.phoneCamera).toBe('system');
    expect(clicked).toHaveBeenCalledTimes(1);
    const input = q<HTMLInputElement>('[data-phone-camera-input]')!;
    const photograph = new File([new Uint8Array([1, 2, 3])], 'IMG_1.jpg', { type: 'image/jpeg' });
    Object.defineProperty(input, 'files', { value: [photograph], configurable: true });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(places.current).toEqual(INBOX_PLACE);
    await vi.waitFor(() => expect(api.collectedTake).toHaveBeenCalledTimes(1));
    expect(lastTaken()).toEqual({ names: ['IMG_1.jpg'], camera: true });
  });

  it('goes back to the list where the system’s camera is left with nothing taken', async () => {
    cameras.open = async () => ({ none: 'refused' });
    const field = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    const { q } = await setUp();
    field.mockRestore();
    q('[data-phone-camera-input]')!.dispatchEvent(new Event('cancel'));
    expect(places.current).toEqual(INBOX_PLACE);
  });

  it('stands along the phone’s bottom when turned on its side, at the right or the left, without opening the camera anew or losing what was taken', async () => {
    const { opened } = aCamera();
    const { q, press } = await setUp();
    expect(q('[data-phone-camera]')!.dataset.phoneCameraEdge).toBe('below');
    expect(q('[data-phone-bar]')).toBeTruthy();
    await press('[data-phone-shutter]');
    const video = q('video');
    // Turned to the left: the bottom is at the right.
    Object.defineProperty(screen, 'orientation', {
      value: { type: 'landscape-primary', angle: 90 },
      configurable: true,
    });
    held(800, 400);
    flushSync();
    expect(q('[data-phone-camera]')!.dataset.phoneCameraEdge).toBe('right');
    expect(q('[data-phone-bar]')).toBeNull();
    const column = q('[data-phone-camera-column]')!;
    expect(column.querySelector('[data-phone-back]')).toBeTruthy();
    expect(column.querySelector('[data-phone-shutter]')).toBeTruthy();
    expect(column.querySelector('[data-phone-camera-done]')).toBeTruthy();
    expect(column.querySelector('[data-phone-camera-last]')).toBeTruthy();
    expect(q('[data-phone-camera-count]')!.textContent!.trim()).toBe('1 photograph');
    // Turned to the right: at the left.
    Object.defineProperty(screen, 'orientation', {
      value: { type: 'landscape-secondary', angle: 270 },
      configurable: true,
    });
    held(800, 400);
    flushSync();
    expect(q('[data-phone-camera]')!.dataset.phoneCameraEdge).toBe('left');
    // A photograph looked at has Close and Delete in the column too.
    await press('[data-phone-camera-last]');
    const looking = q('[data-phone-camera-looking]')!;
    expect(looking.querySelector('.column [data-phone-camera-close]')).toBeTruthy();
    expect(looking.querySelector('.column [data-phone-camera-delete]')).toBeTruthy();
    await press('[data-phone-camera-close]');
    held(400, 800);
    flushSync();
    expect(q('[data-phone-camera]')!.dataset.phoneCameraEdge).toBe('below');
    expect(q('video')).toBe(video);
    expect(opened).toHaveBeenCalledTimes(1);
    await press('[data-phone-shutter]');
    expect(q('[data-phone-camera-count]')!.textContent!.trim()).toBe('2 photographs');
    // @ts-expect-error: the screen's own again.
    delete screen.orientation;
  });

  it('lets the camera go when the page is hidden and opens it again when it is shown, what was taken kept and the shutter working', async () => {
    const { stop, opened } = aCamera();
    const { q, press, leave } = await setUp();
    await press('[data-phone-shutter]');
    locked(true);
    await settle();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(q('[data-phone-camera]')!.dataset.phoneCamera).toBe('opening');
    locked(false);
    await settle();
    expect(opened).toHaveBeenCalledTimes(2);
    expect(q('[data-phone-camera]')!.dataset.phoneCamera).toBe('open');
    expect(q('[data-phone-camera-count]')!.textContent!.trim()).toBe('1 photograph');
    await press('[data-phone-shutter]');
    expect(q('[data-phone-camera-count]')!.textContent!.trim()).toBe('2 photographs');
    await press('[data-phone-camera-done]');
    leave();
    await vi.waitFor(() => expect(api.collectedTake).toHaveBeenCalledTimes(1));
    expect(lastTaken().names).toHaveLength(2);
    expect(stop).toHaveBeenCalledTimes(2);
  });

  it('is left as by Done, keeping what was taken, where the camera cannot be opened again', async () => {
    aCamera();
    const { press, leave } = await setUp();
    await press('[data-phone-shutter]');
    locked(true);
    await settle();
    cameras.open = async () => ({ none: 'refused' });
    locked(false);
    await settle();
    expect(places.current).toEqual(INBOX_PLACE);
    leave();
    await vi.waitFor(() => expect(api.collectedTake).toHaveBeenCalledTimes(1));
    expect(lastTaken().names).toHaveLength(1);
  });

  it('leaves the system’s camera alone when the page is hidden for it', async () => {
    cameras.open = async () => ({ none: 'small' });
    const field = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    const { q } = await setUp();
    field.mockRestore();
    locked(true);
    locked(false);
    await settle();
    expect(q('[data-phone-camera]')!.dataset.phoneCamera).toBe('system');
    expect(places.current.at).toBe('camera');
  });

  it('adds the photographs to the document it was opened from, though the place that said so is gone when it is left', async () => {
    aCamera();
    let into: string | undefined = 'the-document';
    const { press, leave } = await setUp({
      get into() {
        return into;
      },
    });
    await press('[data-phone-shutter]');
    into = undefined;
    await press('[data-phone-camera-done]');
    leave();
    await vi.waitFor(() => expect(api.collectedTake).toHaveBeenCalledTimes(1));
    expect(api.into).toHaveBeenCalledWith('the-document');
  });
});
