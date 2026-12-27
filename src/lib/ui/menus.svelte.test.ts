import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and followed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { default: MenuHost } = await import('./MenuHost.svelte');
const { closeMenu, openMenu } = await import('./menu.svelte');
const { followRing } = await import('./ring');

let shown: Record<string, unknown>[] = [];
afterEach(() => {
  closeMenu();
  for (const one of shown) void unmount(one);
  shown = [];
  document.body.replaceChildren();
});

const press = (key: string, at: Element = document.activeElement!, more: KeyboardEventInit = {}) =>
  at.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more }));

describe('a menu gone through by the keys', () => {
  const does = vi.fn();
  function menu() {
    shown.push(mount(MenuHost, { target: document.body, props: {} }));
    openMenu(document.body, [
      { label: 'Alpha', action: () => does('Alpha') },
      { label: 'Beta', checked: false, action: () => does('Beta') },
      { kind: 'submenu', label: 'More', items: [{ label: 'Alder', action: () => {} }] },
      { label: 'Apple', action: () => does('Apple') },
    ]);
    flushSync();
    return document.querySelector<HTMLElement>('.menu')!;
  }
  /** The item that is said to who hears the menu read aloud. */
  const said = (at: HTMLElement) =>
    document.getElementById(at.getAttribute('aria-activedescendant') ?? '')?.textContent?.trim();

  it('brings what they come to into view, and says it', () => {
    const at = menu();
    const seen = vi.fn();
    for (const item of at.querySelectorAll('[data-index]'))
      (item as HTMLElement).scrollIntoView = () => seen(item.textContent!.trim());
    press('ArrowDown', at);
    flushSync();
    expect(said(at)).toBe('Alpha');
    press('End', at);
    flushSync();
    expect(said(at)).toBe('Apple');
    expect(seen.mock.calls.flat()).toEqual(['Alpha', 'Apple']);
  });

  it('marks the first line as it is opened by a key, and none as it is pressed', () => {
    const done = followRing();
    const button = document.body.appendChild(document.createElement('button'));
    button.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(said(menu())).toBeUndefined();
    closeMenu();
    press('Enter', button);
    const at = menu();
    expect(said(at)).toBe('Alpha');
    // The key that opened it, held down, does nothing in it.
    press('Enter', at, { repeat: true });
    expect(does).not.toHaveBeenCalled();
    press('m', at);
    press('ArrowRight', at);
    flushSync();
    expect(said([...document.querySelectorAll<HTMLElement>('.menu')].at(-1)!)).toBe('Alder');
    done();
  });

  it('comes to the first by its letter where none has been come to', () => {
    const at = menu();
    press('a', at);
    flushSync();
    expect(said(at)).toBe('Alpha');
    press('a', at);
    flushSync();
    expect(said(at)).toBe('Apple');
  });

  it('keeps to them where the menu is scrolled under a pointer that lies still', () => {
    const at = menu();
    const items = at.querySelectorAll('[data-index]');
    const point = (i: number, x: number) =>
      items[i].dispatchEvent(new MouseEvent('pointerenter', { screenX: x, screenY: 5 }));
    point(1, 5);
    press('ArrowDown', at);
    point(3, 5);
    flushSync();
    expect(said(at)).toBe('More');
    point(3, 6);
    flushSync();
    expect(said(at)).toBe('Apple');
  });

  it('is closed by Shift+Tab as by Tab', () => {
    const at = menu();
    press('Unidentified', at, { code: 'Tab', shiftKey: true });
    flushSync();
    expect(document.querySelector('.menu')).toBeNull();
  });

  it('says of an item whether it is chosen, that it opens another menu, and whether that is open', () => {
    const at = menu();
    const chosen = [...at.querySelectorAll('[role="menuitemcheckbox"]')];
    expect(
      chosen.map((one) => [one.textContent!.trim(), one.getAttribute('aria-checked')]),
    ).toEqual([['Beta', 'false']]);
    const more = at.querySelector('[data-index="2"]')!;
    expect([more.getAttribute('aria-haspopup'), more.getAttribute('aria-expanded')]).toEqual([
      'menu',
      'false',
    ]);
    press('m', at);
    press('ArrowRight', at);
    flushSync();
    expect(more.getAttribute('aria-expanded')).toBe('true');
  });
});
