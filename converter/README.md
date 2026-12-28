# What reads the documents of earlier versions

Kept for the converter of earlier versions that is to be made some time. **Nothing here is built, tested
or given out with the program**, and nothing in the program uses it.

## `snippets/`

What made documents in the Inbox of what Snippets held, and of the notebook that was there before it. It
was taken out of the program on 2026-12-27, as it stood in commit `9af48fab5`, and each file lies under
the path it had there.

- `src/lib/notebook/converting.ts` is where one begins; `ConvertingFirst.svelte` is what the window showed.
- What reads the notebook and the tree of Snippets, `src/lib/notebook/model/` and `tree/`, lies in its place
  in the program again.
- `crates/core/src/notebook.rs` read both from the disk: `state.bin` and `updates.log` in `notebook/` and in
  `snippets/` of the data folder. They lie there still on a computer that never converted them.
- `locales/` has the words, `e2e/` the script that tried it, with a data folder of the last version that
  had Snippets.

It needs the program's own project (`src/lib/project/model/`), its list of documents
(`src/lib/projects/`) and its files, as they were in that commit. What was taken out beside it is seen
by `git show 9af48fab5:<path>`:

- `src-tauri/src/commands/notebook.rs`: `notebook_load` and `snippets_load`, and `loadedOf` in
  `src/lib/api/notebook.ts`, by which the window got the two documents.
- `src/lib/projects/changes/document-of.ts`: `id`, `keepIds` and `noLinks`, by which two computers made the
  same documents.
- `src/lib/sync/sync.svelte.ts`: `untilRoundReached`, which waited for the writer's other computers.
- `crates/core/src/sync/engine.rs`: `notebook_round`, which exchanged `notebook/the` and `snippets/the` with the
  home on the server. What a home had of them lies there still.
- The setting `snippetsConverted`, 1 on a computer that has converted. It stays in its `settings.json`.
