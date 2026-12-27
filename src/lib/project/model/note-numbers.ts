/**
 * The numbers of the notes where a text is shown, in an editor and in text
 * drawn without one. A note is numbered as it is in the document: through
 * all the elements of the document, or anew where the design counts them
 * anew, the notes before the element counted by
 * `figures/numbering.svelte.ts`, and those in the element by where they
 * stand in it. One that has been set to stand elsewhere than where the
 * design has its notes is counted with the others set so, and lettered.
 * Where the reference style makes a note of each citation, those are
 * counted among the others, though a text shows no number of them. One in a
 * draft note is printed nowhere, and has no number.
 */

import { numberIn } from '$lib/util/number-forms';
import { isDraft, type BasedKind } from './families';

/** The notes that stand before an element in its document, each kind counted by itself. */
export interface NotesBefore {
  notes: number;
  placed: number;
}

/** What more the notes of a document are counted by. */
export interface NotesCountedBy {
  /** Where the design has its notes: one set to that place is as the others. */
  at?: 'foot' | 'end';
  /** The reference style makes a note of each citation that stands in none. */
  cited?: boolean;
}

export const NO_NOTES_BEFORE: NotesBefore = { notes: 0, placed: 0 };

/** The number of a note as it is shown: lettered, where it has a place of its own. */
export function noteLabel(n: number, placed: boolean): string {
  return numberIn(placed ? 'a' : '1', n);
}

/**
 * Gives each note in a text its number, in `data-number` and in its mark,
 * where it is not already the one it has; `own` are the kinds of paragraph
 * of the writer's own, and `numbered` is told of each note.
 */
export function numberNotes(
  root: ParentNode,
  before: NotesBefore & NotesCountedBy,
  own: readonly BasedKind[] = [],
  numbered?: (note: HTMLElement) => void,
) {
  let notes = before.notes;
  let placed = before.placed;
  for (const note of root.querySelectorAll<HTMLElement>('.footnote, .citation')) {
    const kind = note.closest<HTMLElement>('p[data-kind]')?.dataset.kind;
    const isDrafted = !!kind && isDraft(kind, own);
    if (note.classList.contains('citation')) {
      if (before.cited && !isDrafted && !note.closest('.footnote')) notes++;
      continue;
    }
    const isPlaced = note.hasAttribute('data-place') && note.dataset.place !== before.at;
    const label = isDrafted ? '' : noteLabel(isPlaced ? ++placed : ++notes, isPlaced);
    const mark = note.querySelector<HTMLElement>(':scope > .note-mark');
    if (!label) delete note.dataset.number;
    else if (note.dataset.number !== label) note.dataset.number = label;
    if (mark && mark.textContent !== label) mark.textContent = label;
    numbered?.(note);
  }
}
