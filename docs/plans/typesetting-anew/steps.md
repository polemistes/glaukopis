# The steps, one for each session

Stages 1 to 4 of `plan.md`, cut into steps of about one session each. After the
last the owner tries it. Each step ends with its tests passing, its pages looked
at, a commit pushed to the branch `typesetting`, and the table below and
`progress.md` brought up to date.

**A session begins so**: work in the branch's own working copy,
`~/koding/glaukopis-typesetting/glaukopis` (on the other computer, a worktree of
the branch). Read `CLAUDE.md`, this file whole, and the last part of `plan.md`
(what the owner answered); then what the step names. Do one step. Do not read
Look (`src/lib/look/`, `crates/core/src/formats/`) or the records about
typesetting for how the new should be: that is what went wrong before.

| Step | | Stands |
| --- | --- | --- |
| 1 | Letters and lines | done 2026-12-12 |
| 2 | A document read into paragraphs | |
| 3 | Pages of text | |
| 4 | Notes at the foot, and a book that follows a change | |
| 5 | Page designs, and boxes that carry a part | |
| 6 | Pictures, shapes, and text round them | |
| 7 | The pages in the window | |
| 8 | Clicking: what is under the pointer, the path, the bar | |
| 9 | Adjusting: ask, fix, where it holds, let go | |
| 10 | Tables, contents, bibliography and the rest of a document | |
| 11 | Three types to try with, everything gone through, a package | |

Step 10 does not need 7 to 9, nor they it. Helpers are of use from step 5 on, at
most three, always Opus by name; the engine itself is thought by one head.

## How the parts fit together

Settled when the building began. A step may change it where it proves wrong, and
then says so here.

**The engine** is `crates/core/src/pages/`, beside the old.

- `settings.rs`: everything that is adjusted is said in one way, a name and a
  value (`"size": 10.5`). A text style, what a box gives its text, and an
  adjustment are such sets (`Said`), laid over one another, the nearest last, and
  read into `Look`, where nothing is unsaid. Lengths in points.
- `ready.rs`: a paragraph as it is printed, piece by piece with the look of each,
  and for every letter its place in the writer's own text. A place is *the
  element, the number of the paragraph in it, and the offset in units of UTF-16*,
  a citation, a formula, a note and any other thing that is no text counting one.
- `letters.rs`: Typst asked for glyphs. Each piece has a number of its own as its
  span, and Typst hands that back with each glyph and how far into the piece it
  is: so it is always known which letter a glyph is, also of a ligature.
- `lines.rs`: where lines end, over the whole paragraph, each line with a room of
  its own. A page uses only the choice (`Line`); the letters are put in place
  (`set`) when the page is drawn or its map is asked for.
- Formulas, and later tables, are set by Typst as whole things.

**Going on from one box to the next**: a paragraph is divided anew from the letter
where the box ended, with what the last line carried (`Carry`). So a page is
decided by the state it begins in alone, and made after a change or from the
start it comes out the same.

**The design of a document** (step 2 the styles, step 5 the rest):

- `colours` and `fonts` by name (`@text`, `@heading`);
- `styles`: a set for each kind of paragraph (`text`, `quote`, `heading-1`,
  `note`, `caption`…) and of words; laid over `text`, or the one it is based on;
- `pages`: the page designs. Size, margins (top, foot, inner, outer), columns,
  grid, ground, past the edge, and its boxes;
- `uses`: which design begins an element of a kind, a part or one element, and
  which the pages after it have.

**A box** has a place said as from the edges of the page or of the margins
(start, end, top, foot, width, height; what is not said follows from the rest or
from what is in it), and what it carries: *a part, by its name*; the running
text; words of its own with fields (page number, the heading over the page); a
picture; notes; nothing. A part no box of the page carries stands in the text. A
box on the page that opens an element carries the part from anywhere in that
element; any other box carries it where the text has come to it.

**An adjustment** is kept by itself: what it is made at (paragraph, words, the
space after a word, a line, a box, a picture, a page), the set that is said,
*asked* or *fixed*, and, for what was asked, the words, width, font and size it
was asked in, without which it does nothing. "Everywhere like this" is no
adjustment but a change of the design; "in this chapter" is a set for a style
under one element.

