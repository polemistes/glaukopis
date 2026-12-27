/**
 * The menu of a right click on an image or an equation in a text: what is done
 * with it, and not with the element whose text it stands in. It is the thing
 * that is meant, so it is selected, with its captions going along as they do by
 * the keys. A table has more to it, and a menu of its own (`tables/`).
 */

import BookOpen from '@lucide/svelte/icons/book-open';
import Copy from '@lucide/svelte/icons/copy';
import Scissors from '@lucide/svelte/icons/scissors';
import Trash2 from '@lucide/svelte/icons/trash-2';
import { Fragment, Slice } from 'prosemirror-model';
import { NodeSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import { groupAt, hasCaptionAt, removeGroup, setCaption } from '$lib/editor/base/captions';
import { hooksOf, quietly } from '$lib/editor/base/ui.svelte';
import { t } from '$lib/i18n';
import { copyWritten } from '$lib/references/copying';
import { keysFor } from '$lib/shell/keys.svelte';
import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';

/** Puts a thing and its captions on the clipboard, as the keys do it. Whether it could be. */
async function copyThing(view: EditorView, pos: number): Promise<boolean> {
  const group = groupAt(view.state, pos);
  if (!group) return false;
  const { dom, text } = view.serializeForClipboard(new Slice(Fragment.from(group.nodes), 0, 0));
  return copyWritten(async () => ({ html: dom.innerHTML, text }), null);
}

function removeThing(view: EditorView, pos: number) {
  const tr = removeGroup(view.state, pos);
  if (tr) view.dispatch(tr.scrollIntoView());
  view.focus();
}

/** It is taken away once it is on the clipboard, where it stands there still. */
async function cutThing(view: EditorView, pos: number) {
  const thing = view.state.doc.nodeAt(pos);
  if ((await copyThing(view, pos)) && !view.isDestroyed && view.state.doc.nodeAt(pos) === thing)
    removeThing(view, pos);
}

/** What can be done with what stands at a position, as beside the pages and in the same order. */
function thingItems(view: EditorView, pos: number): MenuItem[] {
  const captioned = hasCaptionAt(view.state, pos);
  const show = hooksOf.get(view)?.showOnPage;
  return [
    {
      label: t('figures-caption'),
      checked: captioned,
      action: () => {
        setCaption(pos, !captioned)(view.state, view.dispatch);
        view.focus();
      },
    },
    {
      label: t('doing-cut'),
      icon: Scissors,
      shortcut: keysFor('pages-cut'),
      action: () => void cutThing(view, pos),
    },
    {
      label: t('doing-copy'),
      icon: Copy,
      shortcut: keysFor('pages-copy'),
      action: () => void copyThing(view, pos),
    },
    {
      label: t('doing-delete'),
      icon: Trash2,
      shortcut: keysFor('pages-delete'),
      danger: true,
      action: () => removeThing(view, pos),
    },
    ...(show
      ? [
          { kind: 'separator' as const },
          { label: t('text-show-on-page'), icon: BookOpen, action: () => show(view, pos) },
        ]
      : []),
  ];
}

/** Opens the menu of what stands at a position, with `more` that can be done with it alone. */
export function openThingMenu(
  event: MouseEvent,
  view: EditorView,
  pos: number | undefined,
  more: () => MenuItem[] = () => [],
) {
  if (pos === undefined || !view.editable) return;
  quietly(view, () =>
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos))),
  );
  view.focus();
  openContextMenu(event, [...thingItems(view, pos), { kind: 'separator' }, ...more()]);
}
