/**
 * The keys of a surface of cards (`SurfacePage.svelte`): the arrows go to
 * the nearest card on the ground that way, Ctrl+A chooses all that lies on
 * it, Enter expands the cards chosen or collapses them, Escape lets go of
 * what is chosen; Ctrl+G gathers what is chosen under a new element, F2
 * names the one chosen, Alt with the arrows moves a card inside another
 * among those beside it; Shift+F10 or the menu key opens the menu of what is
 * chosen; Ctrl+Z and Ctrl+Shift+Z (or Ctrl+Y) take back and do again what was
 * done on the surface; Ctrl+C copies what is chosen, where no text is marked; Ctrl+0, Ctrl++ and Ctrl+- show it
 * all and zoom. There is no key that takes a thing off the surface. What
 * each does is the surface's, through `CardKeys`.
 */

import { keyOf } from '$lib/shell/keys.svelte';
import type { Direction } from './geometry';

export interface CardKeys {
  arrow: (direction: Direction) => void;
  all: () => void;
  /** Gives whether anything was chosen to be expanded or collapsed. */
  toggle: () => boolean;
  escape: () => boolean;
  /** Copies what is chosen; gives whether it did. */
  copy: () => boolean;
  gather: () => void;
  rename: () => void;
  shift: (by: -1 | 1) => void;
  /** Opens the menu of what is chosen. */
  menu: () => void;
  undo: () => void;
  redo: () => void;
  fit: () => void;
  zoom: (by: number) => void;
}

const ARROWS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** Does what a key on the surface does; gives whether it took the key. */
export function cardKey(event: KeyboardEvent, to: CardKeys): boolean {
  const key = keyOf(event);
  const ctrl = event.ctrlKey || event.metaKey;
  if (ctrl && !event.altKey) {
    if (key === 'c' && !event.shiftKey) return to.copy();
    if (key === 'g' && !event.shiftKey) to.gather();
    else if (key === 'a' && !event.shiftKey) to.all();
    else if (key === 'z' && !event.shiftKey) to.undo();
    else if ((key === 'z' && event.shiftKey) || (key === 'y' && !event.shiftKey)) to.redo();
    else if (key === '0') to.fit();
    else if (key === '=' || key === '+') to.zoom(1.2);
    else if (key === '-') to.zoom(1 / 1.2);
    else return false;
    return true;
  }
  if (event.altKey && !ctrl) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') to.shift(-1);
    else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') to.shift(1);
    else return false;
    return true;
  }
  if (ctrl) return false;
  if (event.key in ARROWS && !event.shiftKey) {
    to.arrow(ARROWS[event.key]);
    return true;
  }
  if (event.key === 'F2') {
    to.rename();
    return true;
  }
  if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
    to.menu();
    return true;
  }
  if (event.key === 'Enter') return to.toggle();
  if (event.key === 'Escape') return to.escape();
  return false;
}
