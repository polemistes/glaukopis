# How far the typesetting anew has come

On the branch `typesetting`. Nothing of it goes into `main` before the owner
says so. Whoever goes on reads `plan.md` (what is to be built, and last in it
what the owner answered), then this.

What is to be done in each session, and how the parts fit together, is in
`steps.md`. Here is what each step found, the newest last.

Where a note below is for *(stage 6)* to *(stage 10)*, those are the stages as they
were until 2026-12-13. What remains is now A to G of `plan.md`: what was for 6 is B's;
for 7, B's where it is of warnings and the list of a page, and F's where it is of
keeping the pages; for 8, D's; for 9, E's, and A's where it is of bookmarks; for 10,
A's where it is of the PDF and printing, C's where it is of other files, G's for the rest.

## Step 1, letters and lines (2026-12-12)

Built: `settings.rs`, `ready.rs`, `letters.rs`, `lines.rs`, `colour.rs` in
`crates/core/src/pages/`, with `lines_tests.rs`.

- **Glaukopis chooses where every line ends; Typst is asked for letters alone.**
  The trial asked Typst for lines at a width. Then a paragraph had to be begun
  again wherever the width changed, and hyphenation by own rules had no way in
  that did not upset the costs. Now a fixed gap, a line ended by hand, rules for
  dividing words and text round a shape are all plain.
- The mark that tells where a glyph came from must be put on the text itself,
  before it is given its look; put on afterwards it is lost, and no letters come
  back.
- What something costs: an open line grows by the cube of how open it is; more
  divided lines in a row than allowed is worse than any open line, and a line too
  full for its room worse than that. A divided word costs 90, what Knuth and Plass
  set to 50. These are to be judged on real books in step 3.
- `a_page_to_look_at` in the tests draws a page: `GLAUKOPIS_PAGES=<folder>
  cargo test -p glaukopis-core --lib pages::`, then `rsvg-convert`.
- Typst can paint with special inks (`Color::Spot`), which the plan did not know.
- Three libraries are named as the core's own that came with Typst before
  (`icu_segmenter`, `unicode-segmentation`, `hypher`); nothing new is
  fetched.
- Not done: a letter made wider or narrower to fill a line, which Typst's frames
  have no way to say. How fast it is has not been measured; that is step 4, and
  `letters::sign` and `Look::key`, which makes JSON to make a number, are the
  first to look at.

## Step 2, a document read into paragraphs (2026-12-12)

The sheet of rich text is gone (record 0192 says what one loses that was
written). Built: `reading.rs`, `order.rs`, `asking.rs`, `design.rs` with
`plain.json`, `counting.rs`, `formula.rs`, with `reading_tests.rs`; more in
`settings.rs` and `ready.rs`.

- **A real book is read whole, and every letter of it leads back**: fifteen chapters
  of Gibbon, 712 paragraphs and headings with 1638 notes, 1 465 170 letters, in 0.4
  seconds where nothing is optimized. The test passes over where the books of the
  trial are not (`trial/README.md` says how they are got); the small documents beside
  it are always tried.
- What the document has is found by where it stands in memory (a citation, a
  numbered figure), so reading keeps the `Document` it was given to its end.
- A citation is asked for in a paragraph of its own, but one in a note with the
  words of the note, since what a style writes depends on them. What was answered is
  remembered for the last eight documents asked of, so writing on asks Pandoc for
  nothing until what is cited changes.
- The sign of a note that a style makes of a citation stands after the stop that
  follows it, so what is printed is not always in the order it was written in.
  `Ready::place` finds the letter all the same.
- The same look is the same one in memory, so that pieces of it are set as one.
- `a_document_to_look_at` draws what was read, one thing under another, as
  `a_page_to_look_at` does for lines.

Left for the step it belongs to:

- The notes are numbered through the whole document: by chapter is step 4.
- Tables, what the program makes (contents, title page, bibliography) and breaks of
  a page are read, with all that is in them, but set by no one yet: steps 3, 5, 11.
- `before` and `after` are read, and `between` for two of a kind; which of them
  holds where two paragraphs meet is the page's to settle: step 3.
- A writer's own kind of paragraph looks as the kind it is based on. How it looks
  beyond that stands in the form of before, which is not read; it comes when a
  document keeps its design: step 8.
- `Request` (`export/`) does not know the new reading yet. `Means` is what it is to
  be given, and the document `Document::for_readers`, as an anonymized one must be.

## Step 3, pages of text (2026-12-12)

Built: `flow.rs`, `paging.rs`, `drawing.rs` in `crates/core/src/pages/`, with
`flow_tests.rs`; a little more in `lines.rs`, `reading.rs`, `settings.rs` and
`design.rs`.

- **The novel is right, in two languages**: *Pride and Prejudice*, 423 pages, and
  *Sult*, 186. They were fetched for it, and `trial/text/prepare.py` makes them; the
  test passes over where they are not. `GLAUKOPIS_PAGES=<folder> cargo test -p
  glaukopis-core --lib pages::` writes them as PDFs, with a small document that has a
  little of everything.
- **Letters that may come a hundredth of their size nearer or further are worth
  more than anything else that was tried.** Without, one line in seven ended with a
  divided word and one in eight was too open; with it one in twenty and one in a
  hundred, and it is not seen. So it is in the plain design (`letterMin`,
  `letterMax`).
- What an open line costs was wrong from step 1: past what a space may be, it grew
  far too slowly. It is now counted the same all the way. New costs: that the line
  before the last ends with a divided word, and, ten times that, that the rest of
  the word is all there is on the last.
- **Where a page ends**: the rules are ranked, and give way in this order where no
  place breaks none: a word divided at the foot, lines alone at the head or foot, a
  paragraph to be kept whole, a heading parted from its text.
- A word at the foot is undivided by dividing the paragraph into lines anew, up to
  three times, and not where that makes a line much more open. One page of the 609
  still ends so.
- **Facing pages**: with at least two lines at the head and the foot, nearly half of
  them ended a line or two apart. Both are now tried at full height, then one line
  less, then two, and the first that comes even is taken: some seven of ten do. The
  rest cannot without setting a paragraph a line longer or shorter, which the owner
  wants only when the writer asks for it.
- The room between two things is the greater of what is after the one and before
  the other, and not both; `between` is for two of one kind, or for a pair that the
  design names. A first line is not indented after a heading, a break or anything
  that is no paragraph.
- The grid: a paragraph whose lines are otherwise apart than the grid's stands loose,
  and the room that is left over is put about it, or over it where it is a heading.
- One break that comes where the page is full leaves no empty page; two on end do.
- A ground that goes on to the next page keeps its room there, and is open where it is
  cut. Two paragraphs of a kind on the same ground have one between them.

Left for the step it belongs to:

- Not set at all, though read: pictures (6), tables, what the program makes, texts
  side by side, numbers of lines and words in the margin (11, 5, 6), notes (4). What
  words lead to is in neither the pages nor the PDF (11).
- A chapter may end with two lines on a page of their own, as five of the 61 do.
  It can be mended only by making a paragraph shorter or longer: step 10.
- Speed was not worked at. Without optimization the long novel's letters are
  measured in half a second and its pages made in one; every page that is tried
  divides its paragraphs anew, so the lines of a paragraph should be remembered by
  where it begins and how wide it is: step 4.
- A large first letter stands before a straight edge, whatever its shape: step 6 has
  what it needs to do better.

## Step 4, notes at the foot, and a book that follows a change (2026-12-12)

Built: `blocks.rs` (taken out of `flow.rs`), `feet.rs`, `book.rs` in
`crates/core/src/pages/`, with `feet_tests.rs` and `book_tests.rs`; more in all that
was there.

- **Gibbon with his notes is right**: 588 pages, 1638 notes, 92 of them going on to
  the next page, every one beginning on the page where it is called.
  `GLAUKOPIS_PAGES=<folder>` writes it as a PDF with the others.
- **A change in it takes 6 ms, nine of ten at most 16, the worst of 200 tried 36**,
  and 35 ms to read the document again. Where the notes are counted through the whole
  book and one is put in near its beginning, every number after it is another, and
  it takes 75 to 110 ms.
  The whole book the first time: 0.8 seconds. (The engine optimized, Typst not
  wholly, 16 processors: `GLAUKOPIS_CHANGES=200 cargo test --config
  profile.dev.package.glaukopis-core.opt-level=2 -p glaukopis-core --lib
  pages::book_tests::a_long -- --nocapture`.)
- **Typst is to be asked for short stretches.** It tries a line at every place where it
  might end, and copies all that is before it each time, so that a paragraph asked
  for on one endless line took as the square of its length, and the processors
  waited for each other's memory. In stretches of some 160 letters it takes a
  seventh. A stretch is remembered by itself, and the sign of a note is one, so that
  a paragraph with a new number has all its other letters from before; and where the
  number is as wide as the old one, its lines too.
- What Typst remembers of what it was asked for is let go (`letters::let_go`), or
  it would grow for as long as one writes.
- **A rule that never gives way makes holes.** With rules in ranks, a line that may not
  stand alone left 19 empty lines over the notes. Now a broken rule is worth so many
  empty lines: that a line of the text stands alone 12, one of a note 5, that a note
  goes on 3 and a little for each line of it. A short note leaves a line alone before
  the text does, as it is hardly seen.
- **An error worth remembering**: after one of the 440 changes the pages were one too
  many. Two facing pages are tried at several heights, and what was looked at in a
  try that was let go had a part in which was kept. So an opening remembers all that
  it looked at.
- Where a note goes on is said by the thing that calls it and which of its notes it
  is, not by its number in the document, so that only the numbers of things are moved
  after a change.
- The sign of a note is not parted from the word before it, and that word may be
  divided; before, none with a note was.

Left for the step it belongs to:

- A note set to stand at the end of the text is read and numbered, and not printed (11).
  Those set against what the document has are not yet told apart by letters.
- Notes run together in one paragraph, and numbers that begin again on every page:
  in the lists of what can be adjusted, and not asked for in this step.
- Notes called in tables and captions (6, 11).
- Two of Gibbon's pages have nothing but notes: one where a chapter ends and its last
  note goes on, and one where a note longer than a page meets a line that calls the
  next. It can be mended only as the chapters that end with two lines can: step 10.
- The letters of the long book take some 160 MB where they are kept, a glyph 72
  bytes as Typst has it. If that is too much it can be made a third.
- A change of the design makes a new `Book`: `follow` takes only another reading of
  the document. What is adjusted (10) will need more of it.

## Step 5, page designs, and boxes that carry a part (2026-12-12)

Built: `sheet.rs`, `carried.rs`, `rows.rs`, `filling.rs`, `pace.rs`, `picture.rs`,
`running.rs` in `crates/core/src/pages/`, with `page_tests.rs`; `flow.rs`, `paging.rs`
and `book.rs` for the most part made anew.

- **Test pages 2, 5 and 6 are made**, and a textbook and an article in two columns
  beside them. Their designs are in `crates/core/src/pages/tried/`, the same few
  things said in each; `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib
  pages::page_tests::tried` writes them as PDFs. In the magazine the round picture
  with text about it is left for step 6.
- **Everything in the document keeps one numbering**, also what boxes carry, and each
  text is a way through it. That is what let the book go on following a change.
- **Changes by a throw of dice** over six designs with boxes, columns, sequences of
  pages, notes in a box and facing texts: 7 560 of them at the end, and every time the
  same pages as made from the start, and every letter of every text and note on one of
  them. One throw of some hundred found most errors, and twenty times as many found
  six more, each where two things met: a part with a page break in it, two texts side
  by side within one that keeps pace, a note in the first of two parts in a box.
- **A check that looks at too little says that all is well.** That nothing is lost was
  first held of the text alone, and the dice went through with the notes that go on to
  the next page gone. What a step adds that is printed is to be in that check
  (`nothing_is_lost`).
- As fast as before: in the book of 588 pages half of the changes take 6 ms, nine of
  ten at most 16; the whole the first time 0.9 seconds.
- **Which box takes a part was settled otherwise than it was thought**; why is told in
  `steps.md`.
- What is said to go `across` stands over all columns, and those over it are brought to
  one height. Their notes then stand with those of the columns under it.
- The numbers of lines and the words in the margin, which were to come in step 11, came
  here, since notes that name their line needed the same.
- The interface hands over what the writer called a part (`called`), which the core did
  not know: it was only told of the parts that come with the program.

Left for the step it belongs to:

- A box in the way of the text ends it over or under itself, as wide as the column is
  (6). A picture in the text is still not set (6).
- A box has one place on the page. What is to stand beside the line it belongs to, as a
  note in the margin, is for step 6.
- Words in the margin stand on one line, however long they are (6).
- The notes that name a line stand each on a line of its own; in editions they are often
  run together in one paragraph (in the list of what can be adjusted).
- Where two texts keep pace, all pages of the element are made again after a change in it,
  since what ties the texts is sought in all of both.
- A design does not hold a picture of its own, as the mark of a publisher (8, when a
  document keeps its design).
- What the program makes (a contents, a title page) is still set by no one (11), and has
  no box.

## Step 6, pictures, shapes, and text round them (2026-12-12)

Built: `shapes.rs`, `figure.rs`, `around.rs`, `margin.rs`, with `figure_tests.rs`;
`down.rs` and `putting.rs`, which were taken out of `flow.rs`; more in `picture.rs`,
`filling.rs`, `sheet.rs` and `drawing.rs`.

- **Test pages 3 and 7 are made**, a textbook with notes, pictures and terms in a wide
  margin and others in its text, and a poster with a turned badge, a round picture and lines
  past its edge; and the round picture stands between two columns of the magazine (5).
  `pictures_to_look_at` sets one document with a picture of every kind in five ways.
