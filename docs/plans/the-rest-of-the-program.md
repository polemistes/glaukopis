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

1. **The page engine**: done.
2. **How one works with the pages**, made anew on the same engine. It has its own
   plan, `working-with-the-pages.md`.
3. **The rest of the core**, divided in the same way, and in it the library made
   two stores.
4. **The rest of the window**, a part at a time, when it is to be worked on
   anyway.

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
| `library` to `pages`, `ocr`, `export` and four more | 12 | 16 parts use the library, and it should use few. It asks for small things: what a font file is, which endings are pictures. See *The library becomes two stores* |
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

## The library becomes two stores

The owner's wish, 2026-12-23: a store of **references** and a store of **files**,
each shown on the screen like anything else, alone or in a side. It comes after
how one works with the pages.

**Today.** The two are already apart on the screen, as two views in one place with
a switch between them, and on the disk: `library.bib` and `collections.json` for
the references, `attachments/` and `files.json` for the files. So as far as is
known nothing needs to be converted. But a view takes the whole window: a side holds
only a document, or files open in tabs (`SideSpec` in `project/sides.svelte.ts`).
And in the core they are one part, whose `mod.rs` does the work of both.

**In the core**, with nothing changed for the writer:

- **The file store stands alone**, and knows nothing of references. The pages and
  the pictures of a text need files and never a reference.
- **The reference store lies over it.** It knows which files belong to a work, and
  gives the list of files what it shows of that.
- 11 of the 12 places where the library names a part it should not are in the code
  of the files. They are undone as the file store is parted off.

**On the screen**, as a step of its own, with sketches for the owner first:

- **The word *Library* goes.** *References* and *Files* are two places.
- **A side can hold any view**, by one common rule. References and files come first.
  Surfaces cannot stand in a side today either, and could follow.
- **Room for the trees.** It is rarely necessary to have more than one tree open at
  a time, and sometimes a second window serves better. One idea is that references
  and files are lists of their own in the pane at the left where the documents are,
  each apart and never mixed in one list. The side then holds only what is in the
  collection or the folder that is chosen there.

**What works across the two stays**, among it: a PDF that is dropped becomes a
reference with its file, files are named by their reference, and one is asked about
the files when a reference is deleted.

**Not settled:**

1. Whether the document pane keeps **All**, which lists every reference of the
   library under *References* and every image under *Images*, when the same lists
   can stand beside the text; or shows only what the document uses.
2. Where a file opens that is chosen in *Files* in a side: in the other side, or
   where the writer chooses.

## A cross-reference to a place in the text

The owner's wish, 2026-12-23. Today a cross-reference points to an image, a table, an equation or an
element, and to nothing within a text.

- **Words can be selected and made a target.** The cross-reference then shows the number of the page
  they stand on, as they have neither a number nor a name of their own.
- **The place follows the words** when the text is changed, as that of a comment does.
- **Where the words are deleted**, it is shown as **?** in red, as for other things that are gone.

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
