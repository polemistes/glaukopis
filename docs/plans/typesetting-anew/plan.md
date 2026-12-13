# The plan: typesetting anew

Written 2026-12-12, for whoever builds it. The owner's words are in
`words-and-findings.md`, the lists in `what-can-be-adjusted.md`, what it looks like
in `sketches/`, and the steps for each session in `steps.md`. The owner has said that stages 1 to 4 are to be built; what they
answered is last.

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

It is built beside the old, which works until the last stage. No bridge is made
between them, and the old is not read for how the new should be. Then the old is
taken out in one go.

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

**6. Boxes drawn and things moved.** Add; drawing and dragging, taking hold of
edges; what a box carries; another design for a page, a new design; text round a
picture; all pages of a long book. *Done when* sketches 8 to 10 and 14 to 17.

**7. What is remembered.** Contexts, warnings beside what they are about, the
list of a page, *Keep the pages*. The trial's measuring is made a test. *Done
when* sketches 9 and 11 to 13.

**8. The document types.** Choosing, with one's own text in each. First the
general ones, about fifteen; then those of publishers and journals, each a
general one with its requirements; these may come after the change-over. Saving
one's own. *Done when* sketch 1.

**9. Print and PDF.** Pictures and gradients in inks, the profile of the press,
special inks, black as black ink alone, past the edge, marks for cutting, PDF/X;
PDFs that can be read aloud, and for archives; folds, the spine of a cover,
presentations with the text fitted. *Done when* pages 8, 9 and 10, and a printer
or Acrobat has checked a file.

**10. Word, Writer and the rest, made simple; and the change-over.** One column
in the order of the tree, with proper styles, notes and contents, margins and
line spacing exactly as asked. The old taken out; documents converted; the
guide, the words in both languages, the scripts (about sixty touch the old), the
synchronization and sharing of designs.

## What is uncertain

- **Typst may change.** The way lines are got from it is open to use but not
  promised. Each new version is tried before it is taken, and the small part used
  can be kept as our own.
- **Tables divided between boxes of different widths** were not tried. Typst sets
  a table for one width.
- **Reading aloud** was turned off in the trial, and its marks are ours to make.
- **PDF/X** rests on work in another project whose description only was read.
- **Asking** is easy for a line, and harder for a box or a page: what *smaller*
  does there must be found by trying.

## What it costs

By what earlier builds took. It is the largest so far: ten stages, most of them
the size of one of the sixteen stages of the plan for a general writing program,
and stages 1, 2, 4 and 8 about twice that.

- **One stage at a time, no helpers**: some twelve to sixteen long sessions.
  Nobody has to wait for anything, since the old works all the while.
- **With many helpers at once**: quicker by the clock, and more than the run of
  the Inbox and the surfaces, which spent the whole quota. Not advised: the
  engine and the bar must be thought by one head.
- **The smaller way**: stages 1, 2 and 4 alone, some five or six sessions, give a
  novel and a page with boxes that can be adjusted. Judge it there. If it is
  wrong, nothing of the program has been touched.

The estimate is uncertain by half either way, and is made anew after stage 1.
About 25,000 lines go, and probably as many come.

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

Later the same day, of stage 6, which is not begun and waits for the owner's word. Asked whether a
picture that is added on a page is put into the document's text at that place and then placed on the
page, and whether a box that is drawn holds for that page alone until it is said to hold elsewhere:

> Yes, as you suggest, to both choices.
