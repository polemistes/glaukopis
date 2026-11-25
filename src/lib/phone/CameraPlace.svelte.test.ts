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
// What the core says of a file sent in pieces and taken in: itself, by a hash of its name.
const api = vi.hoisted(() => ({
  notebookTakePiece: vi.fn(async () => {}),
  notebookTakeDropped: vi.fn(async () => {}),
  notebookTakeWhole: vi.fn(async (_ticket: string, name: string) => {
    const file = { hash: name.padEnd(64, 'x'), name, size: 3, width: null, alt: '' };
    return { file, shown: file, time: null, taken: null, place: null };
  }),
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<object>()),
  ...api,
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');
const { cameras, openWebCamera } = await import('./camera');
const { catching } = await import('./catching.svelte');
const { places } = await import('./places.svelte');
const { default: CameraPlace } = await import('./CameraPlace.svelte');

let done = () => {};

beforeEach(() => {
  vi.clearAllMocks();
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
  cameras.open = async () => ({
    camera: {
      stream: null,
      longest: 4000,
      take: async () => new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' }),
      stop,
    },
  });
  return { stop };
}

async function setUp(nb = new Notebook(), box = nb.receiving) {
  places.begin();
  places.go({ at: 'camera', box });
  const target = document.createElement('div');
  document.body.append(target);
  const place = mount(CameraPlace, { target, props: { notebook: nb, box } });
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
  return { nb, q, press, leave };
}

describe('the camera screen', () => {
  it('stays open, counts the photographs taken, and makes a stack of them where it is left by Done', async () => {
    const { stop } = aCamera();
    const nb = new Notebook();
    const box = nb.addBox('Book');
    const { q, press, leave } = await setUp(nb, box);
    expect(q('[data-phone-camera]')!.dataset.phoneCamera).toBe('open');
    expect(q('[data-phone-camera-last]')).toBeNull();
    for (let i = 0; i < 3; i++) await press('[data-phone-shutter]');
    expect(q('[data-phone-camera-count]')!.textContent!.trim()).toBe('3 photographs');
    expect(q('[data-phone-camera-last]')).toBeTruthy();
    // Each was sent as it was taken, and none taken in yet.
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(3);
    expect(api.notebookTakeWhole).not.toHaveBeenCalled();
    expect(nb.snippets.size).toBe(0);
    await press('[data-phone-camera-done]');
    expect(places.current).toEqual({ at: 'notes' });
    leave();
    await vi.waitFor(() => expect(stop).toHaveBeenCalled());
    await vi.waitFor(() => expect(nb.stacks.size).toBe(1));
    await vi.waitFor(() => expect(catching.taking).toBe(false));
    const [stack] = [...nb.stacks.values()];
    expect(stack.box).toBe(box);
    expect(stack.snippets).toHaveLength(3);
    for (const id of stack.snippets) {
      expect(nb.snippet(id)!.kind).toBe('image');
      expect(nb.snippet(id)!.about.way).toBe('camera');
    }
    // In the order they were taken.
    expect(stack.snippets.map((id) => nb.snippet(id)!.image!.name)).toEqual([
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
    const { nb, q, leave } = await setUp();
    for (let i = 0; i < 4; i++) q('[data-phone-shutter]')!.click();
    places.up();
    leave();
    await vi.waitFor(() => expect(nb.stacks.size).toBe(1));
    expect([...nb.stacks.values()][0].snippets).toHaveLength(4);
  });

  it('makes one photograph an image snippet, and keeps it where it is left by Back', async () => {
    aCamera();
    const { nb, press, leave } = await setUp();
    await press('[data-phone-shutter]');
    places.back();
    expect(places.current).toEqual({ at: 'notes' });
    leave();
    await vi.waitFor(() => expect(nb.snippets.size).toBe(1));
    expect(nb.stacks.size).toBe(0);
    expect(nb.list[0].box).toBe(nb.receiving);
  });

  it('shows the last photograph whole when it is pressed, where it is deleted, and what was sent of it thrown away', async () => {
    aCamera();
    const { nb, q, press, leave } = await setUp();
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
    await vi.waitFor(() => expect(nb.snippets.size).toBe(1));
    expect(nb.stacks.size).toBe(0);
  });

  it('makes nothing where nothing was taken', async () => {
    aCamera();
    const { nb, press, leave } = await setUp();
    await press('[data-phone-camera-done]');
    leave();
    await settle();
    expect(nb.snippets.size).toBe(0);
    expect(api.notebookTakePiece).not.toHaveBeenCalled();
  });

  it('opens the system’s camera where there is no camera of its own, and makes a snippet of its photograph in the list', async () => {
    cameras.open = async () => ({ none: 'small' });
    const clicked = vi.fn();
    const field = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(clicked);
    const { nb, q } = await setUp();
    field.mockRestore();
    expect(q('[data-phone-camera]')!.dataset.phoneCamera).toBe('system');
    expect(clicked).toHaveBeenCalledTimes(1);
    expect(q('[data-phone-camera-system]')).toBeTruthy();
    const input = q<HTMLInputElement>('[data-phone-camera-input]')!;
    const photograph = new File([new Uint8Array([1, 2, 3])], 'IMG_1.jpg', { type: 'image/jpeg' });
    Object.defineProperty(input, 'files', { value: [photograph], configurable: true });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(places.current).toEqual({ at: 'notes' });
    await vi.waitFor(() => expect(nb.snippets.size).toBe(1));
    expect(nb.list[0].about.way).toBe('camera');
  });

  it('goes back to the list where the system’s camera is left with nothing taken', async () => {
    cameras.open = async () => ({ none: 'refused' });
    const field = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    const { q } = await setUp();
    field.mockRestore();
    q('[data-phone-camera-input]')!.dispatchEvent(new Event('cancel'));
    expect(places.current).toEqual({ at: 'notes' });
  });
});
