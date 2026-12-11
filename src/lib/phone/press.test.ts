import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LONG, longPress } from './press';

let node: HTMLButtonElement;
let long: ReturnType<typeof vi.fn<() => void>>;
let tap: ReturnType<typeof vi.fn<() => void>>;
let end: () => void;

const pointer = (type: string, x = 10, y = 10, button = 0) =>
  node.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, button }));

beforeEach(() => {
  vi.useFakeTimers();
  node = document.createElement('button');
  document.body.append(node);
  long = vi.fn<() => void>();
  tap = vi.fn<() => void>();
  node.addEventListener('click', () => tap());
  end = longPress(node, () => long());
});

afterEach(() => {
  end();
  node.remove();
  vi.useRealTimers();
});

describe('a long press', () => {
  it('is a press held without moving, and the tap that ends it opens nothing', () => {
    pointer('pointerdown');
    vi.advanceTimersByTime(LONG);
    expect(long).toHaveBeenCalledTimes(1);
    pointer('pointerup');
    node.click();
    expect(tap).not.toHaveBeenCalled();
    // The next tap is a tap.
    pointer('pointerdown');
    pointer('pointerup');
    node.click();
    expect(tap).toHaveBeenCalledTimes(1);
    expect(long).toHaveBeenCalledTimes(1);
  });

  it('is none where the finger moves, as it does to scroll, or lets go before', () => {
    pointer('pointerdown');
    pointer('pointermove', 10, 40);
    vi.advanceTimersByTime(LONG);
    pointer('pointerdown');
    vi.advanceTimersByTime(LONG / 2);
    pointer('pointerup');
    vi.advanceTimersByTime(LONG);
    expect(long).not.toHaveBeenCalled();
  });

  it('is said once where Android says it as the menu of the context too', () => {
    pointer('pointerdown');
    vi.advanceTimersByTime(LONG);
    const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    node.dispatchEvent(menu);
    expect(menu.defaultPrevented).toBe(true);
    expect(long).toHaveBeenCalledTimes(1);
  });

  it('is the menu asked by the mouse, after which a click is a click', () => {
    node.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(long).toHaveBeenCalledTimes(1);
    node.click();
    expect(tap).toHaveBeenCalledTimes(1);
  });
});
