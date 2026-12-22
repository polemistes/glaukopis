# The rest of the program, after the page engine

The direction for what comes after `page-engine-by-itself.md`, written
2026-12-22. **Nothing is built from this file.** Each part gets a plan of its
own when its turn comes, written with what the page engine has taught, and the
owner says when to begin. Where `CLAUDE.md` says otherwise, it holds.

The aim is that a part can be changed by someone who has read only that part, so
that a change in one place makes no fault in another. Above all it is to become
possible to work on how one works with the pages. The hundreds of small things
the owner has tuned by hand come through unchanged.

## The order

1. **The page engine**, which is being done, and shows whether the way is right.
2. **The rest of the core**, divided in the same way.
3. **How one works with the pages**, made anew on the same engine.
4. **The rest of the window**, a part at a time, when it is to be worked on
   anyway.

The third needs only the page engine's one door, and nothing of the second. So
the owner can take it first.

## What holds for every part

- **One folder, one door.** The part's code, words, tests and `README.md` are
  together, and others use one file of it and nothing else.
- **The build watches.** A test fails on any other way in. What goes another way
  today stands in a list in that test, and the list may only shrink.
- **No circles.** What lies under does not know what lies over it.
- **A commit either moves code or changes what the program does.**
- **History goes out of the code as a part is reached.** Comments name the old
  records of decisions 573 times, and steps and sketches of old plans besides.
  What still holds is written in the part's `README.md` as it stands today.
- **Rethink before mending again.** Where something needs one mending after
  another, ask first whether it should be made anew. What is replaced is then
  taken out whole before the new is built.

## The rest of the core

Counted 2026-12-22, tests left out: 38 parts, 127,000 lines, 185 links between
parts. 20 of the parts, with 119,000 of the lines, are in one circle, and there
are two small ones. Cutting 28 links undoes them all; the script below lists
them. Most name the other part once or twice. The heavy ones tell where things
lie wrong:

| Link | Named | What it comes from |
| --- | --- | --- |
| `document` to `export` | 25 | Nearly all of it is in `pandoc.rs`, `passages.rs` and `placing.rs` (4,200 lines), which write a document for Pandoc. They belong to `export` |
| `isolated` to `pdf` and `ocr` | 10 | What runs dangerous work in a child process has a list of all such work. It could be handed the list by the shell, and know none of it |
| `pages` to `export` | 6 | Undone by the page engine's plan |
| `library` to `pages`, `ocr`, `export` and four more | 12 | 16 parts use the library, and it should use few. It asks for small things: what a font file is, which endings are pictures |
| `lookup` to `library`, `import` to `found` and `isolated` | 13 | Not looked into |

## How one works with the pages

This is what the owner most wants better: some of the last faults mended were
boxes that could not be selected. `src/lib/pages/` has 160 files and 31,500
lines, tests left out, and other parts reach into 21 of the files.

**First it is moved, then changed.** It becomes a part with one door, with
nothing changed. Then the owner is shown sketches that can be clicked, and
judges them before anything is built.

**One way of working:** a thing on a page is selected, and then changed. The
frame that holds the text of a novel is selected and changed as a box on a poster
is. This is the table to begin from, to be settled with the sketches:

| Thing on a page | Look | Move | Resize | In front or behind | Copy | Delete |
| --- | --- | --- | --- | --- | --- | --- |
| Box | yes | yes | yes | yes | yes | yes |
| Picture, line or shape placed on the page | yes | yes | yes | yes | yes | yes |
| Picture, table or formula in the text | yes | to a place on the page, and back | yes | | | |
| Cell of a table | yes | | yes | | | |
| Paragraph, line, word | yes | | | | | |
| Element | yes | | | | | |
| Margin | | | yes | | | |
| Page | yes | yes | yes | | yes | yes |
| The whole document | yes | | | | | |

- **The table is data in the code.** Each action is built once, for everything
  that has it, and one test goes through the table and tries each on each.
- **Everything on a page can be selected**, also what something else lies over.
- **Deleting a box or a page deletes no text.**

**What is there today.** The same is done for the *settings* already: each is
said once in `everything/settings.ts`, and `groups.ts` says what has which. The
*actions* have no such place. Deleting is in `boxes/back.ts`, moving and resizing
in `moving/`, `dragging.ts` and `drawn-boxes.ts`, what is done to a page in
`all/menu.ts`, and much of it meets in `adjusting.svelte.ts` and
`PagesView.svelte`. Most of the table can be done today. By the guide and the
code, a box alone cannot be copied, and a page is moved or taken away only where
it was laid by hand.

## The rest of the window

Counted 2026-12-22, tests left out: 940 files, 222,000 lines, 45 folders. 40 of
the folders are in one circle. Between single files there is far less: circles of
54, 21, 12, 8 and a few small ones, and of 5, 5 and 2 where imports of types
alone are not counted. So the code is mostly sound, and things lie in the wrong
place.

- **The knot of 54 files is where to begin.** 30 of them are the project itself
  (`project/`), with 7 of `api/` and 6 of `org/`. It is nearly all types: `api/`
  takes the types of texts from the project, and the project its own from `api/`.
  Types that lie in files which import nothing would undo most of it.
- **Then the doors.** Others reach into 54 of the 117 files of `project/`, 28 of
  the 45 of `notebook/`, and 21 of the 41 of `editor/`.

## What is only possible

Nothing here is decided. Each changes what the program does or how much is built
anew, and is put to the owner before it gets a plan.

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
