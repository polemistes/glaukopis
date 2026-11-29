import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Split } from '$lib/api/files';

// The row is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { default: EditRow } = await import('./EditRow.svelte');
const { nothing } = await import('./editing');

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
});

function setUp(
  forSnippet: boolean,
  splitting: Split | null = null,
  finding = false,
  onfind?: () => Promise<number | null>,
) {
  const target = document.createElement('div');
  document.body.append(target);
  const kept = vi.fn();
  const onsplitting = vi.fn();
  const onsplit = vi.fn();
  const onchange = vi.fn();
  const row = mount(EditRow, {
    target,
    props: {
      edit: { ...nothing(), brightness: 120 },
      facts: { width: 800, height: 600, ending: 'png', editable: true, tooLarge: false },
      cropping: false,
      keeping: false,
      forSnippet,
      splitting,
      finding,
      onfind,
      onchange,
      oncropping: () => {},
      onsplitting,
      onsplit,
      onkeep: kept,
      oncancel: () => {},
    },
  });
  flushSync();
  done = () => {
    unmount(row);
    target.remove();
  };
  return {
    target,
    keep: target.querySelector<HTMLButtonElement>('[data-edit-keep]')!,
    kept,
    onsplitting,
    onsplit,
    onchange,
  };
}

const LINE: Split = { at: 0.46, leftFirst: true, cut: 0 };

describe('the row of an image being edited', () => {
  it('keeps the edited image as a new file where it is the image of a file', () => {
    const { keep, kept } = setUp(false);
    expect(keep.textContent?.trim()).toBe('Keep as a new file');
    keep.click();
    expect(kept).toHaveBeenCalledTimes(1);
  });

  it('only says Keep where it is the image of a snippet, which the edited image takes the place of', () => {
    const { keep, kept } = setUp(true);
    expect(keep.textContent?.trim()).toBe('Keep');
    keep.click();
    expect(kept).toHaveBeenCalledTimes(1);
  });
});

describe('the split of an image in two, in the row', () => {
  it('has a button beside the crop that turns it on and, where it is on, off', () => {
    const off = setUp(false);
    const button = off.target.querySelector<HTMLButtonElement>('[data-edit-split]')!;
    expect(button.getAttribute('aria-label')).toBe('Split');
    expect(off.target.querySelector('[data-edit-split-choices]')).toBeNull();
    button.click();
    expect(off.onsplitting).toHaveBeenCalledWith(true);
    done();
    const on = setUp(false, LINE);
    on.target.querySelector<HTMLButtonElement>('[data-edit-split]')!.click();
    expect(on.onsplitting).toHaveBeenCalledWith(false);
  });

  it('offers the order of the pages and what is cut away while it is on, and says what it keeps', () => {
    const { target, keep, onsplit } = setUp(false, LINE);
    const choices = target.querySelector('[data-edit-split-choices]')!;
    const radios = [...choices.querySelectorAll<HTMLButtonElement>('[role=radio]')];
    expect(radios.map((r) => r.textContent?.trim())).toEqual([
      'Left page first',
      'Right page first',
      'None',
      'A little',
      'More',
    ]);
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'true',
      'false',
      'false',
    ]);
    radios[1].click();
    expect(onsplit).toHaveBeenLastCalledWith({ ...LINE, leftFirst: false });
    radios[3].click();
    expect(onsplit).toHaveBeenLastCalledWith({ ...LINE, cut: 0.01 });
    radios[4].click();
    expect(onsplit).toHaveBeenLastCalledWith({ ...LINE, cut: 0.02 });
    // The split is a change that may be kept, though nothing else is changed.
    expect(keep.disabled).toBe(false);
    expect(keep.textContent?.trim()).toBe('Keep as two files');
  });

  it('keeps two snippets where the image is a snippet’s', () => {
    expect(setUp(true, LINE).keep.textContent?.trim()).toBe('Keep as two snippets');
  });

  it('shows that the fold is being looked for', () => {
    expect(setUp(false, LINE, true).target.querySelector('[role=progressbar]')).not.toBeNull();
    done();
    expect(setUp(false, LINE, false).target.querySelector('[role=progressbar]')).toBeNull();
  });
});