- **An outline is all that the text knows of what is in its way**: what is taken of the
  width between two heights. A circle, a cut or turned shape and what is seen of a picture
  with nothing behind it are made the same, as points, and nothing else has a case for each.
  What can be seen through in a drawn picture (SVG) is found with `resvg`, which came with
  Typst before and is now named as the core's own; nothing new is fetched.
- **Lines and their rooms depend on each other**: a line's room on its height, and that on
  what is in the lines over it. They are chosen again until both agree, which takes one
  round where all lines are alike.
- **A picture that has no room is put off**, as a note goes on: the text fills the page, and
  the picture stands first on the next, all of them in their order and before the next
  chapter. It belongs in the state a page begins in, and so after a change nothing else
  had to be thought of.
- Where a picture over all columns has no room, the columns that ended for it are made again
  as if it were not there. First they were left short, with a hole under them; no test saw
  it, and the first look at the pages did.
- What stands beside its line takes no room from the lines, and is placed last of all. So it
  can have no part in what page a line comes to, and a page is made once.
- **Two things found in what was there**: an element with nothing in its running text lost
  the parts that its boxes were to carry, as on a poster; and a box that a design lets go
  of came back on pages at the left where what it is based on had it otherwise there.
- Changes by a throw of dice over nine designs now, with pictures of every width and side put
  in and taken out: 24 300 of them at the end, and every time the same pages as made from the
  start. They are also held to have no letter on a picture, and nothing in a margin over
  another. `GLAUKOPIS_THROW=2.3` with `GLAUKOPIS_DICE` over two throws one turn of one design
  alone, and says each change.
- **The dice found two endless loops**, each in some one of ten thousand changes: a room that
  came to have no height, and a note that goes on, a picture that waits and a heading over all
  columns at the same place. One throw of them went through; a step that adds something is to
  throw thirty times. To throw eight at a time, run the built test file itself with a
  `GLAUKOPIS_THROW` for each.
- **One error the dice could not find was found by reading**: what is in the way at the foot
  was judged by whether the document has notes at all, so that the first note of a document
  changed pages that never looked at it. Every document that is thrown has notes. What decides
  a page may ask only what the page itself comes to.
- As fast as before: in the book of 588 pages half of the changes take 6 ms, nine of ten at
  most 17; the whole the first time 0.8 seconds.

Settled here, and easily made otherwise: text goes past a thing on one side of it, the
wider, and never on both; a picture that text goes beside has 45 parts in a hundred of the
width where the writer said nothing; pictures beside each other are as high as each other
where nothing was said of their widths; in a margin a picture or a part is level with the
first line of the text that comes after it.

Left for the step it belongs to:

- Tables and formulas among pictures that stand beside each other, and tables in the text
  (11). Notes called in tables (11).
- A picture over all columns is said of all pictures by their style. That one is and another
  is not is an adjustment (10); so are a fixed place on the page, and a picture at the head
  or the foot of the page where it is mentioned, which a box of the page can do for one.
- A large first letter still has a straight edge beside it. The lines could now follow its
  shape; whether that is wanted is not asked.
- Text within a shape, as in a circle, colours that shade into each other, and lines with
  ends are in the lists of what can be adjusted, and not in this step.
- A picture on a white ground, as a photograph of a thing, has that ground for its shape:
  only what is seen through has an outline of its own.
- A file that is not there leaves its place grey, and nothing says so yet (8).

## Step 7, the old typesetting taken out of the window (2026-12-12)

Gone: Look, the pane of pages with its chips and its window, the arrangements, document
types of one's own, the PDF by LaTeX. Record 0193 says what was decided and what is lost.
The window, the core, and the scripts with the guide were each done by one head at the same
time, against one page that said beforehand what goes, what stays and how the calls are to be.

- **Two things in Look were nothing of the pages**, and had to have a place before Look
  could go: the reference style, now a setting of the document (`document.style`) with a tab
  in Document properties, and what a document requires otherwise than its type, now with
  the checklist. Looks that documents had are let go as they are opened (`migrate.ts`); the
  style and that a document was anonymized are kept out of them.
- **Where things went**: `preview/` is dissolved. The types and what a document reads of the
  one it holds are `document/documents.svelte.ts` and `held-types.svelte.ts`; the reference
  styles `styles/`; the export and the printing `print/`; the zoom `ui/zoom.ts`.
- **How a document looks is now the type's alone**, in the old form (`DocumentFormat`), read
  by the exports and by what is printed. A document holds its type as before (0184). When a
  document is to hold a design, the held type is where it goes in, and the watcher that
  gives a document the type it lacks (`held-types.svelte.ts`) needs little changed.
- The exports and the printing still go the old way, by Typst writing pages from a text
  (`document/typst.rs`, `formats/typst.rs`, `export/typeset.rs`).
- What the old pane asked of the pages (where each element begins, what a line is, the runs of
  its text) is gone from the core; the tests of the export still measure by it, in
  `export/measured.rs`, which is made for tests alone.
- **What is tried by no script any more** though it is still there: numbers and annotations of
  lines at the other side, and headings numbered in Roman or through the parts, since no
  document type has them and Look was the only way to them; a `.tex` file set by a real LaTeX.

For step 8:

- **What is sent**: `leanDocument` and `documentMark` (`project/model/document.ts`) stand
  with their tests and no one who uses them: the document with only those texts that were not
  sent before, and a mark that changes when anything printed does. The core puts the texts
  back (`LeanRequest`, `whole` in `src-tauri/src/commands/documents.rs`), and says `lacking`
  where it has them not.
- **The child**: `export/served.rs` sets `document.typ` and keeps it (`set`), and draws the
  pages asked of it (`pages`). What is of use is the child and how it is begun, asked, ended when idle and
  begun again.
- **The old pane** is worth reading for what it found out about the window, not for how it
  looked: `git show 607a8c07:src/lib/preview/PreviewPanel.svelte`. Pages are drawn as
  pictures from an address (a blob), never as SVG in the page; a place is given only to those
  in view and two on each side; what is replaced is let go two seconds later; pages are never
  made twice at once; what is in the middle of the view stays there when the zoom changes;
  the count of words waits for the writing to pause. `ui/zoom.ts` still has the steps and the
  bounds for pages (`PAGES`, `ZOOMS`, `stepped`).
- **A window of its own** for the pages, which the owner asked for, is gone with the old one.
  It was made in `src-tauri/src/application.rs` (`make_typesetting_window`) and
  `src/lib/typesetting/between.ts` at 607a8c07.
- Ctrl+T, the key of the old pane, is free.
- **The window is drawn first with no width**, while it is still hidden, and whatever is worked
  out from its room then is wrong. With the old pane gone, a text came back at its end and not
  at the place it was read at: laid out a word to a line it was a million pixels high, the
  browser scrolled it back when it became short, and that was taken for the reader's doing
  (`readFromTop` in `MapText.svelte`, mended). The same fault is in `main`.

## Step 8, the pages in the window (2026-12-12)

Built: `served.rs`, `told.rs` and `map.rs` in `crates/core/src/pages/`, `children.rs` beside it,
`commands/pages.rs`; `src/lib/pages/`, the view; `project/model/spots.ts` and
`changing/designs.ts`, what a document keeps. Record 0194. `e2e/pages.mjs` goes through all of
it, with a small book and, with the word `long`, one of 491 pages. The form of the calls was
written first (`api/pages.ts`); then the core and the view were built at the same time by one
helper each, and what a document keeps and the way to the text by a third head, against it.

- **How quick it is**, in a book of 586 pages with thousands of notes, from the call to the
  answer in the core: 30 ms for a changed word, 37 ms for another size of the headings, 0.7
  seconds the first time; six pages drawn 21 ms, a letter found within one. On the page a change is
  seen 0.4 seconds after the last letter, of which 0.35 are the pause that is waited for.
  Half of the 30 is the whole document read again into paragraphs. It could be kept element by
  element, where its text, its numbers and what it points to are the same; it is not needed now.
- **A page shown as an image was too slow**: WebKitGTK reads every letter of it as an element,
  some three thousand to a page, 80 to 100 ms in which the window answers to nothing. Put
  together as one outline for each line it is half of that; drawn straight onto a canvas from
  what Typst wrote, each outline read once (`painted.ts`), 14 ms. A first measurement said that
  the second way was as quick as the third, and it had drawn nothing: **look at what is measured.**
- **A stamp is made of what is drawn**, and not of which pages were made again: a page that was
  moved, or made again and came out alike, is not fetched, and a child that was ended and begun
  again gives the same ones.
- A page may look as it did and come from other paragraphs, so maps are let go of at every
  making. Found by both helpers, each on their own side.
- **The page that is read stays where it is** while one writes before it: kept by its stamp, and
  where that is gone, as when every number after a page has changed, by a letter from its middle.
- **Undo held back what was said of pages** in an element where another had written since, as it
  holds back the undoing of an element's making. So it still does with other values that an element
  had none of before (its state, its kind): taken back, they stay where another has written in the
  element. That is in `main` too, and is left.
- The places of the engine count what it is given, and that leaves out an equation or a
  reference with nothing in it, and a row that came to hold one thing alone: `spots.ts`
  leaves out the same. **What `text.ts` leaves out is to be left out there.**

For the steps that come:

- (9) `under.ts` gives the way inwards from a point: box, thing, line, word. A map tells where in
  the text a word came from, and not what it says. `GLAUKOPIS_MAPS=<folder>` draws the maps of the
  tried pages over them, to be looked at.
- (10) `Project.sayDesign`, `adjust` and their like are there with their tests, and nothing but
  `designAt` reads them. What becomes of the changes of a design when another type is chosen is
  not settled: now they stay. `Book::after` takes another design and keeps the letters that were
  measured.
- (11) What the program makes (a title page, a contents, a bibliography) is still not on the
  pages, nor tables: a place in a cell leads to the nearest thing before it.
- **What is printed and exported is still made the old way** and looks otherwise than the pages.
- The child holds some 520 MB for the book of 586 pages, for as long as its pages are shown and
  ten minutes after it was last asked.
- A note put in near the beginning of a book that counts its notes through takes up to 90 ms,
  since every number after it is another.
- Words on the pages cannot be selected and copied, as they could in the old pane. Not asked for.
- With a throw of the wheel through many pages at once a page may be white for a moment.

## Step 9, clicking (2026-12-12)

Built: `ways.ts`, `taking.svelte.ts`, `told.ts`, `bar-place.ts`, `Marked.svelte` and
`TakenBar.svelte` in `src/lib/pages/`, with their tests; a little in `map.rs`, `told.rs` and
`served.rs`. Record 0195. `e2e/taking.mjs` clicks its way in and out in the real window, in the
plain design and in that of test page 3.

- **Everything on the test pages can be taken, and its path is right**: eight pages that the
  engine made of seven of the documents it is tried on are kept as maps in `tests/page-maps/`,
  and every thing, line, word and space on them is clicked (`ways.test.ts`). Where a map comes
  to say more, they are made again: `GLAUKOPIS_MAPS=<folder>` writes every page of the tried
  documents as a map too, and the eight are copied from there.
- **Those pages found what made-up ones did not**: where a text goes round a picture, what it
  takes has the picture in it, and what is said of that; a click on the caption took the
  paragraph. Now a text is under the pointer only where a line of it is (`under.ts`).
- **Two things were seen only by looking**, with every check passing: an element that was taken
  had all pages marked, also those of others; and the bar of a margin stood at the end of the
  page, on the next.
- What a step of the path was pressed at is gone from the page, and the keys with it: Escape is
  heard by the window.

For step 10:

- The bar says what is (`factsOf` in `told.ts`); each `Fact` has an id, and is to become what is
  asked and fixed. `taking.taken` stays through a making, so one can ask again and again; what
  `Taking` lets go of is only what has another text than it had.
- `pagesLook` gives what holds at a place, whoever said it: the design, the document, an
  adjustment or nobody. Who did is not told, and must be before *let go* can be offered.
- `Way` has no size of its own for what was asked in (`AskedIn`: the words, the width, the font
  and the size); the line of the map has the words and the room, `pagesLook` the rest.
- What `nth` a box is of those of its name may be another after a making, where notes beside
  their lines come and go: an adjustment of such a box is of the note's element, not of the box.
- Where something holds is found by going up the tree from `way.thing.place.element`: the path in
  the bar has only the element whose pages they are.
- The hook of the scripts, `__glaukopisPages.design(changes)`, says a design of the document.

## Step 10, adjusting, and the divisions of a document (2026-12-13)

Built: `adjusting.rs` and `within.rs` in `crates/core/src/pages/`, the divisions in `order.rs`,
`carried.rs`, `counting.rs` and `running.rs`, wishes of lines in `lines.rs`, and what the map and
`pages_look` tell of where things are said; `adjusting.ts`, `adjusting.svelte.ts`, `dragging.ts`,
`Edges.svelte` and `LengthField.svelte` in `src/lib/pages/`, and the bar. Record 0196. The form of
the calls was written first again (`api/pages.ts`); then the divisions and the window were built
by one helper each while the main thread built the adjusting in the engine. `e2e/adjusting.mjs`
does sketches 2 to 6 in a novel, a play with acts and scenes, a book in parts and a poster;
`e2e/on-pages.mjs` is what it shares with `taking.mjs`.

- **Asked and fixed are one thing said in two ways**: `{"by": 0.5}` and `11`. This gave *asked* a
  meaning for everything and not for lines alone, with no second mechanism: it is worked out
  wherever one set is laid over another.
