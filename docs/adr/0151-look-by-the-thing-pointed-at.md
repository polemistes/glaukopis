# 0151 — Look by the thing pointed at

Date: 2026-11-30. Status: built the same day. Stage 12 of `docs/plans/a-general-writing-program.md`. Changes 0054 and 0056 (a chip on the pages opens Look at the part of its line) in what the chip does; builds on 0150 (one form for how text looks) and 0059 (where changes hold).

## Context

- A chip pressed on the pages (0054, 0056) opened Look and scrolled it to the part where the line's thing is set, among every other part; the foot of the kind menu did the same for the kind the cursor is in. With one form for every thing printed (0150), what is pointed at can be set where it is shown, in its own few rows.

## Decision

1. **What is pointed at stands at the top of Look**, above the first rows: under its name, said as the chip names it (*Heading 1*, *Quotation*, *Footer*; `preview/what.ts`, which the chip and Look share), a line that says where its rows hold, and its rows of the one form, with what is its own (a heading's numbering and where it begins, the notes' kind). *In the whole document*, or *In “…” and what is under it* where the changes are set to hold for one element (0059); a chip pressed in a chapter still sets them to hold for it.
2. **It is pointed at by a chip pressed on the pages**, which names it in the words a line of the pages is named with (`kind:quote`, `heading:2`, `note`, `page` …; `LookRequest.what`); Look then opens at its top. **Or by the cursor in the text of the document** (`look/pointed.ts`): in a paragraph, its kind, or the text (the type, with the font); in the name of an element, the heading of the level the document prints it at (`walkDocument`), or the title for the element at the top; in a note, the notes. Whichever was done last stands; the cursor that leaves the text for Look leaves it where it was. The editor's selection says whose name or text it is (`ActiveSelection.element`), so that a name is known as one.
3. **Under it** the first rows and every part, behind their chips, as before.

## Chosen in the building, to be told

- The first rows stay under what is pointed at, rather than giving way to the page alone as the design had it: they are what most writers reach for, and nothing pointed at stands there until something is.
- What is pointed at has no button of its own to put it away: it stands until something else is pointed at.
- A part made by Glaukopis (the contents, the lists) shows the rows of its kind of part; the header and the footer show how what stands in them looks, their places staying in *Page*.

## What was tried

- `src/lib/look/pointed.test.ts`: the cursor in a name is the heading of the level the document prints it at, the title at the top; in a paragraph its kind or the text; in a note the notes; nothing outside the document or in what it leaves out.
- `e2e/look-pointed.mjs` (new): a heading pressed on the pages and its chip put *Heading 1* at the top with its rows, in the whole document; its size changed, both headings of the level grow on the pages and in the Typst; the cursor in a paragraph puts the text there, in the name of an element a level down the second level, in one of the first the first, and the size changed from there is set too. `look`, `what`, `look-what-there-is` and `languages` run.
