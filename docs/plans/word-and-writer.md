# The export to Word and Writer

A plan, written 2026-12-28 from what the owner said. **It is built** (2026-12-29), on their word of the same day, in the order
of *The order*, and waits for them to try it. Its place among all that is to be done is step 7 of `the-rest-of-the-program.md`.
It is about Word and Writer alone. LaTeX, web pages, e-books and Markdown stay as they are, and a part exported alone is no
part of it.

What is left of it, or is otherwise than one may think:

- Two signs that are drawn about words, the parentheses of a remark in a screenplay and the quotation marks of a mention,
  and that the text after a break begins anew, still go by the ids of three kinds (`rests_on` in
  `crates/core/src/export/form/read.rs`), until the look of a kind says them.
- **A name or a number that has a box of its own is a heading in the text of a file**, by all ways. In a frame it would be in
  no contents, neither in Word nor in Writer.
- **An element of the tree that a box shows stands in the text with *Left out***, where it is written, as an image that was moved
  does. With the other two ways it is in its box alone.
- A note that is called in a frame is words at the foot of that: neither program has notes in one.
- The number of a formula is words in Word, and no field.
- A box that is turned stands upright in a file.
- What LibreOffice makes of these files when it saves one as the other kind is its own: the ground of a page with no running
  text is then on the next too, and numbers at the outer margin are at the right of every page.

It is written so that someone who has not followed the work can build it. Read *Built beside other work*, at its end, before
anything is changed: another piece of work goes on in the same folder at the same time.

Three things hold for all of it (the owner, 2026-12-28):

- **A file is first the text as it is written**, and not the pages as they are set. It is never the aim that a file looks as the
  pages do. That is what the PDF is for.
- **What is set on the pages goes into a file by choice**, as near as Word and Writer can have it. There is a set of choices at
  the export, and it is wide, since those who receive a file ask for different things.
- **The page engine answers to the PDF alone.** Nothing it can set is held back by what a file can hold, and nothing here
  changes how it sets a page. It is only asked what it knows.

## What a file is where nothing is chosen

The text in the order of the tree: the names of the elements with their numbers, every paragraph in a style of Word or Writer
named after its kind, the marks on words, notes as the notes of Word and Writer, citations and the bibliography, lists, tables,
images, formulas, two texts side by side, and what the program makes: a title page, a contents, lists of figures and of tables.
That is how it is today. Four things of the text fell behind while the pages were built, and are mended first, with no choice:

- **A count says its number.** *Figure 1. The shore* is that in the file too. Today it is *Figure . The shore*.
- **A caption is the paragraph that the writer wrote**, kept with what it is of. The export makes none of its own beside it, as
  it does today, and the lists of figures and of tables list what the captions say.
- **A field says what it says** (see *Fields* below). Today it says nothing.
- **A cross-reference to a place in the text** points to it. Today it is *[?]*.

A number of a numbering that stands *In the text* or *Above* on the pages is words in the file, where it stands, with no choice.

## The choices

They stand in *Export…*, under Word and under OpenDocument, and are the same for both. A row is there only where the document
has the thing: no row for boxes where there are none, one row for each numbering that stands in a margin.

| Row | What can be chosen | At first |
| --- | --- | --- |
| *Look* | *As the design*, *Plain* | *As the design* |
| *Page size and margins* | *As on the pages*, *Not said* | *As on the pages* |
| *Head and foot* | *As on the pages*, *None* | *As on the pages* |
| *Page breaks* | *As on the pages*, *None* | *As on the pages* |
| *Columns* | *One*, *As on the pages* | *One* |
| *Fields* | *As fields*, *As words* | *As fields* |
| *Notes in the margin* | *As footnotes*, *In frames* | *As footnotes* |
| *Boxes* | *Left out*, *Near the text*, *In the text* | *Left out* |
| *Annotations* | *Left out*, *In the line*, *In frames* | *In the line* |
| Each numbering in a margin, by its name | *Left out*, *In the line*, *In frames*, *Word's line numbers* or *Writer's line numbers* | *Left out* |

What is left out by a choice is said among the remarks when the file is made, with how many there were.

**Look.** *Plain* has every style by its name and says nothing of fonts, sizes, colours, distances and indents: they are as Word
or Writer has them. Bold, italics and the other marks on words are text, and stay.

**Page size and margins, Head and foot, Page breaks.** *As on the pages* is what the files have today: the size and the margins
of the pages of the text, what boxes show alike at the head and the foot of every page, and an element beginning a page, or a
right-hand one, where it does on the pages. *Not said* and *None* leave each to Word and Writer.

