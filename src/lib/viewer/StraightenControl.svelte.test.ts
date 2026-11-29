import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and pressed, so with the browser's Svelte: the tests otherwise run
// with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { default: StraightenControl } = await import('./StraightenControl.svelte');

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
  vi.useRealTimers();
});

function setUp(
  angle: number,
  options: { onfind?: () => Promise<number | null>; disabled?: boolean } = {},
) {
  const target = document.createElement('div');
  document.body.append(target);
  const onchange = vi.fn();
  const ongrid = vi.fn();
  const control = mount(StraightenControl, {
    target,
    props: { angle, onchange, ongrid, ...options },
  });
  flushSync();
  done = () => {
    unmount(control);
    target.remove();
  };
  return {
    target,
    onchange,
    ongrid,
    slider: target.querySelector<HTMLInputElement>('input[type=range]')!,
    shown: () => target.querySelector('[data-amount]')?.textContent?.trim(),
    reset: target.querySelector<HTMLButtonElement>('[data-edit-as-it-was]')!,
    find: () => target.querySelector<HTMLButtonElement>('[data-edit-find]'),
  };
}

function press(slider: HTMLInputElement, key: string, shiftKey = false) {
  const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
  slider.dispatchEvent(event);
  flushSync();
  return event;
}

describe('the slider that straightens', () => {
  it('goes from minus ten degrees to ten in tenths and shows the angle', () => {
    const { slider, shown } = setUp(-14);
    expect([slider.min, slider.max, slider.step]).toEqual(['-100', '100', '1']);
    expect(slider.value).toBe('-14');
    expect(shown()).toBe('-1.4°');
    expect(slider.getAttribute('aria-label')).toBe('Straighten');
    done();
    expect(setUp(0).shown()).toBe('0.0°');
  });

  it('gives the angle it is moved to', () => {
    const { slider, onchange } = setUp(0);
    slider.value = '37';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    expect(onchange).toHaveBeenLastCalledWith(37);
  });

  it('is moved a tenth by the arrow keys, a degree with Shift, and never beyond ten degrees', () => {
    const { slider, onchange } = setUp(5);
    expect(press(slider, 'ArrowRight').defaultPrevented).toBe(true);
    expect(onchange).toHaveBeenLastCalledWith(6);
    press(slider, 'ArrowUp');
    expect(onchange).toHaveBeenLastCalledWith(6);
    press(slider, 'ArrowLeft');
    expect(onchange).toHaveBeenLastCalledWith(4);
    press(slider, 'ArrowDown');
    expect(onchange).toHaveBeenLastCalledWith(4);
    press(slider, 'ArrowRight', true);
    expect(onchange).toHaveBeenLastCalledWith(15);
    press(slider, 'ArrowLeft', true);
    expect(onchange).toHaveBeenLastCalledWith(-5);
    done();
    const edge = setUp(95);
    press(edge.slider, 'ArrowRight', true);
    expect(edge.onchange).toHaveBeenLastCalledWith(100);
    // Other keys are left to the browser.
    expect(press(edge.slider, 'Tab').defaultPrevented).toBe(false);
  });

  it('is set back to nothing by the small button, which is out of the way where it is nothing', () => {
    const { reset, onchange } = setUp(-14);
    expect(reset.disabled).toBe(false);
    reset.click();
    expect(onchange).toHaveBeenCalledWith(0);
    done();
    const none = setUp(0);
    expect(none.reset.disabled).toBe(true);
    expect(none.reset.classList.contains('hidden')).toBe(true);
  });

  it('tells while it is held or moved, so that lines are drawn over the image', () => {
    vi.useFakeTimers();
    const { slider, ongrid } = setUp(0);
    slider.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(ongrid).toHaveBeenLastCalledWith(true);
    slider.dispatchEvent(new Event('pointerup', { bubbles: true }));
    expect(ongrid).toHaveBeenLastCalledWith(false);
    // By the keys the lines stay up a moment after the last one.
    press(slider, 'ArrowRight');
    expect(ongrid).toHaveBeenLastCalledWith(true);
    vi.advanceTimersByTime(300);
    press(slider, 'ArrowRight');
    vi.advanceTimersByTime(500);
    expect(ongrid).toHaveBeenLastCalledWith(true);
    vi.advanceTimersByTime(400);
    expect(ongrid).toHaveBeenLastCalledWith(false);
  });

  it('cannot be moved while the edit is being kept', () => {
    const { slider, reset, onchange } = setUp(-14, { disabled: true, onfind: async () => -20 });
    expect(slider.disabled).toBe(true);
    expect(reset.disabled).toBe(true);
    press(slider, 'ArrowRight');
    expect(onchange).not.toHaveBeenCalled();
  });
});

describe('Find', () => {
  it('is there only where something can look for the angle', () => {
    expect(setUp(0).find()).toBeNull();
    done();
    expect(
      setUp(0, { onfind: async () => -20 })
        .find()
        ?.textContent?.trim(),
    ).toBe('Find');
  });

  it('asks, and sets the slider to the angle found, saying nothing', async () => {
    const onfind = vi.fn(async () => -32);
    const { find, target, onchange } = setUp(0, { onfind });
    find()!.click();
    await new Promise((resolve) => setTimeout(resolve));
    flushSync();
    expect(onfind).toHaveBeenCalledTimes(1);
    expect(onchange).toHaveBeenCalledTimes(1);
    expect(onchange).toHaveBeenCalledWith(-32);
    expect(target.querySelector('[data-edit-no-lines]')).toBeNull();
  });

  it('says that no lines of text were found, and says it no more once the slider is moved', async () => {
    const { find, target, slider, onchange } = setUp(12, { onfind: async () => null });
    find()!.click();
    await new Promise((resolve) => setTimeout(resolve));
    flushSync();
    expect(target.querySelector('[data-edit-no-lines]')?.textContent?.trim()).toBe(
      'No lines of text found',
    );
    // The slider stays where it was.
    expect(slider.value).toBe('12');
    expect(onchange).not.toHaveBeenCalled();
    press(slider, 'ArrowRight');
    expect(target.querySelector('[data-edit-no-lines]')).toBeNull();
  });

  it('shows that it is looking, and is not asked again meanwhile', async () => {
    let answer: (found: number | null) => void = () => {};
    const onfind = vi.fn(() => new Promise<number | null>((resolve) => (answer = resolve)));
    const { find, target } = setUp(0, { onfind });
    find()!.click();
    flushSync();
    expect(target.querySelector('[role=progressbar]')).not.toBeNull();
    expect(find()!.disabled).toBe(true);
    find()!.click();
    expect(onfind).toHaveBeenCalledTimes(1);
    answer(-5);
    await new Promise((resolve) => setTimeout(resolve));
    flushSync();
    expect(target.querySelector('[role=progressbar]')).toBeNull();
  });
});
