import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dragNumber, numberDrag, type Landing } from './dragging.svelte';

const landing = (y: number): Landing => ({
  rect: new DOMRect(0, y, 10, 10),
  line: { left: 0, right: 100, top: y, bottom: y + 10 },
});
const at = (type: string, x: number, y: number) =>
  Object.assign(new MouseEvent(type, { clientX: x, clientY: y, button: 0 })) as PointerEvent;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  window.dispatchEvent(at('pointercancel', 0, 0));
  vi.useRealTimers();
});

describe('a number that is dragged', () => {
  it('is over what is under the pointer also where that is scrolled, or has only now come', () => {
    let top = 0;
    const drop = vi.fn();
    const over = (_: number, y: number) => (top < 0 ? null : landing(top + y));
    const again = dragNumber(at('pointerdown', 5, 5), { label: '4', over, drop });
    window.dispatchEvent(new Event('scroll'));
    expect(numberDrag.now).toBe(null);
    window.dispatchEvent(at('pointermove', 5, 50));
    expect(numberDrag.now?.on?.rect.top).toBe(50);
    top = 100;
    window.dispatchEvent(new Event('scroll'));
    expect(numberDrag.now?.on?.rect.top).toBe(150);
    top = -1;
    again();
    expect(numberDrag.now?.on).toBe(null);
    top = 0;
    again();
    window.dispatchEvent(at('pointerup', 5, 50));
    expect(drop.mock.calls[0][0].rect.top).toBe(50);
    // It is over: nothing is shown of it any more.
    again();
    window.dispatchEvent(new Event('scroll'));
    expect(numberDrag.now).toBe(null);
  });

  it('scrolls what it is near the edge of, for as long as there is more of it', () => {
    let left = 3;
    const scrolls = vi.fn((_: number, y: number) => y > 90 && left-- > 0);
    const over = vi.fn(() => null);
    dragNumber(at('pointerdown', 5, 5), { label: '4', over, drop: () => {}, scrolls });
    window.dispatchEvent(at('pointermove', 5, 50));
    vi.advanceTimersByTime(200);
    expect([scrolls.mock.calls.length, left]).toEqual([1, 3]);
    window.dispatchEvent(at('pointermove', 5, 95));
    const before = over.mock.calls.length;
    vi.advanceTimersByTime(500);
    expect([left, over.mock.calls.length - before]).toEqual([-1, 3]);
  });
});
