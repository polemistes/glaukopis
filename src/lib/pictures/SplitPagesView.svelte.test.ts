import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Fold } from '$lib/api/files';
import type { ImageFold } from '$lib/api/splitting';

// The view is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('$lib/../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('$lib/../../node_modules/svelte/src/reactivity/index-client.js'),
);
// A small picture of the store is asked of the Rust side: here it is none.
vi.mock('$lib/figures/pictures.svelte', () => ({
  pictures: { of: () => ({ url: null, state: 'absent' }) },
}));
/** jsdom measures nothing: the list is as high as it says, and told so once. */
vi.stubGlobal(
  'ResizeObserver',
  class {
    #seen: (entries: unknown[]) => void;
    constructor(seen: (entries: unknown[]) => void) {
      this.#seen = seen;
    }
    observe() {
      this.#seen([]);
    }
    unobserve() {}
    disconnect() {}
  },
);
const api = vi.hoisted(() => ({ folds: vi.fn(), split: vi.fn() }));
vi.mock('$lib/api/splitting', () => ({
  notebookImageFolds: api.folds,
  notebookSplitImages: api.split,
}));
vi.mock('$lib/api/ocr', () => ({
  PICTURE_ENDINGS: ['png', 'jpg', 'jpeg'],
  ocrStop: vi.fn(async () => {}),
  onProgress: async () => () => {},
}));
const line = vi.hoisted(() => ({
  dialogs: { working: null as string | null, stop: null as (() => void) | null },
}));
vi.mock('$lib/library/references.svelte', () => line);
vi.mock('$lib/ui/toast.svelte', () => ({ toasts: { show: vi.fn() }, notifyError: vi.fn() }));
const opened = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('$lib/notebook/tree/open.svelte', () => ({
  theSnippets: {
    open: async () => opened.notebook,
    get current() {
      return opened.notebook;
    },
  },
}));
vi.mock('$lib/notebook/pdf-pages.svelte', () => ({ showStack: vi.fn() }));

const { flushSync, mount, unmount } = await import('svelte');
const { default: SplitPagesView } = await import('./SplitPagesView.svelte');
const { splitPages } = await import('./split-pages.svelte');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');

const hashOf = (n: number) => String(n).padStart(64, 'f');
const sure = (at: number): Fold => ({ at, confidence: 0.95, sure: true });
const FOLDS: ImageFold[] = [
  { hash: hashOf(1), width: 1200, height: 1600, fold: null, angle: 0 },
  { hash: hashOf(2), width: 2400, height: 1600, fold: sure(0.46), angle: 0 },
  { hash: hashOf(3), width: 2400, height: 1600, fold: sure(0.48), angle: 0 },
  {
    hash: hashOf(4),
    width: 2400,
    height: 1600,
    fold: { at: 0.5, confidence: 0.1, sure: false },
    angle: 0,
  },
];
/** The same, the second and the cover found crooked. */
const CROOKED: ImageFold[] = FOLDS.map((f, i) => ({ ...f, angle: [12, -32, 0, 0][i] }));

let done = () => {};
beforeEach(() => {
  splitPages.cancel();
  api.folds.mockReset().mockResolvedValue(FOLDS);
  api.split.mockReset();
  line.dialogs.working = null;
  line.dialogs.stop = null;
});
afterEach(() => {
  done();
  done = () => {};
  splitPages.cancel();
});

async function setUp() {
  const nb = treeKeptNowhere();
  const ids = [1, 2, 3, 4].map((n) =>
    nb.addImageSnippet(
      { hash: hashOf(n), extension: 'jpg', name: `Book ${n}.jpg` },
      { name: n === 1 ? 'Cover' : `Page ${n}` },
    ),
  );
  const stack = nb.addStack({ name: 'Book' });
  nb.layInStack(stack, ids);
  opened.notebook = nb;
  const target = document.body.appendChild(document.createElement('div'));
  const view = mount(SplitPagesView, { target });
  done = () => {
    unmount(view);
    target.remove();
  };
  await splitPages.ask(nb.project, [stack]);
  flushSync();
  const q = <T extends Element = HTMLElement>(selector: string) =>
    target.querySelector<T>(selector);
  const all = (selector: string) => [...target.querySelectorAll<HTMLElement>(selector)];
  return { nb, ids, target, q, all };
}