- **A tight line can nearly always be made looser, if its letters may give a little.** By dividing
  the paragraph otherwise alone, 88 of 272 lines in narrow columns came out as asked; with letters
  that give at most 2.4 hundredths of their size, 178 of 178 in columns a book may have. When that
  cost too much beside dividing otherwise, a very tight line went to too open at once; now it goes
  a step at a time.
- **What is said of one page is found by making the page first** without it: only then is it known
  whether the letter it goes with stands there. What has been used and still has its letter to come
  is in the state that goes on (`State::pinned`), or two pages would have it.
- **The dice threw adjustments too**: 107 throws of 90 changes each, with words put in and taken
  out among them, and what followed was what is made from the start. Within the divisions they found
  that a page is to be made again where an element comes to hold more or less than it did, though
  nothing in it is another (`Rows::ended`). What stands under a preface or an appendix was not
  under it, so that a box or pages for that did not hold it: mended, also where no divisions are said.
- **How quick**: with a book of 586 pages 40 ms for a changed word and 56 for larger headings,
  with another test running at the same time; 30 and 37 were measured alone in step 8.
- A script that sends Ctrl and a letter is to send them together, `keys(['Control', 'z'])`: one after
  the other they are no key at all, and it looked as if nothing could be undone.

For the steps that come:

- (11) What is said of one place alone reaches texts, formulas and images. A table, and what the
  program makes, are to have their dials where they come to stand on the pages (`dialsOf`), and
  what a cell is at is a place with two steps more, which `Adjusting::whole` finds already.
- (12) The types are to name their divisions, and to have the sizes of things said so that asking
  works well: a style that says a size of its own does not follow when the text is made larger,
  and one that says `scale` does. `__glaukopisPages.called` says of elements what part they are, for
  scripts.
- (12) A division is to have a style of its own for its name: without one its name looks as its
  depth does. It is to say how it is numbered, and whether those without a name are of it
  (`nameless`). And the question before another type is chosen (`changes-told.ts`, `goesWith`) tells
  what goes of the changes of the whole; what was said in an element, or of a box on one page, of a
  style or a design that the new type does not have, will then do nothing, and is to be told of too.
- (stage 5) `pages_look` tells all of a `Look` and where each is said: the three dots need no other
  call. (stage 7) `PagesMade.asleep` has what sleeps; nothing shows it yet, and nothing warns where
  what is fixed has no room.
- A box that is dragged by the side it is placed from grows at the other side.
- What was said of the name of an element was lost when the element was given another name in the
  list or by the path, which puts a new title in the place of the old: it is kept by the element now,
  and not by a place in the letters.
- The dice throw numbers too: 70 throws more with those.

## Step 11, the rest of what stands in a document (2026-12-13)

Built: `table.rs`, `made.rs`, `ends.rs` and `leads.rs` in `crates/core/src/pages/`, with their tests; more in
`down.rs`, `blocks.rs`, `figure.rs`, `asking.rs`, `lines.rs`, `ready.rs` and `map.rs`; `leading.ts` in
`src/lib/pages/`, and tables in what is taken and adjusted there. Record 0197. The ground was laid first in one
commit, the types that all parts share and the form of the calls; then what the program makes, the window, and
what is known when the pages are made were built by one helper each, while the main thread made the tables.

- **Test page 4 and a thesis are made** (`whole_tests.rs`): an article in two columns with a table and a figure over
  both, formulas, and its works by their numbers; and 37 pages with a title page, an abstract, a contents and two
  lists, chapters with all that a text can have, a table of sixty rows, an appendix with code and the works cited.
- **A number of a page has no part in how the pages are made.** It was first thought to need the pages made
  again until the numbers are right. With noughts in its stead while the lines are chosen, and the spaces of the
  line or the dots before it taking up the difference, everything that followed a change before still does, and
  no page is made twice.
- **A table is a picture until no page has room for it.** So it is put off, stands beside text, over all columns
  and in boxes by what was there already, and only the few tables that are higher than a page are divided. What
  was put off is a place now and not a thing, since such a table may go on.
- **A place within a row of a table** is told by how many of the heights at which some line ends are before it.
  That is the same only in one width, so what is left of a row keeps the width it had.
- **Things over all columns could leave a hole** under one of the columns over them, as beside a high picture.
  They wait now, where they may, as if they had no room.
- **The dice** threw tables with rows put in and taken out, cells over two rows and notes in them, notes set to
  the end and back, words that point to pages, a contents and a bibliography: some 1 100 throws of 90 changes each,
  and the last 550 of them with no fault. Three of what they found was older than this step: what came after an
  element with pages of its own, and is not under it, stood on that one's last page, in its margins and under its
  name, and what boxes there had still to carry could be lost (now it begins a page of those it is on); a text
  beside the document's own pages was printed from its beginning again where the text came back to those; and a
  heading that begins a page, with a long text beside it, was cut to nothing so that the other could keep pace, and
  the pages ended there. Nothing of the tables failed in them.
- **Found by looking, with all checks passing**: dots before a number were strung after one another and not under
  those of the next line; widening a column took its room from the others though the table had room to grow.
- A test of the numbers in the window passed while nothing had moved: what is to follow a change is to be held
  to have changed.
- As fast as before: the book of 588 pages was followed through two hundred changes by the engine of step 10 and by
  this, one after the other on the same busy machine, and the two took the same, half of the changes some 14 ms
  there. Alone it was 6 in step 6.

For the steps that come:

- (12) A document type that has its notes at the end says so (`notes/at`, `ends`, `title`); one with a contents
  has its styles by its divisions (`contents-chapter`). `title-page` is to say `"based": "text"`, or its name
  has it based on the style of words that are a title. The bar does not offer where notes stand.
- (12) The window's `words` of a text have noughts for the numbers of pages, by which what was asked of a line is
  known again; what a page really says is drawn and in the PDF.
- (12) No document type has numbered headings yet, and until one does a contents has none.
- (stage 5) The engine has more of a table than the bar: lines between rows and columns, grounds, where what is in
  a cell stands. A column lined up by the decimal point, a table on its side and *continued* over what goes on
  are in none of them.
- (stage 5) What is said of a column goes by its number: where one is put in before it, it is another's.
- (stage 9) The PDF has no bookmarks. Typst makes them of headings that it set itself.
- (stage 10) In other kinds of file, what points by the page is called by its name or its number.
- **Told to the owner**: where the margins or other things of the pages are adjusted within one element, that begins a
  page, and so now does what comes after it.
- A cell in a table that is far too narrow for what is in it has its text some points past its side.
- The word over the notes at the end is in no contents, and a list of figures has all that is said of a figure:
  there is no shorter form of it to give.
- What a reference style says of a note by its number (*see note 5*) counts from 1 under each bibliography,
  whatever the design says.
- A formula is broken nowhere. One that is wider than its column is made smaller, to a fifth of its size at the least.

## Step 12, to be tried (2026-12-13)

Built: designs for the novel, the textbook (a new type) and the journal article in `resources/templates/`, with
`Templates::design_of` and `laid_over` that lay them together; `types_tests.rs`; `divisions.ts` and `idle.ts` in
`src/lib/document/`; `src/lib/pages/window/` and `make_pages_window` in the shell. Records 0198 and 0199. The window
was built by one helper, the types by the main thread, since they are judged by looking. `e2e/types.mjs` and
`e2e/pages-window.mjs` go through them in the real window. What the owner is to try, and what is known not to
work, is in `to-be-tried.md`.

- **Sizes had to be said in another way for asking to work.** With every style in points, a larger text stood among
  quotations, notes and headings as they were. Now they are parts of the text's (`scale`, and the new `lineScale`), the
  plain design too. That uncovered three faults: a size that was fixed on such a style came out as that part of
  what was asked; a heading with a style of its own was multiplied by what headings so deep have too; and a sign that
  let go of a scale let go of its paragraph's.
- **A larger word in the first line of a page stood a little over its top**: older than this step, and found because
  a test happened to come to it when the sizes changed. Now the letters that are highest reach the top.
- **A part of the writer's own took an element out of the divisions**, whatever it was: a chapter that someone had
  called *Idea* would have been no chapter. It is one still, where the design has nothing for such a part.
- **Looking found what no test did**: *Abstract* larger than the chapters, the number and the name of a part on one line,
  a contents with twice the room it needed.
- The three types are among what the dice throw: some 370 throws more at the end, of some ninety changes each, with no fault.
- **All 146 scripts were run.** Five failed: three expected what earlier steps took out on purpose or what types say now;
  one failed only beside a hundred others; and one was a fault, that a text made to be written in took the cursor
  from a word that was gone to from the pages (`RichText.svelte`, the same in `main`). It had passed for who built it,
  on a machine that was then slower.
- What is in a folder that two worktrees share by a link is changed by both: `pnpm check` in a worktree installed by
  itself through it. Run the tools in `node_modules/.bin` there.

For the steps that come:

- (stage 8) The types for all else. What is sent to a journal or a publisher has the plain design until it has one of its
  own (`Templates::designed`). Front matter with numbers of its own needs a way to say *the first chapter*.
- (stage 8) A type names only fonts that come with Glaukopis everywhere, which has no sans serif but for code. One
  would have to be brought along for a textbook whose headings are to be in it.
- (stage 8) Japanese and Chinese have the number within the word, 第1章: a sign is now the word and then the number.

## Stage 5, everything about one thing (2026-12-13)

Built: `everything.rs` in the core, which tells all that can be said of whatever is taken and lists every setting
there is; `src/lib/pages/everything/` with the panel, `settings.ts` and `groups.ts`; `src/lib/pages/fields/`; the words
`adjust-…` and `dials-…`. In the engine `runs.rs`, `quarter.rs`, `cells.rs`, `toned.rs`, `fonts.rs`, and more in `colour.rs`,
`lines.rs`, `sheet.rs` and `filling.rs`. Record 0200; `everything.md` says what each part was to be. The main thread laid the
ground and made the panel, and four helpers at once made the fields and three parts of the engine. `e2e/everything.mjs` goes through it in the real window.

- **The names of all new settings were laid down first, doing nothing.** So the panel and the engine were built at the
  same time and met without a word changed, and the test that all is in the panel held from the first hour.
- **The four put together had some fifteen conflicts, all small**, and one thing that no one of them could have
  found: the long dice (`GLAUKOPIS_DICE=20`, over an hour in a build for tests, a quarter of one in a build that is optimized) had
  a table on its side stand out over the edge of the page, where a row was divided and the notes of the next page
  took more of it. Throw them over the whole, once, when all is in. Thrown again after
  that was mended, twenty turns of every design, they found nothing more.
- **Looking found what no test did**: the arrow that lets go stood where + was pressed, so that a second press took
  back the first; a heading run into its text was marked out over all of the line; an image told that it had
  all of the width of the text, and did nothing when asked for less, where its width was said in the text; and what
  was taken went out of view as it was adjusted.
- **What the text says of an image held over what was said on the page**, also at which side it stands. It is the
  other way about now, as the comment there said all the time.
- As fast as before: in a book of 590 pages half of the changes take 8 to 10 ms with another test running on the machine.
- What is of all notes is said of the whole document alone: the engine has one foot for all pages, and the panel
  offered it within an element, where it did nothing.

For the stages that come:

- (stage 6) A shape of the writer's own is shown as that, and not drawn. What a box carries can be changed only where it is words.
  `map.design` tells by which design a page is made, and `designs` of the document which there are.
- (stage 6) Where a design is chosen for an element (*First page*, *Pages after it*), it is out of those there are.
- (stage 7) A group in which something was said has a mark: what lists the adjustments of a page can read the same
  (`Adjusting.stands`).
- (stage 9) An ink said as `cmyk(…)` is made of red, green and blue in a photograph that is printed in it. Shadings are mixed as
  inks where all their colours are.
- A heading is not run into its text where either has a ground or a large first letter, where it goes over several columns, or
  where the two are read in different directions.
- What is asked of the width of one image among several beside each other does nothing.
- The width of the letters cannot be said of a cell: that name is the column's there.
- Two notes or a heading and its text on one line overlap in what each takes of the page only where one of them has more lines.

## Step 13, what is seen is what is printed (2026-12-14)

Built: `pages/pdf.rs` and `pages/pdf/`, the PDF written by Glaukopis itself; `pages_pdf`, and `pages::served::pdf_here` for a
short document in the core's own process (the texts of a book made of scanned pages); in the window one request for pages that are
shown, printed and exported (`pages/request.ts`, `print/document.ts`). Out: the text written for Typst, the child that set it, the export of a
Typst file, some seven thousand lines with their tests. Record 0201. Three helpers: the PDF, the old way out, the scripts that had read the text for
Typst; the main thread made the window, put it together and mended what was found. `e2e/as-shown.mjs` lays every page of an exported PDF and of
what is printed over the page that the window shows.

- **The PDF was held to Typst's own step dot by dot**: 92 documents, 2072 pages, none to be seen to differ. Gibbon's 588 pages take half a second, as
  Typst's step did, and 5 MB.
- **The other kinds of file are as they were**: 805 files, every type in every kind, before and after, the same byte for byte but for dates. (What was mended of
  citations, below, came after that and changes them where it says so.)
- **The scripts found what no test had**, once they read pages in the stead of a text: a citation beside punctuation stood as it was written, where the guide says that the
  style moves it (`document/beside.rs` is now asked by the engine too, and every letter it moves leads back to its place); a plain document had a number on
  its pages, numbered its images and began a page at every name; the text that stands in a novel itself, before its chapters, had a *1* over it; a title block had no room
  under it; half a line of verse stood close to the half before it.
