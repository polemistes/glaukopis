/**
 * What an editor draws of what the design of its document says of lines and paragraphs, and the lengths that the style sheet needs of it,
 * on what a text stands in: also where the text is drawn without an editor.
 */

import type { EditorState, Transaction } from 'prosemirror-state';
import type { DesignShown } from '$lib/api/design';
import { bracketsKey } from './brackets';
import type { LinesShown } from './base/ui.svelte';
import { turnsKey } from './numbering-turns';
import { pointsKey } from './point-numbers';

/** How far each step sets in, in points, until the design is known: as the plain design has it (`indent_step` in `crates/pages/src/read/settings.rs`). */
export const PLAIN_STEP = 14;

export const PLAIN_LINES: LinesShown = { annotations: null, step: PLAIN_STEP };

/** How far the numbers in a margin and the words beside a line stand from the text, in points, until the design is known. */
export const PLAIN_GAPS = { numbersGap: 12, acrossGap: 12, besideGap: 42.5 };

/** What the design of a document that is shown says of the words beside its lines, of how far a step sets in, and of its kinds. */
export const linesShown = (shown: DesignShown | undefined): LinesShown => ({
  annotations: shown?.verse.annotations ?? null,
  step: shown?.step || PLAIN_STEP,
  kinds: shown?.kinds,
});

/**
 * The lengths by which its lines are set in, and by which the numbers and the annotations stand from the text, as the
 * style sheet reads them on what a text stands in: the annotations as they stand
 * across from the numbers, and on their side. Each is measured from the
 * edge the paragraphs share to the near edge of what stands in the margin.
 */
export function measuresOf(shown: DesignShown | undefined): string {
  const { numbersGap, acrossGap, besideGap } = shown?.verse ?? PLAIN_GAPS;
  return (
    `--step: ${linesShown(shown).step}pt; --numbers-gap: ${numbersGap}pt; ` +
    `--annotations-gap-across: ${acrossGap}pt; --annotations-gap-beside: ${besideGap}pt`
  );
}

/**
 * Has the names of runs, the signs of lists, and where numberings are started and
 * stopped drawn anew, as when the design, the kinds of the writer's own, the
 * numberings, or the language of the interface, have changed: they are not drawn
 * anew on every keystroke.
 */
export function redrawShape(view: { state: EditorState; dispatch: (tr: Transaction) => void }) {
  view.dispatch(
    view.state.tr
      .setMeta(bracketsKey, true)
      .setMeta(pointsKey, true)
      .setMeta(turnsKey, true)
      .setMeta('addToHistory', false),
  );
}
