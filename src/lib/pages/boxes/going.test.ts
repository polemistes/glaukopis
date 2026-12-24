import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap, PageOf } from '$lib/api/pages';
import { isForTextIn } from './going';

describe('a page that was added for a text', () => {
  const box = (name: string, more: Partial<MapBox>): MapBox => ({
    ...{ name, x: 0, y: 0, width: 9, height: 9, things: [] },
    ...{ carries: 'text' },
    ...more,
  });
  const text = box('text', {});
  const header = box('header', { carries: 'element', said: 'h', same: true });
  const page = (added: boolean) => ({ laid: { design: 'text', added } }) as PageOf;
  const map = (...boxes: MapBox[]) => ({ number: 2, boxes }) as PageMap;

  it('is there for the only box on it that has one that goes on', () => {
    expect(isForTextIn(page(true), map(text, header), text)).toBe(true);
    expect(isForTextIn(page(true), map(text, header), header)).toBe(false);
    // The page that repeats itself, and one with another such text, can do without it.
    expect(isForTextIn(page(false), map(text, header), text)).toBe(false);
    const other = box('two', { carries: 'element', said: 'b' });
    expect(isForTextIn(page(true), map(text, other), text)).toBe(false);
    // One that was drawn there is no text of all such pages.
    expect(isForTextIn(page(true), map(text, { ...other, drawn: true }), text)).toBe(true);
  });
});
