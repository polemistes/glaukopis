# The plan: typesetting anew

Written 2026-12-12, for whoever builds it. The owner's words are in
`words-and-findings.md`, the lists in `what-can-be-adjusted.md`, what it looks like
in `sketches/`, and the steps for each session in `steps.md`. Stages 1 to 5 are built. What remains was
planned anew on 2026-12-13, when the owner asked for the rest to be looked at again: stages A to G below.
What the owner answered is last, and after it what is asked of them and not yet answered.

## What it is

One system. A writer chooses a document type and is done; or clicks on the page
and changes anything. The types are made with the same means as the writer has.

**The writer never pours in text.** A box knows which element it belongs to and
what of it it carries, by the name of the part. The tree fills the boxes.

**Everything on the page is adjusted in one way.** Click it, and a small bar
shows what it is and its path outwards. Ask for more or less, and the engine
finds how; or fix it, by dragging, typing or the pin. Say where it holds: only
here, in any of the elements it stands in, everywhere like this. Let it go again.
The three dots open everything about that one thing. Nothing is shown until
something is clicked. There is no panel of settings for the document.

**No division is built in.** A document has the divisions it has: chapters, acts
and scenes, parts with chapters with sections, articles, poems, or none. Neither the
engine nor the interface knows of a chapter; a document type that has chapters
says so, as another says that it has acts. See *Divisions* in `steps.md`.

## How it is made

**What a document keeps**, in the document itself, so that it goes with it to
other computers and to those it is shared with:

- *The design*: the text styles, one for each kind of paragraph and words; the
  page designs; the document's colours and fonts; and which page design is used
  where. A document type is the same thing in a file. A document holds its type
  as it was when chosen.
- *The adjustments*: each with the element it was made at, the thing in it, asked
  or fixed, what was said, and where it holds. One that was *asked* keeps its
  context (for a line: its words, the width, the font and size) and does nothing
  in another. One that was *fixed* holds until it is let go; a thing placed fixed
  keeps its place on the page and goes with its element.

**The engine** is a part of the core of its own, beside the old and not made of
it. It is given the document's tree, the design and the adjustments, and gives
pages. Typst sets each paragraph, line by line; Glaukopis puts the lines, and all
else, into the boxes. It remembers the lines by paragraph, place and width, and
after a change makes pages only until they are as they were. It runs in a child,
as the typesetting does now. How this was tried is told in `words-and-findings.md`.

**For each page the engine also gives a map**: every letter's place, word, line,
paragraph, box, and which element and which adjustment it comes from. Clicking,
outlining, the path, the list of a page and going to the text all read that map.

**The PDF** is written from the same pages, so that what is printed is what was
seen.

## What is kept, and what goes

| Kept | Goes when the new is ready |
| --- | --- |
| The document's tree as it is handed to the core | Look, whole |
| The citations, by Pandoc, and the reference styles | The present form of how a document looks, and the arrangements of frames |
| The writing of text for Typst, where it serves | The present files of the document types (their requirements are read over into the new) |
| The drawing of pages in the window, the child process, printing | The PDF made by LaTeX |
| What each publisher asks for, and the checklist | What makes Word and Writer look like the PDF |
| Export of a LaTeX file, plain | |

No bridge is made between the old and the new, and the old is not read for how the
new should be. The old is gone from the window (step 7). What is left of it is what
prints and exports, and the form in which a type says how those look: they go in
stages A and C.

**What documents written before lose**: how they were made to look, and the
writer's own document types. They get the new type nearest to theirs. No text,
reference, picture, note or part is touched.

## The stages

Each ends with something that can be tried, its tests, and its pages looked at.
*The ten pages* are those of `words-and-findings.md`; the same few means must make
them all, without special cases.

**1. Text in boxes.** The engine, with all that a paragraph and words can be
given. Notes at the foot. Headings kept with their text, lines not left alone,
hyphenation by Glaukopis's own rules, lines on a grid. Where a line ends in the
text is found surely, also where Typst changes letters. *Done when* the novel (1)
is right, a book of 500 pages follows a change in a blink, and a test that makes
hundreds of changes finds the pages the same as when made from the start.

**2. Pages and boxes.** Page designs, facing pages, margins, columns, boxes that
carry a part, headers and feet, page numbers; pictures, lines, shapes, grounds;
text round a shape; texts that keep pace beside each other; notes in the margin.
*Done when* pages 2, 3, 5, 6 and 7 are made.

**3. The rest of what stands in a document.** Tables divided between pages,
formulas, lists, code, numbers of lines; contents, bibliography, lists of
figures, references to a page; notes at the end. *Done when* page 4 is made, and
a thesis with all of it.

**4. The pages to work on.** The pages in the window, what is under the pointer
outlined, the click that goes inwards, the bar with its path, ask, fix, where it
holds, let go, undo. From a page to its place in the text and back. *Done when*
sketches 2 to 6 can be done in the program. **This is the first that the owner
can try, and the place to stop and judge.**