- **Large photographs stopped the printing**: 24 of twelve million dots were more than the window could take in half a minute. The old way had sent them smaller; now the pages for the window
  have them at 300 dots to the inch. The child still holds each decoded, some 36 MB for such a one.
- What the tests of the old way held was gone through: what no test of the pages held is in `printed_tests.rs` and `tests/pages_served.rs`.
- The dice, twenty turns of every design, found nothing.

For the steps that come:

- (14) **Figures and tables gathered at the end**, with *about here* in the text, as some manuscripts are to have them, are in the old form alone (`figures`, `tables` of `DocumentFormat`): the
  engine has no such thing. The design for the general *Manuscript* is the first that could want it, and those journals that ask for it.
- (14, 15) The chooser of types still says of a type what its old form has, *US Letter · Times New Roman 12 pt*, where its pages are the plain ones.
- (16) Where a font is not there nothing says with which the pages were set; the old way said so before printing.
- (14 or 23) A paragraph set in a step under a numbered point does not stand under its words (the step is 14, the indent of the point 18), and a numbered list right within one with dots begins with *a.*,
  since its depth counts them both.
- (25) krilla writes a label for every page of a document whose pages are not simply 1, 2, 3 (it compares neighbours the wrong way round): harmless, some kilobytes.
- Emoji in a font of colours have not been tried in the PDF: there is none on this computer. Nor has a file been opened in Acrobat.

## Step 14, the other files made of the design (2026-12-14)

Built: Word, Writer, the web, e-books, LaTeX and Markdown are made of the design of the pages. `export/form/` reads it once for them
all; `told` in `pages/reading.rs` tells how each element is called and numbered and where it begins a page; `export/word/`,
`export/writer/`, `export/web.rs`, `export/latex.rs` write each kind of file. The general manuscript has a design, and what is sent in stands on it.
Record 0202. Three helpers, one for Word, one for Writer, one for the rest; the main thread made the reading, the common part
(`document/pandoc.rs`, `placing.rs`, `export/mod.rs`, `made.rs`), the types and the window.

**What `look` in a type's file says, and where it is now.** Of the document, under names of its own in the type (`templates/mod.rs`, `resources/templates/README.md`):

| In `look` | Now |
| --- | --- |
| `style` | `style` |
| `lineNumbers` | `lineNumbers`; the core lays it into the type's design (`lines`) |
| `bibliography.title`, `notes.title` | `called.bibliography`, `called.notes` |
| `quote.fromWords`, `quote.fromLines` | `requirements.quoteWords`, `requirements.quoteLines` |

Of how it looks, and so in the design, or waiting for the type to have one: `page`, `font`, `text`, `headings` (their numbers too), `title`, `quote` but for those two,
`verse`, `notes` (`kind` is `notes.at`), `bibliography`, `figures`, `tables`, `equations`, `header`, `footer`, `kinds`, `parts`. Of the document, and let go, since the pages show what
there is: what a title block shows (`title.showDate` and its like).

For the steps that come:

- (15) **What still reads the old form** is the window, and in the core `Templates::comes_to`, which puts the four above into it, `Pages::of` for a type
  without a design, and `formats/` itself. What others use of `formats/` and is no look is to be moved and kept: the catalogue of kinds (`formats/kinds.rs`: `CATALOGUE`, `facts`, `OwnKind`,
  `style_name`, `quotes`), `Stand` (a name that the document itself is written with), `Source`. The catalogue of parts (`templates/kinds.rs`) has a look for each kind that nothing reads but the old form.
- (15) `come-to.json` holds what each type came to; the short story and the manuscript of a novel are based on the manuscript now, and come to the same.
- (15) A writer's own kind carries a look (`OwnKind::look`), which neither the pages nor the files read: both have it as what it is based on, with what the design says of it by its id.
- (18 or 23) *Number every line* holds for a whole document: `lines` of a design that holds within an element is not read.
- (23) Types of American journals are on A4, as the manuscript is. The old form gave them US Letter: it is in `look` (`page.size`) until step 15.
- (15) `formats/particulars.rs` and `formats/looks.rs` are asked by no one but the old form's own tests.
- (23) Notes that are counted from 1 again in each chapter, as in the novel and the textbook, are counted on through the whole document in Word, Writer and LaTeX: `Form` does not
  say it (`notes.again`). Word can begin anew by its sections, Writer by its chapters.
- In Word and Writer notes at the end are text under their name (`resources/pandoc/notes.lua`), and not the program's own endnotes.
- A name that is run into its text is words in Word and Writer, and so in no contents there.
- In LaTeX what is said of a figure stands at the left margin, an SVG image needs Inkscape (a PDF of it beside the file would do: asked of the owner), a title page has the margins of the text,
  and pdfLaTeX sets in its own letters. Old-style figures are in no file but the pages and the PDF (`Set` does not say them).
- A book was looked at chapter by chapter in a browser, and in no reader of e-books.
- To look at every kind of file of every type: `GLAUKOPIS_LOOK_AT=<folder> cargo test -p glaukopis-core --lib -- documents_to_be_looked` writes them, and with `--ignored files_to_look_at`
  the pages beside them.
- No file was opened in Word itself, only in LibreOffice: there is no Word on this computer.
- **Every file for Word and Writer with citations had in it where the reference style is kept on the writer's computer**, with the name of who uses it, also of an
  anonymized document: Pandoc writes into the file whatever it was told that it does not know. Mended here (`word/right.rs`, `writer/mod.rs`, held by `anonymous_tests.rs`), and not on `main`.
- Found by looking, as before: the names of chapters set in the size of their depth and in their own at once; pictures half as wide again as said; no chapter with the head of a chapter's page.
- Figures and tables gathered at the end can be written by the converter (`Hung::gathered`), and no design can ask for it.

## Step 15, the old form out (2026-12-14)

Built: `DocumentFormat`, `crates/core/src/formats/`, `look` in every type's file, `templates/chain.rs` with `come-to.json`, and all that the
window read of them are gone, some 14,000 lines. The window is told the numbers of a document, and what its texts show of the design, by the
core (`export/form/window.rs`, `src/lib/api/design.ts`). Record 0203. One helper took the old form out of the core and the types; the main thread
made what the window is told, and the window.

**The last commit that has what the types said of their pages is `08531680`** (`resources/templates/*.json`, `look`): for step 23, when those of
journals, publishers and style guides are made, and for the types of books. `git show 08531680:resources/templates/nature.json`. The prose of it
(`source.notes`) is still in each file. What the types came to is there too, in `crates/core/src/templates/come-to.json`.

For the steps that come:

- (16) Of the catalogue of kinds: `document/kinds.rs`. `Stand` is in `document/mod.rs`, `Source` in `templates/mod.rs`.
- (22) The chooser tells of the pages of a type by its design (`Templates::pages_of`, `Pages::of_design`), and so does it of one that only the document
  holds (`documents.shownOf`). What is told of a page's shape is A4 and the other papers, or its width and height: a screen has no name any more.
- (22, 23) A type without a design says *A4 · Libertinus Serif 10.5 pt* and is printed so, with images and tables numbered, a page number, and
  a page begun at each element that stands first: *presentation*, *poems*, *play*, *screenplay*, *letter*, *blog post*, *news article*, *paper*,
  *report*, *book*, *thesis*, *collection of stories*. The guide says it (*What you are writing*).
- A writer's own kind of paragraph has a look in the window (`PassageKindDialog`, `OwnKind::look` in `src/lib/api/documents.ts`), by which it is seen where
  it is written. The core does not read it: on the pages it is as the kind it is based on, with what the design says of it by its id. No step has it
  yet: it belongs with *a type of one's own* (22).
- What a list, the diagram and the outline show before a name is the number alone; words that point say the whole, *Chapter 3*.
- The search through all documents has no number of a chapter, and counts a figure only where it says itself that it is numbered: a document that is not open
  is not asked about. Where that is to be mended, the engine of the search would send an outline of each document to `numbers`.
- A plain document numbered its tables on the pages, against what was settled (0140), and gave no number to an image that was to have one: both
  were in its design, and are mended.
- **Pandoc 3.14**, which GitHub's machine has, writes the attributes of a tag in Word's files in another order than 3.11 here. The files are the same;
  the tests read them in the order of their names (`ordered`, `export/tests/word.rs`). A test that needs an SVG made a PNG needs `rsvg-convert`.
- `target/` of the main folder was 161 GB: never copy it to a worktree.

## Step 16, the fonts (2026-12-14)

Built: fourteen families in `resources/fonts/`, found before anything else (`pages/fonts.rs`); a document carries the files of the
computer's fonts it is set in; what is not there, and letters that a font has not, set in what is the same on every computer, and said; one
list to choose a font from. Record 0204. The main thread made how a font is found, the files with their licences and the packages; one
helper what a document carries, one the window. The ground was written while step 15 still ran its scripts, in a copy outside the project.

Looked at: a page in each of the fonts, on the screen and in the PDF, laid over each other by a test (`every_font_that_comes_with_glaukopis…`).
`e2e/no-fonts.mjs` has the same pages, stamp for stamp, where no font is installed; `e2e/fonts-carried.mjs` has them where a document in a font of
the writer's own is opened by another who has not the font. Both name the fonts of a system by `FONTCONFIG_FILE`, which the core and the web view obey.

For the steps that come:

- (22) **A type that is saved is to carry its fonts.** The document's map `fonts` has their files by hash; which a design names is told by
  `textsIn` and `isNamed` (`project/model/changing/fonts.ts`), as elements carried elsewhere have it (`fontsNamed` in `portable.ts`). A type given to others as a
  file has the files in it, as a document's file has them in `fonts/` (`projectfile.rs`).
- (23, 24) A type names a family that comes with Glaukopis, and no other. Literata and Inter are cut for small and large letters by themselves, by the size asked
  for. Formulas are set in New Computer Modern Math whatever the text is in: no setting says another, and a type that is in Inter or Andika may want one.
- (23) Andika has a little Greek and not the rest, so that some Greek letters are put together of its own and some are Inter's.
- What a font has that is not there is told of none: the fields of weights and forms then offer what is usual.
- Fonts for Chinese, Japanese and other scripts that Glaukopis' own lack are the computer's, and the document carries them only where they are chosen for the
  words, and where their file is under 50 MB.
- Other programs' font names that stand for one of ours are few (`stands_in`): more can be added there, one line each.
- `target/` of a worktree that builds the application was 36 GB.

## Step 17, from a file to the document that is printed, and the sketches of stage B (2026-12-14)

Built: the type chosen where a file is brought in; the numbers written into names left out there; what the document has of its type, with
*Add*; what an element is, seen and changed where it is; the number of an element in its menu. Record 0205. Three helpers, one for each; the main
thread had the core tell which division each element is and gave it what is said of single names (`export/form/window.rs`), made a document of a file
that file, and drew the sketches. `e2e/whole-way.mjs` takes the case the plan measures by the whole way, in six steps; `from-a-file`, `what-it-has` and
`what-it-is` try each part.

The sketches are 18 to 28a in `sketches/`. Their pages are laid by `sketches/src/lay.typ`, which runs a text through boxes and round what is in its way, a line at a
time (no hyphens, ragged where a line would be stretched too far); what stands where is in `mag.py` and `more.py`. `KEEP=1 sh make.sh 18 18a` draws those named and leaves the pages.

**What is in the sketches and was not agreed** before they were drawn, and is agreed with the rest since the owner saw them (2026-12-14): the number of the page beside the name of an element in the list (18);
*Copy its boxes to a new page* (24a); the pages parted into *Laid by hand* and *Not placed yet* in the view of all pages (24); *Back into the text* in the menu of where something holds (20a).

For the steps that come:

- (18) The engine is told by the window what is said of the name of one element in `adjusted`, also where only the numbers are asked for.
- (19) A box names what it has in it: the bar says *Contains* today, and the sketches keep the word.
- (22, 23) The plan's case was tried with *Textbook*: *Academic book* has no divisions yet, so what is said of it is its parts alone, and no element is said to be a chapter.
- (22) In the dialog where a file is brought in the types are a plain list of some fifty in their groups: where choosing a type is made anew, that field can go there.
- (23) *Introduction*, *Conclusion* and a bibliography that is written are chapters by their place, and have numbers until it is said that they have none. A type can say nothing of that; nor should it be guessed.
- Chapters without a name are all *Untitled* in the list and the diagram, told apart by nothing: the outline and the text have no number for them either, since a number is shown before a name. On the pages they are right.
- Several elements are chosen in the diagram alone. *For all rows that are chosen* holds there.
- Ctrl+Z in the list, after an element was moved there by Alt and the arrows, undoes what was last done to documents and folders, and not that. It was so before.
- An element of a part that was made *Not printed* is not there for the type, and **Add** makes another beside it.

## Step 18, every text in every box alike (2026-12-14)

Built: a box that names one element or one picture; every text round what is in its way, and on in the next box for it, on any page; pages that are laid
one by one, with the rest of the document after them; a box no higher than a part of the page; text made smaller until it fits its box; pictures that a
design holds of its own, in the document, on its pages and in the heads of Word and Writer; what is said of a column, a row or a cell of one table kept by its
place. Record 0206. Three helpers made the last three; the main thread had the engine, the window's words for it and the dice.

