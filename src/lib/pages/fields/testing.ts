/** What the tests of the fields share: a field mounted as the panel has it, which gets back what it told, and the ways to it. */

import { flushSync, mount, unmount, type Component } from 'svelte';
import { vi } from 'vitest';

/** The browser's, which jsdom does not have. */
export function stubBrowser() {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.scrollTo ??= () => {};
}

const mounted: (() => void)[] = [];
/** Takes away all that was mounted. */
export function clear() {
  while (mounted.length) mounted.pop()!();
  document.body.replaceChildren();
}

/** A field on the page, and what it has told. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function show(field: Component<any>, props: Record<string, unknown>) {
  const target = document.createElement('div');
  document.body.append(target);
  const told: unknown[][] = [];
  const tell = (...args: unknown[]) =>
    void told.push(args.length === 1 ? (args as never)[0] : args);
  const one = mount(field, { target, props: { label: 'Field', onchange: tell, ...props } });
  flushSync();
  mounted.push(() => void unmount(one));
  return { target, told: told as unknown[], tell };
}

/** What is said for those who cannot see it, without which a field cannot be found. */
export function named<T extends HTMLElement = HTMLInputElement>(label: string, at = 0): T {
  const found = document.querySelectorAll<T>(`[aria-label="${label}"]:not([role="group"])`)[at];
  if (!found) throw new Error(`nothing is called ${label}`);
  return found;
}
export const all = <T extends HTMLElement = HTMLElement>(css: string) => [
  ...document.querySelectorAll<T>(css),
];
export const one = <T extends HTMLElement = HTMLButtonElement>(css: string): T => {
  const found = document.querySelector<T>(css);
  if (!found) throw new Error(`there is no ${css}`);
  return found;
};

export function press(el: HTMLElement) {
  el.click();
  flushSync();
}
/** Opens what a button of a field opens, and waits until the cursor is in it. */
export async function open() {
  press(one('.face'));
  await settled();
}
/** Waits for what comes a moment after. */
export async function settled() {
  await new Promise((done) => setTimeout(done));
  flushSync();
}

/** A key given to what has the cursor; whether it was left for the window. */
export function key(of: string, el: Element = document.activeElement!): boolean {
  let left = false;
  const seen = () => (left = true);
  window.addEventListener('keydown', seen);
  el.dispatchEvent(new KeyboardEvent('keydown', { key: of, bubbles: true, cancelable: true }));
  window.removeEventListener('keydown', seen);
  flushSync();
  return left;
}
/** Writes in a field, without being done with it. */
export function write(el: HTMLInputElement, words: string) {
  el.focus();
  el.value = words;
  el.dispatchEvent(new InputEvent('input', { bubbles: true }));
  flushSync();
}
/** Chooses in a list as the web view does: it is opened by a press, and tells of what is chosen only where that is another than was chosen as it opened. */
export function choose(select: HTMLSelectElement, value: string) {
  select.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  const at = [...select.options].findIndex((option) => option.value === value);
  if (at < 0) throw new Error(`there is no ${value} in the list`);
  if (at === select.selectedIndex) return;
  select.selectedIndex = at;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  flushSync();
}
/** Goes from a field. */
export function leave(el: HTMLElement) {
  el.blur();
  flushSync();
}
/** Writes in a field, and gives it Enter. */
export function say(el: HTMLInputElement, words: string) {
  write(el, words);
  key('Enter', el);
}
