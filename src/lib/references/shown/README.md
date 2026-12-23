# A reference as it is shown

A work as a row in a list (`ReferenceRow.svelte`, `ReferenceList.svelte`), and what the writer
writes about it, for all documents or for one (`NotesPanel.svelte`, opened by `NoteButton.svelte`
through `notes.svelte.ts`).

The view of the references, the document pane and the editor use these. They know a text's project
(`editor/base/references.svelte.ts`), and so lie over the store, `references/`.

Tests beside the files. Script: `notes`.
