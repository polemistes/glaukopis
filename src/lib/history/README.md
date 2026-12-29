# The full history

The history of a document that keeps all that was ever written in it, when the writer turns that on.
`HistoryPanel.svelte` is the panel, `PastView.svelte` the document as it was,
`HistorySettings.svelte` its settings.

The work is done in a worker (`engine.worker.ts`, `engine.ts`): reading moments (`moments.ts`), what
changed between two (`reading.ts`), who wrote it. What was only written anew in the same words, as the
rest of a paragraph is where a note is put in or taken out, is told apart in `written-anew.ts`. How a change is
taken back is worked out in `taking-back.ts`. What changed of the numberings of an element, and where they are turned
off, started and stopped, is told in `numberings.ts`: of one that is gone with all that went with it, so that it can come back so. `types.ts` is what the engine answers with, and what a
review stands on. `history.svelte.ts` is the window's side of it, and `applying.ts` does what was
asked in the document that is worked in.

## What must be kept

- The history is read when something is first asked of it, and never when a document is opened.
- What is worked in changes only in the window, as a change of this person's. The worker reads.
- `gc: false` belongs to a document that is read here, and never to the one that is worked in.
- Going back writes the old text as something new. Nothing is taken out of the history by it.
- A moment at which the document was as an earlier version wrote it is brought back in the shape of this one
  (`project/model/earlier/shaping.ts`), and so is its text as Org read. A copy of it is brought into shape as it is opened. What is shown of such a moment, and what
  has changed since, is read from the items as they stood: a caption that stood in an image is not shown there, and what brought the
  document into shape is among the changes, by nobody who is known.
- What a paragraph is, as a caption, is told by the kinds that its document had at the moment it is read at (`kindsOf` in
  `reading.ts`): what is gone by those of then, and what stands by those of now.
- A change is taken back all at once, and by the items it is made of. What stands beside it is not written
  anew: then what others changed there would be by the one who took back, and comments would lose
  their words.

Tests beside the files. Scripts: `history`, `history-sharing`.
