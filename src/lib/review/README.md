# Reviewing changes

What was changed since a moment, gone through in the document pane: seen in the text, accepted, or
taken back. `ReviewPanel.svelte` is the panel. `review.svelte.ts` holds a review: what is compared,
the changes, and what is decided of each.

| File | What it does |
| --- | --- |
| `source.ts` | What a review asks the history |
| `grouping.ts`, `sentences.ts` | What the history says made into changes one can decide about |
| `marks.ts`, `editor.ts`, `drawn.ts` | The changes shown in the text, in an editor and without one |
| `accepting.ts`, `kept.ts` | What is accepted, and how it is kept in the project |
| `context.ts`, `asked.svelte.ts` | Where the text finds the review, and one asked for from outside |

## What must be kept

- What is accepted is kept for the person and not for the computer, so that they go on where they
  left off.
- A decision is about the text as it stands: the changes are worked out anew first, where it was
  written in since.
- What is accepted, and what was put back by a rejection, is accepted by the items it is made of and
  nothing beside them: what is not looked at is not accepted.
- What is taken out in one place and put in at another is one change where it is the same words: a paragraph
  moved, divided or joined (`grouping.ts`). An object brought back where it stood is none.
- A numbering added or taken away is one change with its numbers in the text, and those are taken back with it.
- The changes are worked out a while after something was written, and never at every key.
- A review closes when the other side takes the focus: the pane follows the active side.

Tests beside the files; `deciding.test.ts` has every kind of change accepted and rejected, with the real
history. Scripts: `review`, `review-sides`.
