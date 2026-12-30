# The page engine

Makes the pages of a document: reads the document and its design, chooses where
lines and pages end, draws the pages for the window and writes the PDF. It has
its own way of choosing lines and pages. Typst is asked for letters and for
formulas, and for nothing else.

This file says how the parts hang together and what must be kept. Each file says
at its head what it does and why, and the fields of each struct say what they
mean; that is not repeated here.

- [What goes in and what comes out](#what-goes-in-and-what-comes-out)
- [The door](#the-door)
- [The way of a document](#the-way-of-a-document)
- [The words of the code](#the-words-of-the-code)
- [Which file does what](#which-file-does-what)
- [After a change](#after-a-change)
- [Rules that must be kept](#rules-that-must-be-kept)
- [What can be said in a design](#what-can-be-said-in-a-design)
- [Where a change is made](#where-a-change-is-made)
- [How it is tested](#how-it-is-tested)

## What goes in and what comes out

**In** goes, to `questions` and then to `read` (`asked.rs`, `reading.rs`):

- the document (`Document`, in `crates/document/`), with the works it
  cites, and beside its text what only boxes show (`Document::boxed`), as what stands under an
  element that is not printed. That is in the row after all else, `apart`: it is of no level, and is on no page where no box shows it. An anonymous one is read as it is for readers (`Document::for_readers`),
  so that no page can name who wrote it;
- its design, as JSON, and the changes of it, each by its path
  (`styles/text/size`). A document that has no design gets the plain one
  (`plain.json`). What a document type says is laid together before it comes here
  (`crates/core/src/templates/`);
- what is said of less than the whole document (`Nearer`, `adjusting.rs`): of the
  design within one element, and of one place alone, a paragraph, a line, a
  picture, a page; the designs and the kinds of the elements that have a document type of their own, and which of those kinds
  the document has not;
- what was answered to its questions, and the folder with the files of pictures.

**Out** come:

| What | Made in |
| --- | --- |
| A list of the pages: size, number, a *stamp* that is another where the page looks otherwise; and what the writer is to know, as a box that is too full or a font that is not there (`PagesMade`) | `told.rs`, `on_pages.rs` |
| A page drawn, as SVG | `drawing.rs` |
| The *map* of a page: every box, paragraph, line and word, where it stands and which letters of the writer's it came from. Clicking and marking in the window read this and nothing else | `map.rs` |
| All that is said of a text, a box, a page or the document, each setting with its value and the path where the design says it | `everything.rs`, `map.rs` (`look`) |
| Changes of the design that do something to a page: add it, move it, give it another design | `laying.rs` |
| The PDF: for a screen, a printing press, an archive or a booklet | `pdf.rs`, `booklet.rs` |
| For Word, Writer, web, e-book and LaTeX, which have no pages of ours, and for a text where it is written: what each element is called, its number and where it begins (`told`, and `told_where_written` with what only boxes show); the numbers of what stands in the texts, and what the fields there say that is known without pages (`InTexts`) | `in_files.rs` |
| For Word and Writer, of pages that are there: the boxes that show what the running text does not hold, each with the paragraph it stands nearest to; the pages with no running text; the numbered lines as they fell; what fields said that only the pages know (`ForFiles`) | `for_files.rs` |
| For Word and Writer: the images that boxes show on every page, as they stand at the head or the foot of one (`Repeated`) | `repeated.rs` |

The engine is a crate of its own. It uses `crates/base/`, `crates/document/`, Typst and
krilla, and nothing else of Glaukopis. The window never calls it in its own process:
`crates/core/src/pages/served.rs` has a child process make the pages and keep them, so
that a crash or a loop takes nothing else with it.

## The door

What others may use of the engine is in `lib.rs`, with a sentence for each thing, and
they can use nothing else: every module is private. Two kinds of others there are:

- **whoever has pages made and asks about them**: the child process of `served.rs`, which
  keeps a `Book`, and the window's side (`src-tauri/`), which hands on what that gives, and
  has it through `crates/core/src/pages/mod.rs`;
- **the rest of the core**, mostly `export/`, reads a design, and is told of a
  document, for the files that have no pages of ours. Fonts are asked for by the
  library too. These name this crate itself.

Some things have another name at the door than within, where their own says too little
alone: `ties::Found` is `InStep`, `fonts::settle` is `settle_fonts`.

A type that is let out has its functions closed (`pub(crate)` or `pub(super)`), but those
that someone outside asks for. Its fields are open: they are the settings of a design, or what is
told.

## The way of a document

1. **The elements in order** (`order.rs`, `in_order`): the tree becomes one row of
   elements, each with its level.
2. **What other programs must answer** (`asked.rs`): citations and formulas. The engine
   asks nobody: it says what must be asked (`questions`), and is handed the `Answers`
   for the reading. `crates/core/src/pages/asking.rs` asks Pandoc, in few rounds. That is slow
   beside all the rest, so what was answered is remembered there, and nothing is asked
   where there is none of either.
3. **What a box is to carry** (`carried.rs`, `settle`): which element each page is
   of, and what of the document stands in a box of its own and so is no part of
   the running text. Settled by the design and the tree alone, before anything is
   read.
4. **Reading** (`reading.rs`, `read`): out comes `Read`, a row of things
   (paragraphs, pictures, tables, breaks), each with its *place* in the writer's
   text and its look, everything said. What the program makes, a contents or a
   bibliography, is put in the row as paragraphs like any other (`made.rs`), and
   so are the notes at the end (`ends.rs`).
5. **Measuring** (`flow.rs`, `Flow::after`; `blocks.rs`, `letters.rs`): Typst is
   asked for the letters of every thing, on all processors. This is most of the
   work, and what was measured before a change is kept.
6. **Pages, one after another** (`paging.rs`, `pages` and `Maker::opening`): a page
   is made from the *state* that the one before it left. Two pages that face each
   other are made together, several times over where they are to end at one height and do not (`Maker::levelled`): a
   line or two shorter, then with a paragraph on one of them a line longer or shorter, then with more room about
   headings and what is hung (`Space::grows`).
   - `filling.rs` fills the boxes of one page: first what is known to stand there,
     then the running text; and once more where something came to be in the way. A text goes round what others give room for,
     but not what lies behind its box: it stands on that (`in_its_way`). Where its own box has a shape, what is outside
     that is in its way too, so it goes along the shape by the same code (`shaped.rs`).
   - `down.rs` takes a text down one box, line after line until one has no room, and
     then seeks backwards for the best place to end.
   - `lines.rs` chooses where the lines of a paragraph end, all of them together. It is told which of them another
     follows at the same height, on the other side of what is in the way (`Want::followed`): no word is divided there.
   - `ending.rs` looks back, when the last page but one of a division is there: where the last would have too few
     lines and that page cannot mend it, up to five pages before it are made again, with paragraphs on them a line
     longer or shorter.
7. **What pages say of themselves** (`running.rs`, `numbered.rs`, `leads.rs`, `along.rs`):
   numbers, names at the head, the numbers of pages in a contents, the numbers of numberings along
   the lines. Worked out when all pages are made.
8. **Drawing and telling**, only for what is asked for: the drawing of a page, its
   map, the PDF.

`Book` (`book.rs`) holds all of this for one document: `Book::new` makes it, and
`Book::follow` has it follow a change.

## The words of the code

| Word | What it is |
| --- | --- |
| thing, `Item` | One paragraph, picture, table, break or the like, in the one row of the document, `Read::items`. Known by its number there, `item` |
| place, `Place` | Where a text stands in the writer's document: the id of the element, and the steps to it there. With an offset it is a letter. Offsets are in units of UTF-16, and what is no text (a citation, a formula, a note, the place of a number) counts one |
| lane, way | Which text a thing is of: the running text, the other of two texts beside each other, or what a box carries. Every text goes its own way through the one row (`rows.rs`) |
| said, `Said` | Names and values, only those that someone said |
| look, `Look` | A `Said` read out, with nothing left unsaid |
| block, `Block` | A thing measured. **Shared by all things that are printed alike**, wherever they stand |
| box | A box on a page; `BoxDesign` as the design says it, `PageBox` as it stands on a page |
| carries | What a box has in it: the text, the notes, one element, one picture… |
| space, `Space` | The room of a column, with what is in its way |
| put, `Put` | Something in its place in a column; what it is, is `Stands` |
| aside, `Aside` | Words beside a line that are no part of the text: the writer's words in the margin, a number |
| numbering, `Numbering` | What is numbered along the text, and how: its paragraphs, its lines as they were written or as they fall on the page, places in it, or each stretch of it as a whole. It is on from where it is started to where it is stopped, and a stretch is what stands between the two. A text has as many as are said for it, by the document or by its type (`crates/document/src/numberings.rs`). A number is of a numbering, `Along` where it stands beside a line or over it |
| piece, `Piece` | One column of text on a page, with all that is put in it; it may be made smaller as a whole |
| state, `State` | All that the pages before have decided of what comes: how far the text has come, and what is still owed |
| opening | The pages that are seen together: two that face each other, or one that faces none |
| row, unit | The pages of the document or of an element in their order; what a page is among them |
| pin | What is said of one page alone, kept by a letter; the page is the one that has the letter, as it is made with all that is said of it: a box that the text goes round moves the letters far down on its page, and what goes with them, to the next. A page laid by hand has a design of its own instead, and a place in the list of designs (`laying.rs`) |
| stop | A page that has a box for an element or a picture that the box names |
| own text | An element that a box shows, with all that is under it: as a new document, with the element at its top (`own.rs`) |
| turned | A page that is one of those of an element in an own text, which has pages of its own (`Maker::turned`) |
| field | A name or a number that follows when what it says is another: the title, the number of the page, a count (`fields.rs`) |
| late | What only the pages can say, as the number of one (`Late`). It has something as wide in its stead in the lines, and is put there as the line is drawn |

Lengths are in points, and shares in parts of one. Numbers of pages count from 1,
and an odd page is at the right.

## Which file does what

The engine is in three parts, each a folder in `src/`. **Reading** (`read/`) uses neither of
the others, **setting** (`set/`) uses only what the reading gives, and **telling** (`tell/`)
may use both. Where a file belongs is settled by what it uses. `parts_tests.rs` fails where
one takes something from a part over its own: that is moved down to where both can have it.
No link goes the wrong way.

A file that only its own part uses is a plain `mod` in the `mod.rs` of that, and a function
or a field that only its own part uses is `pub(super)`: so the compiler says where another part
begins to ask for something. What the rest of the engine asks for is `pub(crate)`.

**Reading**, `read/`: a document and its design into what is to be set.

| File | |
| --- | --- |
| `design.rs`, `plain.json` | The design: colours, fonts, styles, levels, notes, numbering; how a style is laid over what it is based on. The plain design lies under every other, and says how that looks which every text has: of a kind it says nothing, but the look of words marked as code has the name of the kind *Code* |
| `settings.rs` | `Said` and `Look`: all that can be said of a paragraph and of words, and how one set is laid over another |
| `sheet.rs` | The designs of pages, and of the boxes on them |
| `colour.rs`, `shapes.rs` | Colours, inks, and grounds that shade; the outlines of what text goes round and of the shape that it stands in, and what is free beside them and within that |
| `heads.rs` | What stands at the ends of a line: an arrowhead or a dot |
| `behind.rs` | An image as the ground of a page or a box, as it is said where a colour would stand |
| `fonts.rs`, `serifs.rs` | The fonts there are, and which of them stand in for one that lacks letters; whether a font has serifs, seen on its H, since many files do not say it |
| `scripts.rs` | A font as it is said, with those for single scripts beside it (`FontSaid`); and for these, which script each letter is of, as Unicode says it, and what goes with letters of one |
| `borrowed.rs`, `letters.rs` | Which of the fonts each word is set in; Typst asked for letters |
| `syllables.rs` | Where a word may be divided, by the rules of its language: those of a library, or of a file that was made for TeX (`resources/hyphenation/`) |
| `order.rs`, `counting.rs` | The elements in order and their levels; how a number is written |
| `own.rs` | A text of its own in a box: which design holds in it, by which kinds it is read, and what its elements are there |
| `within.rs` | The design that holds within one element, and the kinds that its text is read by |
| `carried.rs` | What boxes carry, and whose pages an element stands on; what is counted anew at a level (`AsDeep`) |
| `adjusting.rs` | What is said of one place alone, among it which places are tied and where the pages that are kept began |
| `asked.rs` | What must be asked of another program before the reading, and what was answered |
| `reading.rs`, `ready.rs` | The document into things; a paragraph ready for its lines, with where each letter came from |
| `made.rs`, `ends.rs` | What the program makes; the notes at the end |
| `standing.rs`, `kept.rs` | How a picture or a table is to stand; the paragraphs that go along with it |
| `cells.rs` | How a table is ruled; what is said of columns, rows and cells |
| `fields.rs` | What fields say, and what they count: what is known as the document is read, and what waits for the pages |
| `picture.rs`, `cleared.rs`, `toned.rs` | A picture read and cut to its room, and how much of it shows, which the drawing and the PDF read from the name of the group it is in; without a colour that is seen through; made grey or of one ink |
| `formula.rs` | Formulas, set by Typst each as one whole thing, in the font that the design has for them |

**Setting**, `set/`: pages of it.

| File | |
| --- | --- |
| `lines.rs` | Where lines end, and every letter of a line in its place; words that are not written yet as grey lines (`UNWRITTEN`), for the pages that a type is chosen by |
| `blocks.rs` | A thing measured, and its key |
| `rows.rs` | The ways of the texts through the row |
| `flow.rs` | The whole document measured (`Flow`), and `State`, `Space`, `Put` |
| `down.rs`, `putting.rs` | A text down a box; its rows put where they stand, with the writer's words beside a line, and where numbers can stand along it |
| `around.rs` | Text round what is in its way, and along the shape it stands in |
| `shaped.rs` | What more there is to a text in a shape, whose room is another at every height: where it begins that is to stand in the middle or at the foot, how high its box is, where its notes stand |
| `runs.rs` | A text that begins on the line where another ends |
| `figure.rs`, `table.rs`, `quarter.rs` | Pictures and tables in the text; a table divided; what stands turned on a page by itself |
| `feet.rs`, `margin.rs` | Notes at the foot; the boxes that stand by their line (`by: "line"`) |
| `filling.rs`, `fitted.rs` | The boxes of one page; a text made smaller to fit |
| `paging.rs`, `keeping.rs`, `ties.rs` | Page after page; pages that end where they ended before; texts kept beside each other |
| `ending.rs` | The end of a division mended by pages further back |
| `book.rs` | A document with its pages, which follow a change |
| `source.rs` | From what stands on the pages back to the paragraph it is of, and its place in the writer's text |
| `running.rs`, `numbered.rs`, `leads.rs` | What is known when all pages are made: numbers, names, and the pages that notes at the end are called on |
| `along.rs` | The numbers of numberings beside a line and over it: which there are, and where each stands; and where the text fell, for those that only the pages can count |
| `same.rs` | A text that is the same on every page that has its box, as a header |
| `onward.rs` | The lines a box prints where its text goes on on another page or comes from one, and which pages those are |

**Telling**, `tell/`: of the pages when they are made: drawn, written, and all that is asked of them.

| File | |
| --- | --- |
| `drawing.rs`, `edges.rs` | A page drawn; the lines about a paragraph, a cell or a box |
| `pdf.rs`, `pdf/` | The PDF, written with krilla (`crates/krilla/`, a copy with changes of ours): what is drawn, colours, pictures, inks of a press, marks for cutting, bookmarks, and what the standards ask |
| `told.rs`, `on_pages.rs` | The list of pages with their stamps; what acts on a page and what is wrong with it |
| `map.rs`, `everything.rs` | What stands where; all that is said of one thing |
| `letters.rs` | Where each letter of one text stands, or of a line that a box prints itself, and which is nearest a point, for writing on the pages |
| `laying.rs`, `designs.rs` | Pages laid by hand; the designs of pages to choose from |
| `lacks.rs`, `booklet.rs` | What the pages lack for a press; pages laid as a booklet |
| `in_files.rs`, `for_files.rs`, `repeated.rs` | What the kinds of file that have no pages of ours are told of a document; what Word and Writer can have of what is set on its pages; the images that boxes show on every page, as those files can have them at a head or a foot |
| `scripts.rs` | The scripts that the document has letters of, and these, for a font to be chosen for one |
| `telling.rs` | All that is asked of a book whose pages are made, for whoever keeps one |

`tried/` has the designs and texts of the tests, and what is kept for them.

## After a change

At every change the whole document is read anew: that is quick. Then:

- Every thing has a **key**, a number made of all that is set of it. A thing whose
  key was there before is not measured again.
- Every page has the **state** it began in, and the things it **looked at** to come
  out as it did. An old page is kept where a page is to begin in the same state, at
  the same side, and nothing that it looked at is another. All others are made
  again, wherever they are (`Book::follow`).
- Pages that were made again together for the end of their division (`Page::ending`, `ending.rs`) are kept
  **together or not at all**: where one of them is another, all are made as if nothing came of that end, up to it,
  and what comes of it is found anew. So what a page was given for what comes after it needs no place in the state,
  and a change has no page of another division made again.
- Every page has a **stamp**, made of all that is drawn on it. The window asks for
  the drawing of a page only where the stamp is another.

Where the design itself is another, every page is made again, but the letters that
are as they were are kept (`Book::after`).

So what comes out after a change is the same as if all were made from the start.
Everything under the next heading serves that.

## Rules that must be kept

**What is seen of a thing goes into its key.** `Job::key` (`blocks.rs`) for what is
set of it, and `Flow::after` (`flow.rs`) for what comes of where it stands in the
row. `Look`, `Standing` and `Ruled` go in whole, so a new setting in one of these
is in the key by itself; a new field of `What`, `Text` or `Item` is not. *Else*
the old lines stand after a change, or two things that differ are printed alike.

**What decides a later page goes into `State`** (`flow.rs`). Nothing may be
remembered from page to page in any other way. *Else* a page made again after a
change differs from one made from the start. What a page further on decides of one before it
is only for `ending.rs`, which has the pages between kept together, and for `ties.rs`, which makes the pages
after one to see what comes on them: what those looked at the one has looked at too, and how many they were is said of it
(`Page::ahead`).

- It is written where `page.next` is put together, at the end of `filled` in
  `filling.rs`. On the way there states are made anew from a part of the one before
  (`State::rest`, `Rest::state`, `Flow::fill`), with all else as `State::default()`:
  what is not written in `filled` is lost, and nothing says so.
- What is left of a row of a table that was divided in a wider room, as it goes on in a narrower one, is as many places as
  the row has cells. The state has the number of that (`Carry::begun`), which is made of all it is, so that the same is
  always the same number; what it stands for is kept with the table (`Grid::left_of`).
- What does not decide how a box is filled stays out of the state that boxes are
  filled from. It is asked there whether the state is as it was, and so whether the
  text came further.
- Where no design asks for it, it stays as `State::default()` has it, or pages are
  made again for nothing.

**A number of a thing that a page keeps is moved** with the things, in `Moved`
(`book.rs`): `Moved::state` for what is in `State`, `Moved::page` for what is in
`Page` or in a `Put`. *Else* a page that was kept points at another paragraph as
soon as one is put in before it.

**What a page looked at is told**, also what was tried and let go: by `Maker::look`,
by `Filled::seen` where a box is filled, and by `Page::missed` for what a box names
and is not there. *Else* the page stands as it was when that thing is changed.

**What is seen on a page goes into its stamp** (`stamp` in `told.rs`). A box, a line
and every kind of `Stands` are taken apart there name by name, so a new field of one
of them does not compile before it is decided whether it is seen. A new field of
`Page`, or of what a picture has, is not caught so. What the words of a box say is in
the stamp already, whatever they are made of. *Else* the window keeps the old picture.
What is *not* seen stays out, as the number of a thing in the row or of a page: *else*
the window fetches every page after the one that was changed.

**What is known when all pages are made decides no page**: numbers of pages, names
at the head, what of a page reaches over the spine, the counts of what stands in
several texts, which are counted in the order of the pages, and the numbers of notes that are
counted from 1 on every page (`again` of the notes is `page`). In the lines something as
wide stands in the place of these, noughts for a number (`Field`), and what
they say (`Running::says`) is put there as the line is drawn. *Else*
pages would wait for each other, and a page more at the beginning would have all
others made again.

**A number in a margin decides neither a line nor a page.** A page keeps only where one could stand
(`Stands::Numbers`), and what stands there is asked of `along.rs` by the drawing, the map and the stamp alike.
*Else* a line that is put in has all pages after it made again for the numbers there. A number over a line has its
room kept by its height (`Paragraph::above`), whatever it says. One in the text is in the words of its paragraph,
and in its key by them: there a number that comes to be another may have the lines fall otherwise. One before a large
first letter is set with that (`Initial`), with the space after it, small and as high as over the first line. All
numbers of a document are counted by one rule, which the window has too (`numberings/` in `crates/document/src/`, held to
`tests/numberings.json`): first as the document is read, and once more when all pages are made where some are of the
lines of the page or begin again on each (`Numbered::on_pages`). A line of the page is told there by where it
begins in the text as it is set (`LineOnPage::key`), and not by the letter of the writer's that it begins with: the lines within
one thing of that text, as a citation that goes over several, all begin with the same.

**What is asked of the writer's text is asked of the paragraph as it was read**
(`source::as_read`, `source::source_of`), never of its `Block`, which every paragraph
printed alike shares. What words lead to is in no key for the same reason. *Else* a
click on one *Chapter 1* leads to another.

**The drawing and the map are made of the same `Put`s**, and each has its lines set
by `Measured::set`. What is drawn anew is to be in the map too, where it can be
clicked. *Else* the click falls beside what is seen.

**Where something stands on the page is asked of its `Piece`** (`at`, `on_page`,
`corner`, `foot`), and whether it is turned of `Filled::is_turned`. *Else* it is
wrong in a box whose text is made smaller, and on a page that stands sideways.

**A note to oneself is in nothing** that is printed, counted or asked for. What goes through the blocks of an element does
it with `walk_printed` (`fields.rs`), which passes by them, or asks `is_draft`. *Else* a contents prints words of one, or
says that there are notes where none stand.

**A kind of paragraph is asked what is said of it, and never its name** (`crates/document/src/kinds.rs`): whether it is
printed (`is_draft`), and whether it is kept as written, so that every space in it stands (`is_as_written`); and what every text has, whether it is a point of a list, and of which sort (`point_of`), or a caption
(`Facts::is_caption`). All of it is as the document says it of the kind, or of what that is based on (`facts`): no kind comes
with the program. **A paragraph of a kind that the document does not have is of the ordinary one**, and words of such a kind are
as the text about them, so whoever takes the name of a kind from a text asks first what it is taken as (`kinds::here`). Which
kind is the ordinary one the document says of one in its list (`OwnKind::ordinary`), and it is `text` where it says none
(`ordinary_in`); where a document has another, `text` is a kind as any other, and may not be there. That is another thing than
the style that every other is at last based on (`design::TEXT`), though the two have one name in most documents: the ordinary
kind has the style that its element or its box gives the text there, and else its own. A kind whose look says a sign,
and which is no point of a list, prints that where it has no words, and what comes after it begins anew, as after a break.
*Else* a kind
of the writer's own is not as the one that it is like.

**What stands about words is said by their look** (`signBefore`, `signAfter`), as the parentheses of a remark or the
quotation marks of a word that is mentioned: words of the program's, drawn (`Came::Nothing`) and no part of the text. A
paragraph of any style has them after its bullet and what sets its first line in, and has none where it has no words. About
words of a kind they stand once for a whole stretch of that kind, and come from the style of the kind and what that is based on
(`Design::about_words`), never from the text about them. `@quotation-mark` in them is that of the language of the text. The
lines that the program makes itself, as those of a contents, a mark, a sign and a thing have none, and the panel is not told of
them there (`has_words_about`).

**A line that begins where the one before it ended** goes on from the last line with words in it that stands in a paragraph
of the same kind, in the same text (`Reader::ended`): another kind between the two, as the name of who speaks, or an image
or a table, is passed over, and a text in a cell or beside another is one by itself. A kind is the same by its id alone,
whatever it is based on. The window has the same rule (`src/lib/editor/continues.ts`). *Else* the line begins elsewhere on
the page than where one writes.

**What a box names is counted before anything is read** (`settle` in `carried.rs`,
and `Adjusted::names` for a box drawn on one page), and gets its stops in
`rows.rs`. Whoever lets something new name an element sees to both. *Else* the
element is printed in the text as well, or nowhere.

**What reaches over the edge at the spine is found in `running.rs`** (`facing`), and
drawn on the page that faces it, stamped and mapped with that. The `Page` it is
handed on with (`Facing`) has those boxes alone: what else is asked of that page must
have been answered in `Running` before. *Else* it is cut off at the spine.

**Nothing is left out unsaid.** What a box has no room for, with no box after it to
take the rest, is not printed: nothing is printed past the foot of a box. That is
counted (`PageBox::over`, `PageBox::left`) and told (`Trouble::Over`), and so is a
text that has no box at all, or of which something is left where no page that comes has one
(`Page::boxless`), but not the name alone of an element
whose texts are in boxes (`is_left` in `paging.rs`). Only in the running text, what no
page can hold stands past the foot, and that is told too (`Trouble::Past`). *Else*
the writer loses words without knowing.

**Every loop has an end.** Filling is tried again a fixed number of times (`AGAIN`
and the like), and the last that came out is taken. Every page must bring its
state further, or be one that is left empty. Where one does not, making stops with
*pages hold nothing* in the log, and the rest of the document has no pages. What is
new and lets a text wait must also say when it waits no more (`comes` in `ties.rs`
is an example). A text waits for one that it is tied to only where it has a box on the page that this comes to its place
on, which the design says or the pages after are made to see (`can_wait` there): *else* it ends early for nothing, and what
is left of it has no box. Whether a text has ended on a page is asked of `Maker::has_ended` in `filling.rs`: where what
comes next is to stand is not enough, since something of what has come may be left, the other of two texts beside each
other, an image that waits or the rest of a note. *Else* that is left out unsaid, or no page after it is made.

**One value that cannot be read takes nothing else with it.** `settings::read` leaves
out that value alone, and `Design::changed` that change, and it is told. Every
struct of settings has `#[serde(default)]`, and a new setting is such that a design
that says nothing of it looks as before.

**Levels and other parts are known by their id.** An id is never shown, and never
read as a word. Nothing is worked out from a name or a language: what
*Chapter* means is not known here.

**The same document gives the same pages**, on every computer that has the same
fonts. So nothing may come of the order of a `HashMap`, of which processor was
first, or of the time.

**A word is of one font** (`borrowed.rs`): where the font of its look lacks a letter of it, all of it is of the first that
has all of it, among those that the look is set in (`Fonts::set_in`), and else among all, as Typst would go on to them
(`Fonts::beyond`). What a word is, is what Unicode says: a comma after it is none of it. It is seen whole also where it goes
over the end of a stretch, as at a soft hyphen, and what is of another font for that is in the key of the stretch; the
number of a note after it is no part of it; and the hyphen that it is divided with is of its font (`Measured::hyphen`).
*Else* a word is set in letters that were never drawn to stand beside each other. Nearly every word has all its letters in
the font of its look: that is one look into a table for each letter (`Fonts::has_all`), and nothing is made for it.

**A font for a script is said where a font is said, and holds where that font holds** (`scripts.rs`, `FontSaid`): beside one
that the document has by a name, or beside one that a look says itself. It is one value with the font, `{"family": "Andika",
"scripts": {"Grek": "Literata"}}`, and never a setting beside it: so whatever has the font from somewhere, by its name or
from the style it is based on, has those for scripts with it, and what says another font has its own or none, by the laying
itself and by no rule. `laid_over` mixes no two of them. *Else* the Greek of one kind of paragraph is of the font that was
chosen for that of another.

**A script is of one font where one is said for it**, and only formulas are left out of that. Which script a letter is of,
is what Unicode says; no script has a name in the code. Signs of none go with the letters at both sides of them, which
are looked for in the whole of the text and not in the stretch alone, and at an end of it in its other end. What a word
lacks in that font is borrowed as every word is, from the font of its look first. *Else* a Greek paragraph has spaces and
full stops of another font than its letters. What a font lacks is told with the scripts it is of (`Trouble::Letters`), so
that a font for one can be chosen where it is told: among those that have all the letters of it that are on the pages
(`Book::scripts`, `Fonts::with_letters`). The numbers in a margin are not measured with the texts: of these the font for
the script of what is printed with them is told as one that the pages are set in (`fonts_of`).

**A letter is of one font** with all that is over and under it, also in a word that no font has all of: the first of those
it may be set in that has it so (`Fonts::whole`). Typst's shaper puts a letter that a font has not together, where that has the parts, ἄ of α and
two loose signs; and of a letter that was typed with an accent after it, it prints the accent alone, where the font
has no more of it. So it is not asked for such a letter in the fonts before the one that has it. A letter typed with
its accent after it is put together where the font has both, as it was typed. *Else* an accent stands where no font has
it, or a letter is gone.

**A letter is one cluster** (`Cluster`), however many signs it is drawn by and however far each of them is lifted from
the line, and the PDF says of each sign what it stands for by itself (`letters` in `tell/pdf/drawn.rs`). A
sign that stands for several letters is in a copy of its font for each (`Copies`). *Else* the letter is counted, and
copied out of the PDF, twice, or every α is found as ἄ.

**It is quick.** All of this is done while one writes. What is done at every change
is to cost little for a document of hundreds of pages, and what a page keeps is
multiplied by all of them. `Took` (`served.rs`) says how long each part took, and
`memory_tests.rs` measures.

**What crosses to the window is in the contract.** What is told in `told.rs`,
`map.rs`, `everything.rs`, `laying.rs`, `designs.rs`, `booklet.rs` and `lacks.rs` has
its other side in `src/lib/api/pages.ts`, and stands at the door with all it is made of.
The test in `src-tauri/src/contract.rs` writes `src/lib/api/contract.generated.ts`,
which is committed with the change.

**What a file without our pages can have too is told to `crates/core/src/export/form/`**,
which reads a design for all of them; and then each that can have it writes it:
`word/`, `writer/`, `web.rs` and `latex.rs` beside that. *Else* a new setting is seen on
the pages and nowhere else.

## What can be said in a design

A design is JSON, read into `Design` (`design.rs`). The struct that each set is read
into has every setting, with what it means and what it is where nobody says it.
`everything::known()` gives all of them.

One set is laid over another, the nearest last (`over` in `settings.rs`):

- `null` lets go of what was said further out;
- `{"by": 0.5}` is so much more than it would else be;
- `scale` and `lineScale` are the size and the distance between lines as a part of
  what they would else be;
- `@name` is a colour or a font of the design.

What is nearer to a text holds. Over what its style says lies what is said for what it stands after; over that what its
box says of all text in it (`style` of a box); over that what is said of its style within an element that it stands in, the
nearest last (`over_box` in `within.rs`); and over all of it what was said by hand of the paragraph alone. So what is said of all
texts of a style that stand in boxes holds in those that say nothing of it themselves: with such a text, and with a style that the
running text has nothing of, it is told which boxes have such text, and what each says (`boxes_with` in `map.rs`), for the window to let
go of that.

A path says where something stands in it, `pages/text/boxes/number/foot`, with `~1`
for a `/` within a name.

| In the design | |
| --- | --- |
| `colours`, `fonts` | By name. A font is the name of its family, or that with the fonts for single scripts that go with it, each by the four letters that Unicode has for the script: `{"family": "Andika", "scripts": {"Grek": "Literata"}}`. So it is written also where a style says it, `font` and `dropFont` (`scripts.rs`). Formulas are set in the font named `formula`, and only in one that is made for them: another is told of as one that is not there (`Fonts::for_formulas`) |
| `styles` | A set (`Look`) for each kind of paragraph and of words |
| `levels`, `others`, `parts` | The levels and the other parts by their ids, and what holds for each (`PartSaid`): its name, whether that and its number are printed, where it is counted anew, which level it is `like`, and the `room` before one whose name is not printed |
| `pages`, `uses` | The designs of pages; which of them an element has |
| `single`, `firstLeft`, `boundRight` | Whether pages face each other, and which side the first page and the spine are at. All ask `at_left`, `opens` and `faced_by` (`sheet.rs`) |
| `numbering` | How pages are numbered: of `all`, from where the `levels` begin, in each element of an id |
| `notes`, `contents`, `spine` | Notes, contents, the spine of a cover. `calledBy` of the notes is the id of a numbering: those at the foot are called by the number that it has where they are, and have no sign in the text |
| `numberings` | The numberings of the document type, by their ids, in the order of their `order`. They hold in every text but those that only boxes show, and an element can say that one does not hold in it. A `null` lets one go |
| `captions` | What the caption of a picture, a table and a formula begins with (`figure`, `table`, `equation`): its `text`, with fields in it (`{number-chapter||.}{count}`: after the upright lines the words before a field and after it, printed where it says something), and the `kind` of words that is of, by which it has its look. The window puts it in as something is added; nothing here reads it |
| `keys`, `kinds` | Which kind of paragraph Ctrl+Alt with a digit gives; and of a kind, what a paragraph that is given it `begins` with, as `captions` says it of captions, whose kinds say nothing of it, and whether it stands in the `menu`. The window reads both, and nothing here. A kind can say its `name` there too, by which it is there in the document, what it is `basedOn`, whether it is `printed` and kept `asWritten`, and whether it stands in the menu of words (`wordsMenu`). By these the window makes the list of kinds that it hands over with the document, which is what the engine goes by |
| `ordinary` | The id of the ordinary kind of the document; `text` where nothing is said. The window says it in the list of kinds that it hands over |

**A style** is based on the one it names (`based`), or else on what follows from its
name (`Design::base`): `heading-chapter` on `heading`, in the end `text`. Some names
have a meaning:

| Name | Is said of |
| --- | --- |
| `item-2` | the same at the second depth |
| `note-sign` | the sign or the number before it |
| `note-call` | the number of a note where it is called |
| `number-margin`, `number-text` | the number of any numbering, beside a line or over it, and in the text; over that lies the `look` of the numbering itself |
| `line-margin` | the writer's own words beside a line |
| `text-after-quote` | a paragraph that stands right after another |
| `caption-after-equation` | a caption that goes along with a formula, which is set in this style instead of its own: as large as the text |
| `heading-<id>`, `heading-<id>-sign`, `text-after-heading-<id>` | the name, the number and the first paragraph of a level or another part |
| `contents-<id>` | its entry in a contents |
| `lead` | the first words of a paragraph, where that says how many |
| `entry-authors` | the authors of an element in its entry in a contents, where that has them (`contents/authors`) |

**A page** (`PageDesign`, `sheet.rs`) is based on another, in the end on `text`. The document is told of the size and the
margins of all pages from there, or, where none of its own pages has them from that, from each that they have them from
(`of_all_pages` in `everything.rs`). It has:

- its size and its margins, *inner* being at the spine; how far *past* the edge it
  is printed; a ground, which may be an image, as that of a box may;
- a *grid* that lines stand on, and whether two that face each other end at one
  height (*even*). The lines of what is said to stand on it (`Look::grid`) are one step of it apart, or as many as
  their distance needs (`Space::stepped`), and a large first letter is as high as those beside it are then
  (`Flow::enlarged`). In the plain design headers, notes, captions, headings of another height and what stands on a title page say
  that they stand on none, as what is based on the text would. The notes at the foot, and what is in a table or goes along with an image, stand on no grid;
- *panels*, the parts between its folds, one of which may be the spine;
- its *boxes* by name. There is always one named `text`, with the running text
  within the margins, until a `null` lets it go;
- *left*: what is otherwise where it stands at the left. What is only to stand at the outer side needs none of it
  (`Align::Outer`): its lines are told which side that is as their box gets its place on the page (`PageBox::placed`).

A box is on both of two pages that face each other, and each other's mirror image there, being said from the spine; or at
the *same* place on both; or on those at the *left* or the *right* alone (`OnFacing`, `onFacing`). Where no page faces another all
count as at the right.

`uses` says which an element has, as a **row**: `page` for its first, `then` for those
after it. An element with pages of its own begins a page; one has none whose first is said to be as the rest, or not
said, while those after it are those that the text goes on on in any case. What each page is in its row is
its `Unit` (`carried.rs`):

- it may *come again* (`{"design": …, "repeats": "one"}`) for as long as any text on it has
  more to come, and the next in the row comes after that; or it does together with the one
  after it, which it faces (`"two"`). Where nothing in the row says it, the last comes again. It does so
  for the boxes on it that have it (`BoxDesign::adds`): each with a text that goes on, unless it says not. A page without one is there once, whatever is said of it (`as_made`); and what goes on
  in a box that does not is left out after the last that comes for another (`Maker::comes_no_more`).
- one that was *laid by hand*, with a design of its own (`own`), is always there. One of those that come
  again that was only changed so (`changed`) is of them still, and stands in the place of one of them
  (`Design::stands_for`); else it is the writer's own, and may stand among them (`Run::others`). A page that
  was not laid by hand comes as the text does, and is passed by where the text has ended: so a page laid by hand
  that the text does not reach stands right after it (`Maker::coming`). Of the document's
  own row what is said to come again is there once too.
- while nothing is written, and nothing that was written stands in boxes, the first page of the document's own row
  that was not laid by hand is there all the same (`Rows::sheet`), whatever is put before it: where it has a box for
  the text, which is to be written on it, or something was drawn on it, or it is made otherwise than those that the
  text goes on on, as a cover. What was drawn there without a letter stays on it.
- the running text goes on on one of them, the row's *home*. Elements with pages of
  their own stand in the stead of that, and what comes after it in the row stands after all of
  them: a stretch of its own (`Rows::pages_in`), with nothing of the row of things in it. Where such elements
  come first, as a half title, the pages that the row begins with and that no text comes to stand before them, as a cover;
  the others are where the text comes to the pages of the document (`Rows::leads`).

Where no page of a row comes again, what has no room is left out, and told.

**There may be none** (`"none": true` in `uses`), as the writer deleted them all, of the document or of an element:
what was to stand on them is passed by (`Maker::pass_by`), and told, and what `page` and `then` say is kept for
the elements that say nothing of theirs. So a book may have no pages: *else* everything else here has one at least.

What the writer does to a page of a row is worked out in `laying.rs`. One that comes again is
one page there, whichever of those that came of it is asked about: moved or taken away, it takes
them all along.

**A picture or a table that was taken out of its line** stands in a box drawn on the page (`Goes::Named`):
on that where the text comes to where it was written, or, where it says `"with": "after"`, on that
which has the first letter of the text after it. What stood beside others, or in a cell, comes in the row
of things right after what it stood in (`Reader::loose`), and leaves that there: a cell with nothing in it, and
one of a row that is left alone as if it had been written so. One of two texts beside each other keeps what is in it.

**A page of the writer's own can follow the text** instead (`On::After`): it stands right after
the page that has its letter, and is no part of a row (`State::between`, `Page::follows`). `design`
in what is said of it names the design that is its own, which is made and changed as that of any
page laid by hand; `order` says where it stands among those of the same letter. What the writer does
to such a page is worked out in `laying.rs` too, which finds the letter for the window
(`Laid::follows`).

**A box of a design can be on some of its pages only**, by letters in the text, or by the number of a page that it is always said of (`Goes::Page`), each a `Here`: it
*begins* on a page, that is the last it is on (*ends*), it is on none from there on (*stops*),
or it is not on that one alone (*out*). `State::shown` has what is so from page to page. What
goes on in it is told as in any box that is full where it never comes again (`Maker::off`).

**A field** stands in any text (`Inline::Field`), and is one letter of it. In a text it
says the name and the number of what that stands in, by the id of a level; where that
stands in none, of what the page is of. So it is with what an element says of itself as the document does, its authors,
where the first of them is and its subtitle (`OwnDetails`): that of the nearest that says it, and else the document's. The words that go with it (`before` and `after`) are of the same letter, and are
printed only where it says something; of one that waits for the pages they are with it on one line (`Field::with_words`).
**Whatever is counted is counted by a field, *Count***:
how many there have been with the same before it in its paragraph, as that is printed. Words that point to it say
what the writer wrote before it, with the count. All
texts are counted together, but one in a box that is counted `anew`. What a list of
figures lists is what has the word for a figure before its count, or the word that it
says (`contents/label`), by what the caption says, or by its shorter one (`short`). A picture, a table and a formula have no number of their own: what points to
one says the first count in what is kept with it. Where there is none it says the word for such things, and `[?]`
where the number alone is to stand there.

**A box** (`BoxDesign`, `sheet.rs`):

- *what it carries* (`Carries`): the running `text`, the `notes`, the `name` or the
  `number` of the element, one `element` or one `figure` by its id, or nothing. The words of a
  head, with the number of the page and other fields, and an image that a box shows, are in such
  an element, which is written in *Boxes* where nothing else shows it (`Document::boxed`): a design
  says none of them. What is seen of an image and in which colours is said of that (`style` of
  the box, for what is in it);
- *what becomes of an element on the next page* (`same`): it goes on there, or it is the same on
  every page that has the box, from its beginning and with its fields as they are on that page.
  Then it is set when it is drawn, so what is written in it has no page made again, unless
  the text gives room for it; and once for each thing that its fields come to say, to tell whether it has room (`Rooms` in `same.rs`). A paragraph whose fields all come to nothing is not printed there. Where
  that is all there is, and the number of the page is what lacks, not shown or not counted, the box is told of all the
  same, where it would stand with the number and with nothing in it (`Same::lacks_number`), so that it can be shown again;
- *where it stands*: from the margins, the edges of the page or a panel. What is not
  said follows from the rest, or from what is in it. `by: "line"` makes one box for
  each thing it carries, beside the line that this belongs to;
- *what it says of that itself*: a line at its foot where the text in it goes on on another page, and
  one at its top where it comes from one (`continuedOn`, `continuedFrom`; `onward.rs`), in the style
  `continued` and in the writer's words (`continuedOnSays`, `continuedFromSays`), or else in the
  words of the program in the language of the document. They take their room from the text
  only where they are printed, so a page that has one is filled twice, and are printed only where a line of the
  text has room beside them;
- *how the text stands in it*: columns, the room within it, a style of its own,
  smaller until it fits (`shrink`). Boxes that carry the same text are gone through
  in their `textOrder`. That of the running text goes down to its foot, or is as high as what is
  in it, as others are of which no height is said (`asContent`);
- *how it is to others*: `order` says what is in front, and with `away` the texts of
  the boxes behind it give room for it, along its shape. Those in front of it stand on it, whatever it says;
  among boxes of one `order` it is by their names. A type or a design that is to have the text go round something says an
  `order` for it that is over that of the text, which is 0 where nothing is said;
- *how it looks*: ground, border, round corners, shape, turned. What is said of a border is of all its sides, and of
  one side alone where that is said (`borderTop`, `borderWidthTop`); a paragraph and a cell have the same (`edges`
  in `settings.rs`, and drawn in `edges.rs`). A shape (`Shape`, `shapes.rs`) is square, round, or runs of
  points with the handles of their curves, in parts of the room. One whose runs are all open is a line: it has its border alone,
  drawn along the middle of it, with what is said to stand at its ends (`heads.rs`), and is never something that an image is cut to or a text stands in. **The text in a box that has a shape goes along
  that**, always, and what is said of the room within the box is kept from the outline. What has straight sides, as
  a paragraph on a ground, a table and the notes, has the part of the shape where all of it has room; an image that is
  all there is in the box is cut to the shape.

One that has nothing to carry is not seen, unless it is said to be there though
`empty`.

**A picture** (`Standing`, `standing.rs`) has the style `figure`, with all that a
paragraph has, and besides: how wide and high it is, which part of it is seen, its
colours, shape and turn, whether the text goes round it, where its caption stands,
whether it is put off to the next page where it has no room, and whether it stands
sideways on a page by itself.

**An element that a box shows is a text of its own** (`own.rs`), and as a new document. Its name
is a title and not printed, but where the box says so (`heading`), and is then the heading that
it would be where it stands in the tree. Its levels are counted from it, and what is numbered in it is
numbered by itself: its notes stand in its box, or in the box for notes of the page, which those of one that stands
by its line come too late for. It looks as the document whose pages it is on, without the levels, the numbers and the other parts
of that, or as a document type of its own (`Nearer::types`), with what is said within it over
that. The kinds that it is read by go with that design: they are those of the document, or, of one with a type of its own, its
own (`Nearer::kinds`), where they are others. So whoever asks something of a kind in one text asks the list of that (`Reader::own`,
`Reader::kinds_in`), and that of the document only of the document as a whole. It can do what the running text can: a page that ends in it, numberings of the elements in
it, but none of the document type, pages of its own for an element in it (`uses/#<id>`, where those
have a box for it), and the rules of how pages end. What an element of it is by the tree is
kept for a contents that lists it from outside (`ByTree`). It is there where its name is printed, in the order of the row; but
what is the same on many pages is a header (`How::is_header`), and is in none (`is_listed` in `made.rs`), and what a field in such a text says of a
chapter is said of the page.

**An element with a type of its own that stands in the running text is as all else there**: it has the design and the kinds of
the document. Only a kind that the document has not is as the element's own document says it (`Nearer::kinds_within`), in the
element and all under it: such kinds come after those of the document in the list that the text is read by, and how they look
is laid on the design that holds there, under what the writer said within the element (`within.rs`). *Else* a note to oneself
in a chapter that is typeset by itself is printed in the book that has no such kind, and a verse is plain.

**What is kept with a picture, a table or a formula goes along with it** (`kept.rs`): the
paragraphs right after it that keep with what is before them (`withBefore`), and those right
before it that keep with what comes next (`withNext`), as a caption and a line with the
source. They are no things of the row, but stand with it (`Item::kept`, `Of::Kept`), as wide
as it is, where its caption is said to (`captionAt`), in the text, beside the text and in
a box of its own. In line with the text only a caption goes along from before it; any other
paragraph there stands as it would. The number at the end of the line of a formula is such a
caption, which stands *beside*. Of what stands beside others in a row each has its own, as they stand
among them there.

**A table** has the style `table`, with all that a picture has, and besides
(`Ruled`, `cells.rs`) its lines, the room in its cells, its grounds, and whether its
head is printed again. What is in its cells has the styles `cell` and `cell-head`. Of
one column, row or cell anything that can be said of a text can be said, and what
only cells have (`Celled`, `cells.rs`): `column-2:columnWidth`, `row-1:weight`,
`cell-2-3:ground`. (`column-2:width` is how wide its letters are.)

**In a cell** there are paragraphs, formulas and images (`in_cell`, `blocks.rs`), one after another in the row of
all that is in the cells (`Of::Cell`). The paragraphs that go along with an image are in that row too, and are set
with it as one thing (`in_its_cell`, `figure.rs`), which no page parts. It is as wide as the cell where nothing is
said, and its columns then have as much of the room as if all were alike (`wants_in`, `table.rs`). No text goes
round it.

**What holds where.** Over the design lies what is said within an element, the
innermost last; over that what the writer said in the text, as the width of a
picture; and over all what is said on the page of that one place. What is asked there of a line, of the space
between two words, or of how the lines of a paragraph fall (`moreLines`), holds only in the surroundings that it was asked
in (`AskedIn`): the words as they are printed, their font and their size, and of a line how wide its room is. Else it
sleeps, and is told of (`PagesMade::asleep`). Of a paragraph that is known once its words are read (`Reader::ask_lines`):
so it is no part of the look that they are read in, and the window keeps it apart from what else is said of it. The same names and
values say it everywhere. But of the whole document alone are said its levels, how its
pages are numbered, where its notes stand and the line over them, and its numberings.

## Where a change is made

- **A setting of paragraphs or words**: a field of `Look`. What it does is in
  `lines.rs` or `letters.rs` where it is within a line, in `down.rs` where it is about
  how lines stand and where a box ends, and in `reading.rs` where it changes the words.
- **A setting of a box, a page, a picture or a table**: a field of its struct, which is
  read where that is set.
- **A setting of the notes, a contents**: a field of `Notes` or `Contents` (`design.rs`).
  The first act in `feet.rs`, `ends.rs` and `reading.rs`, the second in `made.rs`.
- **A setting of a numbering**: a field of `Numbering` in `crates/document/`, and of the same in the window
  (`src/lib/api/numberings.ts`). What it does to the count is in `count.rs` there, with a case in
  `tests/numberings.json`; where its numbers stand is in `along.rs`, and in `reading.rs` where that is in the text.
- After that a setting is in `everything::known()` by itself, and in the contract when
  that is written. The window's test `src/lib/pages/everything/groups.test.ts` then fails
  until the setting has a place there: in `settings.ts` and `groups.ts` beside it, with
  its words in `locales/en/` and `locales/nb/`.
- **A new field**: `Says` in `crates/document/`, and what it says in `fields.rs`, where that is
  known as the document is read; else `Late`, with what stands in its stead, and
  `Running::says` in `running.rs`, worked out when all pages are made. It decides no page,
  whatever it says.
- **A small sign that can be clicked**, as the number of a note: `Ready::sign` where it is put into its paragraph
  (`reading.rs`), with the style and the look that it has. The map tells where it stands (`MapSign`), and `look_of_sign`
  in `map.rs` how it looks. It is in no key, since its look is in that of the letters.
- **What costs what where lines end**: the constants at the head of `lines.rs`. Where a
  box ends: those at the head of `down.rs`. The rules themselves: `Flow::badly`.
- **A new kind of thing in the text**: `What` (`reading.rs`), then its key and how it is
  measured (`blocks.rs`), its way down (`down.rs`), and `Stands` (`flow.rs`), which the
  compiler then asks for in the drawing, the map and the stamp.
- **Something new that a box can carry**: `Carries` (`sheet.rs`), then `boxes` in
  `filling.rs`; what is of the document besides in `carried.rs`, which has it out of the
  running text; and what the map says of it (`map.rs`).
- **Something new asked of the pages by the window**: a function of `Book` in `telling.rs`, `Ask`
  and `Answer` in `served.rs`, and what is asked and answered with at the door and in
  `crates/core/src/pages/mod.rs`.
- **Something that others in the core need to know**: a function that answers it, let out
  at the door, and not the things that it is worked out from.

## How it is tested

The tests of a file stand in `<file>_tests.rs` beside it, or at its end, and those of the
whole engine in `src/`. Run them by their whole name:
`cargo test --config profile.dev.package.glaukopis-pages.opt-level=0 -p glaukopis-pages --lib <name> -- --exact`.
What stands after `--config` builds them in 5 seconds after a small change, where it is
some 25 without. All of them are run without it, since they run twice as fast then.

| Test | Holds |
| --- | --- |
| `as_before_tests.rs` | That every page of more than a hundred whole documents is as it was, by `as_before.txt`. Ten seconds. It is run after every change that is not to be seen, and says which pages differ. Where a change is to be seen, `GLAUKOPIS_PAGES_ANEW=1` writes the file anew, which is committed with the change |
| `parts_tests.rs` | That no part of the engine uses one over it |
| `book_tests.rs` | That pages which follow a change are the same as pages made from the start, and that two pages that look otherwise never have one stamp, through hundreds of changes by a throw of dice. **What is added to a document or a design is to be among what is changed there** |
| `whole_tests.rs`, `types_*_tests.rs` | Whole documents, and each document type that comes with Glaukopis: nothing is lost, and the maps are right |
| `choices_tests.rs` | Every type with every option of its choices that says something of boxes, on a small document: what they show is brought by the type, is printed, and stands over nothing else |
| `read/counting.rs`, `read/reading_tests.rs`, with the lists in `tests/` of the repository | That a word after an `@`, a number as a letter and the numbers of points are what the window shows where one writes. The window's tests read the same lists: `named-words.json`, `number-forms.json`, `points-of-lists.json`. So it is with `numberings.json`, which `crates/document/` holds to |
| `tell/pdf/tests.rs` | That the PDF is drawn as Typst's own step draws the same |
| `tell/pdf/copied_tests.rs` | That what is copied out of the PDF is the text as it was written, by two ways of reading it. With `GLAUKOPIS_PAGES` its files are written, to be read by `pdftotext` and Ghostscript |
| `tell/pdf/standard_tests.rs`, `tell/pdf/inks_tests.rs` | What is asked of a file for a press or an archive |
| `two_fonts_tests.rs` | That a word which a font has not all of, and a letter which it has not whole, or not with its accent, is of the first that has, and that it is told of |
| `memory_tests.rs` | Memory and time for a long book; run alone, as it says |
| `crates/core/tests/pages_served.rs` | The child process |

Of the dice, `GLAUKOPIS_DICE=20` throws twenty times as long, which GitHub does on
every push to `main`. A failure says which throw it was: `GLAUKOPIS_THROW=2.3
GLAUKOPIS_DICE=3` makes that one alone and says every change (the dice must be more
than the first number of the throw).

The tests ask no other program and know no document types. What Pandoc answers to their
documents is kept in `tried/answers/`, and how the design of each type is laid together in
`tried/types.json`; two tests in the core hold both to what the program does.
`answers_tests.rs` says what to do where a test asks something new, and
`crates/core/src/templates/mod.rs` where a type is new or stands on another than it did.

To look at pages, `GLAUKOPIS_PAGES=<folder>` before a test writes them there as PDFs.

What many tests use: `reading_tests::read_in` reads a document, `flow_tests::set` and
`page_tests::made` make its pages, `flow_tests::with` lays something over the plain
design and `page_tests::design` over one of small pages. `page_tests::nothing_is_lost`
holds that every word is printed, and `map_tests::maps_are_right` that every letter
printed is in one word of the map, which leads back to it.
