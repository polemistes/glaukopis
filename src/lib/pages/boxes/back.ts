/**
 * A box taken away, and what it contained back in the text (sketch 20a): from
 * the menu of where it holds, under a line, *Back into the text* where it
 * contained something of the text and *Delete the box* last, and by Delete or
 * Backspace while the box is taken. Every box: an empty one, one that the type
 * gave, and that of the running text. Of one that was drawn on its page, that
 * page; of one of the design, all pages that have it by what is said at the
 * place that is shown, or this page alone, which is then laid by hand, or,
 * where it cannot be, says it of itself (`Adjusting.letBoxGo`). One step of undo.
 */

import Trash2 from '@lucide/svelte/icons/trash-2';
import Undo2 from '@lucide/svelte/icons/undo-2';
import type { MapBox } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';
import type { Adjusting } from '../adjusting.svelte';
import { stepOf } from '../ways';

/** The box that is taken, where it can be taken away at the place that is shown. */
export function boxToLetGo(adjusting: Adjusting): MapBox | null {
  const now = adjusting.now;
  const box = now?.there?.box;
  if (!now || !box || stepOf(now.way) !== 'box') return null;
  if (now.drawn) return box;
  const place = adjusting.place;
  // Of this page alone: one that cannot be laid by hand says it of itself, of every box but the running text's.
  const laid = !!adjusting.about.pages[now.way.page - 1]?.laid;
  if (place?.at === 'here') return (now.map?.design && laid) || box.carries !== 'text' ? box : null;
  return box.path && place ? box : null;
}

/** Whether what a box contains stands somewhere in the text when the box is gone, other than the running text. */
const fromTheText = (box: MapBox) => ['element', 'part', 'figure'].includes(box.carries);

/** What the menu of where it holds has besides, under a line: back into the text, and last, delete the box. */
export function backItems(adjusting: Adjusting): MenuItem[] {
  const box = boxToLetGo(adjusting);
  if (!box) return [];
  const letGo = () => void adjusting.letBoxGo();
  return [
    { kind: 'separator' },
    ...(fromTheText(box) ? [{ label: t('pages-back-into-text'), icon: Undo2, action: letGo }] : []),
    { label: t('pages-delete-box'), icon: Trash2, action: letGo },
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
    void adjusting.letBoxGo();
  };
  window.addEventListener('keydown', onkeydown);
  return () => window.removeEventListener('keydown', onkeydown);
}
