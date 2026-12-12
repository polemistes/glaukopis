# 0193 — The old typesetting is taken out

Date: 2026-12-12. Status: built the same day on the branch `typesetting`, as step 7 of `docs/plans/typesetting-anew/steps.md`. The owner, 2026-12-12: that the typesetting is made anew, that looks and document types of one's own made so far are given up, and that the old may go whenever it is convenient, since the branch is finished or thrown away whole. Supersedes 0042, 0056, 0119 and 0172, and parts of many others (the index says which).

## Context

The pages are made anew (`crates/core/src/pages/`), designed and adjusted on the page itself. The old way, a form of settings beside pages that could only be looked at, is nowhere a beginning for the new, and while both stood every change had to keep both alive. So the old went before the new came into the window.

## Decision

1. **Look is gone**, with its column, its keys and its menus: how a document looks is said by its type, and by nothing else, until the new pages can be adjusted.
2. **The pane of pages is gone**, with the chips at the edges of its pages and its window of its own. A document is printed and exported from the menu of its side, as before; for printing it is set out of sight, as it was where the pane was closed (0091).
3. **What a document said of its look is let go as it is opened** (`project/model/migrate.ts`), but for two things that are no look: the reference style, and that it was anonymized.
4. **The reference style is a setting of the document** (`style`), beside its type and its language, taken from the elements above where an element says none, and from the type where no element does. It is chosen in a tab of Document properties, where styles are also searched for, made and changed. A document still holds the styles it uses (0183).
5. **What a document requires otherwise than its type** is set in Document properties, with the checklist that it is for.
6. **No arrangements**: a page is not divided into frames, and text stands in one column in every kind of file. Where a page has several columns is a thing of its design.
7. **No document types of one's own**, and no changes of the plain document, until a type can be made of a design. What was saved stays on the disk and is read by nothing. A document that holds such a type (0184) keeps it, and is exported and printed as before.
8. **No PDF made by LaTeX.** A LaTeX file is exported as before.

## What is lost

- How documents and parts of them were made to look otherwise than their type: fonts, sizes, margins, headings, headers and footers with words of the writer's own, arrangements. The names of contributors are therefore no longer looked for in headers and footers (0191).
- The writer's own document types and their changes of the plain document, but in the documents that hold them.
- Until the pages come into the window (step 8) a document is seen as pages only in a PDF.

## Why not otherwise

- *The old kept until the new was whole*, as the plan first said: two ways of setting a page, each with its settings, words, scripts and tests, and every later step would have had to pass round the old.
- *The reference style left with the type*: whoever writes for a journal has a style to follow whatever the pages look like, and it was one of the things most often changed in Look.
- *The looks of documents carried over*: a form of settings does not say what a design does, and the owner has given them up.
