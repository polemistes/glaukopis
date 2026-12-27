import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { followRing, isByKeys } from './ring';

let done = () => {};
beforeEach(() => {
  done = followRing();
  document.body.innerHTML = '<button id="a"></button><button id="b"></button>';
  // jsdom knows no focus that is shown; the web view shows none after a press.
  const matches = Element.prototype.matches;
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, css) {
    return css === ':focus-visible' ? false : matches.call(this, css);
  });
});
afterEach(() => {
  done();
  vi.restoreAllMocks();
});

it('marks what the keys come to, also where the pointer gave the focus last, and nothing that is pressed', () => {
  const [a, b] = [...document.querySelectorAll<HTMLElement>('button')];
  a.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  a.focus();
  expect(isByKeys(a)).toBe(false);
  a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  b.focus();
  expect([a, b].map(isByKeys)).toEqual([false, true]);
  a.focus();
  expect([a, b].map(isByKeys)).toEqual([true, false]);
});