**5. Everything about one thing.** The three dots, for each thing in the lists,
with the groups that many share made once; the search, which knows the trade's
words too. *Done when* sketches 7 to 7b, and a test holds that everything the
engine can do is in the interface.

Stages 1 to 5 are built; `progress.md` says what each found.

### What remains

In this order. Until 2026-12-13 it was cut otherwise, as stages 6 to 10, and
`progress.md` names them so: 6 boxes drawn and things moved, 7 what is
remembered, 8 the document types, 9 print and PDF, 10 Word, Writer and the
change-over. Each stage below says what it has of those.

**A. What is seen is what is printed.** Export to PDF and printing are made of
the engine's pages, and no longer of a text written for Typst: page for page
what the window shows, with what words lead to, bookmarks by the document's
divisions, and what the document says of itself. Then what nobody asks for any
more goes, the text written for Typst and its tests among it, and with it the
export of a Typst file (the owner, 2026-12-13). Bookmarks need the step of
Typst that writes the PDF replaced or changed, as stage E does; it is done here
or there, once, and as *Kept open* below says. *Done when* a document exported and a document
printed are the pages of the window, and the scripts of export and printing
pass. (Of 10 and 9. It is first because nothing made on the pages can be used
until then, and the engine writes a PDF in its tests already.)

**B. Things added, drawn and moved.** All text is in the document (the owner,
2026-12-13): nothing is written into a box that is not in the tree, but for
the words a box has of its own, as the number of a page. How a text and a box
are brought together is under *A text and its box* below, how a document is
worked whose pages are laid one by one under *Pages laid one by one*, and how
texts are held to each other under *Texts that are tied*; all three are drawn
as sketches for the owner before any of it is built. Add: a box, a
picture, a line, a shape. Drawing and dragging, taking hold of
the edges of what is there; what a box carries; text made smaller until it
fits its box; another design for a page, a new design; text round a picture. A
picture that is added is put into the document's text at that place and then
placed on the page; a box that is drawn holds for its page alone until it is
said to hold elsewhere. A design may hold pictures of its own, as a
publisher's mark, a letterhead or what lies behind every page: they go with
the document, and into a type that is saved of it. With it, since
what is fixed needs them at once: the warning beside what no longer fits, with
ways to mend it; the list of what was adjusted on a page, what sleeps listed
apart; and all pages of a long book, those adjusted and those to look at
marked. What is said of a column, a row or a cell of a table is kept by its
place in the table, as all else is, and no longer by its number. *Done when*
sketches 8 to 11 and 14 to 17; a poster is made of a document of a few
elements, each given to a box; and two pages of a magazine that face each
other are laid by hand, three texts beginning on them and going on elsewhere,
a picture over the edges of their boxes and a small text between them; and
test page 2 is made of two elements that are tied by hand and by their inline
numbers, with nothing tied that the design did not say. (6, with the warnings and the list of
7, and the fitted text of 9.)

**C. The other files made of the design, and the old form gone.** Word, Writer,
web pages, e-books and the LaTeX file: one column in the order of the tree, with
proper styles, real headings, notes and a contents; fonts, sizes and colours
from the design's text styles; margins and line spacing exactly as the design
says. Then the old form of how a document looks goes whole, with what the types
say in it, so that a type says how it looks once. It touches nothing of B and
may be built beside it. *Done when* nothing reads the old form, and a manuscript
in Word has the margins and the line spacing of its pages. (The first half of
10. It is before the types so that none is made twice.)

**D. The document types, and one's own.** First the fonts (the owner,
2026-12-13), which touch nothing of B and may be built beside it: a set of
free fonts comes with Glaukopis on every system, so that a type has more than
one family to name; a document carries the files of the fonts it is set in
that do not come with Glaukopis, among its files, so that it is set the same
on the writer's other computers and for those it is shared with, and a type
that is saved carries them too; and where a font is not there the pages say
so, and with which it was set instead. Which they are is under *The fonts and
the types* below. Then choosing, with one's own text set in
each, and the few choices that make sense for a type (sketch 1). The general
types, each made on the pages with the means a writer has, and between them
using all of those means; an empty one among them: those under *The fonts and
the types*. The types of journals, publishers and style guides stay in the
list, on the pages of the general manuscript, each with what it requires and
its reference style; what each asks of its own pages waits. The way from a
file that is brought in to the document that is printed is made short, as
*From a file to the document that is printed* below says. Front matter
numbered by itself. A type of one's own: what a document has of design, divisions, parts
and requirements saved as a type, by a name; given to others as a file and
taken in from one; the same on the writer's computers. *Done when* sketch 1;
test pages 8, 9 and 10 are made, the folds of a leaflet and the spine of a
cover among it; and a type as a journal asks for it is made of the general
article in the window alone, nothing written by hand in a file. (8, without
the types of publishers and journals, which wait; with the folds and the spine
of 9.)

