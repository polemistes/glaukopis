/**
 * Undo for editors that share one history with the rest of the project.
 *
 * y-prosemirror has a plugin for this, but it destroys the history when an
 * editor is closed. Here the history belongs to the project; the plugin has
 * each step remember where the cursor was before it and after it, and puts it
 * there as the step is undone or done again. Where what was undone is in
 * another text, or was no text, what shows the project goes there
 * (`Project.onUndone`, `goBackTo`).
 *
 * What is selected can go too, by an undo or as it is taken away in another
 * editor of the same text. y-prosemirror selects anew what stands where it was,
 * and threw where nothing did: the cursor is left there instead.
 */

import type { Node } from 'prosemirror-model';
import {
  AllSelection,
  NodeSelection,
  Plugin,
  PluginKey,
  TextSelection,
  type EditorState,
} from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import {
  getRelativeSelection,
  relativePositionToAbsolutePosition,
  ySyncPluginKey,
  type ProsemirrorBinding,
} from 'y-prosemirror';
import * as Y from 'yjs';
import { remember, stoodAt, type Popped, type Selected } from '$lib/project/model/undone';
import { quietly } from './base/ui.svelte';

type Added = Popped & { origin: unknown; changedParentTypes: Map<unknown, unknown> };

const bindingOf = (state: EditorState): ProsemirrorBinding | undefined =>
  ySyncPluginKey.getState(state)?.binding;

const typeOf = ({ content }: Y.Item) => (content as Partial<Y.ContentType>).type;

/** Whether what is selected in an editor has just been taken out of the shared text, which the editor is not told of yet. */
function isGone({ type, mapping }: ProsemirrorBinding, { selection }: EditorState): boolean {
  if (!(selection instanceof NodeSelection)) return false;
  const { $from, node } = selection;
  let parent: { _start: Y.Item | null } = type;
  for (let depth = 1; depth <= $from.depth + 1; depth++) {
    const wanted = depth > $from.depth ? node : $from.node(depth);
    let item = parent._start;
    // What was taken out is among the others still.
    while (item && mapping.get(typeOf(item)!) !== wanted) item = item.right;
    const found = item && typeOf(item);
    if (!found) return false;
    if (item!.deleted) return true;
    parent = found;
  }
  return false;
}

/**
 * Puts the cursor in an editor where it was as a step was made, or at what was changed, without opening what is
 * selected there. Whether that is in its text.
 */
export function goBackTo(view: EditorView, { type, anchor, head }: Selected): boolean {
  const { state } = view;
  const binding = bindingOf(state);
  const [from, to] = [anchor, head].map((place) =>
    binding
      ? relativePositionToAbsolutePosition(binding.doc, binding.type, place, binding.mapping)
      : null,
  );
  const { doc, tr } = state;
  const long = doc.content.size;
  if (from === null || to === null || from < 0 || to < 0) return false;
  const node = type === 'node' ? doc.nodeAt(Math.min(from, long)) : null;
  const selection =
    type === 'all'
      ? new AllSelection(doc)
      : node && !node.isTextblock && !node.isText && NodeSelection.isSelectable(node)
        ? NodeSelection.create(doc, from)
        : TextSelection.between(doc.resolve(Math.min(from, long)), doc.resolve(Math.min(to, long)));
  if (!selection.eq(state.selection))
    quietly(view, () => view.dispatch(tr.setSelection(selection)));
  return true;
}

/** Where the cursor was before the last change in an editor, and whether the text was last changed there and not elsewhere. */
interface Before {
  before: Selected | null;
  isOwn: boolean;
}

const key = new PluginKey<Before>('shared-undo');

export function sharedUndo(undoManager: Y.UndoManager): Plugin {
  return new Plugin<Before>({
    key,
    state: {
      init: (): Before => ({ before: null, isOwn: false }),
      apply: (tr, value, oldState, newState) => {
        const binding = bindingOf(newState);
        // What a plugin adds to a change is of the same step.
        if (!binding || tr.getMeta('appendedTransaction')) return value;
        const synced = tr.getMeta(ySyncPluginKey) as { isChangeOrigin?: boolean } | undefined;
        return {
          before: getRelativeSelection(binding, oldState),
          isOwn: tr.docChanged ? !synced?.isChangeOrigin : value.isOwn,
        };
      },
    },
    view: (view) => {
      const added = ({ stackItem, origin, changedParentTypes }: Added) => {
        const b = bindingOf(view.state);
        const { before, isOwn } = key.getState(view.state)!;
        // A step that was made here, also from a panel, and not in another editor of the same text.
        if (!b || !isOwn || origin !== ySyncPluginKey || !changedParentTypes.has(b.type)) return;
        remember(stackItem, before, getRelativeSelection(b, view.state));
      };
      const popped = (step: Popped) => {
        const stood = stoodAt(undoManager, step);
        if (stood && view.hasFocus() && goBackTo(view, stood))
          view.dispatch(view.state.tr.scrollIntoView());
      };
      // Said when a change has been made to the document, and before the editors are told of it.
      const changed = ({ deleteSet }: Y.Transaction) => {
        const b = bindingOf(view.state);
        const was = b?.beforeTransactionSelection as Selected | null | undefined;
        if (was?.type === 'node' && deleteSet.clients.size && isGone(b!, view.state))
          b!.beforeTransactionSelection = { ...was, type: 'text', head: was.anchor };
      };
      const { doc } = undoManager;
      doc.on('beforeObserverCalls', changed);
      undoManager.on('stack-item-added', added);
      undoManager.on('stack-item-updated', added);
      undoManager.on('stack-item-popped', popped);
      return {
        destroy: () => {
          doc.off('beforeObserverCalls', changed);
          undoManager.off('stack-item-added', added);
          undoManager.off('stack-item-updated', added);
          undoManager.off('stack-item-popped', popped);
        },
      };
    },
  });
}
