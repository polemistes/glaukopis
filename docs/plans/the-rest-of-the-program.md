# The rest of the program

What is left to do, and in which order, written 2026-12-22 and made whole 2026-12-23. **Nothing is
built from this file.** Each part has a plan of its own, or gets one when its turn comes, and the
owner says when each begins. Where `CLAUDE.md` says otherwise, it holds.

The aim is that a part can be changed by someone who has read only that part, so
that a change in one place makes no fault in another, and that it becomes easy to work with the
pages. The hundreds of small things the owner has tuned by hand come through unchanged.

## The order

**The program is not used before all of this is finished** (the owner, 2026-12-23). So the order is the
one that finishes the whole soonest and most safely, and nothing is made to be of use by itself on the
way. Three things decide it:

- **What only moves code comes before what changes the program.** The tests that are there say whether a
  move went well only for as long as the program does what it did.
- **What others stand on comes before what stands on it**, so that nothing is built twice.
- **What the owner is to judge is sketched early**, since a sketch waits for no code, and a change of mind
  costs least there.

| | What | Its plan | Can go at the same time |
| --- | --- | --- | --- |
| Done | The page engine divided off, and the pages in the window behind one door | `page-engine-by-itself.md`, `working-with-the-pages.md`, step 1 | |
| 2, done | The rest divided, the window and the core | `dividing-the-rest.md` | |
| 1, done | The sketch of how one works with the pages, tried and judged by the owner | `working-with-the-pages.md`, step 2 | |
| 3, done | What the page engine is to be able to do | `working-with-the-pages.md`, step 3 | |
| 4, done | The window with the pages | `working-with-the-pages.md`, step 4 | |
| 5, done | References and files as two places, and any view in a side | `references-and-files.md`, with a sketch | its sketch with 3 and 4 |
| 6, built | A cross-reference to a place in the text | `a-place-in-the-text.md` | |
| 6b | What the pages lacked: eight things that the owner chose | `what-the-pages-lacked.md` | |
| 6c | More that the owner chose of the doubts about the pages | `chosen-from-the-doubts.md` | 6b |
| 7, planned | The export to Word and Writer | `word-and-writer.md` | |
| 7b, put off | The other kinds of file, and a part printed alone | one that the owner makes later; what is known is below | |
| 8, done | The whole gone through: trials with real publications, the code, the interface | `going-through-the-whole.md` | |
| 9, built | What the owner chose of what the trials showed | `chosen-from-the-trials.md` | |
| 10, built | What the owner chose of what the check of the whole led to | `chosen-from-the-check.md` | |
| 11, built | The numbering of a text, made anew | `numbering-a-text.md` | |
| 12 | The translations, and the owner's own trial | | |

- **5 is done**: the owner has tried it (2026-12-26). **6 is built** the same day, and goes into `main` when
  the owner has tried it.
- **6b and 6c are built** (2026-12-26), and wait for the owner to try them, and so does **9** (2026-12-27).
- **8 is done** (2026-12-27), and what the owner chose of what it led to is built, **10**, and waits for them to try it.
- **7 has its plan** (2026-12-28), for Word and Writer alone: nothing of it is built before the owner says so. **7b**, the other
  kinds of file and a part printed alone, is put off to a plan that the owner makes later (2026-12-26).

Each goes into `main` when it is finished.

**Rethink before mending again.** Where something needs one mending after another, ask first whether it
should be made anew. What is replaced is then taken out whole before the new is built.

## How one works with the pages

Its plan is `working-with-the-pages.md`. This is what can be done with what, as the program has it (`HAS` in
`src/lib/pages/doing/actions.ts`, and what is dragged). An empty place is not there in the window; what a thing has and
what cannot be done now is grey.

| Thing on a page | Look | Move | Resize | In front or behind | Copy | Delete |
| --- | --- | --- | --- | --- | --- | --- |
| Box, whatever it shows; line; shape | yes | yes | yes | yes | yes | yes |
| Several boxes together | yes | yes, also to the middle of the page | | yes | yes | yes |
| Image, table or equation in a text | yes | anywhere on the page of the text before or after it, and by cutting and pasting in the text | yes | where it is not in line | yes | yes |
| Cell of a table | yes | | the width of its column, the height of its row | | | |
| Paragraph, words | yes | by cutting and pasting | | | what is marked | what is marked |
| Page | yes | yes, one that the program has not added | in its settings | | yes | yes, one that the program has not added |
| All that is typeset | yes | | in its settings, with the margins | | | |