**Columns.** *As on the pages*: the text has as many columns as its box has on the pages, with the same room between them.

**Fields.** *As fields*: a field is the field of Word or Writer that says the same, where there is one, and follows when the
file is changed there: the number of the page, the number of pages, the title, the name and the number of an element, a count,
a cross-reference by the number of the page. Any other is words. *As words*: every field is the words it says; one that only
the pages know, as the number of a page, says what it said on the pages of Glaukopis. At the head and the foot of a page the
number of the page is always a field.

**Notes in the margin**, where the design has the notes in a box beside the text. *As footnotes*: the notes of Word and
Writer, at the foot or at the end. *In frames*: each in a frame beside the line that calls it, at the side its box is on.

**Boxes** are all that a box shows on a page and the running text does not hold: an element with a text of its own, an
image, a ground or a border alone. A name or a number is of the text of a file, whatever box shows it. What stands alike at the head and the foot of every page is not among
them: that is *Head and foot*.

- *Near the text*: the box is a frame hung on the paragraph of the running text that stood nearest to it on the page, at the
  side it stood on, as wide and as high as it was, with its ground and its border, and the text goes round it as it did. It
  moves with that paragraph, and is on whichever page of the file the paragraph comes to.
- *In the text*: what the box shows stands as paragraphs after that paragraph, in their kinds, and an image as an image.
- **A page with no running text**, as a cover or a page laid by hand, is a page of its own in the file, with its boxes where they
  stood on it, by both ways.
- A text that goes on through several boxes is in the first of them, whole.
- **An image or a table that was moved on the page** stands where it was written, with *Left out* too: it is of the text. With
  the other two ways it is a box as any other.
- Shapes and lines that are drawn, and the grounds of pages, are in no file.

**Annotations and numberings in a margin** have the same ways:

- *In the line*: the number or the words are part of the text of their line, *Before* it or *After* it, set off by a *Tab* or by
  so many *Spaces*. Both are chosen in the row. It is offered for every text. Where the writer has not broken the text into lines,
  a numbering of *Lines on the page* has its numbers within the paragraphs, where the lines began or ended on the pages; it does
  not work well there, and nothing is done about that.
- *In frames*: each is a small text box in the margin, hung on the letter that begins its line, so that it stands with the line
  wherever that comes, and at its first row where the line is too long for Word or Writer and turns over. They are made as the
  owner makes them by hand (a text box of the drawing kind, with no line about it and nothing behind it), since those come
  through whole when Writer saves a file as Word.
- *Word's line numbers*, *Writer's line numbers*, for a numbering of *Lines* or *Lines on the page* alone, and for one numbering
  of a document: the lines are counted by Word or Writer as they fall there, with *Show every*, the side and the distance of the
  numbering, and without the kinds of paragraph that it does not count. What they cannot say of it is left.
- The numbers are those that are printed on the pages: every fifth, those typed by hand, as the numbering says.

## Sets of choices

- What was chosen is **kept with the document**, as what a PDF is made for is, and is the same the next time and on the other
  computer.
- **A set is saved under a name**, one for each who receives files, and chosen from a list over the rows: *Save as…*, *Delete*.
  The sets are the writer's own, kept with the settings of the program, and are there for every document.
- A set knows a numbering by its name. A numbering that the set has nothing of is as at first.

## How it is built

**Pandoc stays between.** The file is the text, and the tree that Pandoc is given is that. A frame, a field and a line number
are pieces of Word's and Writer's own markup put into the tree, as a tab and a page break are today, and what they need
elsewhere in the file is put there in the step after Pandoc, as today. Tried 2026-12-28 with files made so: numbers in frames
and a box hung on a paragraph stand right in LibreOffice in both kinds of file, and in each after LibreOffice has saved it as
the other.

**The export stays a reading of the text of its own** (`crates/core/src/export/`), and asks the page engine through its door.
It does not stand on what the engine reads or sets within, so the engine can be changed without a thought to it.

**What the pages tell for files** is new in the engine, beside what it tells for them already (`crates/pages/src/tell/in_files.rs`),
and is made of pages that are there, with nothing set otherwise for it:

- every box that is neither the running text, the notes, nor alike at the head or the foot: its page, where it stands, what it
  shows, and the paragraph of the running text nearest to it, with the side it is on;
- the pages that have no running text;
- for a numbering of *Lines on the page*, the letter that each numbered line begins and ends with, and its number;
- what a field said that only the pages know.

