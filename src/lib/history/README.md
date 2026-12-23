# The full history

The history of a document that keeps all that was ever written in it, when the writer turns that on.
`HistoryPanel.svelte` is the panel, `PastView.svelte` the document as it was,
`HistorySettings.svelte` its settings.

The work is done in a worker (`engine.worker.ts`, `engine.ts`): reading moments (`moments.ts`), what
changed between two (`reading.ts`), who wrote it. `types.ts` is what it answers with, and what a
review stands on. `history.svelte.ts` is the window's side of it, and `applying.ts` does what was
asked in the document that is worked in.

## What must be kept

- The history is read when something is first asked of it, and never when a document is opened.
- What is worked in changes only in the window, as a change of this person's. The worker reads.
- `gc: false` belongs to a document that is read here, and never to the one that is worked in.
- Going back writes the old text as something new. Nothing is taken out of the history by it.

Tests beside the files. Scripts: `history`, `history-sharing`.
