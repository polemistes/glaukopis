/**
 * Menus. One host (`MenuHost.svelte`, mounted once in `App.svelte`) shows
 * whatever menu is open. Any code opens a menu by calling `openMenu`.
 */

import type { Component } from 'svelte';
import { pointRect, type Align, type RectLike, type Side } from './floating';
import { focusAgain } from './focus-again';
import { areKeysLast } from './ring';

export type MenuItem =
  | {
      kind?: 'item';
      label: string;
      /** All of a long label is read: it goes on on the next line, and is not cut off. */
      whole?: boolean;
      /** A second, quieter line under the label. */
      hint?: string;
      /** A quiet word at the end of the line, where a shortcut would stand: what it is now. */
      aside?: string;
      icon?: Component<{ size?: number | string }>;
      /** A dot of this colour, in place of an icon: for a kind of element. */
      colour?: string;
      /** Written as the table of keys writes keys (`Ctrl+Shift+Z`): see `keysFor`. Shown as this computer names them. */
      shortcut?: string;
      disabled?: boolean;
      danger?: boolean;
      checked?: boolean;
      /** How deep it lies in a tree, shown as a margin before its label: see `tree-menu.ts`. */
      depth?: number;
      action: () => void;
    }
  | { kind: 'separator' }
  | { kind: 'heading'; label: string }
  | {
      kind: 'submenu';
      label: string;
      icon?: Component<{ size?: number | string }>;
      disabled?: boolean;
      items: MenuItem[];
    };

export interface OpenMenu {
  anchor: RectLike;
  items: MenuItem[];
  side: Side;
  align: Align;
  minWidth?: number;
  /** Whether the focus stays where it is while the menu is open: see `MenuOptions.keepFocus`. */
  keepFocus?: boolean;
  /** Opened by a key: its first line is marked, so that Enter does it. */
  byKey?: boolean;
  onclose?: () => void;
}

class MenuState {
  current = $state<OpenMenu | null>(null);
  /**
   * What had the focus when the menu opened, taken before the menu takes it,
   * and given it back when the menu closes: the text the writer was in.
   */
  #restore: HTMLElement | null = null;

  open(menu: OpenMenu) {
    if (!this.current && typeof document !== 'undefined')
      this.#restore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.current?.onclose?.();
    this.current = { ...menu, byKey: !menu.keepFocus && areKeysLast() };
  }

  close() {
    const was = this.current;
    this.current = null;
    const restore = this.#restore;
    this.#restore = null;
    if (was && restore?.isConnected && restore !== document.body) focusAgain(restore);
    was?.onclose?.();
  }
}

export const menuState = new MenuState();

export interface MenuOptions {
  side?: Side;
  align?: Align;
  minWidth?: number;
  /**
   * The menu leaves the focus where it is, and a press on it does not take
   * it: for a menu pressed by a finger over a text, so that the cursor stays
   * in the text and a phone's keyboard stays up. Its keys are
   * then not its own.
   */
  keepFocus?: boolean;
  onclose?: () => void;
}

/** Opens a menu beside an element or a rectangle. */
export function openMenu(
  anchor: HTMLElement | RectLike,
  items: MenuItem[],
  options: MenuOptions = {},
) {
  const rect = anchor instanceof HTMLElement ? anchor.getBoundingClientRect() : anchor;
  menuState.open({
    anchor: rect,
    items: tidy(items),
    side: options.side ?? 'bottom',
    align: options.align ?? 'start',
    minWidth: options.minWidth,
    keepFocus: options.keepFocus,
    onclose: options.onclose,
  });
}

/** Opens a menu at the pointer, for `oncontextmenu`. */
export function openContextMenu(event: MouseEvent, items: MenuItem[]) {
  event.preventDefault();
  event.stopPropagation();
  menuState.open({
    anchor: pointRect(event.clientX, event.clientY),
    items: tidy(items),
    side: 'bottom',
    align: 'start',
  });
}

export function closeMenu() {
  menuState.close();
}

/** Removes separators that lead, trail or repeat, in submenus too, so callers can build lists freely. */
function tidy(items: MenuItem[]): MenuItem[] {
  const out: MenuItem[] = [];
  for (const item of items) {
    if (item.kind === 'separator') {
      if (out.length === 0 || out[out.length - 1].kind === 'separator') continue;
    }
    out.push(item.kind === 'submenu' ? { ...item, items: tidy(item.items) } : item);
  }
  while (out.length && out[out.length - 1].kind === 'separator') out.pop();
  return out;
}