## The library becomes two stores

The owner's wish, 2026-12-23: a store of **references** and a store of **files**,
each shown on the screen like anything else, alone or in a side. It comes after
how one works with the pages.

**Its plan is `references-and-files.md`**, with a sketch beside it, settled with the owner and built 2026-12-26.
On the disk they stand as they did: `library.bib` and `collections.json` for the references, `attachments/` and
`files.json` for the files.

## A cross-reference to a place in the text

The owner's wish, 2026-12-23: that words can be selected and made a target, which a cross-reference then shows the number
of the page of. **Its plan is `a-place-in-the-text.md`**, settled with the owner 2026-12-26.

## The other kinds of file, and a part printed alone

The owner, 2026-12-24: first the pages and the PDF are to be as they should be. Until then nothing is decided or built with a
thought to Word, LibreOffice, LaTeX, web pages, EPUB and the others. They are to compile and to write a file, and what it
then lacks is left.

**Word and Writer have their plan since 2026-12-28, `word-and-writer.md`.** What follows is for the others, LaTeX, web pages,
e-books and Markdown, when their turn comes:

- **What boxes that stand in fixed places, on pages that repeat, become** in a file that has no such pages, or none at all.
  A header and a page number are such boxes, and these files have of them what is the same on each page
  (`crates/core/src/export/form/read.rs`).
- **Captions**, which are then paragraphs, and fields in the text.
- **The numbers along a text** (`numbering-a-text.md`): these files had those of lines and the inline numbers there were, and have none now.
- **A part printed or exported alone**, with the look and the levels of what it stands in, and none of its fixed pages.

**Tests put aside until then** (each says so where it stands, `#[ignore = "waits for the other kinds of file…"]`):

- Captions, which are paragraphs since the same day, and the numbers and the lists that these files make of them. In the same
  folder: `made_tests.rs`, 2; `pandoc.rs`, 1; `tests/web.rs`, 1; `tests/whole.rs`, 3; `tests/word.rs`, 1; `tests/writer.rs`, 2.
  Those of Word, of Writer and of the tree that all kinds share are taken up by `word-and-writer.md`.

## What is only possible

Nothing here is decided, and none of it is among what is to be done above. It is put to the owner
when that is finished; nothing above makes it harder.

**Kinds of content.** What the program knows of a table is spread: 25 folders of
the window name tables, 36 notes, 27 figures, 23 citations, 20 formulas, 5 verse.
Instead each kind could answer the same eight questions in one place, and search,
review and copying ask there and never know what a table is:

1. How is it kept, and what may stand inside it?
2. What is its plain text, for search, spelling and word counts?
3. How is it shown and edited in the text?
4. What stands for it where there is little room, as in the diagram?
5. Is it numbered, and in which series?
6. How finely is it compared and merged?
7. What does it point to that must follow when it is copied?
8. What does it become on the pages, and in import and export?

It could be done one kind at a time, beginning with verse, the smallest.

**Fields and gathered lists.** Seven kinds of element are made by the program: the
title page, the half title, the keywords, the contents, the lists of figures and
of tables, and the bibliography. In their place could come two tools. A *field* is
a property of the document, a number or a name, put anywhere in a text or a box,
that follows when it is changed. A *gathered list* gathers what the writer chooses
from the element it stands under, and looks as the writer says. Then a title page
is an ordinary element with fields in it, and a list of maps or of poems is made
as a contents is. Document types of the writer's own are there already.

## The files

**The project's own data is the truth**, as today, and not the readable copy
(`project.org`, `references.bib` and `pictures/`, written at every save). To turn
that about would be most of a rewrite.

The copy is already tested by reading it back (`src/lib/org/of-project.test.ts`,
`e2e/org.mjs`). But those tests hold one Org form to another, so what the form
leaves out goes unseen. By its type (`src/lib/org/types.ts`) it has no place for
the chat, the fonts and colour profiles the document carries, or the history. It
is possible, and not decided, to have one list of all that a project holds, with
what of it the copy has, and later to take in what was changed in the copy outside
the program.

## Counting again

`python3 scripts/count-links.py core`, `window` or `kinds` gives the counts above
anew, in less than a second. It sees what the code names, and not what is reached
by an event or a command: a part may hang together more than the count says.