describe('the view of the images of a stack split together', () => {
  it('says what it is of and how many images are to be split and how many are not sure, with a card to each image', async () => {
    const { q, all, ids } = await setUp();
    expect(q('h2')!.textContent!.trim()).toBe('Split the pages of “Book”');
    expect(q('[data-split-pages-count]')!.textContent!.trim()).toBe('3 of 4 to be split');
    expect(q('[data-split-pages-unsure]')!.textContent!.trim()).toBe('One not sure');
    expect(
      all('[data-split-card]').map((c) => [c.dataset.splitCard, c.dataset.split, c.dataset.unsure]),
    ).toEqual([
      [ids[0], 'false', 'false'],
      [ids[1], 'true', 'false'],
      [ids[2], 'true', 'false'],
      [ids[3], 'true', 'true'],
    ]);
    // The lines stand where the folds were found, and the one not sure in the middle, marked with a sign.
    expect(all('[data-split-card] [data-split-frame]').map((f) => f.dataset.at)).toEqual([
      '0.4600',
      '0.4800',
      '0.5000',
    ]);
    expect(all('[data-split-unsure]')).toHaveLength(1);
  });

  it('is shown a moment while the folds are looked for', async () => {
    api.folds.mockReturnValue(new Promise(() => {}));
    const nb = treeKeptNowhere();
    const id = nb.addImageSnippet(
      { hash: hashOf(1), extension: 'jpg', name: 'a.jpg' },
      { name: 'A' },
    );
    opened.notebook = nb;
    const target = document.body.appendChild(document.createElement('div'));
    const view = mount(SplitPagesView, { target });
    done = () => {
      unmount(view);
      target.remove();
    };
    void splitPages.ask(nb.project, [id]);
    await Promise.resolve();
    flushSync();
    expect(target.querySelector('[data-split-pages]')!.getAttribute('data-phase')).toBe('looking');
    expect(target.textContent).toContain('Looking for the folds');
    expect(target.querySelector('[data-split-card]')).toBeNull();
  });

  it('a press on the mark of an image changes whether it is split, and the count with it', async () => {
    const { q, all } = await setUp();
    const marks = all('[data-split-mark]');
    marks[0].click();
    marks[1].click();
    flushSync();
    expect(all('[data-split-card]').map((c) => c.dataset.split)).toEqual([
      'true',
      'false',
      'true',
      'true',
    ]);
    expect(q('[data-split-pages-count]')!.textContent!.trim()).toBe('3 of 4 to be split');
    expect(marks[0].getAttribute('aria-pressed')).toBe('true');
    expect(marks[1].getAttribute('aria-pressed')).toBe('false');
  });

  it('puts every line at the median with Same place for all, and the not sure count goes', async () => {
    const { q, all } = await setUp();
    q('[data-split-pages-alike]')!.click();
    flushSync();
    expect(all('[data-split-card] [data-split-frame]').map((f) => f.dataset.at)).toEqual([
      '0.4700',
      '0.4700',
      '0.4700',
    ]);
    expect(q('[data-split-pages-unsure]')).toBeNull();
    expect(all('[data-split-unsure]')).toHaveLength(0);
  });

  it('moves a line by its keys, and the image is then no more marked as not sure', async () => {
    const { q, all } = await setUp();
    const card = all('[data-split-card]')[3];
    const line = card.querySelector<HTMLElement>('[data-split-line]')!;
    line.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    flushSync();
    expect(card.querySelector<HTMLElement>('[data-split-frame]')!.dataset.at).toBe('0.5100');
    expect(card.dataset.unsure).toBe('false');
    expect(q('[data-split-pages-unsure]')).toBeNull();
  });

  it('has the order of the pages and what is cut away for all, which the lines show', async () => {
    const { target, all } = await setUp();
    const radios = [...target.querySelectorAll<HTMLButtonElement>('[role=radio]')];
    expect(radios.map((r) => r.textContent!.trim())).toEqual([
      'Left page first',
      'Right page first',
      'None',
      'A little',
      'More',
    ]);
    radios[1].click();
    radios[4].click();
    flushSync();
    expect(splitPages.now!.leftFirst).toBe(false);
    expect(splitPages.now!.cut).toBe('more');
    expect(
      all('[data-split-card] [data-split-number]')
        .slice(0, 2)
        .map((n) => n.textContent!.trim()),
    ).toEqual(['2', '1']);
    expect(all('[data-split-card] .shade').length).toBe(3);
  });

  it('shows an image large, to put its line, with the one before and after, and back', async () => {
    const { q, all, ids } = await setUp();
    all('[data-split-enlarge]')[1].click();
    flushSync();
    expect(q('[data-split-large]')!.dataset.splitLarge).toBe(ids[1]);
    expect(q('[data-split-grid]')).toBeNull();
    expect(q('[data-split-large] [data-split-frame]')!.dataset.at).toBe('0.4600');
    q('[data-split-next]')!.click();
    flushSync();
    expect(q('[data-split-large]')!.dataset.splitLarge).toBe(ids[2]);
    q('[data-split-previous]')!.click();
    q('[data-split-previous]')!.click();
    flushSync();
    expect(q('[data-split-large]')!.dataset.splitLarge).toBe(ids[0]);
    expect(q<HTMLButtonElement>('[data-split-previous]')!.disabled).toBe(true);
    expect(q('[data-split-large] [data-split-line]')).toBeNull();
    q('[data-split-back]')!.click();
    flushSync();
    expect(q('[data-split-large]')).toBeNull();
    expect(q('[data-split-grid]')).not.toBeNull();
  });

  it('Escape leaves the large image first and then the view', async () => {
    const { q, all } = await setUp();
    all('[data-split-enlarge]')[2].click();
    flushSync();
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    flushSync();
    expect(q('[data-split-large]')).toBeNull();
    expect(splitPages.now).not.toBeNull();
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    flushSync();
    expect(splitPages.now).toBeNull();
    expect(q('[data-split-pages]')).toBeNull();
  });

  it('Cancel leaves it, and Split waits for something to be split', async () => {
    const { q, all } = await setUp();
    const go = q<HTMLButtonElement>('[data-split-pages-go]')!;
    expect(go.disabled).toBe(false);
    for (const mark of all('[data-split-mark]'))
      if (mark.getAttribute('aria-pressed') === 'true') mark.click();
    flushSync();
    expect(go.disabled).toBe(true);
    q('[data-split-pages-cancel]')!.click();
    flushSync();
    expect(splitPages.now).toBeNull();
  });
});