**E. Print.** Pictures and gradients in inks by the profile of the press,
special inks, black as black ink alone, printed over or cut out, past the edge,
marks for cutting and folding, PDF/X; and a PDF for archives of the kind that
needs no marks for reading. Asked for where a document is exported, and nowhere
before; and what the document lacks for it is said there: a picture not sharp
enough, something that reaches the edge of the page and is not printed past
it. Then a booklet made on one's own printer (the owner, 2026-12-14): the
pages two to a sheet, on both sides, in the order in which the sheets are
folded once, one inside the other, and stapled through the fold. An inner
sheet of a booklet reaches further out at the outer edge than those round it,
and loses that where the booklet is cut after it is stapled; so there is a
choice by which the pages of the inner sheets are moved towards the fold, by
what the thickness of the paper comes to, which is reckoned from its weight
as the pack has it. Pages larger than half the sheet are made smaller to fit
it; the fronts and the backs are printed apart for a printer that prints on
one side; and a booklet is written as a PDF too. It touches
nothing of B, C or D and may be built beside them. *Done when* its own checks
pass, and a booklet has been printed and folded. (9,
without the PDFs that can be read aloud, which wait.)

**F. Keep the pages.** A paragraph set a line shorter or longer, asked for by
hand as anything else is; *Keep the pages*, which does the same by itself
nearby once it is turned on, and says what it did. Then what can be mended in
no other way: a division that ends with two lines on a page of their own, a page
with nothing but notes. The trial's measuring is made a test. *Done when*
sketches 12 and 13. (The rest of 7.)

**G. The change-over.** Documents written before converted; the guide whole;
the words in both languages; every script; the program tried on Windows and
macOS; designs and types of one's own tried between two computers and with
someone a document is shared with. Into `main` on the owner's word. (The rest
of 10.)

**Later, on the owner's word** (2026-12-13): the pages that each publisher
and journal asks for; PDFs that can be read aloud, and those for archives that
need the same marks; an index, with an interface for making it; text along a
curve, and text set from top to bottom.

### Kept open

The owner, 2026-12-13: text along a curve, text set from top to bottom and text
at an angle are to be possible, if not in this plan, and nothing built now is
to make them hard. How it stands, read in the code that day:

- **At an angle** is there: a box is turned by any angle with all that is in
  it, and what is in it is taken by clicking as before.
- **From top to bottom**, as Japanese is set. Typst 0.15.1 does not shape it
  (its `shaping.rs` says so), so the letters will be asked of the shaper under
  it. The engine sets what stands on its side upright in a room turned a
  quarter, and puts each piece where it comes to stand (`quarter.rs`); a box
  whose lines run downwards is to go the same way. Which way its lines run is
  then one setting of a box.
- **Along a curve**: a line whose letters stand along a path, each at an angle
  of its own. Today a line that is set has one base line, the map tells a line
  as an upright rectangle, and a shape is a square, a round, or points joined
  by straight lines.

So, in what is built now: where the step that writes the PDF is made
Glaukopis's own, and in what the window draws, a letter has a place and an
angle of its own; the shapes that B lets be drawn are kept as points that may
come to have bends between them; and what is under the pointer, and the edges
a thing is dragged by, go by its outline and its turn, never by an upright
rectangle alone.

### A text and its box

Agreed with the owner on 2026-12-13, in several turns. For stage B.

- **All text comes from the tree, and none is written for a box.** A box is given an element that is there (the
  owner: *we only have elements we give to a box*). No element is made by drawing a box, and nothing is written
  into a design of pages. A box has words of its own only for what the document says of itself there: the number of
  a page, a name at its top.
- **Everything in the tree is on the pages at once**, in the running text, in the order of the tree. Nothing waits
  to be placed. A box takes something out of the running text and gives it a place of its own; let go, it is back
  in the text where the tree has it.
- **Every text in every box is set alike.** The running text is the text whose box is on every page, between the
  margins, and no more than that: what holds for it holds for a text in any box. It goes round what is in its way,
  has its notes, has columns, and goes on in the next box that carries it, on the same page or a later one. (Until
  now the box of the running text alone is told what is in its way, and a text goes on only on a later page.)
- **A box carries a part by its name**, the part so called in the element whose pages those are, which suits pages
  that come again, as the first of every chapter; **or one element itself**, which suits a page that is laid once.
- **From the text**: what is taken on the pages, an element or a part of one, is dragged out of the text; where it is
  dropped it has a box, and the text goes round it. As all else it holds only here, or for every part of that name.
  An element is dragged from the list or from the text beside the pages onto the page, or onto a box that is there.
- **From the box**: a box is drawn, and its bar asks what it carries: the running text, which then goes on in it; a
  part that there is; or an element that there is, chosen there or dragged onto the box from the list.
- **The heading is turned off where the element is given its box.** An element that is given to a box keeps what it
  had, and the bar of the box has **Heading**, on or off: it is what the element's own menu has as *Name as a
  heading*, so it holds in every kind of file, and an element may have a name to be found by in the list that is
  printed nowhere. It is of the name of that element alone: those under it keep theirs, as that setting has it today.
- **A small text that stands by itself** is an element as any other: written in the tree, where the writer likes,
  given to a box, and its heading turned off there. How it looks the box says, by a style that is chosen for the
  box, and nothing is formatted in the element. A box that is moved to another page takes its text with it; a box
  that is deleted leaves the text in the document.
