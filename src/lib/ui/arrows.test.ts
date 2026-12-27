import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followArrows } from './arrows';

let done = () => {};
const chosen = vi.fn();
beforeEach(() => {
  done = followArrows();
  chosen.mockReset();
  document.body.innerHTML = `
    <div contenteditable="true">Words</div><button id="sort"></button>
    <div role="radiogroup"><button role="radio" id="a"></button><button role="radio" disabled></button>
      <button role="radio" id="b"></button><button role="radio" id="c"></button></div>`;
  document
    .querySelectorAll('[role="radio"]')
    .forEach((one) => one.addEventListener('click', () => chosen(one.id)));
});
afterEach(() => done());

const press = (key: string) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  document.activeElement!.dispatchEvent(event);
  return event.defaultPrevented;
};

describe('the arrows on a button', () => {
  it('choose among those of which one is chosen, past one that cannot be, and round', () => {
    document.getElementById('a')!.focus();
    ['ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].forEach(press);
    expect(chosen.mock.calls.flat()).toEqual(['b', 'c', 'a', 'c', 'a', 'c']);
    expect(document.activeElement!.id).toBe('c');
  });

  it('do not move the cursor in the text behind it', () => {
    document.getElementById('sort')!.focus();
    expect(press('ArrowDown')).toBe(false);
    document
      .getSelection()!
      .setPosition(document.querySelector('[contenteditable]')!.firstChild, 2);
    expect(['ArrowDown', 'Home'].map(press)).toEqual([true, true]);
    expect(press('Enter')).toBe(false);
  });
});