It is asked only where a choice needs it: *Boxes* other than *Left out*, a numbering of *Lines on the page* *In the line* or *In
frames*, *Fields* *As words*. Any other file is made without pages, as fast as today. The pages are those that the window has
already, kept by their child process. The export lies under the pages among the parts of the core, so what they tell is
handed to it with the request, by the shell, as the PDF is asked for there.

**The numbers of the other numberings** are counted without pages, by the rule that the pages and the window count by
(`crates/document/src/numberings.rs`).

**The choices** are a part of what the export is asked with (`ExportOptions`). The form that the design is read into
(`form/`) is read as today, and each choice lets go of a part of it: *Plain* of the looks, *None* of the head and the foot.

## The order

Each step is whole by itself, and goes into `main` when it is finished.

1. **The text**: counts, captions as they are written with the lists of them, fields, a cross-reference to a place. The tree
   is shared, so LaTeX, web pages, e-books and Markdown have the same from it. The ten tests that were put aside come back, as
   far as they are of this.
2. **The kinds as the document has them** (*The kinds, which live with the document*, below): Word and Writer go by the list
   of kinds that the document is handed over with, and ask the list that comes with the program for nothing. It stands this
   early because that list can go out of the program only when these files no longer lean on it, and the work on the kinds
   waits for that.
3. **The choices that need no pages**, with their rows in *Export…*, kept with the document, and the sets by name: *Look*, *Page
   size and margins*, *Head and foot*, *Page breaks*, *Columns*, *Fields*, *Notes in the margin*, *Annotations*, and the
   numberings of passages, paragraphs and lines as they are written, by all their ways.
4. **What the pages tell for files**, in the engine, and handed to the export.
5. **Boxes**, by both ways, with the pages of their own and what was moved on a page; and the numberings of *Lines on the page*.
6. The `README.md` of the export, one script of `e2e/` for the rows and what they make, and Word and Writer among the files to
   look at that a test writes by hand. The guide is not gone through in this round (the owner, 2026-12-29): a sentence of it
   that a change makes wrong is mended with that change.

## The kinds, which live with the document

`docs/plans/kinds-with-the-document.md` leaves this to the plan for these files; its head says how far it is built. A kind of
paragraph or of words is a name that a document has, with a look, and no rule knows a kind by its name. How it stands
(2026-12-29):

- **A document is handed over with the list of its kinds** (`Document.kinds`, `OwnKind` in `crates/document/src/kinds.rs`): the
  kinds that its design says a name of, and then the writer's own; each with its id, its name, what it is based on, whether
  it is printed and whether it is kept as written. What is asked of a kind is asked of that list first (`facts`, `is_draft`,
  `is_as_written`, `point_of`).
