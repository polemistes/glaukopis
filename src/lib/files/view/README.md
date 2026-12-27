# The view of the files

The files: the list (`FileList.svelte`), one file with what is
known of it (`FilePane.svelte`), and a file read there (`FileReader.svelte`, with the parts of
`viewer/`). `FilesView.svelte` is the view. All that it shows is in one object that it is handed
(`FilesShown` in `api/arrangement.ts`), and it does not know the address. It stands in a side of the
window (`frame/ListSide.svelte`), and there may be two of it. The folders
(`FolderTree.svelte`) stand in the pane at the left (`home/`). `ListRoom.svelte` is the
room of a list, for the files and the references alike: what stands beside it, under it or in its
place, by the width of the view. `FilesHost.svelte` stands once in
the window and holds the windows that belong to the files.

Files are given to their references here: many gone through (`GoThroughDialog.svelte`), or one
(`FindReferenceDialog.svelte`). The program proposes, with what it proposes it by, and the writer
decides. Both show a proposal by `ProposedWork.svelte` and `proposed.ts`.

## What must be kept

- What was found out and decided of a file is kept for as long as the program runs
  (`files/kept.ts`).
- Only the rows in view are drawn. So the focus is the list's and never a row's: a row goes as it is
  scrolled away.
- While a file is read beside the list, the focus stays in the list, and Escape there goes back too
  (`ListRoom.svelte`).
- What can be done with a file stands in one menu (`tool-items.ts`), the same wherever a file is
  shown.
- What is written of a file is written by `files/tools/doing.svelte.ts`, so that files and
  references are brought up to date together.

## Tests

Beside the files. Scripts: `files`, `file-reference`, `sorting`.
