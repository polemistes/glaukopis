import { afterEach, describe, expect, it, vi } from 'vitest';

// The line is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { default: SplitLine } = await import('./SplitLine.svelte');

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
});

function setUp(props: { at?: number; cut?: number; leftFirst?: boolean; active?: boolean } = {}) {
  const target = document.createElement('div');
  document.body.append(target);
  const onchange = vi.fn();
  const shown = mount(SplitLine, {
    target,
    props: { at: 0.46, cut: 0, leftFirst: true, active: true, onchange, ...props },
  });
  flushSync();
  done = () => {
    unmount(shown);
    target.remove();
  };
  return {
    onchange,
    line: target.querySelector<HTMLElement>('[data-split-line]')!,
    numbers: [...target.querySelectorAll('[data-split-number]')].map((n) => n.textContent?.trim()),
    shades: target.querySelectorAll('.shade').length,
    frame: target.querySelector<HTMLElement>('[data-split-frame]')!,
  };
}

const key = (line: HTMLElement, key: string, shiftKey = false) =>
  line.dispatchEvent(
    new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }),
  );

describe('the line an image is split along', () => {
  it('stands where it is told, at a place of the frame', () => {
    const { line, frame } = setUp();
    expect(frame.dataset.at).toBe('0.4600');
    expect(line.style.left).toBe('46%');
    expect(line.getAttribute('aria-valuenow')).toBe('46');
  });

  it('numbers the pages in the order they will have: 1 then 2, or 2 then 1', () => {
    expect(setUp().numbers).toEqual(['1', '2']);
    done();
    expect(setUp({ leftFirst: false }).numbers).toEqual(['2', '1']);
  });

  it('shades what is cut away on both sides of it, and nothing where nothing is', () => {
    expect(setUp().shades).toBe(0);
    done();
    expect(setUp({ cut: 0.02 }).shades).toBe(1);
  });

  it('is moved by the arrow keys, a tenth of a per cent a press and ten times that with Shift', () => {
    const { line, onchange } = setUp();
    key(line, 'ArrowRight');
    expect(onchange).toHaveBeenLastCalledWith(expect.closeTo(0.461, 5));
    key(line, 'ArrowLeft', true);
    expect(onchange).toHaveBeenLastCalledWith(expect.closeTo(0.45, 5));
  });

  it('is not moved where it cannot be changed, and is kept within the frame', () => {
    const still = setUp({ active: false });
    key(still.line, 'ArrowRight');
    expect(still.onchange).not.toHaveBeenCalled();
    done();
    const edge = setUp({ at: 0.98 });
    key(edge.line, 'ArrowRight', true);
    expect(edge.onchange).toHaveBeenLastCalledWith(0.98);
  });
});