describe('Start again, with a split', () => {
  it('undoes the split too', () => {
    const { target, onsplitting } = setUp(false, LINE);
    const again = target.querySelector<HTMLButtonElement>('[data-edit-start-again]')!;
    expect(again.disabled).toBe(false);
    again.click();
    expect(onsplitting).toHaveBeenCalledWith(false);
  });
});

describe('the slight turn, in the row', () => {
  it('has the slider that straightens beside the colours, which changes the angle of the edit and nothing else', () => {
    const { target, onchange } = setUp(false);
    const slider = target.querySelector<HTMLInputElement>('[data-edit-slider=angle] input')!;
    expect(slider.getAttribute('aria-label')).toBe('Straighten');
    slider.value = '-14';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    expect(onchange).toHaveBeenLastCalledWith({ ...nothing(), brightness: 120, angle: -14 });
  });

  it('has Find where the side can look for the angle', () => {
    expect(setUp(false).target.querySelector('[data-edit-find]')).toBeNull();
    done();
    const { target } = setUp(false, null, false, async () => -20);
    expect(target.querySelector('[data-edit-find]')).not.toBeNull();
  });

  it('sets the angle of the edit to what Find finds', async () => {
    const { target, onchange } = setUp(false, null, false, async () => -32);
    target.querySelector<HTMLButtonElement>('[data-edit-find]')!.click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(onchange).toHaveBeenLastCalledWith({ ...nothing(), brightness: 120, angle: -32 });
  });

  it('is a change that may be kept, though nothing else is changed, and Start again takes it away', () => {
    const target = document.createElement('div');
    document.body.append(target);
    const onchange = vi.fn();
    const row = mount(EditRow, {
      target,
      props: {
        edit: { ...nothing(), angle: 14 },
        facts: { width: 800, height: 600, ending: 'png', editable: true, tooLarge: false },
        cropping: false,
        keeping: false,
        onchange,
        oncropping: () => {},
        onkeep: () => {},
        oncancel: () => {},
      },
    });
    flushSync();
    const keep = target.querySelector<HTMLButtonElement>('[data-edit-keep]')!;
    expect(keep.disabled).toBe(false);
    target.querySelector<HTMLButtonElement>('[data-edit-start-again]')!.click();
    expect(onchange).toHaveBeenCalledWith(nothing());
    unmount(row);
    target.remove();
  });
});

describe('Keep for all in the stack, in the row', () => {
  function withStack(
    keepsForAll: boolean,
    edit = { ...nothing(), brightness: 120 },
    split: Split | null = null,
  ) {
    const target = document.createElement('div');
    document.body.append(target);
    const onkeep = vi.fn();
    const onkeepall = vi.fn();
    const row = mount(EditRow, {
      target,
      props: {
        edit,
        facts: { width: 800, height: 600, ending: 'png', editable: true, tooLarge: false },
        cropping: false,
        keeping: false,
        forSnippet: true,
        keepsForAll,
        splitting: split,
        onchange: () => {},
        oncropping: () => {},
        onkeep,
        onkeepall,
        oncancel: () => {},
      },
    });
    flushSync();
    done = () => {
      unmount(row);
      target.remove();
    };
    return {
      all: target.querySelector<HTMLButtonElement>('[data-edit-keep-all]'),
      keep: target.querySelector<HTMLButtonElement>('[data-edit-keep]')!,
      onkeep,
      onkeepall,
    };
  }

  it('is a second button beside Keep where the snippet lies in a stack of images, and Keep is as it was', () => {
    const { all, keep, onkeep, onkeepall } = withStack(true);
    expect(all!.textContent?.trim()).toBe('Keep for all in the stack');
    expect(keep.textContent?.trim()).toBe('Keep');
    all!.click();
    expect(onkeepall).toHaveBeenCalledTimes(1);
    expect(onkeep).not.toHaveBeenCalled();
    keep.click();
    expect(onkeep).toHaveBeenCalledTimes(1);
  });

  it('is not there where the snippet lies loose or alone', () => {
    expect(withStack(false).all).toBeNull();
  });

  it('waits for something to be changed', () => {
    expect(withStack(true, nothing()).all!.disabled).toBe(true);
    done();
    expect(withStack(true, { ...nothing(), angle: 5 }).all!.disabled).toBe(false);
  });

  it('is not offered where the image is split, which is two pages of one image', () => {
    expect(withStack(true, nothing(), { at: 0.46, leftFirst: true, cut: 0 }).all).toBeNull();
  });
});
