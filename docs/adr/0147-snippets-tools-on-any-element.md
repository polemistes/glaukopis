# 0147 — Snippets' tools on any element, and one surface

Date: 2026-11-29. Status: built the same day; the owner decided that a snippet is an element and that the surface is a view of any element; what follows is proposed and not yet confirmed. Stage 8 of `docs/plans/a-general-writing-program.md`. Changes 0103 (the strip of the surface of a box), 0126 (a stack's snippets read before the stacks in it), 0127 (Divide), 0139 (*Keep for all in the stack*) and 0143 (a card's fixed width), in part.

## Context

- Snippets is a tree of elements (record 0144) and stands with the projects (record 0146), but its tools (reading the text of images, making text of them, a PDF of a stack, splitting the pages of a stack, editing with *Keep for all*, a copy without its details, *Pages to Snippets*) read Snippets' own records, and what Snippets knew of the files its snippets hold (the words read in them, where they came from, what they were made from) was a map of its own.
- Snippets had a surface of its own (records 0103, 0126), and a project had another (record 0143), each with what the other lacked.
- Snippets divided a snippet at the cursor (record 0127); a project's text makes the paragraph an element by Alt+Enter (record 0108).

## Decision

1. **What a project knows of its files** is the project's: the map `files` of every project's document, by hash, with the file's name, its source, when it was taken in, the file it was made from and the words read in it (`project/model/files.ts`, `changing/files.ts`). Snippets reads and writes it through its project, as before. A project makes the elements the tools make (`changing/things.ts`): an element whose text is a picture, or words, after an element or under one, beside it on a surface where it lies on one; elements laid under another; an element's picture set to a file made from it.
2. **The tools take a project and elements** (`src/lib/pictures/`). An element *is a picture* where its text is one figure of a file and nothing else; a *group* is an element with elements under it, but the top of a tree and a box of Snippets; what lies under elements is read in the order of the tree, each element before what is under it (record 0126's order goes).
3. **Offered wherever they apply**, from one function (`pictures/items.ts`), in the menu of an element in the diagram, the text and the surface, and in Snippets' menu of what is selected: *Edit* and *Without its details* on one picture of pixels; *Read the text* where the texts hold pictures; *Make text of it* where pictures are; *Make a PDF* on one group; *Split the pages…* where pictures of pixels are, its view over the project's view while it goes on, the new group after the group split or the first picture; *Pages to Snippets…* on an element whose text holds a PDF; and the pictures opened, copied, shown in their folder. *Keep for all* is for the pictures under the group the picture stands in.
4. **In a project, the files the tools make are the library's**: the core makes them as files Snippets holds, and they are put among the library's files at once (`pictures/library.ts`), as a picture dragged out of Snippets is.
5. **Join** (Ctrl+J, and in the menu of two or more elements with nothing under them), in any tree: the first keeps its name, or takes the first name of the others (one of its own before one of the time); the texts of the others follow, each after its name as a paragraph, unless the name is only the time it was collected; the sources, tags and associations of all. On a surface in the order it is read, elsewhere in the order of the tree.
6. **Divide is Alt+Enter**, as in a project's text (record 0108): the paragraph the cursor is in, or the words selected, and all after them, a snippet of its own; Snippets names its snippets by their time, so the words stay text. Ctrl+Shift+D and lifting out what is selected from the middle go.
7. **One surface** (`src/lib/surface/`) for an element of a project and a box of Snippets, with what both had: cards made wider and higher by their edges and columns wider (the element's `card`), associations drawn from a card's handle, a band with Shift, the arrows, Ctrl+A, Delete, files dropped made elements where they are let go (in a project with their files in the library), *New element here*, Ctrl+G and Ctrl+J in the order the surface is read (what is placed from the top down and from the left, then the row). Whoever shows the surface says what its menu, Enter, Delete and the making of a group are: Snippets opens a snippet beside, a stack alone, and keeps its own menu and toasts.
8. **The strip goes; the row stays**, under what is placed, in lines of eight, so that a box of hundreds is a block and a chapter of five sections opens as five columns side by side. Cards moved together lie as they stood, also out of the row. While something is dragged, an empty row takes it just under what is placed, a little lower than a row would begin.

## Chosen in the building, to be told

- *Keep for all* on a picture that lies loose in a box of Snippets is not offered, as before; in a project it is offered for the element the picture stands under, whatever that is but the top.
- A column counts everything under it at every depth: a stack in a stack counts with what it holds (Snippets counted snippets alone).
- Join takes pictures too, as any element with nothing under it.
- One width of card, 280, for every tree; a project's cards were 220.
- The words read in a project's pictures are kept and used by *Make text of it* and the PDF; a project's own Find does not yet look in them.
- *Pages to Snippets…* on a project's element puts the stack in Snippets, as from a file.
- What is lost: nothing. A project of before has no map `files`, and has one from its first picture read.

## What was tried

- `project/model/things.test.ts` (files held, read and not undone; pictures and words made after and under, beside on a surface; laid under; a picture set; joined, names kept and names of the time left out); `project/model/surface.test.ts` (gathered in the order given); `pictures/items.test.ts` (the reading of elements, groups, which tools are offered on what); the tests of the tools, moved and run on Snippets' project; `notebook/dividing.test.ts` (Alt+Enter's cut in a snippet); `surface/layout.test.ts` (the row in lines, the place in it, the order the surface is read in); `surface/SurfaceView.svelte.test.ts` (the tests of the notebook's surface, run on the one surface as Snippets shows it).
- Scripts: `e2e/element-tools.mjs` (new: pictures dropped on a project's surface are elements and library files; the menus of a picture and of a group; Make text of it read by Tesseract; Ctrl+J; Make a PDF); `surface`, `notebook-surface`, `notebook-stacks`, `notebook-stack-long`, `notebook-boxes`, `notebook-import` changed for the row and Alt+Enter.