**In the project's document** (Yjs): the design as its type gave it, the changes
of it each by its path (`styles/text/size`), and the adjustments each by an id,
its place kept as a relative position, as comments keep theirs. So what two
writers change at once does not collide, and undo is the project's own.

**To the window**: for a page its drawing and its *map*, the boxes, paragraphs,
lines and words with their places and where they came from. Clicking, outlining,
the path and going to the text read the map and nothing else.

## The steps

**1. Letters and lines.** `settings`, `ready`, `letters`, `lines`, `colour`.
Justified and not, hyphenation by rules (how many letters before and after, how
many lines in a row), signs that hang out, spaces and letters within limits, a
gap of a fixed width, a line ended by hand, tabs, underlining, rooms of different
widths. *Done when* tests hold each of these, ligatures and text from right to
left lead back to their letters, and a page of the novel's text looks right.

**2. A document read into paragraphs.** From `Document`
(`crates/core/src/document/mod.rs`) to a row of ready paragraphs and things:
marks and kinds of words, headings with numbers, signs of lists, verse, notes,
references to figures; citations by one round to Pandoc with a paragraph for each
citation in the order of the text, formulas by `export/asked.rs`. The styles of
the design, and one plain design to have. A sheet of rich text is read as
ordinary text. *Read*: `document/mod.rs`, `export/asked.rs`, `Converter::inlines`
in `document/pandoc.rs`. *Done when* a real book's document is read whole, and
every letter of it leads back.

**3. Pages of text.** One box a page, filled: room before and after, headings kept
with their text, least lines at the head and foot, kept whole, beginning on a new
page or a right one, lines on a grid, a large first letter, indents, grounds and
borders of paragraphs; no word divided at the foot. Drawn as SVG and written as
PDF from the same frames. *Read*: `words-and-findings.md`, *What a paragraph can
be given*, and the trial's results. *Done when* the novel (test page 1) is right
without notes.

**4. Notes at the foot, and a book that follows a change.** Notes that go on to
the next page; numbers by chapter or by the whole. The state a page begins in, and
pages remade only until one begins as an old one did. *Done when* a test of
hundreds of changes finds the same pages as made from the start, and a change in
a book of 500 pages takes a blink.

**5. Page designs, and boxes that carry a part.** The design whole, as above.
Facing pages, columns, columns brought to one height, headers and feet, page
numbers, designs for the first page and the rest, texts that keep pace. *Read*:
`what-can-be-adjusted.md`, and sketches 8, 14 to 16. *Done when* test pages 2, 5
and 6 are made.

**6. Pictures, shapes, and text round them.** Pictures in the text and in boxes,
captions, lines, shapes, grounds, turning, what is in front; text round a square,
a shape, a picture's own outline; notes in the margin; a thing owed to the next
page. *Done when* test pages 3 and 7 are made.

**7. The pages in the window.** The engine in a child process, as the pane's is
now (`export/served.rs`); the calls; the map. What a document keeps, in the
project's model, with undo and sharing. Pages as a third view beside Diagram and
Text, also beside the text: only what is in view drawn. A double click goes to
the word in the text, and the text to its page. *Read*: sketch 2. *Done when* a
project's pages are read, scrolled and follow what is written.

**8. Clicking.** What is under the pointer outlined; the first click takes the
paragraph, the next the line, then the word or the space; the path outwards to
box and page. The small bar, with the few things most asked of what is taken.
*Read*: sketches 3 to 6, and the owner's words on the interface. *Done when* every
thing on the test pages can be taken and its path is right.

**9. Adjusting.** More and less, asked; fixed by typing, dragging or the pin; only
here, in this chapter, everywhere like this; let go. Undo. *Done when* sketches 2
to 6 can be done in the program.

**10. The rest of what stands in a document.** Tables divided between pages,
numbered formulas, code, numbers of lines, contents, lists of figures,
bibliography, references to a page, notes at the end. *Done when* test page 4 and
a thesis with all of it are made.

**11. To be tried.** A novel, a textbook and an article as types to choose, so
that a real project can be opened with each. Every step's scripts and tests run,
the guide's words for the new view, what is known not to work listed for the
owner, and a package. *Then stop*: the owner tries it, and stages 5 to 10 of the
plan wait for their word.
