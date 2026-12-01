# 0168 — The columns of the list of files

Date: 2026-12-01. Status: accepted by the owner on 2026-12-01 (the plan `docs/plans/the-columns-of-files-a-file-uncluttered-the-spelling-menu-and-bars-on-one-line.md`, part 2). Amends 0073 (a file of a reference shown by its people, year, title and publisher in columns of their own, its name only where a twin needs it, a short form where the list is narrow) and 0160 (the sorts of the files).

## The owner's words

> The list of files should have resizeable sections that can be customized. Default should be folder, file name, size, reference. Date and file type should be offered too. The order and which to include in the list should be customizable.

Asked whether the reference is one column and whether the folder's column shows in one folder:

> Yes to the row of headings as you say. Reference should be how the reference style in the settings would print it in the bibliography. If it is too long, cut it, but let the whole show on mouse hover. Show the folder column only in the all files categories (and of course when it is selected).

## What was decided

- **Columns under a row of headings**: Folder, File name, Size, Reference from the start; Date added and Type offered. A right press on the headings, and *Columns* in *View*, tick which are shown; one put back comes at the end at its first width; the last that shows anything in a single folder cannot be taken out. A heading is dragged among the others; its right border is dragged for its width, a double press giving back its first width. The row of headings stays at the top and goes sideways with the lines. Kept in `filesView.columns` of the settings (`files/columns.ts`).
- **The last column takes what room is left**, and gives up room down to its least width before the list scrolls sideways.
- **A press on a heading sorts by it**, again the other way, with an arrow; *Sort* has the six for the thumbnails. The sorts by year, title and publisher went with their columns; by folder is new.
- **Reference is written as the usual reference style writes it in a bibliography**: the style of the plain document with the writer's changes, in the language of new texts, as references are copied (record 0090). Cut with an ellipsis; every reference of the file whole in the tooltip; more than one, the first and `+2`. The short form, *Lord 1960*, until it is written. A number of a numbered style is left out: it is a place in a bibliography that does not exist.
- **How the entries are written** (`files/entries.svelte.ts`): only for the lines drawn, in batches of twenty, a quarter of a second after the list rests, one call at a time, and kept by the work's id with its time of change, so that a changed work is written anew; all forgotten when the style or the language changes. The core's `export::style_entries` writes them through Pandoc and says the key each work was given, so that each entry (`ref-<key>`) is matched to its work; the interface reads them with `entriesApart` (`library/written.ts`).
- **Folder is drawn only where files of several folders are listed**: All files, a type, a search through all, a folder with *Include subfolders*.
- The line's narrow forms and the file's name shown beside its reference only for a twin (0074) went: the name has its own column.

## Choices made in building this

- The date's heading says *Date added* (the owner said "Date"): the only date a file has here is when it was taken in, and a bare *Date* reads as the work's year.
- Writing an entry holds the library while Pandoc runs, as copying a reference does; small batches keep a copy as a reference from waiting long. Entries are asked for the lines drawn, not the whole list, so that a large library does not set off hundreds of calls when the style changes.
- A style that fails to write an entry leaves the short form, not asked again until the work changes.

The checks: `columns.test.ts` (6), `order.test.ts`, `entries.svelte.test.ts` (2), the core's `works_as_entries_each_told_apart_by_its_key`, and `e2e/files.mjs` (the headings, Folder left out in one folder, a sort by a press and again, the menu of columns, a column out and back, a column made wider, the reference written with its title slanted and whole under the pointer).