**Looked at**: `magazine-laid` (`crates/core/src/pages/tried/magazine-laid.json`, `laid_tests.rs`), a cover, two pages that face each other and one more, three texts in boxes
over all of them, a moon over the edges of two, a small text between two others, and what has no box yet on the page after; `festival`, a poster whose words all fit. In the
program `e2e/laid-pages.mjs`, `held-pictures.mjs`, `tables-adjusted.mjs` and, for text that is made smaller, `everything.mjs`.

All pages that were tried before look as they did, dot for dot, and the book of 591 pages follows a change as quickly. The dice have five designs more, 12 to 16, and two ways
more of adjusting. **Long throws found eight faults that one throw did not**, each in one of some hundred: the last came at the 187th turn. Four were older than this step, and are mended: a table divided beside
something in its way, or into a narrower column of another box, stood past its side; a line of a cell over two rows was lost; a head higher than a page's room stood again on every page; and what stands by its
line lay over something else in the margin where it could have gone on. To throw: build the tests with
`CARGO_PROFILE_DEV_OPT_LEVEL=2 CARGO_PROFILE_DEV_DEBUG=0 cargo test -p glaukopis-core --lib --no-run`, copy the program, and run it from `crates/core`, eight at a time, with `GLAUKOPIS_THROW=<turn>.<design>` and
`GLAUKOPIS_DICE=<more than the turn>`; `GLAUKOPIS_TELL="<design> <change>"` says what stands where, with `GLAUKOPIS_THINGS=1` each thing.

For the steps that come:

- (19) **Nothing in the window lays a box yet.** A change of the design by its path does: `pages/<design>/boxes/<name>` with `{"carries": {"element": "<id>"}, …}`, and `uses/all` with the designs of the pages in their order.
  A box that is drawn *on one page alone* is said of that page (`adjusted`, on a page), and there `page_with` leaves out what is said of a box that the design has not: that is to be let in, and what it names to be
  counted in `carried.rs` (`named`) before anything is read, with a stop in `rows.rs`.
- (19) A box says of all letters in it what it says: a size said of the box makes headings as small as the text. Where a whole article stands in a box, a style that is chosen for the box, or `lineScale` and `scale`, serves better.
- (19) When a picture of a text is dragged out of it, the box names it by the id of the figure (`{"figure": "<id>"}`), which every figure has. One in a cell, or beside something, cannot be named.
- (19) A box cannot be said to stand in the middle of the page; a mark on a title page needs it.
- (19) The sketches have no way to add a picture that is the design's own (`{"image": …}`) and not the text's: what is added there goes into the text.
- (19) *Add* for a picture of the design, and the words *Contains* for an element and a picture, are told by `carried` in `told.ts`.
- (20) `uses/all` says which pages come first and in what order: a page that is added, taken away or moved is a change of that list, and a design of its own for each page that is laid.
- (20) The number and the names at the head of a page are of the running text (`running.rs`): a page with nothing but boxes says the name of the document's last element before it.
- (21) The other of two texts (`pace`, `beside`) goes round what is in its way too, and is still tied as it was.
- A break of a page in an element that stands in a box does nothing; so do the notes' own box and the numbers of lines for what boxes carry.
- A picture in a text that arrives from elsewhere while the pages are shown is seen when something else changes, as before; a font and a picture of the design at once.
- LaTeX, the web and e-books have none of the pictures of a design, and Word and Writer those at the head and the foot alone. An anonymized document keeps them: anonymizing concerns text alone, since it cannot be known what an image holds (the owner, 2026-12-14).

## Step 19, things added, drawn and moved (2026-12-14)

Built: a box drawn on one page, kept as one adjustment that says all of it (`drawn`), and in the engine what it contains out of the text and begun in it,
on the page of its letter or where what it contains begins; in the window *Add* (a box, a line, a shape, a picture, drawn and taking hold of the edges of
what is there), a box moved and made larger, a picture dragged out of its text to a place of its own, how near text may come and the dashed line, what a
box contains with **Heading** and the style of its text, an element dragged onto the pages or out of the text, the boxes of a text numbered and their order
said by hand, and *All boxes of* an element. Record 0207. The step was begun on Fable and taken over on Opus at the owner's word; the main thread laid the
ground (`drawn-boxes.ts`, `snapping.ts`, the engine), four helpers made a part each (`src/lib/pages/adding/`, `moving/`, `boxes/`, `through/`).

**Looked at**: `e2e/drawn-boxes.mjs` (a poster of three elements), `pages-adding`, `pages-moving`, `pages-contains`, `pages-through`, and the pictures of each.
The dice throw boxes that are drawn: 200 long throws, none failed. **Found by trying**: a second box for a text that another had begun stood on no page;
a box that the document itself keeps was lost; an empty box over the text could not be clicked, nor a line of one point; the script's hook drew without a step
of undo.

For the steps that come:

- (20) A box drawn on a page that holds nothing but boxes goes with a letter in one of them, and so may move where that does: such a page is to have a design
  of its own, and what is drawn there is said in it.
- (20) The warning at a box that is full, with ways to mend it (sketch 22), and beside what is fixed and no longer fits (sketch 9).
- (20) `PagesMade.boxed` names what single elements and pictures stand in; a box for a part of every element is not told, so the list has no page for those.
- A box that is drawn on a page alone, said to hold elsewhere, is a box of the design from then on: that goes one way, and undo takes it back.
- *All boxes of* an element writes a box of the design at the document, as *Every page like this* does, and that is then the place shown first.
- A style made by **New style…** is offered among the styles of the box; the type's own styles are not, as some of those are no styles of a paragraph
  (`title-page`). (22) The owner, 2026-12-14: those of a type that a box can take are to be offered; `steps.md`, step 22, says it.
- A drawn box with no ground is seen only by the room the text leaves; a line is a box with a line at one side.
- A placed picture has the number of a figure, also without a caption, as the document numbers its figures.

## Step 20, pages laid one by one, designs of pages, and what is told of a page (2026-12-14)