- **Through several boxes** a text runs in the order of the pages, and on a page in the order of the boxes there;
  the writer may say another order by hand. While a box is taken, the others that its text runs through are outlined
  and numbered in that order. No colour is given to a text.
- **Where something holds** has one place more for a box: *all boxes that this text runs through*.
- **A box that is full** says so, with the ways to mend it: a larger box, smaller text, or another box that it goes on
  in, drawn then and there.
- **Seen**: a box that is taken names what it carries and where that is in the tree; a double click goes to the text,
  and the text shows where it stands on the pages, both as now.

### Pages laid one by one

Agreed with the owner on 2026-12-13, by the case of a magazine in which several texts begin on one page and go on in
boxes scattered over the pages. For stage B.

- With the type chosen all of the document is on the pages at once, one element after another in the running text.
- Page by page boxes are drawn, which take hold of the columns of the page as they are drawn, and an element is given
  to each from the list.
- **What has no box yet stands in the running text after the pages that are laid**, so that the end of the document
  shows what is left to place.
- A picture is dragged out of its text to where it is to stand, over the edges of boxes as the writer likes; the
  text of every box that it reaches goes round it. Put behind, the text is printed on it.
- **A design is made of a page**: its boxes without what they carry. It is chosen for other pages, where it is then
  said what each box carries. What is changed in the design is changed on every page that has it; what is changed on
  one page alone stays there.
- **Pages are added, taken away and moved by hand**, in the view of all pages.

### Texts that are tied

Agreed with the owner on 2026-12-13, by the case of four texts in four elements that are to keep in step through a
book: *The ties sound good*; the other ways of tying are *optional*; and the case is an example, since *there are
many many other occasions for texts to follow each other for various reasons, reasons we could never think of*. So
nothing here is of an edition, or of two languages. For stage B.

- **A tie is the one means.** It says of a place in one text and a place in another that they stand on the same
  page, or on the two pages that face each other. Any two texts, and as many ties as the writer likes.
- **A tie is made by hand, on the pages**: a word is taken in one text, *Tie*, and the word pressed that belongs
  with it in the other. It is an adjustment as any other: kept with the two places, shown while a box of either
  text is taken, listed with what was adjusted on the page, and let go as they are. Since it is of the texts and
  not of a page, it holds when sizes, margins or the words before it change.
- **Nothing else ties two texts unless the writer says so.** Between ties each text fills its boxes as it comes.
  (Until now the engine ties the running text and one other by itself, in a fixed order: that goes.)
- **Three ways of tying two texts all through are there to be chosen**, each by itself, for a pair of texts, in the
  bar of a box of either: where both have the same inline number; paragraph by paragraph; and evenly between the
  ties there are, each text having come as great a part of its way as the other. Each says what it found before it
  is chosen, *43 inline numbers in both*, *87 paragraphs and 125*, so that the writer judges and not the program.
- **Where the page of a text ends can be said by hand** too, at a line; what is tied to it follows.
- **Of two boxes one under the other, the lower may be as high as what it holds**, up to so much of the page, and
  the upper has the rest, as the notes at the foot of a page have it today.

Worked out by the assistant, to be judged in the sketches: no text has to be said to lead. Where two places that
are tied would come apart, the text that is ahead ends early on its page and waits, whichever it is; that is what
the engine does today between the two it knows.

An apparatus or a commentary that is written as notes to the words it is about stands by itself on the page where
those words stand, with no tie; so does a Word file come in whose apparatus is its footnotes.

### From a file to the document that is printed

The owner, 2026-12-13: nothing is guessed of what a document that is brought in is, and no list of guesses is made
for one kind of text. The way is made short instead, its steps fewer and above all easy to understand, easy to
find and quick; of what follows, *Let us try it*. For stage D; it needs nothing of B.

What it is measured by: a Word file with a heading for everything, to be an academic book with a title page, an
abstract, a contents, an introduction, nine chapters in three parts, a conclusion and a bibliography. Today that is
ten steps, in four places: the file brought in; the type chosen in *Document properties*; three elements made parts
and one the abstract, by **Part** in their menu; a title block and a table of contents put in by *Insert* ›
*Part*, the second moved to its place; the contents that came written deleted; the number taken from two headings,
on the pages; the works of the bibliography given their indent, on the pages. And nine names changed by hand where
the numbers of the chapters were written into them.

- **The type is chosen where a file is brought in**, in the same dialog, as well as afterwards.
- **Where the type is chosen it says what the document has of it**, as it stands: which of the type's own parts
  are there and which are not, each of those with *Add*, which puts it where the type has it; and how many of each
  division the document comes to, *12 chapters, no parts*. It is what the type's own rules make of the tree, and no
  guess.
- **What an element is, is seen where the element is, and changed there**: a quiet word at its row and over its
  name, *Chapter*, *Part*, *Abstract*, also where it is one by its place alone; pressed, it is the menu **Part**,
  for all rows that are chosen. Shown while the pages or *Document properties* are open, and not otherwise.
