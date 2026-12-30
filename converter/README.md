# What reads the documents of earlier versions

For a time, older documents of Glaukopis are to be converted so that the program as it is now reads them (the
owner, 2026-12-28). What does it is part of the program, and lies in the places that are named here. **Nothing
lies in this folder but this page**: it says what is in the program for that alone, so that it can be taken out
again when it is needed no more.

## Documents

What v0.3.3 and v0.1.0 wrote in a document and this version does not read is made what it has for it.

- `src/lib/project/model/earlier/` does it, within the shared document. `earlier/shaping.ts` is the way in: `shapingOf` tells what
  is to be written for a stored document to be in shape, and `inShape` gives it so to whoever reads it and writes nothing.
- `earlier/kinds.ts` has each document say in its design the kinds of paragraph and of words that its texts are of, with a table
  of its own (`KINDS_THEN`) of what the program said of each when it had them for every document. Nothing else reads that table.
  It also writes the two ids that are others now, and makes the highlight that was a kind of words the ground of those words.
- `src/lib/home/shaping.ts` goes through all documents at the first start, and `ShapingFirst.svelte` asks. `App.svelte` starts it
  (`shaping`). The setting `projectsShaped` says that it is done, and the words are `project-shaping-…`.
  `NotConverted.svelte` in `src/lib/notebook/` names what could not be, for the documents and for Snippets, and `firstConverts` in
  `src/lib/api/system.ts`, with `FIRST_CONVERTS` in `src-tauri/src/application.rs`, has that window come to the front when the program is
  started again meanwhile.
- A project file, and whatever a document that is not open is saved as: `inShape` in `src/lib/home/project-file.ts`.
- `broughtIntoShape` in `src/lib/projects/projects.svelte.ts` does the same for a document that is opened later, with nothing asked:
  one that came since, or a copy that was made of an earlier version.
- `#arrived` in `src/lib/sharing/sharing.svelte.ts` does it for a joined document, which is opened before it arrives.
- What is read of a document and not written there, which may be as it was before: `inShape` in `src/lib/org/past.ts`,
  `src/lib/home/projects-map.ts` and `#partsOf` of `src/lib/search/everything.svelte.ts`, `bringForward` in `src/lib/search/everything.ts`.
  `converts_first` in `crates/core/src/sync/engine.rs` leaves a document that comes converted from another computer until the one here is
  converted too, where something was written in it here.
  And what the full history brings back: `bringBack` in `src/lib/history/history.svelte.ts`, with `shaped` in `engine.ts`.
- `e2e/projects-shaped.mjs` and `e2e/earlier-versions.mjs` try it, on data folders that v0.3.3 wrote (`e2e/fixtures/earlier-versions`).

## What stays when this goes

- **The number that every document says** (`src/lib/project/model/form.ts`). One that says less than 9, or none, was written before 0.4.0
  and has not been converted: a version without the converter does not open it, changes nothing in it, and says that Glaukopis 0.4.0
  converts it. So with a document file, an earlier version of a document that was kept, and what comes from another computer. It must be
  asked before `migrate.ts` is, which gives a document the number.
- `holdsOldShape`, which is asked besides.
- The versions that were kept before the conversion can be opened by 0.4.0 alone.

## Snippets, and the notebook before it

What earlier versions collected from outside lies in two documents of the data folder, each a `state.bin` and an
`updates.log`: in `snippets/`, and in `notebook/` from before there was Snippets. At the first start the program
asks whether to make documents in the Inbox of what they hold. Both stay on the disk as they were.

**The texts go over as they stand**, with what the program no longer reads: a caption within an image or a table,
an inline number, how lines were numbered, a sheet of rich text. Each document is then brought into the shape of this version
before it is written, as every older document is (`shapeMade` in `src/lib/projects/changes/document-of.ts`), since the pass over
those has been by then. `textsOfThen` tells the conversion that the texts are of an earlier version, which a document that was
just made does not tell itself. One that cannot be is made as it stood, and the conversion names it among those that failed.

It was taken out of the program once, in commit `2a434a990`, and is put back as it was: that commit shows all that
belongs to it, though it took out a way to import dictionaries too, which is not put back.

- `src/lib/notebook/converting.ts` is where one begins; `ConvertingFirst.svelte` is what the window shows, and
  `App.svelte` starts it (`snippetsFirst`).
- `src/lib/notebook/model/` reads the notebook (`notebook.svelte.ts`, `reshape.ts`) and makes the tree of Snippets
  of it (`to-elements.ts`); `tree/snippets.svelte.ts` reads that tree. What is taken in from outside uses the tree
  too, but neither its folders nor which of them receives.
- `crates/core/src/notebook.rs` (`Notebook`) reads both from the disk, `notebook_load` and `snippets_load` in
  `src-tauri/src/commands/notebook.rs` hand them over, and `src/lib/api/notebook.ts` takes them.
- `src/lib/projects/changes/document-of.ts`: `id`, `keepIds` and `noLinks`, by which two computers make the same
  documents; and `asWritten`, by which the texts go as they stand, and are not read and written anew. In
  `src/lib/projects/portable.ts` it is `asWritten` too, with `parts`, `captionsWithin` and `pointAnew`, and
  `putParts` in `src/lib/project/model/blocks.ts`.
- `src/lib/sync/sync.svelte.ts`: `untilRoundReached`, which waits for the writer's other computers; and
  `notebook_round` in `crates/core/src/sync/engine.rs`, which exchanges the two documents with the home on the server,
  as `notebook/the` and `snippets/the`.
- The setting `snippetsConverted`, 1 on a computer that has converted.
- The words `notebook-converting-…`, `notebook-title`, `notebook-later`, `core-notebook-reading` and
  `core-sync-problem-notebook`; *From Snippets* in the guide.
- `e2e/converting.mjs` tries it, on a data folder of the last version that had Snippets
  (`e2e/fixtures/snippets-data`), and `e2e/earlier-versions.mjs` on four of those that v0.3.3 wrote.
