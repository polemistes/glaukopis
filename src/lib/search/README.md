# Searching

Two searches. In a text that is in view, with replacing: `SearchBar.svelte`, `text.svelte.ts`,
`searching.ts`, `replacing.ts`. And through everything, from the field over the list:
`everything.svelte.ts`, which asks a worker (`engine.ts`, `reader.ts`, `everything.worker.ts`,
`everything.ts`), with `FoundList.svelte`.

Both read a text as passages (`passages.ts`) and find words in them the same way (`matching.ts`).
`prosemirror.ts` finds the same places in an editor, `decorations.ts` and `marking.ts` mark them,
and `nodes.ts` reads a passage as the project keeps it.

## What must be kept

- **What the two find must be the same.** What stands as one sign in a passage (a citation, a note,
  a formula) stands so in all of them (`signOf`).
- The worker has no words of the interface: it is given what a citation or a reference is shown as
  (`project/model/labels.ts`).
- Only what was changed is read again.
- Going to what was found shows it and opens what it is folded under. It does not open a note it
  passes.

Tests beside the files. Scripts: `search`, `search-large`.
