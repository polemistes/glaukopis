/**
 * A box taken away, and what it contained back in the text (sketch 20a): from
 * the menu of where it holds, under a line, and by Delete or Backspace while
 * the box is taken. Of one that was drawn on its page, that page; of one of
 * the design, all pages that have it by what is said at the place that is
 * shown (`Adjusting.letBoxGo`). One step of undo.
 */

import Undo2 from '@lucide/svelte/icons/undo-2';
import type { MapBox } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';
import type { Adjusting } from '../adjusting.svelte';
import { stepOf } from '../ways';

/** The box that is taken, where it is one and can be taken away: never the box of the running text that the design has. */
export function boxToLetGo(adjusting: Adjusting): MapBox | null {
  const now = adjusting.now;
  const box = now?.there?.box;
  if (!now || !box || stepOf(now.way) !== 'box') return null;
  if (now.drawn) return box;
  if (box.carries === 'text' || box.carries === 'beside') return null;
  const place = adjusting.place;
  return box.path && place && place.at !== 'here' ? box : null;
}

/** Whether what a box contains stands somewhere in the text when the box is gone. */
const fromTheText = (box: MapBox) =>
  ['element', 'part', 'figure', 'text', 'beside'].includes(box.carries);

/** What the menu of where it holds has besides, under a line: back into the text. */
export function backItems(adjusting: Adjusting): MenuItem[] {
  const box = boxToLetGo(adjusting);
  if (!box || !fromTheText(box)) return [];
  return [
    { kind: 'separator' },
    { label: t('pages-back-into-text'), icon: Undo2, action: () => adjusting.letBoxGo() },
  ];
}

/** Whether the keys go to a field, where they write and take nothing away. */
const inField = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');

/**
 * Delete and Backspace take away the box that is taken, where the keys are
 * those of the pages (`here`) and no field has them. Gives what lets go of
 * them.
 */
export function letGoByKeys(adjusting: Adjusting, here: () => boolean): () => void {
  const onkeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
    if (inField(event.target) || !here() || !boxToLetGo(adjusting)) return;
    event.preventDefault();
    adjusting.letBoxGo();
  };
  window.addEventListener('keydown', onkeydown);
  return () => window.removeEventListener('keydown', onkeydown);
}
