# 0140 — Look shows what the document has; a plain page; tables by choice

Date: 2026-11-29. Status: built the same day; what the owner decided is said under Context, the rest is proposed and not yet confirmed. Stage 1 of `docs/plans/a-general-writing-program.md`. Changes 0042 (every part of Look shown for every document) and 0133 (tables keep their numbers as before) in part.

## Context

- The owner, 2026-11-29: Glaukopis is a general purpose writing program, to be a great program for academic texts without being built around them; how a document is made to look is to be much simpler and more flexible.
- Look showed its ten parts for every document: line numbers, notes, the bibliography, figures and tables, the front page, whatever the document held.
- A new document was set in the look *Manuscript*: Times New Roman at 12 points, double spaced, as a journal asks.
- Tables were numbered unless each was told otherwise, as pictures were before 0133.

## Decision

1. **Look shows a part where the document has what it sets.** *Page*, *Type*, *Paragraphs*, *Headings*, *Parts* (which is how parts are added) and *Document type* are always there. *Line numbers* where the lines of the page are numbered or a stretch of numbered lines stands in the text; *Notes and citations* with its notes where there are notes, its reference style where a work is cited or the document chose a style itself, its bibliography where an element of that kind stands; *Figures and tables* with its pictures, its tables and its equations, each where there is one; *Front page* where a title page stands. Within *Paragraphs*, the warning of long quotations where the type or the document has it on; within *Parts*, the requirements where the type or the document requires anything. What the document has is read from what the project knows of each element, and of its paragraphs for numbered lines (`look/has.ts`, tested by itself).
2. **A part once shown stays shown** while Look is on the same document, so that a row does not go from under the pointer when what it sets is turned off; a part asked for, by a chip on the pages or a request, is shown though the document has nothing of it yet (`look/shown.svelte.ts`).
3. **Show everything**, at the foot of Look, shows every part, so that a look is set up before the thing is there. It is on while a document type is edited.
4. **The search finds a setting whether its part is shown or not**, in the list of what it found; it now finds the rows of figures and tables too, which it did not before.
5. **A new document is set on a plain page**: the look that was *For reading* is named *Plain*, its description written anew without "Not for submission", and it is what a new document has where the settings say nothing (`defaultFormat`). *Manuscript* stays among the looks.
6. **Tables follow pictures**: `tables.numbered` in the look, *Number tables, as "Table 1"*, first under *Tables* in *Figures and tables*; off where nothing says otherwise, on in the 36 looks of journals, publishers and style guides and in a thesis (through what the type sets in Look). A table's own number is a choice of three, in its panel and its menu: *As the document says* (kept as nothing), *Numbered*, *Not numbered*. Where a table has no number it has no label, and is pointed to as a picture without a number is.

## Chosen in the building, to be told

- The rows of what a table is called are hidden where tables are not numbered, as those of a picture are.
- The chips over the parts are only those of the parts shown.
- What is lost: nothing. Tables made before say numbered and keep their number until set to *As the document says*. A writer who chose no usual look in the settings now has new documents on the plain page; documents made before keep the look they name, and one that named none takes the plain page too.

## What was tried

- `look/has.test.ts` (what a document has, read from its elements; left out passed over; the parts shown by it); the counting of tables (`figures/numbering.test.ts`); the export test `a_table_is_numbered_as_the_format_says_where_it_says_nothing`; the thesis test now with its tables; `scripts/check-templates.mjs`.
- `e2e/look-what-there-is.mjs`: a new project shows the few parts, a table put in brings its part with the tables alone and has no number, *Show everything* shows all and the requirements, the search finds a hidden setting, the page is in Libertinus Serif. `e2e/look.mjs`, and `e2e/tables.mjs`, which now ticks *Number tables* in Look before its first table and sets a table's number by the chooser. The harness goes to a part not shown by ticking *Show everything* first.