- **The number of an element is in its menu**, beside *Name as a heading*, and not on the pages alone.
- **Numbers written into names are left out as a file is brought in**, said in the dialog and to be turned off
  there, as *Figure 1:* is left out of what is said of a figure today.

### The fonts and the types

The owner, 2026-12-13: *The set of fonts look good. And embed them*; and of the types, *Let us go for those types as
a starting point*. For stage D.

**The fonts** are inside Glaukopis on every system, on Linux too, where a package left them to the system's until
now, and are found before the computer's own of the same name, so that every computer of a writer sets the same
lines. All are free and open: under the Open Font License, and DejaVu under the licence of Bitstream Vera.

- *Libertinus*: Serif with its Display, Sans and Math. It has small capitals, old-style figures, polytonic Greek and
  Cyrillic (read in its files).
- *Literata*, in which the writer writes on the screen: in every weight, with cuts for small and large sizes.
- *Inter*, the face of the interface: a sans serif in every weight.
- *Liberation Serif, Sans and Mono*, as wide letter for letter as Times New Roman, Arial and Courier New, which
  journals, publishers and universities ask for by name.
- *Courier Prime*, for screenplays. *DejaVu Sans Mono*, for code. *STIX Two Math*, beside the two that set formulas now.
- *Andika*, made for those who learn to read, for the picture book.

Some 24 MB as reckoned (Libertinus and Liberation, which were measured, are 8 of them). What each has is read in its
files when they are brought in. A type that needs a face the set lacks says so when it is made, and the owner is asked.

**The general types**, one for each kind of thing that is made whose pages are built otherwise, and none for a kind
of content: a biography is made of *Non-fiction* and saved as a type of one's own.

- Books: *Novel*; *Non-fiction* (chapters with names, notes at the end, pictures); *Academic book* (numbered
  sections, notes at the foot, a bibliography, chapters by several hands); *Textbook*; *Poems*; *Play*;
  *Picture book*.
- Handed in or sent: *Manuscript* (a text as it is sent to a journal or a publisher: one column, lines far apart,
  wide margins); *Paper* (what a student hands in); *Thesis* and *Report* (numbered chapters, a title page, an
  abstract, a contents, lists, appendices); *Article* (as a journal prints it, in two columns); *Screenplay*;
  *Letter*.
- Periodicals: *Magazine* (a grid, its text styles, and some six designs of pages to choose between).
- Single sheets: *Poster*, *Leaflet*, *Book cover*, *Presentation*.
- *Empty*.

*Book* is no type to choose, but what the books have in common. The short story and the novel's manuscript stand on
*Manuscript*, the collection of stories on *Novel*, the blog post and the news article on *Empty*, each with its own
parts.

## What is uncertain

- **Typst may change.** The way lines are got from it is open to use but not
  promised. Each new version is tried before it is taken, and the small part used
  can be kept as our own.
- **PDF/X and printing over** are not in the library that writes the PDF (krilla
  0.8.2, read in its source on 2026-12-13; it has inks, special inks and the
  PDF for archives). They are ours to add, in a changed copy of it or to the
  file it has written. The work in another project that was said to have them
  was read only by its description.
- **A printer or someone with Acrobat** must check a file before PDF/X is
  promised: no free program was found that does. It is no part of this plan
  (the owner, 2026-12-15), and PDF/X is not promised meanwhile.
- **Fonts**: the engine sets with those of the computer, and on Windows and
  macOS those that come with Typst. A document set in a font that another
  computer lacks is set there in another, and nothing says so. Stage D mends
  it: fonts come along, a document carries its own, and what is not there is
  said.

## How the rest is built

The owner, 2026-12-13: usage need not be saved, and as many helpers as are of
use, each on Opus by name. Later that day, of the session that goes on from
here: each session builds as much as a session holds, with at most four
helpers, and is on Opus itself. `steps.md` has all that remains cut so, as
steps 13 to 28. B is the largest, and its drawing, dragging and
warnings are thought by one head; C and E touch nothing of it and go to
helpers beside it. As before, what the parts share is written first, and every
stage ends with its tests, its pages looked at, and what the owner is to try.

## What the owner answered (2026-12-12)

> 1. Yes, do that. 2. Yes. Get rid of the rich text sheet. Ask me the questions now, so you can work without me. Feel free to use up to three agents. What took all my quota was that you somehow decided to use fable on everything.

Then, to the questions asked:

- **How far: stages 1, 2, 3 and 4, then the owner tries it.** (The choice read
  "To stage 4"; what it named was text in boxes, pages and boxes, and the pages
  to click on, five or six sessions: that is stages 1, 2 and 4, with 3 after, or
  as much of it as is needed to open a real document.)
- It is built on a branch of its own in the repository, `typesetting`, pushed to
  GitHub, and can be thrown away whole. It does not go into `main` before the
  owner says so.
- Looks and own document types made so far are given up.
- **The sheet of rich text goes.** What was written in one becomes ordinary text.
- The pages are a third view, beside Diagram and Text; also beside the text, and
  in a window of their own.
- One does not write on the pages: a double click opens the text beside the page
  at that word.
