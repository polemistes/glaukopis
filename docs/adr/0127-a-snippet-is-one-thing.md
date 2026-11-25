# 0127 — A snippet is one thing: a text or an image, named, with what is known of it; old notes reshaped

Date: 2026-11-25. Status: stage 3 of the plan `docs/plans/snippets-and-stacks.md`, built from its section *Stage 3, in detail* and *The first round, as built*, which are the specification; its choices beyond the owner's words are not yet confirmed by the owner. Changes 0101 (a note a sheet of anything; a passage a quotation with its citation, its source made a reference) and builds on 0111 (the form), 0120 (synchronization), 0125 and 0126.

## Context

- The owner: a snippet "is either a piece of text or an image"; "All snippets should have a name. If the user does not provide a name, let the name be a time stamp"; "A text snippet should not be treated automatically as a quotation. The source, normally a webpage, should not automatically be thought of as a reference" (the brief, 2026-11-24).
- What is kept had to change, on every device of a writer, without losing what was collected.

## Decision

1. **A snippet says its kind**, `text` or `image`; a map of the document that says none is a note of the old shape. A text snippet holds only text; an image snippet one image of the store, with the words read in it on the file's record.
2. **Every snippet has a name**: what the setting says names begin with and the time, `2026-11-25 14:32:07`, in the device's time, the second of one second numbered ` 2`; names are sorted with their numbers as numbers. A photograph is timed by when it was taken.
3. **Its sources are the snippet's own**, and a text taken in keeps how it first read, so that *Changed* and *Bring back* work as before; passages and the mark `taken` are no longer made.
4. **What is known of it** (`about`): how it came, the device (its name among the writer's devices, else the computer's), the writer's name as the settings have it (never the email), and of a photograph its camera, size in pixels and which way it was held, read by the core. It is shown as *From* and *About* and stays in Snippets.
5. **The rule of reading** (`notebook/model/reshape.ts`) brings every note of the old shape to the new, on load and whenever one arrives: a note of one kind keeps its map and id; a note of several becomes a stack with its id, of a snippet for each part named as the note with its number, with ids worked out from the note; a file that is no picture waits in `toFiles` until a computer puts it in Files. The form is raised to 3 first, so that no earlier version writes into the reshaped document; the notebook's folder is copied as it was to `notebook/before-snippets/` before the first change, and nothing is reshaped where that fails. **A device in a home reshapes what it read at loading only after a round of synchronization of this run has reached the server**, so that no stale copy is reshaped against one already reshaped elsewhere.
6. **Every way in makes snippets of one kind**, and a stack where a thing holds several: the plugin's kinds, the window, a thing shared on a phone, files added, dropped or pasted (a file that is neither goes to Files, said with *Show*), a part of a file read, the import of other programs. A picture put into a text snippet becomes an image snippet beside it.
7. **Into a text, a text arrives as text**: no kind *Quotation*, no citation, no reference made. *Put in as a quotation* and *Make a reference* are commands.
8. **Settings › Snippets**, on a computer and on the phone: the box that receives and what names begin with, kept in the document so that every device has them.
9. **Join is for texts; the filters ask *Text* or *Image*.**

## Chosen in the building, to be told

- The writer's words and passages that stood together in an old note are one text snippet; a note that held nothing is an empty text snippet; a figure's description is kept with its image; a note that says no time is named by the earliest time known of it.
- Several files dropped make several snippets, not a stack; several pictures chosen on the phone, one stack.
- A text file dropped is read into a text snippet, and the file itself is not kept.
- *Put in as a quotation* stands on the document pane's card, where there is a text to put into; the page's menu has *Make a reference*.
- *Changed* and *Bring back* stand in the folded list *From*.
- On a phone, a shared file that is no picture is kept nowhere (stage 5 refuses it in words).

## Who built what

The detailed design, the review of the rule line by line, the decision that a device waits for its round, the merges, the trial on the owner's notebook and every run of the application (the main thread, Opus); the model and the rule of reading (Opus); the page (Opus); the ways in and the core's facts (Opus); the phone (Sonnet); the Org copy, the search and Files (Sonnet); the scripts brought to the new shape (Opus). Each diff was read before it was merged.

## What was tried

- Beside the code: `pnpm check` clean over 1401 files; `pnpm test` 2809 in 294 files, among them 34 of the rule of reading over every shape a note can have (no word lost, twice the same as once, two devices reshaping apart and brought together, an edit on one device kept when the other is behind, undo not undoing it); `cargo test --workspace` and clippy clean; the test of a phone that meets the notebook in a later form, which stops it as a whole and lets it go on when updated, now holds form 2 against form 3.
- On a copy of the owner's notebook (36 notes): every note kept its id and became a snippet of one kind (31 images, 5 texts), the named kept their names, no word was lost, the folder was kept from before, no error.
- The running application: `notebook` 38, `notebook-kinds` 33, `notebook-out` 25, `notebook-finding` 35, `notebook-import` 31, `notebook-plugin` 38, `notebook-from-file` 25, `note-window` 58, `notebook-search` 25, `notebook-stacks` 26, `notebook-stack-long` 14, `notebook-surface` 30, `notebook-boxes` 56, `phone-notes` 69, `phone-note` 37, `phone-collect` 50, `phone-role` 14, `phone-sync` 54, `languages` 17. Every failure the first run found was in the scripts written unrun; none was in the application.
