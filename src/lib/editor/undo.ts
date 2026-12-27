/**
 * Undo for editors that share one history with the rest of the project.
 *
 * y-prosemirror has a plugin for this, but it destroys the history when an
 * editor is closed. Here the history belongs to the project; the plugin only
 * remembers where the cursor was, so that undoing puts it back.
 *
 * What is selected can go too, by an undo or as it is taken away in another
 * editor of the same text. y-prosemirror selects anew what stands where it was,
 * and threw where nothing did: the cursor is left there instead.
 */

import type { Node } from 'prosemirror-model';
import { NodeSelection, Plugin, PluginKey, type EditorState } from 'prosemirror-state';
import { getRelativeSelection, ySyncPluginKey } from 'y-prosemirror';
import * as Y from 'yjs';

type StackEvent = { stackItem: { meta: Map<unknown, unknown> } };

/**
 * Of the binding of an editor to the shared document, what is asked here: the shared text, which node each part of it
 * is, and what is to be selected when the editor has been told of a change.
 */
interface Binding {
  type: Y.XmlFragment;
  mapping: Map<unknown, Node | Node[]>;
  beforeTransactionSelection: { type: string; anchor: unknown; head: unknown } | null;
}

const typeOf = ({ content }: Y.Item) => (content as Partial<Y.ContentType>).type;

/** Whether what is selected in an editor has just been taken out of the shared text, which the editor is not told of yet. */
function isGone({ type, mapping }: Binding, { selection }: EditorState): boolean {
  if (!(selection instanceof NodeSelection)) return false;
  const { $from, node } = selection;
  let parent: { _start: Y.Item | null } = type;
  for (let depth = 1; depth <= $from.depth + 1; depth++) {
    const wanted = depth > $from.depth ? node : $from.node(depth);
    let item = parent._start;
    // What was taken out is among the others still.
    while (item && mapping.get(typeOf(item)) !== wanted) item = item.right;
    const found = item && typeOf(item);
    if (!found) return false;
    if (item!.deleted) return true;
    parent = found;
  }
  return false;
}

const key = new PluginKey<{ before: unknown }>('shared-undo');

export function sharedUndo(undoManager: Y.UndoManager): Plugin {
  return new Plugin<{ before: unknown }>({
    key,
    state: {
      init: (): { before: unknown } => ({ before: null }),
      apply: (_tr, value, oldState, newState) => {
        const binding = ySyncPluginKey.getState(newState)?.binding;
        return binding ? { before: getRelativeSelection(binding, oldState) } : value;
      },
    },
    view: (view) => {
      const binding = () => ySyncPluginKey.getState(view.state)?.binding;
      const added = ({ stackItem }: StackEvent) => {
        const b = binding();
        if (b && view.hasFocus()) stackItem.meta.set(b, key.getState(view.state)?.before);
      };
      const popped = ({ stackItem }: StackEvent) => {
        const b = binding();
        const selection = b && (stackItem.meta.get(b) as { type?: string } | undefined);
        // A node that was selected is put back as the cursor where it stood: y-prosemirror selects it again without
        // asking whether it is still there, and where the undo took it away, as an image that was dropped, it threw.
        if (b && selection)
          b.beforeTransactionSelection =
            selection.type === 'node' ? { ...selection, type: 'text' } : selection;
      };
      // Said when a change has been made to the document, and before the editors are told of it.
      const changed = ({ deleteSet }: Y.Transaction) => {
        const b = binding() as Binding | undefined;
        const was = b?.beforeTransactionSelection;
        if (was?.type === 'node' && deleteSet.clients.size && isGone(b!, view.state))
          b!.beforeTransactionSelection = { ...was, type: 'text', head: was.anchor };
      };
      const { doc } = undoManager;
      doc.on('beforeObserverCalls', changed);
      undoManager.on('stack-item-added', added);
      undoManager.on('stack-item-popped', popped);
      return {
        destroy: () => {
          doc.off('beforeObserverCalls', changed);
          undoManager.off('stack-item-added', added);
          undoManager.off('stack-item-popped', popped);
        },
      };
    },
  });
}
