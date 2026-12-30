/**
 * A command that needs a paragraph to be in. Beside an image or an equation at the edge of a text, or between two
 * of them, the cursor is in none (`gapAt` in `commands.ts`): one is made there first, as it is where something is
 * typed there, and the command is done in it. The two are one change, which one undo takes back.
 */

import { GapCursor } from 'prosemirror-gapcursor';
import {
  Selection,
  TextSelection,
  type Command,
  type EditorState,
  type Transaction,
} from 'prosemirror-state';
import { newParagraph } from './ordinary';

/** An empty paragraph where the cursor stands beside something, with the cursor in it; nothing where none can stand there. */
function paragraphMade(state: EditorState): Transaction | null {
  const { $from } = state.selection;
  const { paragraph } = state.schema.nodes;
  if (!paragraph || !$from.parent.canReplaceWith($from.index(), $from.index(), paragraph))
    return null;
  const tr = state.tr.insert($from.pos, newParagraph(state));
  return tr.setSelection(TextSelection.create(tr.doc, $from.pos + 1));
}

/** The changes one after another as one, with what the last of them selects and says of what is written next. */
function asOne(state: EditorState, all: readonly Transaction[]): Transaction {
  const { tr } = state;
  for (const { steps } of all) for (const step of steps) tr.step(step);
  const last = all[all.length - 1];
  tr.setSelection(Selection.fromJSON(tr.doc, last.selection.toJSON()));
  if (last.storedMarksSet) tr.setStoredMarks(last.storedMarks);
  return tr.scrollIntoView();
}

export function inParagraph(command: Command): Command {
  return (state, dispatch, view) => {
    const made = state.selection instanceof GapCursor ? paragraphMade(state) : null;
    if (!made) return command(state, dispatch, view);
    const { state: there, transactions } = state.applyTransaction(made);
    // Where nothing may be changed, nothing was.
    if (!transactions.length) return false;
    return command(
      there,
      dispatch && ((tr) => dispatch(asOne(state, [...transactions, tr]))),
      view,
    );
  };
}