- **The list that comes with the program is still there** (`CATALOGUE`, in the same file), and answers where a document says
  nothing. The export still gives each of its kinds a style of Word and Writer by it, *Block Text* for a quotation, *Source
  Code* for code (`Entry.style`; `kinds()` in `crates/core/src/export/form/read.rs` takes that list before the document's), and
  groups paragraphs by it (`Entry.group`, `passages.rs`). **For Word and Writer that goes**, in step 2. When it is gone there,
  the list can go out of the program, which the work on the kinds does.
- **A kind that a document type brings is named by a sign for one of the program's words**, as `@editor-verse`: the name of a
  message of the window, which the window says in its own language (`nameSaid` in `src/lib/editor/base/kinds.ts`). The core
  cannot say such a word, so the window hands it over as it says it.
- **A chapter that is typeset by itself** has kinds of its own, and on the pages of the whole a kind that only the chapter has
  is as the chapter says it. The files are handed the kinds of the whole alone, so such a kind is ordinary text in them, also
  one that the chapter says is not printed. The window sends what such a chapter has beside its design (`kindsWithin`, from
  `designAt` in `src/lib/document/designs.ts`), and what the files are told leaves it out (`crates/pages/src/tell/in_files.rs`).
  In step 2 Word and Writer have such a kind as the pages have it.
- **The signs that are drawn about the words of a kind**, as the parentheses of a remark in a screenplay and the quotation
  marks of words that are mentioned, are written into the files by the name of the kind today (`passages.rs`, `pandoc.rs`).
  They become two settings of a kind's look, *Sign before* and *Sign after*, in the work on the kinds. Until those are there
  the files do as today; then Word and Writer write what the look says, for any kind.

What holds for these files:

- **A paragraph is in a style named after its kind**, as said above: by the name that the kind has in the document. So it is
  for a kind of the writer's own today.
- **Words of a kind are in a style for words named after it.** There is one sort of kind, which a paragraph or some words can
  be given, and Word has two sorts of style that cannot have one name: where a kind is given to both, the style for words has
  the name with something after it, as *Speaker Char* is today.
- **A kind that is kept as written** has every space kept in the file.
- **A kind that is not printed** is not in the file.
- **A point of a list and a caption are no kinds.** They are the lists of Word and Writer, and what is said of captions above.
- **A numbered list that begins again at a point** begins again in the file.

**The other way, a file that is brought in,** is no part of this plan, but is the same question: a paragraph in a style becomes
the kind of the document that has that name, and where the document has none it is of the ordinary kind and keeps what its
style was called, so that it is right when the kind comes. That mends a fault of today, where a paragraph in the style of a
kind of the writer's own comes back as plain.

**Markdown, LaTeX, web pages and e-books** stay as they are, by this plan, and go on knowing the program's kinds by what they
were called, as the last of that, until they have a plan of their own. Those files have a quotation, a block of lines, a block
of code and a list of words that are explained, which a style cannot say: there a kind may have to say which of these it is.

## What is not certain

- **Nobody has opened these files in Word.** They are tried in LibreOffice, which reads a Word file as Word does for most of it and
  not for all. Before the first production release someone with Word looks at them, as one with Acrobat looks at the PDFs.

## Questions

What is here that the owner did not say, each with what is planned where nothing else is said:

1. **What is chosen at first.** *Left out* for boxes and for numberings in a margin, since the program counts those and the
   writer did not write them; *As fields* for fields; all else as the files are today.
2. **Where the sets are kept**: with the settings of the program on each computer, and not with the documents, so a set does not
   follow a document to the other computer. What was chosen for a document does.
3. **A box that is alike on every page and stands elsewhere than at the head or the foot**, as a band along the edge: with *Near
   the text* it is hung on the head of the page, so that it is on every page of the file. With *In the text* it is left out.
4. **Whether a kind can say what its style is called in Word and Writer**, where that should be another name than its own, so
   that a quotation is *Block Text* there as it is today; or whether the style always has the name of the kind. Planned: it
   always has the name of the kind.
5. **What the style of a kind that a type brings is called**, since such a kind is named by a word of the program, which is
   said in the language of the window: *Quotation* on one computer can be *Sitat* on another, for the same document. **It is
   the word as the window says it where the file is made** (the owner, 2026-12-29), handed over with the document.

## Built beside other work

The work on the kinds (`docs/plans/kinds-with-the-document.md`) goes on at the same time, by another session, **in the same
folder and on the same branch, `main`** (the owner, 2026-12-29). What that asks of whoever builds this:

- **What is this plan's**: `crates/core/src/export/` with its tests, the window's part of the export (`src/lib/print/`), what
  the pages tell for files (`crates/pages/src/tell/`), and the scripts of `e2e/` for the export.
- **What is the other work's, and is left alone**: `src/lib/editor/`, `src/lib/pages/kinds/`, `src/lib/pages/panel/`,
  `src/lib/pages/everything/`, `src/lib/project/model/`, `src/lib/document/kinds-said.ts` and `kinds-whole.ts`, `src/lib/org/`,
  `crates/document/src/kinds.rs`, `crates/pages/src/read/`, `resources/templates/`. Where this plan needs a change there, the
  owner is told, and passes it on.
- **A file that is changed in the folder and is not one's own is the other session's.** It is not staged, not formatted, not
  put back and not mended. So: files are staged by name, and formatted by name (`pnpm prettier --write <files>`,
  `rustfmt <files>`), never the whole tree; and nothing is stashed, reset, cleaned or checked out in this folder, and no
  other branch is checked out in it.
- **Only what is finished and checked is committed**, since both sessions' commits are on one branch and go out together with
  whoever pushes next. Fetch first. Where the other computer has pushed in between, the owner is asked before anything is
  rebased, since the folder holds the other session's changes too.
- **A test or a build sees both sessions' changes.** Where something fails in a file that is not one's own, it is the other
  session's to mend: the owner is told, and it is not worked round.
- **One heavy build at a time holds across both sessions.** Builds and tests are run through `./capped.sh` with a name of
  one's own (`word-rust`, `word-vitest`, `word-e2e`), so that the logs (`run-<name>.log`) do not mix. Where a build waits, it
  waits for the other session; no cap is lowered and no process is stopped that one did not start.
- **Where the disk of this folder runs short**, the build folder of this work can lie on `/home/test`, which the owner made
  for it (54 GB): `env CARGO_TARGET_DIR=/home/test/target` before the command that `./capped.sh` runs. The owner is told first.
