# The store of files

The files of the library as the window holds them: `store.svelte.ts` (the files and folders, by
hash), `pictures.svelte.ts` (images, read once and shown from memory), `Thumb.svelte`, `versions.ts`
(what an image was made from), `kept.ts` (what was found out of a file, for as long as the program
runs) and `printing.ts` with `print-pages.ts` (a file printed).

It knows no reference. What is done to files, which touches both, is `files/tools/`. The list is
`files/view/`.

- A file is known by the hash of what it holds, and is never changed.
- An image that is not here is asked of the server of the open project, and shown when it has come.
- `files.put` after a change to one file, `files.reload` after a change to many.

Tests beside the files. Scripts: `files`, `taken-in`, `picture-panel`.
