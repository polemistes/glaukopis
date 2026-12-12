# 0192 — The sheet of rich text is taken out

Date: 2026-12-12. Status: built the same day on the branch `typesetting`, as the first half of step 2 of `docs/plans/typesetting-anew/steps.md`. The owner, 2026-12-12: "Get rid of the rich text sheet", and that what was written in one becomes ordinary text. Supersedes 0112, 0113 and 0115, and of 0111, 0114 and 0116 what they say of the sheet.

## Context

A sheet was the one place in a text where the look was set by hand. The typesetting is being made anew so that everything on a page can be adjusted where it stands, on the page. Two ways of doing the same thing, one of them in the text and one on the page, would each have been less than the whole.

## Decision

1. **Nothing in a text is set by hand but what a mark says.** The block `rich` is gone from the editor, with its commands, its tools, its words and its keys; so are the marks for a font, a size and a colour. A highlight is a mark as bold is, and stays (0116).
2. **What was written on a sheet is ordinary text**, made so once, as the document is opened (`project/model/sheets.ts`, called from `migrate.ts`): it has to be done before a text is shown, since the editor deletes from a document what it does not know. The words stay, with their kinds, bold and italic, highlights, notes, citations and comments, and every paragraph stays a paragraph.
3. **Two computers that open the same document at the same time do not double the text.** What replaces a sheet is written under a number worked out from the sheet and its contents, so that both write the same.
4. **The form of the texts is not raised.** An earlier version can still open a document that this one has opened. The core no longer knows `rich` or `hand`; Org reads `#+BEGIN_rich` as ordinary text and writes none.

## What is lost

- Of every sheet: the fonts, sizes and colours of words, how paragraphs were set (alignment, line spacing, room, indents), and that a heading on a sheet looked like one: it is a paragraph with the same words.
- Blank lines on a sheet stay as empty paragraphs, and nothing is printed of them.
- In a shared document, a sheet that somebody with an earlier version puts in while the document is open here is taken out of it. When the document is opened again nothing of it is left.
- If two computers have each changed the same sheet without having met, and each then converts it, its text can stand twice.

## Why not otherwise

- *Headings on a sheet made elements*: 0115 was made because they were to be no elements; making them so now would change the outline, the numbers and the contents of a document that nobody touched.
- *The look carried over to the new typesetting*: what a sheet could say, the pages will say, but the adjustments of the pages are not built yet, and the owner has said that looks made so far are given up.
