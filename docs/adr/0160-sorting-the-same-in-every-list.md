# 0160 — Sorting, the same in every list

Date: 2026-12-01. Status: built the same day; the owner asked for sorting of Snippets at least and perhaps of projects, references and files, alphabetically and by newest or oldest; the rest is proposed and not yet confirmed. Stage 2 of `docs/plans/snippets-in-the-list-sorting-and-the-file-pane-in-order.md`. Adds to 0031 (the folders of the list of projects) and 0103 (the list of a box, sorted newest first).

## Context

- The owner (2026-12-01): "It should be possible with sorting option of at least snippets, but perhaps also projects, references and files too. Sort alphabetically, by newest or oldest?" And, of the plan: "why no alphabetical sort of snippets?"
- The snippets of the page's list were sorted *Newest first* or *By name*. The references were sorted by *Author*, *Year*, *Title*, *Date added* and *Date changed*, with *Descending* ticked or not; the files *By name*, *By kind*, *By reference*, *By year*, *By title*, *By publisher*, *By date added* and *By size*, with *Descending* the same. The projects of the list stood in their folders, the folders first, each by name, and no other way.
- The plan said the projects stood *as the writer arranged them*; they did not: there is no order of the writer's own among them, and a project dragged is put into a folder. The plan is mended.

## Decision

1. **Every sort menu says two things, the same way**: what the list is sorted by, each *By …*, and then, under a line, which way, in words that fit what it is sorted by: **A to Z** and **Z to A** for a name, an author, a title, a reference or a publisher; **Newest first** and **Oldest first** for a date or a year; **Largest first** and **Smallest first** for a size; **PDFs first** and **Other files first** for the type of a file, whose order is PDF, image, document, other. *Descending* is gone. Choosing what to sort by sorts it the usual way for it (a date the newest first, a size the largest, a name from A to Z); choosing it again, where it is chosen, leaves it as it is, in all four (in the references and the files it turned the way round before, which the second part now does).
2. **Snippets**: **By date collected** and **By name** (the numbers in names as numbers), each either way, so that **Oldest first** and **Z to A** are new. What a stack holds stays in its order. Kept with how the page is looked at (`notebookView`, `sortBy` and `descending`).
3. **Projects**: **Sort** at the head of the list, beside the button that makes a folder: **By name**, as they stood, and **By date changed**, each either way. In each folder its folders stand first, by name, whatever the order; the favourites stand in the order they were made favourites. A project is dragged into a folder as before, and nowhere else. Kept on this computer (`projectsSort`, among the settings that stay).
4. **References**: **By author**, **By year**, **By title**, **By date added**, **By date changed**. **Files**: as they were, the type's words being stage 4's.

## Chosen in the building, to be told

- **The words of which way fit what is sorted**, not *Ascending* and *Descending*: *Oldest first* says what *Ascending* of a date means.
- **No *As arranged* for projects**: they had no order of their own to keep, and making one would be an order to keep right across computers and folders; *By name* is how they stood.
- **The favourites keep the order they were made favourites in**, whatever the sort: it is the writer's own order, as the start screen shows it.
- **A project's date changed is when it was last saved** (`modified` of the list), the latest first where it says *Newest first*; two of one time stand by name.
- **Folders are always by name**: they have no date of their own.

## What becomes of what is there

Nothing in any document. Whether the snippets were sorted by name was kept as `byName`, which is no longer read: a list sorted by name before comes back the newest first, once.

## What was tried

- `notebook/list-rows.test.ts`: by name either way, the oldest first, the newest first where nothing is said.
- `home/folders.test.ts`: the projects of each folder by name either way, by date changed either way, the folders first by name.
- `state/settings.test.ts`: the sort of the page and of the projects read with care, the defaults where nothing is kept.
- The scripts, written and not run: `e2e/snippets-folders.mjs` does not sort; `e2e/sorting.mjs` (new) sorts the snippets oldest first and by name, the projects by name either way and by date changed, and reads the four menus for their two parts.
