/**
 * The keys of a surface (`SurfaceView.svelte`): the arrows go to the nearest
 * card that way, Ctrl+A chooses all, Delete deletes, Enter opens a card and
 * enters a stack, Escape lets go of what is chosen; Ctrl+G makes a stack of
 * what is chosen, Ctrl+Shift+G takes one apart, Ctrl+J joins, Alt with the
 * arrows moves one among those beside it; Ctrl+0, Ctrl++ and Ctrl+- show it
 * all and zoom. What each does is the surface's, through `SurfaceKeys`.
 */

import { keyOf } from '$lib/shell/keys.svelte';
import type { Direction } from './geometry';

export interface SurfaceKeys {
  arrow: (direction: Direction) => void;
  all: () => void;
  remove: () => boolean;
  enter: () => void;
  escape: () => boolean;
  gather: () => void;
  takeApart: () => void;
  join: () => void;
  shift: (by: -1 | 1) => void;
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
export function surfaceKey(event: KeyboardEvent, to: SurfaceKeys): boolean {
  const key = keyOf(event);
  const ctrl = event.ctrlKey || event.metaKey;
  if (ctrl && !event.altKey) {
    if (key === 'g' && !event.shiftKey) to.gather();
    else if (key === 'g' && event.shiftKey) to.takeApart();
    else if (key === 'j' && !event.shiftKey) to.join();
    else if (key === 'a') to.all();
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
  if (event.key === 'Enter') {
    to.enter();
    return true;
  }
  if (event.key === 'Delete' || event.key === 'Backspace') return to.remove();
  if (event.key === 'Escape') return to.escape();
  return false;
}
