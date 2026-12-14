# 0202 — Word, Writer, the web, e-books and LaTeX are made of the design of the pages

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 14 of `docs/plans/typesetting-anew/steps.md` (the first half of stage C of its plan). Supersedes what 0042, 0057, 0058, 0059, 0078, 0119, 0149 and 0153 say of how these files are set, and 0038 of how a part looks in them.

## Context

A type said twice how a document looks: in its design, of which the pages are made, and in an older form, of which every other kind of file was made. The two did not agree, and what a writer changed on the pages was in no file but the PDF.

## Decision

1. **The design is read once for all files that have no pages of ours** (`crates/core/src/export/form/`), into what Word, Writer, a page of the web, an e-book and LaTeX can all say. Whoever writes a file asks that, and nothing else, how anything looks. What is changed for the document, and for the element that holds its type, is in it.
2. **The engine of the pages tells what each element is called and where it begins** (`pages/reading.rs`, `told`): its style, its number as it is written, whether its name is printed, and whether it begins a page. So the numbers of the headings, the figures, the tables and the formulas are the same in every file, whatever a type divides a document into. They are written into the text; only LaTeX numbers the headings itself, where they are 1, 1.1, 1.1.1 and no otherwise.
3. **One column in the order of the tree, and no box is imitated.** What the boxes have of words of their own stands at the head and the foot of the pages. Notes are at the foot or at the end, by the document.
4. **The style that most names of a level have is *Heading* and its number**, those of the text before those of a preface; the others have styles of their own based on it.
5. **Space from line to line is said in points**, as the pages have it, and not as a part of what a font asks for.
6. **What a type says of the document and not of its look has names of its own** in its file: `style`, `lineNumbers`, `called`, and from how long a quotation stands by itself, among what it requires.
7. **Everything that is sent in stands on the general manuscript**, which has a design: Liberation Serif at twelve points, lines twenty-eight points apart, an inch of margin, a number on every page. What each journal and publisher asks of its own pages waits, as the owner settled.
8. ***Number every line of the printed page* is a change of the design** under all others, and so it is seen on the pages and in the PDF too. It holds for the document that is made, and no longer for one element within it.

## What is lost

- What was adjusted in one element, or at one place alone, is in the PDF and not in the other files. Word and Writer have the styles of a whole document.
- The types that have no pages of their own yet (the paper, the thesis, the report, the letter and others) are in every kind of file as the plain design has them, where the old form gave each a look; those of journals and publishers are as the general manuscript, on A4. Both were known and accepted in the plan.
- The line numbers of one element within a document whose others have none.
- Reference marks in the margin, and figures and tables gathered at the end of a manuscript: no type asked for either, and nothing in the window could since the old settings went. The gathering is still there in the code (`Hung::gathered`), for when the pages have it.
- What a title block shows was said by a type: now it shows what the document has, as on the pages.
