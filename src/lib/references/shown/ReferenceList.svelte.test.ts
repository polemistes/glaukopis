import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and followed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);

const { flushSync, mount, unmount } = await import('svelte');
const { notesUi } = await import('./notes.svelte');
const { default: ReferenceList } = await import('./ReferenceList.svelte');

let done = () => {};
afterEach(() => {
  done();
  notesUi.open = null;
});

/** The list of three works, and what opens one of them. */
function shown() {
  const entries = ['Bakker', 'Foley', 'Lord'].map((authors) => ({
    ...{ id: authors.toLowerCase(), authors, title: authors, type: 'book', attachments: 0 },
  }));
  const onopen = vi.fn();
  const list = mount(ReferenceList, {
    target: document.body,
    props: { entries: entries as never, selection: [], onopen },
  });
  flushSync();
  done = () => void unmount(list);
  const at = document.querySelector<HTMLElement>('[role="listbox"]')!;
  at.focus();
  return { at, onopen };
}
const press = (key: string) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  document.activeElement!.dispatchEvent(event);
  flushSync();
  return event.defaultPrevented;
};
/** The row that is said to who hears the list read aloud. */
const said = (at: HTMLElement) =>
  document.getElementById(at.getAttribute('aria-activedescendant') ?? '')?.dataset.id;
const notes = () =>
  [...document.querySelectorAll<HTMLElement>('.note-button')].map((b) => b.tabIndex);

describe('the list of references by the keys', () => {
  it('says which row the arrows have come to, and Tab comes to the note of that alone', () => {
    const { at } = shown();
    expect(said(at)).toBeUndefined();
    expect(notes()).toEqual([-1, -1, -1]);
    press('ArrowDown');
    press('ArrowDown');
    expect(said(at)).toBe('foley');
    expect(notes()).toEqual([-1, 0, -1]);
  });

  it('leaves Enter on the button of the note to the button, and takes the arrows there', () => {
    const { at, onopen } = shown();
    press('ArrowDown');
    document.querySelector<HTMLElement>('.note-button')!.focus();
    expect(['Enter', 'Tab'].map(press)).toEqual([false, false]);
    expect(document.activeElement).toBe(document.querySelector('.note-button'));
    expect(onopen).not.toHaveBeenCalled();
    press('ArrowDown');
    expect(document.activeElement).toBe(at);
    expect(said(at)).toBe('foley');
    press('Enter');
    expect(onopen).toHaveBeenCalledTimes(1);
  });
});