describe('each page straightened, in the view', () => {
  it('has the choice on at first, which can be changed while the images are chosen', async () => {
    const { q } = await setUp();
    const box = q<HTMLInputElement>('[data-split-pages-straighten]')!;
    expect(box.checked).toBe(true);
    expect(box.closest('label')!.textContent!.trim()).toBe('Straighten each page');
    box.click();
    flushSync();
    expect(splitPages.now!.straighten).toBe(false);
    expect(box.checked).toBe(false);
  });

  it('draws each image turned by the angle found for it, and not turned where the choice is off', async () => {
    api.folds.mockResolvedValue(CROOKED);
    const { q, all } = await setUp();
    const turns = () => all('[data-split-card] .turn').map((t) => t.style.transform);
    expect(turns()).toEqual(['rotate(1.2deg)', 'rotate(-3.2deg)', '', '']);
    q('[data-split-pages-straighten]')!.click();
    flushSync();
    expect(turns()).toEqual(['', '', '', '']);
  });

  it('has the angle of the large image set by hand, with the slider of the editor, whichever the choice', async () => {
    api.folds.mockResolvedValue(CROOKED);
    const { q, all, ids } = await setUp();
    q('[data-split-pages-straighten]')!.click();
    flushSync();
    all('[data-split-enlarge]')[2].click();
    flushSync();
    expect(q('[data-split-large]')!.dataset.splitLarge).toBe(ids[2]);
    const slider = q<HTMLInputElement>('[data-split-large] [data-edit-slider=angle] input')!;
    expect(slider.value).toBe('0');
    // No Find here: the angle was found with the folds.
    expect(q('[data-split-large] [data-edit-find]')).toBeNull();
    slider.value = '-14';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    expect(splitPages.now!.cards[2].own).toBe(-14);
    expect(q('[data-split-large] .turn')!.style.transform).toBe('rotate(-1.4deg)');
    // Lines are drawn over it while the slider is held.
    expect(q('[data-straight-guides]')).toBeNull();
    slider.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    flushSync();
    expect(q('[data-split-large] [data-straight-guides]')).not.toBeNull();
    slider.dispatchEvent(new Event('pointerup', { bubbles: true }));
    flushSync();
    expect(q('[data-straight-guides]')).toBeNull();
    q('[data-split-back]')!.click();
    flushSync();
    expect(all('[data-split-card] .turn').map((t) => t.style.transform)).toEqual([
      '',
      '',
      'rotate(-1.4deg)',
      '',
    ]);
  });
});
