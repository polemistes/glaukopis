# 0125 — Snippets: the notebook's words become Snippets and snippet

Date: 2026-11-24. Status: stage 1 of the plan `docs/plans/snippets-and-stacks.md`, built from its section *Stage 1, in detail*, which is the specification. Changes the words of 0101 to 0105, 0109, 0110 and 0121 to 0124; nothing they decide of behaviour.

## Context

- The owner found *notebook* and *note* "problematic terms in English" that "do not really say what I want this to be", and chose *Snippets* and *snippet*, in Bokmål *Snutter* and *snutt* (the brief, 2026-11-24). The words of 2026-11-15 had been "for now".
- English *note* also names a footnote of a document and a note written on a reference in the library, which stay.

## Decision

1. **Everything the writer reads says *Snippets* (the place, with a capital, as *References* and *Files*) and *snippet*; in Bokmål *Snutter* and *snutt*.** The interface, the core's words, Android's strings, the plugin's own words (its source only, until a new one is signed in stage 5), the desktop file's action, the guide and the glossary. A footnote and a note on a reference stay notes, and so do the notes of other programs that the import reads; what the import makes are snippets.
2. **Nothing changes that is kept or sent.** The store keeps the name `notebook` in the code, on disk, in the commands, in the home on the server and in the document's own maps (`notes` among them); the inbox's kinds, the settings' keys, the message names, the test hooks and the attributes the scripts reach keep theirs. The other languages keep their words until the round of stage 8; the messages whose English changed are listed in `docs/plans/snippets-changed.md`.
3. **In the interface's code the thing collected is a snippet**: its types, functions, components and their files (`SnippetRecord`, `addSnippet`, `SnippetEditor`, `SnippetList`, `SnippetCard`, `SnippetsPanel`, `window/SnippetWindow`, the phone's `SnippetView`, `SnippetsPlace`, `SnippetRows`). The Rust keeps its names until stage 3 rewrites its model.
4. **`glaukopis --snippet`** starts the window of a snippet, and `--note` still does; on Linux `glaukopis-snippet` is installed, with `glaukopis-note` kept beside it, and the desktop file's action is `new-snippet`.

## Who built what

The plan's detailed part, the merge and every run of the application (the main thread, Opus); the words (Sonnet); the names in the code and the command (Sonnet). Each diff was read before it was merged.

## What was tried

- Beside the code: `pnpm check` clean over 1365 files; `pnpm test` 2525 in 278 files; `cargo test --workspace` (two tests of the synchronization looked for the old words of the server being full); clippy clean; the test of the command takes `--snippet` and `--note`.
- The running application: `notebook` 41, `notebook-boxes` 56, `notebook-finding` 37, `notebook-from-file` 24, `notebook-import` 28, `notebook-out` 22, `notebook-plugin` 36, `notebook-search` 18, `notebook-surface` 30, `notes` 18, `notes-placed` 6, `note-window` 55 (started by `--snippet`), `phone-notes` 36, `phone-note` 29, `languages` 17, `help` 5.
- Left for the release that has Snippets: the page of packages (`packaging/web/`), which tells of 0.3.0, whose app and plugin still say Notebook.
