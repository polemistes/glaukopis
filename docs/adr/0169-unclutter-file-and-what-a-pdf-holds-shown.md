# 0169 — Unclutter file, and what a PDF holds shown

Date: 2026-12-01. Status: accepted by the owner on 2026-12-01 (the plan `docs/plans/the-columns-of-files-a-file-uncluttered-the-spelling-menu-and-bars-on-one-line.md`, part 3). Amends 0157 (a copy of a PDF without what is chosen: its name, and a window that listed only kinds).

## The owner's words

> Make a copy without should be called "Remove metadata". When removing metadata from one pdf, it should be possible to preview each of the things that can be removed, to know what it is.

Told that the window takes out more than metadata (comments, links, bookmarks, the words under a scan), and that it makes a copy:

> 3. Use "Unclutter file". It is clear in the unclutter-window that a copy is made. 4. I would like to see what I am removing. Why is it so hard? You do not need to show forms as forms. Just the text content of them, in a way that can be read.

## What was decided

- **The name is *Unclutter file…*** (*Rydd opp i filen …*), and *Unclutter files…* for several PDFs at once; for one PDF among several files chosen, the single name, since the window of one opens. The window's title and words, which say that a copy is made, are as they were.
- **Each kind can be unfolded** by a chevron before its box, and lists what the file holds of it, thing by thing, as a line that can be read: a comment by its kind, who wrote it and its words; a link by where it leads (an address, a page, a place named in the file, another file); a bookmark by its title, indented as nested, with the page it leads to; an attached file by its name, size and what it is said to be; a field of a form by its name and what is written or chosen in it, as words; a script by where it runs (on opening, by name, at a field, when a page opens, at a marking, when the file is closed, saved or printed) and its code; the thumbnails as their pictures; what the file says of itself field by field, dates readable, the XMP field by field where it can be read so and as its text otherwise; what a program left by whose it is and how large; the words under a scan page by page. Each says its page.
- **A thing that lies on a page shows that page** beside the list when pressed, drawn as the viewer draws the pages of the library, with a frame where it lies; pressed again, the page goes. The core says where as parts of the page as it is drawn, turned and cropped as the page is. The page is drawn with the annotations that carry their own appearance (hayro draws them), so a highlight is seen as it is; one without is seen only by its frame.
- **In the core** (`pdf/things.rs`): read when a kind is unfolded, not when the window opens, in a child with limits as the kinds are (`without::things`, the command `file_pdf_things`), stopped when the window closes or the kind is folded. At most 500 things of a kind with how many there are in all, the text of a thing cut at 4 000 characters and a script at 20 000, at most 12 thumbnails as pictures. A malformed file gives what can be read.
- Unfolding a kind does not tick or untick it.

## Choices made in building this

- The kinds are counted as before; only the things are read anew, when asked. The Bokmål name is *Rydd opp i filen …*.
- The page beside the list is drawn 720 dots wide, and the window widens for it.
- The reader of things was begun on a branch before the owner had read the plan, and finished here; the tests of the copy share their book of everything with it.

The checks: the core's tests of things (5: every kind of the book of everything read thing by thing, the bound of 500, the place on a page turned a quarter, a malformed annotation passed over, a date read), `things.test.ts` (7), the window's tests (16, the unfolding and the page shown with them), `e2e/pdf-copy-without.mjs` (the name, the links unfolded with their pages, a link pressed and its page shown with the frame where it lies, the scripts' code) and `e2e/pdf-many.mjs` (the name for several).