- The first click takes the paragraph, the next goes further in.
- Warnings offer a way to mend; adjustments not in use are listed apart; *Keep the
  pages* says what it did.
- The general document types are there at the change-over; those of publishers and
  journals may come afterwards.
- Web pages and e-books: one column, with the fonts, sizes and colours of the
  design.
- Changed copies of small parts of Typst may be kept in Glaukopis where needed,
  with what was changed written down.
- At most three agents, on Opus, never on Fable.

Later the same day, of chapters, which the plan and the sketches spoke of as if every
document had them (the owner's words are in `words-and-findings.md`):

- Where an adjustment holds is found in the tree and is no fixed list of three.
- *Every …* is said with the document's own word for the division.
- A document type names its divisions, as many as it has, and they are the parts that
  elements can be already.
- All that goes by how deep an element stands can go by its division too.

On 2026-12-13, when they had tried it:

> I have tried. It looks good. Build the next step. Use as many agents as you would like. You do not need to think of saving tokens anymore. Be as efficient as you can.

Later the same day, of what was then stage 6 and is now B, which is not begun and waits for the owner's word. Asked whether a
picture that is added on a page is put into the document's text at that place and then placed on the
page, and whether a box that is drawn holds for that page alone until it is said to hold elsewhere:

> Yes, as you suggest, to both choices.

Later the same day, when stage 5 was built and the owner had the rest of the plan looked at again. What the
typesetting is for, in their words:

> Alongside the Glaukopis way of writing documents, I want a typesetting feature that can create any type of publication. There should be some clearly defined document types that typeset a document without the user needing to do very much at all to make it look good, but it should also be possible to adjust these and change any thing, add anythig and in short, there should not be anything you can put in print that is not possible to make with our typesetting system. This should be made in a way that the tools are there when the user needs them, but they do not come in the way when not needed. It should be intuitive and easy to use. Two things that are in the plan now can wait until later. First, the document types for different publishers and journals. Instead of making types for all of these, consider how easy it would be for a user to make this document type themselves in the typesetting interface, based on the stock book, article or "empty" docuemnt type. Second, we can wait with the pdfs that can be read aloud.

- **The types of publishers and journals wait.** What is built instead is that a writer makes such a type herself, on
  the pages, of a general one or of an empty document: stage D is done when that can be done.
- **PDFs that can be read aloud wait.**
- The plan might be changed where the improvement was plain, and so what remains was put in another order, stages A
  to G: what is printed is made of the new pages first; the warnings come with what can be fixed; the old form of
  how a document looks goes before the types are made; folds, a spine and fitted text are of the designs and not
  of printing.

Then, to the seven things that were asked:

> 1. Yes, Glaukopis should come with a set of fonts. Which ones do you recommend? And yes, a document should carry its fonts. And yes, say when a font is missing. 2. It is not easy for me to see from the plan if it makes it easy to connect text to boxes and vice versa. I agree that all text should be in the document somewhere. How this ends up on the page is something we should consider carefully in this new typesetting system. I think text along curves and vertical (and and angle) text should be possible. Perhaps not in this plan, but the plan should make sure it will not be too hard to implement later. 3. Yes, I think so. I am not sure what "a design" is here. Is it a document type, or just what is held about the pages? 4. Yes, I agree. But I am unsure what you mean by Thesis and Manuscript. And Novel is kind of a type of Book, so what is Book? We should perhaps already at the general type level distinguish between an academic book and a biography, for example? I don't mean these should be general types, but only that we should think carefully about which general types we offer. What about magazines or children's books with pictures? What do you think? 5. Ok, list them. 6. We should have an interface for making indices, but we will make it later, as you say. 7. Drop it.

- **Fonts come with Glaukopis, a document carries its fonts, and a font that is not there is said.** (stage D)
- **All text is in the document.** How it comes onto the page is to be considered with care. (stage B)
- **Text along a curve, set from top to bottom and at an angle is to be possible**, if not in this plan. (*Kept open*)
- **A design may hold pictures of its own.** A *design* is what a document holds of how its pages look, and no
  document type: a type gives a document its design when it is chosen, and has besides what a document of its kind
  consists of and requires.
- **The general types are to be thought through**: about a dozen, each made well, was agreed to; which they are is
  asked below.
- **The types of journals, publishers and style guides stay in the list**, on the general manuscript's pages. (stage D)
- **An index is made later, with an interface for making it.**
- **The export of a Typst file goes.** (stage A)

Then, of what was recommended and proposed:

> These are not answering the list of questions, but commenting the list of points above, which also answers the questions, I think: 1. The set of fonts look good. And embed them. 2. Your suggestions look. Here are some workflows I want you to consider, and tell me how you think it should work: 1) I import a word document which is to be set as an academic book. It should have a title page, and abstract, a table of contents, an introduction, and it has nine chapters divided into three parts. In the end we have the conclusion and the bibliography. (In a later version we will also have the index at the end). The word file is structured with headings for everything, but nothing tells is if something is an abstract or introduction, or that the parts are parts. I am guessing that just selecting an academic book type would not make this look as it should, but I would like it not to be a lot of work. What would be the things I need to do to make it look nice? 2) I am making a magazine which is a bit artsy, so the several articles can start on the same page, in different columns. Perhaps the way to understand which box holds which article, scattered throughout several pages, is by the background colour of the text column of each article. There are images crossing column boundaries, but perhaps not always quite, so some columns are just a bit narrower where the image crosses it. Some of the images have text printed over them. Perhaps I want several of the pages to have the same division of columns and images, and other pages are different. Boxes of quotations are scattered on the pages between the articles. What is the workflow of making such a magazine? 3. thanks! 4. Let us go for those types as a starting point.

