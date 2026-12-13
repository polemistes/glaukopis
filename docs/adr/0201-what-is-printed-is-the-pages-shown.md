# 0201 — What is printed, and the PDF, are the pages that are shown

Date: 2026-12-13. Status: built on the branch `typesetting`, as step 13 of `docs/plans/typesetting-anew/steps.md` (stage A of its plan). The owner, 2026-12-13: export and printing are made of the new pages first, since nothing that is made on them can be used until then, and the export of a Typst file goes. Supersedes the parts of 0023, 0075, 0087, 0091 and 0152 that say how the PDF and what is printed are made.

## Context

Glaukopis made its own pages and showed them, and what was exported and printed was still another document: a text written for Typst, set by it into other pages. What a writer adjusted on the pages was nowhere but on the screen.

## Decision

1. **One request makes the pages, whatever they are for** (`src/lib/pages/request.ts`): the document, its reference style, its design and all that was adjusted. What is shown, what is printed and what is written as a PDF differ in nothing but the key that they are made under, and so in the child that makes them. They are made anew for a file, and not taken from the side that shows them, since that may be closed, or be of another element.
2. **Glaukopis writes the PDF itself** (`crates/core/src/pages/pdf.rs`), from the page as it is drawn for the window, straight to the library that Typst's own step writes with (krilla). That step was held to what Typst knows of pages it set itself, and gave these no bookmarks. A letter has a place and an angle of its own there, so that a line along a curve can come later.
3. **The bookmarks of a PDF are the elements of the document**, in their order and depth, by the numbers and names that its contents gives them; also where the document has no contents.
4. **An anonymized document's PDF has no images that say anything of themselves**, as its other files.
5. **Nothing is written for Typst any more**: not to export, not to print, not for the texts of a book made of scanned pages, which go on the same pages in the plain design. Typst is asked for letters, formulas and fonts, as a library. A Typst file is no longer a kind of file to export to. A document type that is held from before and names it is read, and that is passed over.

## What is lost

- The export of a Typst file.
- A document whose type has no pages of its own yet is printed on the plain ones, where the old way printed it as its type said (its margins, its fonts). The types get theirs in later steps.

## Why not otherwise

- *The pages of the side that shows them, written as they are*: quicker by a second in a long book, and wrong where what is printed is asked for with no pages shown, or where they have not yet followed the last that was written.
- *Printing the PDF* rather than the pages as pictures: the system's dialog is that of the web view, on every system, and prints what stands in a page of it (0075). Both are made from the same drawing.
