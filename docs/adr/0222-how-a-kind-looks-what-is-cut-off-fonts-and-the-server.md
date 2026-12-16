# 0222 — How a kind looks, what is cut off, fonts, and what the server takes

Date: 2026-12-16. Status: built on the branch `typesetting`, as step 28b of `docs/plans/typesetting-anew/steps.md`.

## Context

The owner went through the list of what is not right (`to-be-tried.md`) a second time on 2026-12-16 and settled all of
it. Of the kinds: *For me it seems unintuitive to change in one place of the text view how a kind that pertains to the whole
document should look*; *it should be possible to change a kind that is not in use*; and of a button Look, that it should
*take you to the place where the look of the kind is set, not to a place on the pages*. A kind of one's own kept a look of its
own (a font, a colour, a size, room and more), which the text view alone read, while the pages and every file read the design.

## Decision

### How a kind looks is said in one place

1. **A kind has no look of its own.** The dialog of a kind of one's own has its name, what it is based on, and **Look**; the
   rows of how it differed are gone, and with them the look of the record and all that carried it: the document the core is
   given, the types of one's own, the elements carried between documents, the Org copy, and the kinds remembered across
   projects, of which the settings keep nothing now (`passageKinds` is gone from them, and from what follows the writer to
   their other computers). What an earlier version kept there is passed over where it is read.
2. **Look opens the panel of everything about the kind itself** (`over: 'kind'` of `pages/ways.ts`), whether any text is of it
   or not: its name at the top, the path *the document* › *the kind*, nothing marked on the pages, the pages where they were.
   The core is asked it by the kind's style (`AskedOf::Kind` of `pages/everything.rs`): what the design gives a paragraph of
   that kind, or words of it in the running text, with the writer's own kinds (`Design::of_kind`), its path `styles/<id>` and
   what is said by the name of a colour or a font. The groups are those of a paragraph or of a word, less what can be said
   at one place alone, and the only place it holds is *Everywhere like this*, as a step of undo as any other.
3. **Look in the dialog makes the kind where it is new, and gives it to nothing**: its look can be said before anything is of
   it. **Create** makes it and gives it to what was selected, as before.
4. **The kinds that come with Glaukopis have it too**: a submenu **Look** under **More…** of the menu of paragraph kinds, the
   kinds in their groups and the writer's own last, and one in the menu of words kinds, of the kinds of words.
5. **From the text** the panel is asked as a place is (`lookOfKind` of `pages/going.svelte.ts`): in the pages beside the text,
   or in their own window, or else the side turns to its pages.
6. **The text shows what of a kind is set on the pages, and decides nothing**: whether it is italic, bold, in small capitals or
   capitals, and its colour, where that is otherwise than the running text's (`Shown::kinds` of `export/form/window.rs`, asked
   with the writer's own kinds). The style sheet is made for each side by the design of its document, since a project may
   hold several; a colour is mixed with the ink of the theme until it can be read on its ground. The text's own cues of where a
   kind stands and its room stay, without italics, bold and capitals.
7. **A kind carried into another document that has it by another id** takes what the carried settings say of `styles/<id>`
   with it to the new id, in what an element says of its pages and in the type it holds.

### Nothing is lost or let be in silence

8. **Things beside each other that are higher than a page are set under each other**, where the row is higher than the
   highest room the running text has: each as it would be by itself, a table divided between pages with its head again and a
   picture made less to its room; turned a quarter, where the row is higher than the page is wide, each on a page of its own.
   The row stays one thing of the text, which goes through it thing by thing, so that its things keep their order; none waits
   for a later page, so that a page may end with room under a table where the picture after it has none. A row that has room on
   a page of its own is as before; one of two texts beside each other, or in a box, is not parted, and what has no room is
   left out and said, as before. The words, formulas and captions of a row are not divided.
9. **What stands past the foot all the same is told** (`on_pages::past`, `Trouble::Past`): a line, a picture, a table or a
   formula of the running text past the foot of its page, and a table turned a quarter whose head, with the first line of its
   first row, from which it is never parted, is higher than the page is wide (its body is divided between turned pages),
   each once, by its first page, with a sign at its place, and a line for each before printing and exporting a PDF or a
   booklet, as a box that does not show all its text has. Nothing is held back.
10. **A tie that does not hold says so** (`ties::untied`): where its two words stand neither on one page nor, where that is
   enough, on two that face each other, its sign and its words are in the colour of a warning, its bar says that it does not
   hold and why (a text has no box there, or two ties ask what cannot both be), and so does the list of what was adjusted on
   the page.
11. **A full stop after an abbreviation ends no sentence** where a paragraph is parted at the end of one
   (`pages/abbreviations.rs`): a short list for each language the program is written in, a single capital letter with a full
   stop, and a word with a full stop within it; where the language is not known, every list counts, so that in doubt it is an
   abbreviation.

### Two kinds of file, and what the server takes

12. **A drawing in a LaTeX file is a PDF of one page beside it**, as large as the drawing and drawn by krilla-svg as the pages
   draw it (`pages::pdf::drawing`), named by its hash with the ending `pdf` (`Document::figure_file_name`), which the document
   Pandoc is given names too, so that Pandoc writes `\includegraphics` and LaTeX needs neither Inkscape nor leave to start it.
   It is made anew at every export, without its details where the document is anonymized.
13. **A contents in Writer gives the numbers of its pages as the pages have them**, *v* and *x* before the text: the reference to
   a bookmark says no form of its own (`text:reference-format` is left out), and LibreOffice writes the number as the style of
   its page has it.
14. **The settings say what the server takes.** The server tells its limits in its information (`/api/info`): one file and all
   files of a shared document, a document's text and history, one file and all files between the writer's own computers.
   `ServerInfo` of the core has each where the server tells it; a server of an earlier version tells none, and nothing is shown
   of it. In *Synchronization* they stand under the server on two lines, between the writer's devices and for shared
   documents, and under their own heading those of the other servers that documents are shared through; on the phone only
   what is between the writer's devices. Sizes are in megabytes, and in gigabytes from 1024 MB.

### The fonts a document carries

15. **The fonts that stand in are carried**: where letters that a chosen font has not are set in a font of the computer, the
    document carries the files of the faces they were set in, and no more; one that comes with Glaukopis is never carried. They
    are still told of.
16. **A font has no limit of 50 MB.** That limit is for pictures alone; a font has only a guard of 512 MB against a file that
    says it is one (`library::fonts::MOST_BYTES`), wherever one passes: taken in, kept, in a project as one file, and fetched
    for a shared document. A font larger than 50 MB is carried with a warning and the choice to leave it out; where the
    document is shared through a server that takes no file so large, at any size, the warning names the server and its most,
    and says that the others do not get it.
17. **A font whose maker says it may not be handed on is carried only after a yes** (its embedding right *restricted*, and no
    other of its marks). It is asked once in a message that stays until it is answered or put away, and its line under the sign
    in the bar of the pages has the same choice, where it can be changed. The choice is kept with the document by the font's
    name (`fontsChosen`), no part of undo, and goes with elements carried out of it. Until it is answered the font is not taken
    in; one that is in the document already stays until the answer is no. An archive's PDF still cannot have one, and says so.