- **The fonts are those recommended, and they are inside Glaukopis on every system.** (*The fonts and the types*)
- **How a text and a box are brought together is as proposed.** (*A text and its box*)
- **The general types are those proposed, as a starting point.** (*The fonts and the types*)
- **Two ways of working are to be thought through**: a Word file made an academic book, and a magazine whose
  articles share pages. What came of it is in the two answers that follow.

Then, of the two ways of working:

> About the Word file first. I do not think we should assume so much about the needs of our users as your suggestion does. It anticipates only my specific example, which is not the way we want to approach this, since we will have to build an ad hoc anticipation for all kinds of texts. What I think we should do is to streamline the way we go from, for example, and imported word file to the document we want to print. I want to know what the eight actions you mention would be, and we should think about how these could be fewer, but more importantly, how they could be made easy to understand and easy to find, and quick to execute. Now for the magazine: 1. yes. 2. yes. 3. Yes, by default the text of an alement runs through in the page order. But we need to be able to link by hand. Who knows if someone wants to mix up the order of things? 4. Yes, I think. 5. I do not think we should assign colours to texts. Perhaps selecting background colour of each box by hand is ok, but it could be an idea to have an option to set properties of boxes that are connected together. I mean, boxes that the same text run through. 6. Sounds good. 7. What is a quotation's article? For this kind of publication there will be a lot of loose texts, perhaps a sentence or two, placed on pages containing longer texts or just images. As it is now, I gess these must reside inside their own elements, and moving them imples formatting and turning off the element's heading etc. I still think all the text should be part of the main document, but I have a feeling the workflow for this kind of thing may be  a bit cumbersome, and look for ways to make it less so. 8. Sounds good. 9. Yes. Some other questions: Are columns something different than boxes? I am quite confused about the information about what lacks. Again, what do you mean about article? What is a part in this context? Do we have a part called every chapter's key terms. This is the first I hear about anything like that. Please explain. Why is the running text not in boxes? Is not the normal text fields boxes? Would that not be less complex, if all texts were in boxes. The normal text in one box on each page fitting between the margins? I don't know enough about how things are built, so this is just a question. I think these questions and remarks answer your questions.

- **Nothing is guessed of what a document that is brought in is.** A list of guesses made for one kind of text is not
  built. The way from a file to the document that is printed is made short instead: its steps fewer, and above all
  easy to understand, easy to find and quick. What is proposed for that is asked below.
- **A document whose pages are laid one by one** is worked as was proposed (stage B): everything is on the pages at
  once; boxes are drawn and an element given to each; a text runs through the boxes that carry it in the order of
  the pages, **and the writer can say another order by hand**; what has no box yet stands after the pages that are
  laid; a picture is dragged to where it is to stand, and the text of every box it reaches goes round it; a design is
  made of a page and chosen for others; pages are added, taken away and moved.
- **No colour is given to a text.** The ground of a box is chosen by hand; and what is said of a box can be said of
  **all boxes that the same text runs through**, as one of the places where something holds.
- **Small texts that stand by themselves** on such pages, a sentence or two, are in the document as all text is, and
  making and placing one is to be little work. What is proposed is asked below.

And last that day:

> 1. Let us try it. 2. The need to add small texts here and there is a place where the structure idea of Glaukopis does not fit the wanted use very well. Still, I think we should make it work, somehow. So far, it seems to fit well for almost all things. We should keep to the principle of text coming from the document tree. So no writing in the page design. But it should be easy to turn off the heading at the time of adding text to a box. What do you think? 3. Yes.

- **The way from a file to the printed document is made short as proposed**, to be tried. (*From a file to the
  document that is printed*)
- **All text comes from the tree, and nothing is written in a design of pages**; small texts are made to work within
  that, and the heading is easy to turn off where a text is given its box. The assistant's answer, which is what
  *A text and its box* now says: the bar of the box has **Heading**, which is the element's own *Name as a heading*,
  off from the start for a text that is made by drawing a box.
- **Every text in every box is set alike.** (*A text and its box*)

Told that reading, and that the page number and the name at the top of a page were taken to stay:

> What I meant with "no writing in the page design", is that the user should not write text for a text box, it should be fetched from the tree. We let go of that idea. So, we only have elements we give to a box. They keep what they had, but with a switch. The switch is for its own top element's heading, not for its sub-elements, I guess.

- **No text is written for a box.** *New text* at a box and *Add* › *Text* are not built: a box is given an element
  that is in the tree.
