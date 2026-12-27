import { afterEach, describe, expect, it, vi } from 'vitest';

/** What is told where a field that is watched has another size. */
let resized: (() => void)[] = [];
vi.stubGlobal(
  'ResizeObserver',
  class {
    constructor(told: () => void) {
      resized.push(told);
    }
    observe() {}
    disconnect() {
      resized = [];
    }
  },
);
afterEach(() => (resized = []));

const { grow } = await import('./grow');

/** A field in which a line takes so many letters as it is wide, and each line twenty pixels. */
function field(value: string, width: number) {
  const el = document.createElement('textarea');
  el.value = value;
  const size = { width };
  Object.defineProperty(el, 'clientWidth', { get: () => size.width });
  Object.defineProperty(el, 'scrollHeight', {
    get: () => Math.ceil(el.value.length / size.width) * 20,
  });
  return { el, size };
}

describe('a field that is as high as its words', () => {
  it('is higher where it becomes narrower, and lower where it becomes wider', () => {
    const { el, size } = field('a'.repeat(100), 50);
    const grown = grow(el, { value: el.value, most: 260 });
    expect(el.style.height).toBe('42px');
    size.width = 20;
    resized.forEach((told) => told());
    expect(el.style.height).toBe('102px');
    size.width = 100;
    resized.forEach((told) => told());
    expect(el.style.height).toBe('22px');
    grown.destroy();
    expect(resized).toEqual([]);
  });

  it('keeps within the least and the most', () => {
    const { el, size } = field('a'.repeat(100), 100);
    grow(el, { value: el.value, least: 72, most: 90 });
    expect(el.style.height).toBe('72px');
    size.width = 10;
    resized.forEach((told) => told());
    expect(el.style.height).toBe('90px');
  });
});
