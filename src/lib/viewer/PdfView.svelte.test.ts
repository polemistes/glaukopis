import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileFacts, PageLines } from '$lib/api/viewer';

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
const api = vi.hoisted(() => ({
  filePage: vi.fn(async () => new ArrayBuffer(1)),
  filePageLines: vi.fn(),
  fileFacts: vi.fn(),
}));
vi.mock('$lib/api/viewer', async (actual) => ({
  ...(await actual<typeof import('$lib/api/viewer')>()),
  ...api,
}));
vi.mock('$lib/api/ocr', async (actual) => ({
  ...(await actual<typeof import('$lib/api/ocr')>()),
  ocrStop: async () => {},
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { pagesOf, selectedLines } = await import('$lib/notebook/from-file');
const { viewers } = await import('./viewers.svelte');
const { default: PdfView } = await import('./PdfView.svelte');

const COUNT = 9;
const facts: FileFacts = {
  name: 'treatise.pdf',
  picture: false,
  pages: COUNT,
  sizes: Array.from({ length: COUNT }, () => [400, 600]),
  labels: Array.from({ length: COUNT }, (_, i) => String(i + 1)),
  locked: false,
  outline: [],
};

let done: (() => void) | undefined;
beforeEach(() => {
  api.filePageLines.mockImplementation(async (_file: string, n: number): Promise<PageLines> => ({
    number: n,
    label: String(n),
    width: 400,
    height: 600,
    lines: [{ text: `The line of page ${n}`, left: 50, right: 350, top: 60, bottom: 72 }],
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  URL.createObjectURL = () => 'blob:page';
  URL.revokeObjectURL = () => {};
  // A side in which a page fills more than the height of the view.
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(500);
});
afterEach(() => {
  done?.();
  document.getSelection()?.removeAllRanges();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function settled() {
  for (let i = 0; i < 10; i++) {
    await new Promise((next) => setTimeout(next));
    await tick();
  }
  flushSync();
}

async function shown() {
  const target = document.createElement('div');
  document.body.append(target);
  const view = mount(PdfView, {
    target,
    props: {
      file: 'H1',
      facts,
      place: { page: 1, at: 0 },
      zoom: null,
      tab: 'tab',
      onplace: () => {},
      onmiddle: () => {},
      onzoom: () => {},
    },
  });
  done = () => {
    unmount(view);
    target.remove();
  };
  await settled();
  const scroller = target.querySelector<HTMLElement>('[data-viewer-pages]')!;
  return {
    target,
    /** Goes to a page as the scrolling does. */
    async goTo(page: number) {
      view.goToPlace({ page, at: 0 });
      await settled();
    },
    standing: () =>
      [...scroller.querySelectorAll<HTMLElement>('[data-page]')].map((p) => Number(p.dataset.page)),
    words: (page: number) =>
      scroller.querySelector(`[data-page-text="${page}"] .line span`)?.firstChild as Text,
  };
}

/** The selection as it is made by the pointer, which the document tells of. */
async function select(from: Text, to: Text, end = to.length) {
  document.getSelection()!.setBaseAndExtent(from, 0, to, end);
  document.dispatchEvent(new Event('selectionchange'));
  await settled();
}

describe('the pages of a PDF', () => {
  it('stand in the document where they are near the view alone', async () => {
    const { goTo, standing } = await shown();
    expect(standing()).toEqual([1, 2, 3]);
    await goTo(9);
    expect(standing()).toEqual([6, 7, 8, 9]);
  });

  it('keep the words that are selected, however far the view is scrolled from them', async () => {
    const { target, goTo, standing, words } = await shown();
    const first = words(1);
    // Pressed on the first page, and with Shift on the last.
    await select(first, first, 0);
    await goTo(9);
    expect(words(1)).toBe(first);
    await select(first, words(9));
    const range = document.getSelection()!.getRangeAt(0);
    expect(selectedLines(target, range)).toEqual(
      Array.from({ length: 9 }, (_, i) => `The line of page ${i + 1}`),
    );
    expect(pagesOf(target, range)).toEqual([1, 9]);
    // Those far from the view are there for their words, and are not drawn.
    expect(target.querySelector('[data-page="4"] canvas')).toBeNull();
    // What is selected is there still where one has gone on reading.
    await goTo(1);
    expect(words(9).data).toBe('The line of page 9');
    expect(document.getSelection()!.toString()).toContain('The line of page 5');
    // With nothing selected in them they are let go.
    document.getSelection()!.removeAllRanges();
    document.dispatchEvent(new Event('selectionchange'));
    await settled();
    expect(standing()).toEqual([1, 2, 3]);
  });

  it('have what is known of the file asked for anew where it is gone', async () => {
    const ask = vi.spyOn(viewers, 'ask').mockResolvedValue();
    api.filePage.mockRejectedValueOnce({ kind: 'not-found', message: '' });
    await shown();
    expect(ask).toHaveBeenCalledWith('H1');
  });
});