- **An element that is given to a box keeps what it had, with the switch** for its heading in the bar of the box.
- **The switch is of that element's own name**, and not of those under it. So the setting it stands for works today.

Then the owner asked how a third case would be worked, as an example and no more: four texts in four elements, a
text, an apparatus to it, a translation and a commentary; the text over its apparatus on every page at the left, the
translation over the commentary at the right; the two sides about as long, but where the pages break to be set right
again and again through the book. What the assistant answered is asked below.

Told how that case would be worked, and that two places could be tied by hand:

> The ties sound good. But the other three strategies, inline numbers, paragraph by paragraph and propotion, should be optional, right? The apparatus is much shorter than the text. Often the Greek text does not have any paragraphs, but the translation does. And remember, we are using this example, but there are many many other occations for texts to follow each other for various reasons, reasons we could never think of.

- **Texts are tied by hand**, and the three ways in which the engine ties two texts by itself are **there to be
  chosen and not done unasked**. (*Texts that are tied*)
- **It is made for any texts that are to follow each other**, for whatever reason, and for nothing in particular.

Nothing is asked of the owner now.

And of how it goes on:

> I would like to continue the plan in another session that builds a suitable large part of the plan for it to be time to change to a new session. It will build it with maximum 4 agents, and it will be using Opus.

Told that one step had been cut for it, and that the five changes of the way from a file to print could be built
soon since the owner had said *Let us try it*:

> About the five point, when I said "let us try it" I meant I agree to make them part of the plan. What I asked you for now, is to distribute the tasks in steps that each is of a perferable size for one session to build before changing to a new session. As I understand, a session becomes heavy after doing a lot of work, is that not right?

- **All that remains is cut into steps that are each what one session builds**: steps 13 to 28 of `steps.md`. At
  most four helpers in any of them; the session and the helpers on Opus. The owner asks a new session for the next
  step, and it does that one and stops.
- **The five changes of the way from a file to print are of the plan**, in their place in it (step 17), and nothing
  to be hurried.

Shown the sketches 18 to 28a, and told of the four things in them that had not been agreed before (2026-12-14):

> The sketches look fine.

- **The sketches are agreed to as they are drawn**, with those four: the number of the page beside the name of an
  element in the list, *Back into the text*, the view of all pages parted into *Laid by hand* and *Not placed yet*,
  and *Copy its boxes to a new page*. Stage B is built by them, from step 19 on.

Asked whether the inner margin at the spine, what is printed past the edge, the size a page is cut to, and the
moving of a booklet's inner pages are not to be there for those who send something to a printer; told that the first
three are there or of stage E, that the last is done by the printer where the pages are put on the sheets of a
press, and that two things could be added (2026-12-14):

> Put 1 and 2 in the appropriate place of the plan. Could we ask for paper thickness and calculate the appropriate creep, as an option?

- **A booklet is made on one's own printer**, the pages two to a sheet to be folded and stapled. It is of stage E,
  a step of its own, 26a.
- **The inner pages of a booklet are moved towards the fold as a choice**, by what Glaukopis works out of the
  paper. Nothing is moved unless that is chosen.
- **What reaches the edge of a page and is not printed past it is said** where a document is exported for print,
  with what else the document lacks for it (step 26).

Asked four things about the booklet, each with a suggestion: whether the paper is said by its weight, as the pack
has it, since few know its thickness; whether pages larger than half the sheet are made smaller to fit it, unasked,
and that said; whether a booklet is written as a PDF too, to be printed elsewhere; and whether, for a printer that
prints on one side only, the fronts are printed first and the backs when the pile has been turned:

> 1 Yes, ask for weight. 2. Yes. 3. Yes. 4. Offer that.

- **The paper is asked for by its weight**, and its thickness reckoned as for ordinary paper; who knows the
  thickness says that instead.
- **Pages larger than half the sheet are made smaller to fit it**, unasked, and it is said.
- **A booklet is written as a PDF too.**
- **Fronts first and then the backs is offered**, for a printer that prints on one side only.

Nothing is asked of the owner about the booklet now.

Asked before step 25 which profiles of presses come with Glaukopis, and under what licence; told that those of the
colord project are free of all restrictions (CC0), made from the measurements that are published of the usual
European papers and of the American SWOP, and that the newer European ones (PSO v3, FOGRA51 and 52) are the European
Color Initiative's, which may not be passed on without its written permission; and asked whether a writer can add a
profile of their own, as a printer sends one (2026-12-15):

- **The profiles of presses that come with Glaukopis are colord's**, all thirteen as they are, under CC0: European
  coated paper (FOGRA39, and the older FOGRA27), uncoated (FOGRA47 and FOGRA29, and yellowish FOGRA30), web offset
  (FOGRA28), lightweight coated (FOGRA45), magazine paper (FOGRA40), newsprint (IFRA26 and SNAP TR002), and the American
  sheet-fed (GRACoL TR006) and web (SWOP TR003 and TR005).
- **A writer can add a profile of their own**, which the document carries as it carries its fonts, and which can be
  chosen beside those that come with Glaukopis.
