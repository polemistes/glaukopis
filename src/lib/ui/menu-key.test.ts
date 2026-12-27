import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followMenuKey } from './menu-key';

let done = () => {};
beforeEach(() => {
  done = followMenuKey();
  document.body.innerHTML = `<section><button></button>
    <div role="listbox" tabindex="0" aria-activedescendant="two"><p id="one"></p><p id="two"><b></b></p></div>
    <div id="text" contenteditable="true" tabindex="0"></div></section>`;
});
afterEach(() => done());

const at = (css: string) => document.querySelector<HTMLElement>(css)!;
const key = (init: KeyboardEventInit) =>
  document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
  );
/** A right click on something, as the web view tells of it; what of the page heard it, from the innermost. */
function rightClick(on: HTMLElement) {
  const heard: string[] = [];
  const hear = (event: Event) =>
    heard.push((event.currentTarget as HTMLElement).id || (event.currentTarget as Element).tagName);
  const all = document.querySelectorAll('section, section *');
  all.forEach((el) => el.addEventListener('contextmenu', hear));
  on.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
  all.forEach((el) => el.removeEventListener('contextmenu', hear));
  return heard;
}

describe('the key for a menu', () => {
  it('is for the button that has the focus, though its round corner is not under the point', () => {
    at('button').focus();
    key({ key: 'F10', shiftKey: true });
    expect(rightClick(at('section'))).toEqual(['BUTTON', 'SECTION']);
    // Once: a right click after that falls where it falls.
    expect(rightClick(at('section'))).toEqual(['SECTION']);
  });

  it('is for the row that the keys have come to in a list, also where it falls on another', () => {
    at('[role="listbox"]').focus();
    key({ key: 'ContextMenu' });
    expect(rightClick(at('#one'))[0]).toBe('two');
    key({ key: 'ContextMenu' });
    expect(rightClick(at('b'))[0]).toBe('B');
  });

  it('is left as it comes in a text, where the cursor is', () => {
    Object.defineProperty(at('#text'), 'isContentEditable', { value: true });
    at('#text').focus();
    key({ key: 'ContextMenu' });
    expect(rightClick(at('section'))).toEqual(['SECTION']);
  });

  it('opens no second menu where the key has opened one, and does not swallow the next right click', () => {
    const open = vi.fn((event: Event) => event.preventDefault());
    at('button').addEventListener('keydown', open);
    at('button').focus();
    key({ key: 'ContextMenu' });
    expect(open).toHaveBeenCalled();
    expect(rightClick(at('button'))).toEqual([]);
    // Where the web view tells of no right click then, the next is one by the pointer.
    key({ key: 'ContextMenu' });
    at('button').dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(rightClick(at('button'))).toEqual(['BUTTON', 'SECTION']);
  });
});