Built: pages laid by hand, each with a place of its own in the list of designs of its pages and a design that is its own alone (`laying.rs`); a page added,
its boxes copied to a new page, taken away, moved, given another design for itself or for every page like it, and a design made of it, each worked out by
the core as changes of the design and written as one step of undo (`pages_lay`, `src/lib/pages/laying.ts`); what is drawn or said of such a page alone said
in its design; the view of all pages with the menu of a page and pages dragged (`src/lib/pages/all/`); the design of a page in its bar, the designs as small
pages, shown on the page while pointed at, and the boxes of a design chosen for another page waiting as dashed frames (`designs.rs`, `src/lib/pages/designs/`);
what was adjusted on a page, a box that is full, and what no longer fits, with ways to mend each (`on_pages.rs`, `src/lib/pages/told/`). Record 0208. The step
was built on Opus; the main thread laid the ground (the engine, the window's keeping) and made the magazine, three helpers made a part each.

**Looked at**: `e2e/magazine-by-hand.mjs` (two pages of a magazine facing each other, laid by hand: three texts beginning on them and going on on a later
page, a moon over the edges of two boxes with both texts round its outline, a small text between), `pages-all`, `pages-designs`, `pages-told`, and the
pictures of each. The dice throw a design of pages laid by hand (17), one of them empty, with the text going on after them.

**Found and mended**: a first page made as all the rest are could be taken away; a page that holds nothing but boxes said at its head the name of the last
element of the running text before it; the words of a full box were not said again after a way of mending it was tried and undone.

**Tried and taken back**: what a full box that names something has no room for is drawn past its foot over the running text, where sketch 22 has it stand
after all text. That was built (97e97b61) and taken back after the long dice: a part that a box carries came to stand twice, in its own box and with the rest
of the element after all text; and a page kept after a change said its box was full where the same page made anew did not. Where a box whose text stands at
its foot settles on too little round what is in its way, it is the second filling, without a limit, that finds all of it room: whoever builds it again keeps
that.

For the steps that come:

- What a full box has no room for, standing after the pages laid as sketch 22 has it, waits for a step: see *Tried and taken back* above.
- (21) The engine rarely leaves a heading alone at the foot: it ends a box early before one at the cost of some empty lines. So the warning of sketch 9 comes
  where a heading is first on its page, and *Move the heading too* is not offered there; whether a page keeps the rule without what was adjusted is not tried.
- (21) What no longer fits is looked for in the running text alone, not in the texts of boxes.
- (22) The names of the type's designs are shown by the words that there are (`adjust-design-*`), else as the name is.
- *Every page like this* on a page made by a writer's design means every page of that design; *Every page of “Two texts and a song”* may say it better.
- Pointing at a design makes the whole document again under a key of its own, once for each design while the panel is open.
- *Choose an element* opens what a box contains by pressing its button in the bar.
- A box drawn on a page that was not laid by hand goes with the first letter of its page (0207): where that letter comes back to the page before, the box
  goes with it.
- The remark in the bar names a drawn box by the name the program gave it.
- What is not placed yet is named by the tree: an element with something in a box under it is passed over, and those under it are named.

## Step 21, texts that are tied (2026-12-14)

Built: a tie as two halves, one in each element, at a word or of two elements all through (`ties.rs`, record 0209); the pages seen together made again
until the text that is ahead of a place tied to another ends before it there and waits, whichever it is, of one page or of two that face each
other; two elements in step by their inline numbers, paragraph by paragraph, or evenly between the ties, and what each way finds told before
(`Flow::found`, the call `pages_in_step`); where a page ends said at a line (`pageEnds`); in the window *Tie* in the bar of a word, the tie shown,
taken, said to hold on one page or two and let go (`src/lib/pages/ties/`), *The page ends here* in the bar of a line (`ending/`), *In step with* in
the bar of a box (`in-step/`), and both in the list of what was adjusted on a page. The running text kept in pace by itself with one other is
gone, and with it the box for the other of two texts written side by side, which now always stand in one box, and the setting *Keeps pace with the
text*. The step was built on Opus; the main thread laid the ground and made the engine, two helpers made the window, a part each.

**Looked at**: test page 2 made anew of two elements, each in a box of its own on pages that face each other after a title page, tied by their
inline numbers and at a word by hand (`two-texts.json`); spread after spread the Greek faces the English, and the one that runs ahead ends early.
`ties_tests.rs` holds ties by hand, by numbers, by paragraphs, evenly, of one page, four texts two over each other on facing pages held in step by
numbers, and a page ended at a line with what is tied following it. The dice throw ties of both kinds and pages that end at a line.
`e2e/pages-tied.mjs` and `e2e/pages-in-step.mjs` in the program.

To see why a tie waits: `GLAUKOPIS_TELL_TIES=1` says, for each opening, where each text was told to end and which texts are there.

For the steps that come:

- A tie holds only where the other text has a box on the pages seen together, or stands there: on a first page that faces none, with a box for one
  text alone, it is let be. A document whose texts are tied begins best with a page that holds neither, as test page 2 does.
- A text told to end early that has no box on a later page stands after all text, as what has no room does: not tried.
- What stands in a note or a cell is not looked at for ties; a tie at a word of the other of two texts written side by side is a tie of the text
  they stand in together.
- *Evenly* lets the one that is ahead be one and a half of its longest lines further on before it waits (`AHEAD`); less makes the two wait for
  each other line by line.
- A box of words, as `{title}`, on a page that holds nothing else prints nothing (found making test page 2): its title page is empty.
- The count of the whole document in the list of what was adjusted does not count two texts in step.
- In the pictures of `pages-in-step`, the text of a box laid with no room at its sides runs past its right edge: of the design or of the engine,
  not looked into.
- A class named `found` takes the look of a word found by a search (`src/app.css`).
- Ties that do not agree, two places of one text tied to one of another too far apart to share an opening, cannot all hold: the
  texts wait for each other until nothing comes further, and one tie is let be. Nothing tells the writer so yet.
- (from 20, not done here) A heading is rarely left alone at the foot; whether a page keeps that rule without what was adjusted is not tried;
  what no longer fits is looked for in the running text alone.

## Step 22, choosing a type, and a type of one's own (2026-12-15)

Built: every type shown as one page of the document's own text, the one taken made first, with the few choices a type names at the right
and *Use this* (`src/lib/pages/choosing/`, opened by *See them on the pages* in *Document type* and *Document types* in the menu of the size);
`choices` in the files of the novel, the textbook, the article and the manuscript, laid over by `Templates::design_with` and told again by
`chosen_in`; a type of one's own kept whole in `types/` of the data folder (`Templates::with_own`, `save_own`, `delete_own`), saved from a
document with its own kinds and fonts (`Design::for_type`, `src/lib/document/own-types.ts`), renamed and deleted in its menu
(`own-type-menu.ts`); a type as a file, `.glaukopis-type`, written and taken in with its fonts, pictures and own reference style
(`templates/file.rs`, sharing the means of a project's file in `projectfile.rs`; `src/lib/document/type-file.ts`), and the map `types` of the
home, so that one's own types are on every computer (`Area::Types` tells the windows); the paragraph styles of a type offered for a box's text
under *Of the type* (`Design::text_styles`, `styles` of what a design shows). Record 0210. On Opus: the main thread laid the ground and made the
styles of a box; three helpers made choosing, a type of one's own, and the file and the computers.

**Looked at**: the types as pages of a novel of four chapters with a title block, the textbook taken on A4 with its title at the top; each
type with other options; a journal's type made of the manuscript in the window alone (Liberation Sans, numbered lines) and given to a second
document; the menu of one's own type; a box in a textbook document given *Standfirst* of the type. Scripts: `choosing-a-type` (and its modes
`long`, some 190 000 words: 1 to 3 s a type, all nineteen in 31 s; and `options`), `type-of-ones-own`, `type-as-a-file` (two programs, the
second without the font), `pages-type-styles`.

For the steps that come:

- The types shown are not made again when the text is written in while they are open.
- The title at the top of pages is not seen on the page that stands for a type where that is a chapter's first page.
- A style of a type that the words of the pages do not name is listed by its name in the file (`attribution-after-epigraph`, `cell`).
- The dialog that brings in a document of its own from a file chooses a type from a list, as before, and not on the pages.
- A reference style that comes alone from another computer does not tell the windows.
- A font taken in from the computer keeps its path there in the library's record (`origin`), which goes with the library to the other
  computers: of a kind with the fault of file paths noted on `main`.
- The text of a box laid with no room inside its edges touches them (seen again in `pages-type-styles`).

## Step 23, the types of books and of what is handed in (2026-12-15)

Built: pages of their own and choices for *Non-fiction* (a new type), the *Academic book*, *Poems*, the *Play*, the *Screenplay*, the
*Paper*, the *Thesis*, the *Report* and the *Letter* (`resources/templates/`), each with a test that makes a whole document of its kind in
English and Norwegian (`pages/types_books_tests.rs`, `types_stage_tests.rs` with its texts in `pages/tried/stage/`, `types_handed_tests.rs`);
the collection of stories on the novel; front matter numbered by itself (`uses.all.front`, `Pages::front` in `carried.rs`, `running.rs`;
*Pages before the text* in the panel), and in Word, Writer and LaTeX (`Told::front`, `form::Page::front`, `PageBegins::text`); a title page
about an element none of the document's, without its title under a printed name, its lines taking `-after-` styles and signs (`made.rs`); the
notes at the end in the contents and with pages by `uses.notes` (`ends.rs`, `Reader::ends`); a null in `uses` letting go of pages
(`design.rs`); the part *Recipient* and the fields `{date}`, `{place}`, `{affiliation}`, `{email}`; a word of the map never over a printed
thing (`map.rs`). All types with pages of their own are among what the dice throw (`TYPES` in `book_tests.rs`). Record 0211. On Opus: the
main thread made the engine's parts and took in four helpers: books, what is spoken, what is handed in, and the other files' front matter.

**Looked at**: every page of each type in both languages, and of each option, by the helpers; the main thread looked again at the poems, the
play in Norwegian, the screenplay, the letter, the paper and the thesis. What looking found and mended: a title block under a chapter took
the title page's pages and printed the title again; the notes at the end had no place in the contents and no pages to open with; the
notes' title took the size of `heading-1`; a byline could not look otherwise than the book's title page; an option could not take an
element's pages away. Script: `choosing-a-type` sees every type with pages of its own otherwise than the plain document, and with
`options` takes every type that names choices with others.

For the steps that come:

- (owner) A byline under a chapter whose own text is written in the chapter itself stands after that text: the chapter's text must be in
  an element after the title block. Whether a title block about an element should stand before its text is the owner's to say.
- A screenplay has no *(MORE)* and *(CONT'D)* where a speech goes on over a page: words that the engine puts where a paragraph breaks.
- Writer's contents gives the front's page numbers in ordinary figures.
- A poem without a title is not in the contents, and gets no room before it where poems run on. A stanza ending at a page's foot cannot be
  told from one going on.
- The words of a box cannot leave out what stands between an empty field and the next; a words box has one look for all its lines.
- An entry of a contents cannot name a chapter's authors; the running head over the notes at the end says *Notes*, not the pages they are to.
- `over_notes` gives the notes' title the depth styles: a design that bases `notes-title` on a chapter's style gets its size twice.
- Two parts with the same element id break `maps_are_right` (`whole_tests::part` uses the kind as the id).
- The long dice are thrown after step 24, at the end of stage D, with the fourteen types among them.

## Step 24, the types that are laid page by page (2026-12-15)

Built: the folds and the spine in the engine (`sheet.rs`: `panels`, `fold`, a box's `panel`, `PageDesign::panel`, `folds`,
`margins_across`; `design.rs`: `Spine`, its `width` and `leaf`; `Page::folds` and `PageOf::folds` to the window, in the stamp); a box
turned a quarter in the room said for it (`BoxDesign::place`, `is_quarter`); what reaches past the spine drawn on the facing page under
its own (`Running::facing`, `Facing`, `drawing.rs`, the stamp in `told.rs`); running text made smaller where it is to end (`made_smaller`
in `filling.rs`, `Into::pictures`, by the helper Covers); the window's field for panels, the spine's settings, a box's panel and the
folds drawn (`src/lib/pages/fields/PanelsField.svelte`, `Folds.svelte`, `e2e/pages-folds.mjs`); and the picture book, the magazine, the
presentation, the poster, the leaflet and the book cover (`resources/templates/`, the tests `types_pictures_tests.rs`,
`types_sheets_tests.rs`, `types_covers_tests.rs`; the poster and the leaflet written by `scripts/templates/`). Test pages 8 (the leaflet),
9 (the cover) and 10 (the presentation) are those tests. The dice throw a folded design with a cover, slides whose text is made smaller,
and the six types (`with_boxes` 18 and 19, `TYPES`). Record 0212. On Opus: the main thread laid the ground and made the engine, four
helpers made the window and the three pairs of types.

**Looked at**: every page of each type in both languages and with its choices, by the helpers; the main thread looked again at the
leaflet, the poster, the cover and a chosen cover, the dark presentation, the picture book's spreads and the magazine. What looking found
and mended: what reached over from the facing page hid the page's own words; a box in a panel narrower than its margins stood in the next
panel; a cover inherited the boxes of the text pages into its spine.

For the steps that come:

- A text that goes on from a wide box into a narrower one on the same page can stand past the narrower one with a table set for the
  wider; the dice of the folded design were given boxes of one width (`with_boxes` 18). To be looked into.
- The words of a box take no `textStyle` of their own; the running text's box takes neither `style` nor a height that follows from what is
  in it (the picture book's band of words is of a fixed height, and stands where there are no words).
- What lies across a spread is taken only on the page it was placed on; the map of the other page has nothing of it.
- The small pages of *All pages* show no folds. Marks for folding and cutting in a PDF for print are step 26.
- A leaflet's or a poster's numbers are in `scripts/templates/make_*.py`: change the script and run it, not the JSON.
- No illustrator among the contributors. Text round a round picture breaks into narrow pieces beside it.
- The owner answered (2026-12-15): a cover has no frame for a bar code or place for a publisher's mark, which are boxes added with **Add**;
  its spine reads from the top whatever the language, from the foot being a choice.
- The long dice of the end of stage D are thrown by GitHub (`dice.yml`, made in this step on the owner's word that the time on tests be
  cut where the end is not the worse for it), on the push that brought it; the step is done when that run has passed.

## Step 25, print: inks (2026-12-15)

Built: a PDF for a printing press by its profile, with nothing in it but inks (`pages/pdf/press.rs`: `Press`, `Pressed`, `Profile`;
`pdf::for_press`; the child asked by `Ask::Pdf(Option<Pressed>)`, the command `pages_pdf` with a press). The thirteen profiles of presses
of colord, under CC0, in `resources/press/` (the owner's choice). How an ink is said (`colour.rs`): `ink(name, look[, amount%])`,
`over(…)`, `out(…)`, carried through Typst's frames as spot colours, `printed_as` reading them back. Colours of a screen made inks with
black point compensation, pictures by their own profiles, a CMYK JPEG kept byte for byte, shadings with stops put between (`press.rs`,
`pictures.rs`, `paints.rs`, by the helper Pictures); black and greys as black ink alone, special inks written as separations with one
look for a name, a shading of one special ink, and the field of a colour (`press.rs`, `paints.rs`, `colour.rs`,
`src/lib/pages/fields/ColourField.svelte`, `colours.ts`, by the helper Special); printing over in krilla (`Surface::set_overprint`), and
krilla turning every colour of a screen that comes to it into inks through `krilla::inks::Inks` (`crates/krilla/`, its README lists every
change), with what is printed over in the pages (`drawn.rs`, `paints::printed_over`), by the helper Over. The test it is done by:
`pages::pdf::inks_tests::a_page_for_a_press_has_nothing_but_inks`, which reads every colour of the file (`found`). Record 0213. On Opus:
the main thread laid the ground and put the parts together, three helpers made the parts.

**Looked at**: the page for a press beside the one for a screen, by each helper and by the main thread (drawn by Poppler): nothing dark,
turned or lost; a special ink and its tints as they look.

For the steps that come:

- Inks are written as they are (`DeviceCMYK`), so that `OPM` 1 holds for what is printed over; the press's profile is not in the file.
  Step 26 says it of the whole file (the output intent of PDF/X), from `Press::profile`.
- How a profile of the writer's own is added and carried is step 26's, where a file for print is asked for; `Profile::Own` takes a file.
- A picture in inks is written as compressed dots: a page of photographs is several times larger than for a screen (3.1 MB of JPEGs came
  to 27 MB). Nothing in `Cargo.lock` writes a CMYK JPEG; `jpeg-encoder` could, which is a new dependency and asked of the owner first.
- A profile of the writer's own may have a perceptual way for photographs; all is made relative colorimetric with black point
  compensation, as the thirteen have one way only.
- What a drawing draws into a mask is made inks too; a shading whose stops mix spaces makes krilla panic, which `colour::ground` never
  gives; the window can show a special ink in two looks where a design gives its name two.
- **Each helper builds in a target of its own.** A shared `CARGO_TARGET_DIR` mixes the helpers' code: Cargo names `crates/core` and
  `crates/krilla` by their place in the tree, the same in every worktree, so what another built after one's last edit counts as fresh.

## Step 26, print: the standard, the marks, and where it is asked for (2026-12-15)

Built: a PDF is asked for as made for a screen, a press or an archive (`pages::pdf::Made`, `pdf::asked`; the child's
`Ask::Pdf(Made)`, the command `pages_pdf`). A file for a press is PDF/X-4 (`pdf/standard.rs`, and in the copy of krilla
`configure/pdfx.rs`, the output intent and the keys of the version, listed in its README), one for an archive PDF/A-2b, saying in
words of its own what such a file cannot have. Every page of a file for a press stands on its sheet with a `TrimBox`, a `BleedBox`
where it is printed past its edge, and marks for cutting and folding where they are asked (`pdf/marks.rs`), in the colour that
prints in every ink. What the pages lack for a press (`lacks.rs`: a picture under 200 dots to an inch, what reaches an edge and
is not printed past it), asked by `pages_lacks`. In the window, the dialog of the export (`print/PdfFor.svelte`, `made.ts`,
`for-print.svelte.ts`): what a PDF is for, the press, a profile of one's own (`library/profiles.rs`, `press_profile_take_in`,
the project's map `profiles`, carried as the fonts are), the marks, and what is lacking, each line leading to its place
(`going.svelte.ts`, `showPagePart`); what is chosen kept in `DocumentSettings.print`. Record 0214. On Opus: the main thread laid
the ground, put the parts together and mended what was found; four helpers, Standard, Marks, Lacks and Window, made the parts.
The network went down twice while they worked; each was taken up where it stopped.

**Looked at**: the pages of every type laid page by page, for a press with marks, drawn whole with what is past the cut (Marks);
the files for a screen, a press and an archive side by side, emoji and drawings among the letters (Standard); the pages of each
test of what is lacking beside what was said (Lacks); the dialog in English and Norwegian, and a line of what is lacking taken to
its page, by `e2e/export-for-print.mjs` (18 checks), `e2e/export.mjs` and `e2e/languages.mjs`.

**Mended when put together**: a picture that a design holds of its own was said without a name (the core now says which file it
is, and the window names it from the library); a ground to the edges of every page of a book was said twice, for the pages at the
left and at the right (the edge away from the spine is said as the outer side); a special ink named `All` or `None` would have
been the colour of every plate or of none.

For the steps that come:

- (28) **A printer or someone with Acrobat checks a file** for a press and one for an archive, after the plan (the owner,
  2026-12-15). Record 0214, *Consequences*, lists what only that can tell.
- A caption that begins at the edge of a picture printed past the edge of the page begins past where it is cut (the magazine's
  picture page, in Marks' test): words in a box that reaches past the edge should begin no further out than the cut. Letters are
  not said among what is lacking.
- A profile is not in what the library's view says a project uses (`fonts` of a project's info has the fonts alone), and
  `model/portable.ts` does not bring a profile with an element copied with its document's settings.
- A page with marks has what it draws cut at what is printed past its edge: a picture across a spread is cut there.
- Gibbon (`trial/text/`) is not in git; the test of how fast the lacks are found is passed over where it is not there.

## Step 26a, print: a booklet on one's own printer (2026-12-15)

Built: the pages as they are made laid two to a sheet on both sides, in the order of sheets folded once one inside the other
(`pages/booklet.rs`: `impose`, `Book::imposed`; a side of a sheet one frame, `booklet::side`, drawn for the window by `booklet::svg` and
into the PDF by `pdf.rs`'s `sheets`, `Made::Booklet`). Each page against the fold, halfway down; those larger than half the sheet made
smaller alike, which is told (`Told`); empty pages at the end; the inner pages moved towards the fold, as a choice, by the paper's weight
(a tenth of a millimetre at 80 g/m²) or its thickness. The child is asked `Ask::Booklet` and `Ask::Sides`, the commands `pages_booklet`
and `pages_booklet_drawn`. In the window (`print/booklet.ts`, `BookletAsk.svelte`, `BookletDialog.svelte`, `booklet.svelte.ts`):
*Print as a booklet…* beside Print… in More, on both sides or the fronts and then the backs; *A booklet* among what an exported PDF is
made for (`PdfFor.svelte`); the paper and the moving kept with the document (`DocumentSettings.print.booklet`). Record 0215. On Opus: the
main thread made the engine and the ground; one helper, Window, made the window, the guide and `e2e/booklet.mjs`.

**Looked at**: a booklet of nine pages on three sheets, its pages grey and moved by paper as thick as card, drawn by the test
`a_booklet_to_be_looked_at` (`GLAUKOPIS_PAGES`); the dialogs in English and Norwegian, the step between fronts and backs, and the sheets
printed and exported by `e2e/booklet.mjs` (32 checks: which pages stand on each half of every side, read in the exported file; the printed
sides held to the exported ones by how they look, since the window's printing draws letters as shapes; the moving at 160 g/m² measured at
0.57 pt a sheet; A4 pages at 71 %). `print`, `export-for-print` and `languages` pass as they did.

For the steps that come:

- (the owner) **A booklet printed and folded** on the owner's own printer, on both sides and on one. Whether the backs come out the right
  way up and in the right order on a printer that prints on one side depends on how it takes a pile; the backs are printed in the order of
  the sheets, and the guide says to try one sheet first. Where the owner's printer needs another order, that is a choice to add.
- Whether the printer prints on both sides is remembered while the program runs, not kept: it is the computer's printer's.
- The long dice of the end of stage E are thrown by GitHub on the push of this step.

## Step 27, keep the pages (2026-12-15)

Built: a paragraph asked for so many lines more or fewer (`moreLines` of `Look`, `more` of `Want`): the lines are chosen as before, but kept
apart by how many there are, its letters may give up to 1.2 % besides its spaces, and it is as it would be where a line comes to be
further from its best than it may be and than any of its own (`lines.rs`, `choose` and `chosen`). The pages kept (`keeping.rs`): the
window remembers the first letter of each page as an adjustment `on: 'kept'` with the page's number (`Read::kept`); a page that does not end
where the page after its number began then is made again by `Maker::kept`, which `Maker::page` calls after what is said of single pages,
with paragraphs given a line through `Flow::given`, which `Flow::lines_in` asks where a paragraph begins; what it aimed at and gave is
`Page::aimed` and `Page::given`, and a page made before is kept after a change only where it would aim at the same (`Book::follow`). A
division that would end with a line or two alone has the page before aimed at its end (`end_alone`). The window is told `begins`, `given`
and `moved` of each page (`told.rs`). In the window (`pages/keeping/`): *Keep the pages* in the bar, *Since the pages were kept* beside the
pages with the paragraphs shaded, the setting in everything about a paragraph, `kept` left out of what was adjusted by hand and of what is
carried (`portable.ts`). Record 0216. On Opus: the main thread made the engine and the ground; one helper made the window, the guide and
`e2e/keeping-the-pages.mjs`.

**Looked at**: sketch 13 made by `a_sentence_put_in_is_made_up_for_on_its_page` (`GLAUKOPIS_PAGES`): a sentence put into the first
paragraph of a page takes a line more, the long paragraph under it comes to a line fewer, one word divided, and the pages after it are as they
were; and the card, the shading and the place led to in the script's pictures.

- **A sentence of 80 letters often takes two lines**, and lines that may not stand alone at the head or foot keep the end of a page where it
  was for one line given: a paragraph's line is kept where it came to one, and the next is tried, before the page is let be. A test that
  wanted each line to move the end of the page found nothing to keep.
- **A kept page aims at where the page of the number after it began**, not at the first place kept after where it begins: a page that
  begins a line early otherwise aims at its own beginning.
- **Letting the pages go changes no text**, so that no page was made again after it until `follow` was told that what is kept had changed;
  found by the helper's script.
- At a column 220 points wide few paragraphs can give a line within what their spaces may do; at 310, as a book, most changes are made up
  for. The trial's measuring is the test `a_sentence_put_in_changes_fewer_pages_where_they_are_kept` (`GLAUKOPIS_CHANGES` for more).

For the steps that come:

- What was written since the pages were kept is not told, only what was given (sketch 12 says that a sentence was added): the core would
  have to keep what each page held.
- A page with nothing but notes is not mended (`progress.md`, step 4).
- The other languages get the new words in a round.


## Step 27a, copying text, and words selected on the pages (2026-12-15)

**Built**: what is copied of a text is the words as they are seen, and no longer Org (`seenText` in `editor/clipboard.ts`): a line break
a new line, a blank line between paragraphs and none between points of a list, lines of code, or a character, a parenthetical and a speech;
no signs for marks; citations as shown; a note's words in brackets; points with •, numbers or ☐/☑, set in four spaces a step; a row of a
table a line with tabs. The HTML (`copiedHtml`) has nested `ul`/`ol` and `blockquote`, every paragraph keeping its attributes, so that
ProseMirror reads it back as it was; `copiedOf` gives both and the mark of an editor's own copy, for the pages. On the pages
(`pages/selecting/`): a drag that does not begin at something taken selects words through lines, columns and pages, in the order of the
document within one stream (the running text with its boxes; the notes; a head or a number on its own page); the slice is made from the
element texts by the places of the words, so a word divided at a line's or a page's end is whole; what the program makes is copied by
the words the core tells (`LookTold.printed`, with the numbers of pages a contents shows: `words` keeps its noughts, since an adjustment
is known again by them). Addenda to records 0041 and 0090. On Opus: the main thread made the copy of the text; one helper made the
selection on the pages.

**Looked at**: `e2e/copied-as-seen.mjs` (a break, italics, a citation, a note, a list within a list, a table, a quotation, copied by
Ctrl+C through the system's clipboard, the HTML read by Pandoc as a bullet list holding an ordered list, a table and a block quote, and
pasted into another element as it was) and `e2e/pages-selecting.mjs` (over two pages, a word divided at a line and one at a page whole,
pasted back with its italics), with their pictures; `org`, `copying` and `paste` changed to the copy as it is seen.

- **ProseMirror's own reading of a paste** finds the mark `data-pm-slice` anywhere in what is pasted, and passes over `ul`, `li` and
  `blockquote`, which the schema has no rule for: so wrapping the paragraphs costs nothing when pasted back. The test pastes through
  `EditorView.pasteHTML`.
- **No word is divided between two pages by the designs that come with Glaukopis** (`hyphenLast` is off); the script turns it on.

For the steps that come:

- Shift and a click do not make a selection on the pages longer.
- The other languages get the new words in a round (there were none in this step).


## Step 27b, boxes as the owner wants them (2026-12-16)

**Built** (record 0217): nothing is printed beyond a box. In `filling.rs` a box that is full keeps what it was filled with in its own
room, the rest is dropped, and `PageBox.left` counts it by setting all of it once more with any height, the difference of the two; what
stands past the foot all the same, as a picture higher than the box first in it, is cut whole (`cut`), with what is in the cells of a
table cut so. Running text made as small as it may be (`made_smaller`) is drawn as it was set in its room and goes on in the state of all
of it set. A box that was drawn for something knows whether another is still to come (`drawn_later`, worked out on each page from the
pins not yet passed, less those on the page), and else is the last. `Page::shows_no_words` is the page left empty alone: not the first,
none drawn on it, not laid by hand. A box that is drawn goes with the middle letter of its page's text (`letterOf` in `drawn-boxes.ts`,
and the dice of the book draw so too). Three helpers on Opus: the borders of all boxes and a box dragged to another page (`borders/`,
`moving/across.ts`, `PageMap.empty`); said before printing or exporting (`print/short.ts`, `ShortDialog.svelte`); and the edge of the
page (`pad_on` in `sheet.rs`, `Lacking::Words` in `lacks.rs`, `PageMap.facing` and `facingAt` in `under.ts`). The main thread measured
what is cut from a box's own edge so that a picture reaching it is kept, and had a click on the words of a box that the running text
goes round take those words (`rightUnder`).

- **The checks that every letter stands somewhere** (`nothing_is_lost`, `maps_are_right`) let pass what a box says it left out, by
  `may_be_left_out` of `page_tests.rs`: all that the box carries, also a part that several elements are, what is under it, and of the
  running text all that its page was to hold. `nothing_past_a_box` holds the boxes that carry something, and the running text where it
  left something out.
- **The running text may still stand past the foot of its own box** where nothing else can hold it, as a picture higher than any page,
  or a line where the foot was adjusted: lines, margins and what is too wide are step 27d.
- In the dice of boxes the sixteenth design has an element and all under it in one box of the first page, which now leaves out what has
  no room: no heading is run into its text there any more, and the dice do not ask it of that design.
- **The long dice of 27e's push** found a row of a table divided at the foot of a page, going on where what is said of a part
  gives the pages two columns: the rest kept its width and stood over the next column. Now such a row begins again whole in the
  column (`strips_in` of `down.rs`), its first lines on both pages; the checks let a cell stand twice so (addendum to 0217).
- `only_the_bibliographies_that_have_changed_are_asked_for_again` of `made_tests.rs` failed once among all the tests of the pages
  and passes alone: what is asked of Pandoc again seems shared with a test that runs beside it.

## Step 27c, labels of images, tables and formulas (2026-12-16)

Built: `label` of `Block::Figure`, `Table` and `Block::Equation` in place of `numbered` (nothing as said for all, `""` none, else
`figure`, `table`, `equation` or a name of one's own); `labels` of the design (`labels/figure`, `labels/table`, `labels/equation`, empty
in every type) for what says none; `count` in `reading.rs` counts each label by itself, by the sign of its style, a label of one's own
by the style of what it is on with its word in place of `@figure` (`Sign::read_as`); `Written::label`, told to the window and to every
file; the lists of figures and of tables list what has that label (`list_of` in `made.rs`); `numbered` gone from the caption and formula
styles of every type. One of several images beside each other asked wider or narrower on the pages (`OwnWidth`, `shares` in `figure.rs`), and in the text
the same, on the owner's word that day (`figures/row.ts`, a row laid out by flex in `placing.css` with each image's `--share`).
In the window: `LabelChoice` in the panel of an image and of a table and in the table's menu, the formula's own choice, the dial `label`
on the pages with **All images**, **All tables**, **All formulas**, the document's group *Labels*; `numbered` written before is read and
never written. Word counts each label by `SEQ <name>`, Writer by `text:sequence`, beginning anew where the pages do; LaTeX a float of its
own for a label of one's own; a caption brought in has the label of the word before its number or of Word's and Writer's field, and
nothing said where there was none. Record 0218. On Opus: the main thread made the model and the counting; three helpers made the window,
the other files with what is brought in, and the widths.

**Looked at**: `e2e/labels.mjs` (images without a label, with Figure and with Map, a table, a formula, words that point, the same in the
text and in the PDF of the pages, then All images and one without), `e2e/pages-beside.mjs` (the middle of three made wider), and the
scripts of figures, tables, words that point and languages, with their pictures.

- **What stands before a caption is drawn by the engine** and is in no map the scripts read: a script reads labels on the pages in the
  PDF (`pdftotext`).
- **The scripts of tables and of words that point** chose the thesis because it numbered; it counts by chapter, which they did not
  expect. They give labels themselves now and use the plain document.
- **A field's number is dropped by Pandoc** when a Word document is read: the label of a caption counted by Word comes from the field.
- **What is brought in without a label has nothing said of it**, so that All images reaches it; found by the script.

For the steps that come:

- The dial of the form of a caption's number still offers *None*, which now gives an empty sign where a label has one.
- What LibreOffice makes of a sequence that begins anew at a number is as its format says, and not tried in LibreOffice.
- The other languages get the new words in a round.
- **GitHub's long dice** found three faults of the step where the parts met (a box whose rest goes on in another was cut at its foot,
  so that a word between the two was lost; a caption kept off the edge stood outside its box; a picture put off on a page made smaller
  was not let pass by the check), and one left by step 27, which had failed in every run of the dice since: where the last tie of a
  document is let go, every page is made again, since where pages end is kept only where there are none (addendum to record 0216).

## Step 27e, the authors of a chapter, contents and registers, the screenplay (2026-12-16)

Built: the authors of an element stand where its part or division puts them, `parts/<name>/authors` (`under`, `over`, `nowhere`), in
the style `parts/<name>/byline` or `byline`; the window sends of each section the authors of its own Document properties alone
(`authors` of a section, `authorsOf` in `document.ts`), and a title block about an element prints its own contributors alone; the line is
a paragraph the program makes (`made.rs`, `authors`), skipped where a title block about the element stands under it, passed over by what
comes after it (`before` in `reading.rs`), told to the other files as `Told::authors` and written there by `pandoc.rs` (`byline`). The
academic book, those on it and the magazine put them under the name. A contents lists `names`, `words` or `both`, in the order of the
document or of the alphabet (`icu_collator`), of all so deep or of one part or division (`contents/lists`, `order`, `of`), each contents
by what is said within it; a document may have more than one (`one` off for `contents` in both catalogues); Word and Writer write out
what their own field cannot make. A style says where it is parted (`partedAt`), that it stays with the one before (`withBefore`), and
words under and over a break between pages (`breakUnder`, `breakOver`, `breakStyle`): the screenplay's *(MORE)* and *(CONT'D)*, read in
the Academy's format guide. Record 0220. On Opus: the main thread made the authors; two helpers made the contents and the screenplay.

**Looked at**: the academic book in Norwegian (chapters by other hands, one by a title block the writer put there, alike), the book of
songs with a register of titles and one of first lines (æ, ø and å last), the screenplay in both languages where a speech goes on over a
page, the Word file of a chapter's authors; `e2e/pages-authors.mjs`.

- **The helpers built no test program**, by the owner's word of that day; the main thread ran the step's tests and found seven faults:
  two of the tests' own, a second contents dropped by Word and Writer (the catalogue said one), and a page kept after a change whose words
  at a break still named the paragraph by its old number (`Moved::page` in `book.rs`), which the dice found.
- **roxmltree's siblings begin with the node itself**: a test that looks before or after a paragraph skips it first.
- **`capped.sh` begins a unit by the memory really free** (the owner, that day): the caps of those running are not added up.

For the steps that come:

- A full stop after an abbreviation is taken for the end of a sentence where a speech may be parted.
- No source was found for the Norwegian *(MER)*; the owner is asked.
- The other languages get the new words in a round.

## Step 27f, less memory, and two things that follow what is moved (2026-12-16)

Built: a glyph kept in 24 bytes (`KeptGlyph` of `letters.rs`), Typst's made of it when a line is drawn; the lists of a measured text
fitted once it is made (`Shaped::fit`). The profiles of presses a project carries said with what the list knows of it (`profiles` of `ProjectInfo`
and of the facts the synchronization carries), shown and warned of in the library (`profileIn` of `files/store.svelte.ts`), and carried
with elements copied whose export names one (`profilesNamed` of `portable.ts`). What was said on the pages of a table, an image or a
formula following it where it is moved (`project/things-moved.ts`, `project/model/things-said.ts`; `ids` of `editor/plugins.ts` keeps the
id with the one that was there before). Record 0221. On Opus: the main thread made the memory less; two helpers made the profiles and
what follows a table, after steps 27b to 27e were done, with no other session building beside it.

- **Measured first** (`pages/memory_tests.rs`, the trial's history of 588 pages, run alone): the heap held 369 MB, of which the letters
  326 (glyphs 139, clusters 87, sums 61, ends 25), the pages 5 and the document read 7; the process 594 MB, since the threads that
  measure the letters left what they let go of with it, which `malloc_trim` gave back. After: the heap 232 MB, glyphs 36. In the
  running application (`e2e/pages.mjs long`, 491 pages) the child held 519 MB (440 its own), and holds 407 (320).
- **Giving memory back by hand gained 3 MB in the running child**, after a book was made and after a quiet second alike, where it
  gained 150 in the test: both were built and measured, and taken out again.
- **As quick as before**, in the same build alone: a word put in followed in 9.8 and 9.9 ms, every page drawn in 2.68 and 2.65 s, every
  page mapped in 5.06 and 5.07 s; on the window's pages, a word written is there 640 to 745 ms after the last letter, as before.
- **The heap is counted by glibc's `mallinfo2`**, and means something only for a test that runs alone in its process: beside others,
  what they let go of is counted too.
- **A drag in the editor and a cut make a new thing in the shared document**, which a relative position does not follow; what is
  said of a thing is followed by its id, which goes with it through a drag and the clipboard.

- **GitHub's long dice found three faults after steps 27b to 27e**: a note whose one line begins on the line of the note before, and
  is too full for its room, was chosen to press what stands before it there and pressed nothing, so that it stood past its box (older,
  of the run-in notes; found by step 27d's check that every letter stands within its room, in the third turn, which no step's own run
  threw); and two checks asked what cannot be: a formula made smaller to its room is as wide as the room by rounding, and a document of
  one page has it made again for nearly every change.
- **The dice of the boxes then found two checks narrower than the engine**: a row of a table divided at the foot of a column begins again
  whole in a narrower one (step 27b), which may be the next box of the same page and not only the next page; and of a table turned a
  quarter whose part has no room across the page, the cells stand past it, as nothing upright is held to the foot. Which throw failed is
  the one after the last whose counts a failed run printed. Throws on this computer and on GitHub came out alike, optimized or not, with
  either Pandoc and without the computer's fonts.

For the steps that come:

- What is left of the letters is mostly their clusters (40 bytes) and sums (40 bytes) each: a narrower form of both would gain some
  25 MB of the book of 588 pages, and touches every place that reads where a cluster is.
- Joining elements, *Delete, keep the text* and a part put before a text do not take what was said on the pages within the text they
  move (`project/model/changing/texts.ts`).
- A thing dragged between two editors is a copy, and takes nothing.
- The other languages get the new words in a round.

## Step 28, the change-over (2026-12-16)

Built: the guide read whole and put in the order a writer meets things (the pages, what is printed, parts, the type,
Document properties and printing after the text), nothing of the old typesetting left in it, and the Bokmål of the words
added on the branch made plainer; what a document of an earlier version keeps; every script run against the Arch package
0.3.3-8, and what it found mended; the pages in a window of their own following another document again; the library
selecting a reference added a moment before. On Opus: three helpers (the guide, the conversion, the window), the main
thread the package, the scripts and what they found.

- **Documents written before**: only their texts matter (the owner, the same day). The editor's schema is as it was, and
  sheets of rich text become ordinary text; an Org copy's words set by a sheet are read. A conversion of types and looks
  was built (a writer's own type given the nearest that comes with Glaukopis, its reference style kept) and taken out on
  that word; it is in the history (8b9e52be to c433be2c) should it be wanted.
- **Every script against the package** (188): 181 passed at once. One failed beside others and passes alone (`cut`);
  four asked what the branch had changed (`bars`, `todo`, `whole-document`, `what-it-has`) and were brought up to it;
  two were faults of the program (`pdf-smaller`, `pages-window`), mended: the library gave up on an entry
  it did not hold yet, and the pages' view read its project afresh, which the window of the pages lets go of before the
  view is gone, so that an error stopped Svelte and the old view stayed.
- **Scripts beside each other**: each has its own display, port and data folder, so three runs side by side took the
  rest of them from some six hours to under two; a run of scripts against the package peaks under 1.2 GB, at most 2.6.
  The screen cut's frame failed only beside others.
- **Caps on the first computer**: some 15 to 16 GB is free with nothing else running, and a unit begins only where its
  cap and 2 GB more are; 12 GB with one or two compilers (CLAUDE.md).

For the steps that come:

- `e2e/help.mjs` asks for a chapter *Snippets* of the guide, which is gone; Help is off.
- Step 28a, one's own designs and types between two computers and with someone a document is shared with, waits for the
  owner. The installers for Windows and macOS only when the owner asks.

## Step 28b, what the owner said of the list the second time (2026-12-16)

Built whole, as record 0222 says, on Opus: the main thread how a kind looks, said in one place; three helpers what is lost
or let be in silence, the fonts a document carries, and two kinds of file with what the server takes. The Arch package
0.3.3-9 was made on the owner's asking before the last checks.

- **How a kind looks**: a kind has no look of its own; **Look** opens everything about it on the pages, for the whole
  document, as a way of its own (`over: 'kind'`) asked of the core by its style; the text shows only what the design sets
  of each kind, for each side by the design of its document. The kinds remembered across projects are gone.
- **Put together**, the core's tests of what changed found a fault of the engine: the last part of a table divided between
  pages was not put where the picture after it in the same row stood on the same page (`put_all` of `putting.rs` found the
  table by what it was of alone). Mended. Its test of a turned table asked a row of the body to stand past the side, where
  only a head can.
- **Scripts**: `kind-look` (new, 17), `kinds-of-passage` (23), `synchronization` (35), `fonts-carried` (23), `pages-past`
  (new, 16) pass. What they found was of the scripts: a server built the day before, a view left in the library, the summary
  a shared document had saved read for what it holds, a selector made of a script.
- `capped.sh` says in its first line the jobs of the computer, also where the command is given fewer.

For the steps that come:

- The owner's own server shows its limits once it is brought up to this version; a package of it is made when they ask.
- A head of a table too high for a turned page is always too high for an upright one too: both are told.

## Step 29, levels and the writer deciding (begun 2026-12-16)

On the owner's word (*Build step 29*), one session on Opus, as `levels.md` says: the ground by the main thread, then three
waves of helpers. The helpers' briefs are in `.claude/briefs/typesetting-step29-*.md` on the first computer.

**The ground** (this commit): the design has `levels` and `others` by id in place of `divisions`, and the lines of a level in
`parts/<id>` (`called`, `like`, `numbered`, `again`, `named`, `together`, `after`); `numbering`, `contents/has`, a style's
`again` and `fits`, and `carries: "number"` are in the shape. What an element is (`order.rs`, `Is`) is the level as deep as it
stands, or what the writer set it as (`as`, sent by the window in place of `kind` and `called`); an other part has what the
level it is `like` has (`Design::part`, `use_of`, `base`). The name of every element of a level or an other part has the style
`heading-<id>`. Numbers are counted by id, from 1 again in the element of the level `again` says, with those of what an element
stands in as they are written there; where numbers are shown only where there is no name, named elements are counted all the
same (the plan's table: the chapter without a name is *3*), and where only where there is one, those without are not. Images,
tables and formulas count by their style's `again`, and no more by the depth of what they stand in. In a document with no
levels names go by depth as before. The types were put into this shape by a script as they were, to be made anew in the third
wave. The plan's examples are the tests of `order.rs` and of the numbers (`reading_tests.rs`). An element of the project has
`as` (`Project.setAs`). 79 tests of the core and three of the window fail after the ground, in the helpers' files; each
helper has the list.

Next: the first wave, A (what hangs on the levels), B (boxes and what has no room), C (the window's own model).

**The first wave** (2026-12-17, three helpers on Opus, put together as c09f4e55, f96b254c, c8ada8e4, the contract 7d5e96ac):
A, where an element begins is said by its level alone (`uses/<id>/begins`), *Set together*, *After the heading*, a contents by
its switches (`contents/has`, *How deep* gone), notes by id, the catalogue without bases and without parts of which there is one,
and a level asked about by its id as a kind is (`over: 'level'`); B, words where their box puts them, no picture in a box by
itself, empty boxes as frames that print nothing, *Delete the box* from one page or all, no box of text put in by the engine and
text with no box told, *Shrink to fit* on every box and *Make smaller to fit* on images and formulas, *Leave out the numbers* one
check, off; C, *Set as* and *Label*, every row saying what its element is, the conversion of what was written before as a
project is opened, `as` in Org, carried, brought in. Decided by the main thread: what follows an element with pages of its own
still begins a page, since a page has one design; the owner's case, a part alone on its page before a chapter, comes out as the
plan says. A level that the writer has not named is shown by the word that comes with it in the document's language until the
writer names it. After the wave 70 tests of the core fail, 15 of them the types' (third wave).

Next: the second wave, D (the panel of levels), E (page numbers), F (the number and the name apart, and what B left: *Make
smaller to fit* for tables, an image of the library dragged into a frame, and saying why a page cannot be laid by hand), and a
fourth helper, M, who mends the tests that fail after the first wave.

**The second wave** (2026-12-17, put together as 02af7f91, the D–F commits and ca3a450f): D, the *Levels* panel beside the pages,
*Levels and parts…* in Document properties, a switch of a contents for each level and other part, and a type of one's own saved with
its parts; E, page numbers said where they are (`pages/numbered.rs`; `front`, `count` and `numbers` of `Use` gone); F, the number and
the name each in a box of its own (`together: apart`, dragging the number off the name, *Back to the name*, the panel's choice laying
the number's box), an image of the library dragged into a frame, *Delete the box* from one page where it cannot be laid by hand, and
*Make smaller to fit* for a table that stands by itself and whole. M mends the core's tests that fail (38 after the second wave, but
the types').

**The third wave**: G and H made every general type anew over the plain type with nothing the window cannot say, and looked at their
pages in both languages (the test program copied to `target/copies/step29-types/`); I wrote the guide, the words, record 0223 and the
map. What the types wanted that the window could not say is in `types-cannot-be-said.md`; decided by the main thread: made possible for
every type by a helper, K, are the text of an other part, the entry of a level in a contents by its id, lines in a box's words, frames
drawn by *Add*, *Where it comes* without levels, *Based on*, a size as a part of the text's, *All names*, and the plain design's appendix
style without `based`; *Recipient* and *Blurb* go from the catalogue. **Asked of the owner**: a paragraph's look after one of a kind
(the magazine's large first letter after a standfirst), which is more than the rest; the types do without it until then. S writes
`e2e/levels.mjs` and brings the older scripts up to date.

**At the end** (2026-12-17): K made possible what the types wanted (decided above); L mended what was found in the window (a part
chosen under *More…* added to the document, a box containing an other part by its id, the types saying no word for their levels);
M mended the core's tests after the types, and found and mended a table made smaller that was divided, and the heading levels of
the other files; S wrote `e2e/levels.mjs`, which ran through every sketch, and found the number apart badly placed and not undone,
which F mended (76 of 76 in the last run). The main thread made an unnamed level called by its word in the document's language
where the core names it. All 1992 tests of the core and 3820 of the window pass, clippy and Prettier are clean. The package
0.3.3-10 is for the owner to try (`to-be-tried.md`). Waiting for the owner: how a paragraph looks after one of a kind.

**Mended after the package 0.3.3-10** (2026-12-17, the owner: *I am not able to get the chapter number alongside the chapter
title*): the number of a chapter is told as it is, and said for the level, at its name on the pages, with *Set together* under
it; the number dragged off a name has a box of its own also where the page has one named `number` (the addendum to record 0223,
`e2e/number-at-the-name.mjs`). In the package 0.3.3-11, made on the owner's asking.

For the steps that come:

- What follows an element with pages of its own begins a page, since a page has one design; the plan's case, a part alone on its
  page, comes out as it says.
- In a textbook, which has no abstract, an element set as one is a part by where it stands: the writer is told as the type is chosen.
- Pages of the dice, the long tests and the older scripts but those S changed were left to GitHub and not run on the computer.
