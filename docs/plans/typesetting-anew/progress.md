# How far the typesetting anew has come

On the branch `typesetting`. Nothing of it goes into `main` before the owner
says so. Whoever goes on reads `plan.md` (what is to be built, and last in it
what the owner answered), then this.

What is to be done in each session, and how the parts fit together, is in
`steps.md`. Here is what each step found, the newest last.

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
