import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepFocus } from './focus-kept';

let done = () => {};
beforeEach(() => {
  vi.useFakeTimers();
  done = keepFocus();
  document.body.innerHTML = `
    <button id="elsewhere"></button>
    <section data-window-part><button id="first"></button><p tabindex="0" id="row"></p>
      <input id="field" /><button id="undo"></button></section>`;
});
afterEach(() => {
  done();
  vi.useRealTimers();
});

const the = (id: string) => document.getElementById(id) as HTMLButtonElement;
/** A key on what has the focus, what it did, and what has the focus after it. */
const after = (did: () => void, wait = 60) => {
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true }));
  did();
  vi.advanceTimersByTime(wait);
  return document.activeElement!.id;
};

describe('the focus, where a key takes away what has it', () => {
  it('goes back to what had it before a field that is gone', () => {
    the('row').focus();
    the('field').focus();
    expect(after(() => the('field').remove())).toBe('row');
  });

  it('goes to the first in the same part where nothing that had it is there', () => {
    the('elsewhere').focus();
    the('row').focus();
    expect(after(() => the('row').remove())).toBe('first');
  });

  it('is looked after also where what the key asked for takes a moment', () => {
    the('row').focus();
    the('field').focus();
    const gone = () => setTimeout(() => the('field').remove(), 200);
    expect(after(gone)).toBe('field');
    vi.advanceTimersByTime(400);
    expect(document.activeElement!.id).toBe('row');
  });

  it('is left where it was let go of on purpose, or something else has it', () => {
    the('row').focus();
    expect(after(() => the('row').blur())).toBe('');
    the('field').focus();
    const goes = () => {
      the('field').remove();
      the('elsewhere').focus();
    };
    expect(after(goes)).toBe('elsewhere');
  });

  it('is left where it was lost before the key, as by a press', () => {
    the('row').focus();
    the('field').focus();
    the('field').remove();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true }));
    vi.advanceTimersByTime(2000);
    expect(document.activeElement).toBe(document.body);
  });

  it('is left in a menu and a popover, which give it back themselves', () => {
    the('row').focus();
    const over = document.body.appendChild(document.createElement('div'));
    over.className = 'popover';
    over.innerHTML = '<button id="in"></button>';
    the('in').focus();
    expect(after(() => over.remove())).toBe('');
  });
});
