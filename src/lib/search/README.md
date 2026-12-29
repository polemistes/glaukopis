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
- What is replaced is the words that were found, and nothing else. What the search reads past and says
  nothing of, as a number at a place among them, stands there still, and where something would be lost it is
  left as it is (`putIn` in `replacing.ts`).
- The worker has no words of the interface: it is given what a citation or a reference is shown as
  (`project/model/labels.ts`).
- Nor has it the numbers of chapters, which come of the design (`design_numbers` in the core). Where
  words in a document point to an element, the window reads that document once and asks for them
  (`#partsOf` in `everything.svelte.ts`): a tenth of a second for 100,000 words. No other document is
  read there, and none is typeset. A count, as that of an image, is counted by the worker.
- A text is read by the kinds of its document, in the worker too, which makes the list of them from the shared document
  (`kindsIn` in `project/model/document-kinds.ts`): what stands in a paragraph that is not printed is found, and counted nowhere.
- Only what was changed is read again.
- A document that an earlier version wrote and that has not been opened since is read as it opens, in memory.
- Going to what was found shows it and opens what it is folded under. It does not open a note it
  passes.

Tests beside the files. Scripts: `search`, `search-large`.
