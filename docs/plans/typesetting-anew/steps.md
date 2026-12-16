# The steps, one for each session

The stages of `plan.md`, cut into steps of about one session each: 1 to 12 are
stages 1 to 4, after which the owner tried it; stage 5 was built by
`everything.md`; step 13 is the first of what remains. Each step ends with its tests passing, its pages looked
at, a commit pushed to the branch `typesetting`, and the table below and
`progress.md` brought up to date.

**A session begins so**: in the project's own folder, `~/koding/glaukopis`, which
stands on the branch `typesetting` while this is built. Read `CLAUDE.md`; of this
file its beginning down to the table of steps and what stands under it, the step
that is marked next, and *How the steps with helpers went* at its end (and *How the
parts fit together* where the step is of the engine); then what the step names.
Do one step. GitHub may still be running its tests of the last push, as a session ends when its own checks have
passed and not when those have: look once, early, at how they went (`gh run list --branch typesetting --limit 1`), and mend
what failed there first. Do not read the records about typesetting for how the new
should be: that is what went wrong before.

**The program need not work on the way** (the owner's word, 2026-12-12): the branch
is finished or thrown away. So the old is taken out when that is most convenient,
nothing is bridged or kept alive beside the new, and a script or a test of what is
gone is deleted with it. What is left must still build and pass its tests, or no
later step can tell what it broke.

| Step | | Stands |
| --- | --- | --- |
| 1 | Letters and lines | done 2026-12-12 |
| 2 | A document read into paragraphs | done 2026-12-12 |
| 3 | Pages of text | done 2026-12-12 |
| 4 | Notes at the foot, and a book that follows a change | done 2026-12-12 |
| 5 | Page designs, and boxes that carry a part | done 2026-12-12 |
| 6 | Pictures, shapes, and text round them | done 2026-12-12 |
| 7 | The old typesetting taken out of the window | done 2026-12-12 |
| 8 | The pages in the window | done 2026-12-12 |
| 9 | Clicking: what is under the pointer, the path, the bar | done 2026-12-12 |
| 10 | Adjusting: ask, fix, where it holds, let go | done 2026-12-13 |
| 11 | Tables, contents, bibliography and the rest of a document | done 2026-12-13 |
| 12 | Three types to try with, everything gone through, a package | done 2026-12-13; now the owner tries it (`to-be-tried.md`) |

**After the trial** (the owner, 2026-12-13: *It looks good. Build the next step*): stage 5 of the plan,
everything about one thing, in `everything.md`, which says what is built by whom and how far it is.

**What remains** was planned anew the same day, as stages A to G of `plan.md` (*What remains*), which says what
each has of the stages 6 to 10 that the notes here and in `progress.md` name. They are cut into steps, each a
session, and the table goes on:

| Step | | Stands |
| --- | --- | --- |
| 13 | What is seen is what is printed (stage A) | done 2026-12-14 |
| 14 | The other files made of the design (stage C, its first half) | done 2026-12-14 |
| 15 | The old form out (stage C, its second half) | done 2026-12-14 |
| 16 | The fonts (of stage D) | done 2026-12-14 |
| 17 | From a file to the document that is printed (of D), and the sketches of stage B | done 2026-12-14; the owner agreed to the sketches, 18 to 28a, the same day |
| 18 | Every text in every box alike (stage B, the engine) | done 2026-12-14 |
| 19 | Things added, drawn and moved (stage B, the window) | done 2026-12-14 |
| 20 | Pages laid one by one, designs of pages, and what is told of a page (stage B) | done 2026-12-14 |
| 21 | Texts that are tied (stage B) | done 2026-12-14; with it stage B is done |
| 22 | Choosing a type, and a type of one's own (stage D) | done 2026-12-15 |
| 23 | The types of books and of what is handed in (stage D) | done 2026-12-15 |
| 24 | The types that are laid page by page (stage D) | done 2026-12-15; with it stage D is done |
| 25 | Print: inks (stage E) | done 2026-12-15 |
| 26 | Print: the standard, the marks, and where it is asked for (stage E) | done 2026-12-15 |
| 26a | Print: a booklet on one's own printer (stage E) | done 2026-12-15; with it stage E is done. The owner prints one and folds it when they like |
| 27 | Keep the pages (stage F) | done 2026-12-15; with it stage F is done |
| 27a | Copying text, and words selected on the pages | done 2026-12-15 (the owner, 2026-12-15: 27a to 27f, after the list of what is not right) |
| 27b | Boxes as the owner wants them | done 2026-12-16 |
| 27c | Labels of images, tables and formulas | done 2026-12-16, beside 27b, in a worktree of its own |
| 27d | Lines, margins, formulas and words too wide | done 2026-12-16, beside 27b, 27c and 27e, in a worktree of its own |
| 27e | The authors of a chapter, contents and registers, the screenplay | done 2026-12-16, beside 27b, 27c and 27d, in a worktree of its own |
| 27f | Less memory, and two things that follow what is moved | done 2026-12-16, after 27b to 27e, with no other session beside it |
| 28 | The change-over (stage G) | built 2026-12-16; done when the owner says so, and into `main` only on the owner's word |
| 28a | Designs and types of one's own between two computers, and with someone a document is shared with (of stage G) | waits for the owner, who cannot try it now (2026-12-16) |
| 28b | What the owner said of the list, the second time: how a kind looks, what is cut off, fonts, and what the server takes | done 2026-12-16 |
| 29 | Levels, and the writer deciding: `levels.md`, with sketches 29 to 36. One session builds it, with helpers in three waves | begun 2026-12-16 on the owner's word; the ground is done, the first wave next (`progress.md`). 28 is done when the owner says so, and 28a waits for them |

**Each step is what one session builds** (the owner, 2026-12-13: the tasks distributed in steps that are each of a
size for one session to build before a new one is begun). A session holds all that it has read and done in a memory
of a fixed size; when that is full the oldest of it is made a summary and details are lost, and it is slower and
makes more of the mistakes that come of not remembering what was settled. Helpers spare it, since what they read and
write is in a memory of their own and only what came of it comes back. So a step is what the main thread can lay the
ground of, hand out, take in, run and look at: one subject, and one thing for the main thread to make itself.
**Helpers are used where they are of use, up to four at the most** (the owner's word), and a step may be built with
fewer or with none; **the session and every helper are on Opus**.

**So that the owner can ask any new session for the next step**: a session does the row that is marked **next**,
and nothing else. When it is done it writes *done* and the date there, and marks the row after it as next, unless
that row says that it waits for the owner: then it marks nothing, and says in its last words what is waited for.
A session that finds its step to be more than it holds cuts the row in two here before it goes on, builds the first,
and says so.

Step 11 does not need 7 to 10, nor they it. Helpers are of use from step 5 on, at
most three, always Opus by name; the engine itself is thought by one head. From step
13 on the owner has said at most four, and that the session itself is on Opus too.

## How the parts fit together

Settled when the building began. A step may change it where it proves wrong, and
then says so here.

**The engine** is `crates/core/src/pages/`, beside the old.

- `settings.rs`: everything that is adjusted is said in one way, a name and a
  value (`"size": 10.5`). A text style, what a box gives its text, and an
  adjustment are such sets (`Said`), laid over one another, the nearest last, and
  read into `Look`, where nothing is unsaid. Lengths in points. A length that was
  asked to be more and not fixed is `{"by": 0.5}`: so much more than it comes to
  without, wherever one set is laid over another (`over`, and `lay` in `sheet.rs`).
- `ready.rs`: a paragraph as it is printed, piece by piece with the look of each,
  and for every letter its place in the writer's own text. A place is *the
  element, the number of the paragraph in it, and the offset in units of UTF-16*,
  a citation, a formula, a note and any other thing that is no text counting one.
  What the program makes there has a place too (`Step::Made`), which is in no text of the
  writer's. It has besides what words lead to when they are pressed (`To`), and where the
  number of a page is to stand (`Field`): both are asked of the paragraph as it was read, never of
  what was measured, which all that print alike share.
- `fonts.rs`: the fonts there are, those of Glaukopis, then those the document carries, then the computer's, found once in
  the life of a process (`settle`), so that a document that comes to carry others is made by a new one
  (`Children::begin`); and what is set in which where a font is not there or lacks letters (`set_in`). What a book was
  set in is told with its pages (`fonts_of` in `told.rs`).
- `letters.rs`: Typst asked for glyphs. Each piece has a number of its own as its
  span, and Typst hands that back with each glyph and how far into the piece it
  is: so it is always known which letter a glyph is, also of a ligature.
- `lines.rs`: where lines end, over the whole paragraph, each line with a room of
  its own, and what was asked of one (`Wish` in `ready.rs`) a cost among the others, as it is that words said to
  stand `together` are parted (`Places::close`). A page uses only the choice (`Line`); the letters are put in place
  (`set`) when the page is drawn or its map is asked for.
- `reading.rs`: a document (`Document`) read into what is set (`Read`): its
  elements, the row of paragraphs and things in them, and its notes, each with its
  `Place`. A paragraph is ready for its lines and has beside it what stands outside
  them: the sign of an item, the numbers of lines, words in the margin. The room of
  a paragraph is the page's to give: `Look` says its indents, and nothing before
  the page takes them off.
- `carried.rs`: which element the pages are of, and what of it their boxes carry,
  settled by the design and the tree before anything is read or put on a page. So
  what a box carries is no part of the running text on any page, and is read in
  the letters that the box says.
- `rows.rs`: the texts of the document, each a way through the one row of its
  things: the running text, the other of two that stand beside each other, and what
  each box carries. What a box names has the pages it stops at besides (`Stop`), found once for all of the document. A thing keeps its number in the row whatever text it is of, and
  so a change is found where it was made.
- `adjusting.rs`: what is said of one place alone, by the element it is in (`Adjusted`),
  found as the text there is read; what was asked in surroundings that are no more sleeps.
  What is said of one page is a `Pin`, the letter it goes with: a page is made, and made
  again with what is said of it where that letter came to stand on it (`Maker::page`).
- `within.rs`: what is said within an element: a design of its own for each that says
  something, made of that which holds about it. `Read::designs` has them, `Pages::by`
  says which an element's pages are made by, `Book::design_of` which a page is.
- `made.rs`: what the program makes of a document, a contents, a list, a title page, a
  bibliography: paragraphs in the row as any other, each in a style of the design. `ends.rs`: the
  notes that stand at the end, of the document or of each of its divisions, put into the row there.
- `order.rs`: the elements in the order they are printed, with what has a name, how
  deep it is, and which division of the document it is (*Divisions*, below). `asking.rs`: the
  formulas, asked of Pandoc in one round, and the citations, in one for each bibliography, with its
  list. `formula.rs`: a formula set by Typst as one whole thing. `counting.rs`: numbers as they are
  written, said by an example.
- `blocks.rs`: what is known of each thing whatever box it stands in, its letters
  measured above all. A thing has a key that tells it from every other that would be
  set otherwise: **whatever a step lets a thing have that is seen on the page must go
  into its key** (`Job::key`, and `Flow::after` for what is of its place in the row),
  or a page is kept that should be made again.
- `flow.rs`: the document with its letters measured (`Flow`), what is asked of it, and
  what is said of a box and of what it holds: the state it begins in (`State`), its
  room (`Space`), and the things with their places in it (`Put`), the lines as `Line`,
  each with what it is of (`Of`: a thing in the row, one of its pictures, what is said
  of that, or a note that it calls).
- `down.rs`: any one of the texts on its way down a box. `fill` puts in rows until one
  has no room, and then seeks backwards for the place to end at that costs least: what a
  broken rule is worth is said in lines left empty. A picture with no room is put off,
  and those after it with it. `putting.rs` then puts the rows where they stand, with
  what belongs to each.
- `around.rs`: the lines of a paragraph that go round what is in their way. Their rooms
  follow from the heights they stand at and those from their rooms, so they are chosen
  again until the two agree. What stands on a ground has one room for all of it.
- `runs.rs`: text that begins on the line where what is before it ends, after a heading that is run in
  (`runIn`) or after another note (`notes.together`). Nothing is put together: the first line of the
  second has for its room what the last of the first leaves (`Run`), and stands on its base line, which is
  settled as the last line of the first is put in. So two rows of a box may stand at one height. All that
  stands on the line gives alike (`Want::beside`, `Opened`); `Line::wide` is the room that it was chosen in, which is
  what the writer's wishes of a line go by, and `Line::room` the one it has.
- `shapes.rs`: what a box or a picture is cut to (`Shape`), and the `Outline` of a thing:
  what it takes of the width at every height, with the room the text keeps from it. All
  that asks what is in the way asks an outline, and knows nothing of circles.
- `figure.rs`: what is hung, a picture or a table, or several such beside each other and
  formulas among them, with what is said of them, in a room (`Flow::hung`): the same in the text
  and in a box.
- `table.rs`: how wide the columns of a table are and how high its rows (`Grid`, `Set`), and one that
  no box has room for on its way down, strip by strip as a paragraph goes line by line. A place in
  one is a `Cut`: a row, and how many of the heights at which some line in that row ends.
- `cells.rs`: what is said of a column, a row or a cell of a table. What is of the text in a cell is
  given to that as what a box says is, when the cell is read; what is of the cell as a whole goes with it (`Own`).
- `quarter.rs`: what stands sideways on a page by itself. It is set upright in a room as wide as the page is
  high, and each thing of it put where it comes to stand: `Filled::is_turned` says which of a box are turned,
  each about its own place. Whoever asks how far something put in a box reaches is to ask that too.
- `feet.rs`: the notes at the foot of a box, which claim their room as the lines
  that call them are put in.
- `sheet.rs`: the designs of pages and of the boxes on them, laid over one another as
  styles are. `paging.rs`: pages one after another, and the two that are seen
  together. `filling.rs`: the boxes of one page filled, columns among it. `ties.rs`:
  the ties of a document, read from their halves and made by the ways chosen, and the pages seen together made again
  until the text that is ahead of a place tied to another ends before it (`Maker::tied`, step 21). `picture.rs`: pictures read and
  cut to their box, and the outline of one that is seen through in places. `toned.rs`: one made grey or of one
  ink, once, and kept as those are.
  `margin.rs`: what stands beside its own line, placed when the lines of the page have
  their places. `running.rs`: the number of a page and the names it stands
  under, worked out when all pages are made, since they have no part in how the
  pages are made. `leads.rs`: where everything stands that words lead to, and the numbers of pages
  in the text, which have no part in that either: the lines have noughts in their stead, and the
  number is put there as a line is drawn, its map asked for and its page stamped.
- `drawing.rs`: a page drawn, of which the window's picture and the PDF are both made. The window's has
  its photographs with no more dots than are seen (`Shown::lighter`); the PDF has them whole.
- `pdf.rs`: the PDF, written straight to krilla from the page as it is drawn (`pdf/drawn.rs`, `paints.rs`,
  `pictures.rs`), with bookmarks (`bookmarks.rs`), the boxes of a page, the numbers of pages, and what the
  document says of itself (`About`). `Element::listed` (`made.rs`) is what a contents says of an element, and the
  bookmarks with it. Whatever `drawing.rs` comes to draw is held to Typst's own step by `look_at` in the tests.
  What it is made for is `Made`: a screen, a press or an archive. For a press it is in inks (`press.rs`, step 25),
  of PDF/X-4 (`pdf/standard.rs`, which also makes one for an archive PDF/A-2b and says in its words what such a file
  cannot have), and each page stands on its sheet with where it is cut, how far past that it is printed, and the
  marks asked for (`pdf/marks.rs`, `Laid`). `lacks.rs`: what the pages lack for a press, found as they are drawn.
- `colour.rs`: colours and inks as they are said, and the grounds that shade from one to
  another. `fonts.rs`: what a family of fonts has that can be chosen.
- `book.rs`: a document with its pages (`Book`). `follow` takes the document as it
  was read after a change, and makes again only the pages that must be, saying
  which.

**Going on from one box to the next**: a box is decided by the state it begins in
alone (`State`): the place in the row (`At`: the thing, how far into its text, what
the last line carried), whether what comes there is to begin a page, what is left of
the notes called before it (`Owed`) and of each text in boxes of its own (`Rest`),
what was carried before the text came to it (`ahead`), the pictures the text has passed
that had no room yet, with where one goes on that was begun (`put_off`), and how many pages of its element there were before it. What a later step lets go on from a box to another
belongs in it. A paragraph is
divided anew from the letter where the box ended. Two pages that face each other
are made together where the design says that they end at one height (`even`): there
it is the state at the left one that decides both.

**After a change** an old page is kept where it is to begin in a state in which it
began, at the same side, and nothing is another of what it looked at (`Page::looked`:
also what was tried and let go counts, and all of an element where a part may stand
anywhere in it). The rest are made again, wherever they are. `book_tests.rs` holds it
against pages made from the start, through hundreds of changes by a throw of dice, and
over designs with boxes of every kind: **what a step adds to a document or to a design
is to be among what is changed and tried there**, and `GLAUKOPIS_DICE=20` throws
twenty times as long, which found what one throw did not.

**Kept for the window** (step 8) by a child of the core, one for each side that shows pages:
`served.rs` begins it, hands it the whole document as a file at every change, and asks it;
`told.rs` is what the window is told of the pages, with a stamp for each, made of all that is
drawn on it (**whatever a step lets be seen on a page must go into its stamp**, or the window
keeps the picture it had); `map.rs` the map of a page, and where a letter stands. How a child is
found, asked and let go of is `children.rs`. The calls are `src/lib/api/pages.ts`, the window's
side `src/lib/pages/`. What is printed, and what is written as a PDF, is asked for with the same
(`src/lib/pages/request.ts`) under a key of its own, and so made by a child of its own (step 13, record 0201).

**The other kinds of file** (step 14, record 0202) are made of the same design: `export/form/` (`Form`) reads it once into what they can all say, and
no one who writes one asks anything else how it looks; `told` (`reading.rs`) gives them the style, the number and the page of each element. Whatever a step lets a
design say that a file in one column can have goes into `Form`, and from there into `export/word/`, `export/writer/`, `export/web.rs` and `export/latex.rs`.

**What a text shows where it is written** (step 15, record 0203) is told by the core too: `export/form/window.rs`, the calls `src/lib/api/design.ts`. `shown` gives of a
design where figures, tables and formulas stand, the lines of tables, how lines are numbered, about how many letters a line has, and its pages as a list tells of them
(`documents.shownAt` of the window, asked once for each design); what else of a design a text is to show goes there. `numbers` gives the number of each heading, figure, table
and formula of a document that is sent as an outline without its texts (`outlineDocument`, `figures/numbering.svelte.ts`). Nothing is counted in the window.

**The design of a document** (step 2 the styles, step 5 the rest):

- `colours` and `fonts` by name (`@text`, `@heading`);
- `styles`: a set for each kind of paragraph (`text`, `quote`, `heading-1`,
  `note`, `caption`…) and of words, in one map. One is laid over what it says it is
  `based` on, or else what its name stands under (`heading-2` on `heading`), or
  `text`. A depth has a style of its own by its number (`item-2`), what stands
  before a paragraph by `-sign` (`note-sign`). What stands right after another may
  have more said for that (`text-after-heading-1`: the large first letter of a
  chapter; `line-after-speaker`: the room between those two). The words a paragraph
  begins with may be as `lead` says (`leadWords`). `scale` is a size as a part of
  what it would else be, and `lineScale` the same of how far apart the lines are: a style
  that says these follows the text when that is made larger, and one that says `size` or
  `lineSpacing` does not. What an element whose name is not printed has in the place of it
  may look otherwise by `-nameless` (`heading-chapter-nameless`), and the number may stand
  on a line of its own over the name (`signOver`). A style that a part says for its name
  holds however deep the part stands. A sign is said by an example: `1.`, `a)`, `Chapter I`, `1.1`,
  `@figure 1.`, where `@` is the word for it in the document's language;
- `parts`: of an element that is a part of a kind, whether its name is printed, and
  the styles of its name and its text; `lines`: how often lines are numbered, and on
  which side;
- `pages`: the page designs, each laid over the one it is `based` on, or over `text`.
  Its size, margins (top, foot, inner, outer), what is printed `past` the edge, grid,
  `even`, ground, and `boxes` by name. What is otherwise on a page at the left is in
  `left`. There is always a box named `text` with the running text within the
  margins, until a null lets it go;
- `notes`: at which headings they are counted anew (`again`: 1 for all of the first depth, 0
  for none), whether they are called by the `lines` they are to, the line over them
  and the room about it, and the most of a page they are given. How a note itself
  looks is its style, and what stands over them in a box of their own is the box's;
  `at` says whether they stand at the `foot` or at the `end`, `ends` of what: the document, or each of
  its divisions, as `again` says it; `title` is what stands over them there;
- `contents`: how deep a contents goes (`upto`), by a depth or the name of a division. What an entry says
  is a setting of its style, by an example: `"entry": "{number} {name}\t{page}"`. Its style is `contents-`
  and its division or its depth; those of the lists are `list-of-figures` and `list-of-tables`, of a work in
  a bibliography `reference`, of a title page `title-page-title` and so on;
- `uses`: which pages an element has, by what it is: `level-1` for one that has its
  name at that depth, the name of a part, `#` and the id of one element, `all` for
  the document. `page` is the design of its first page and `then` those after it,
  one for each, the last for all the rest; `begins` says the side, `count` and
  `numbers` how its pages are numbered. An element with pages of its own begins one,
  and so does what comes after it and is not under it;
- `single`: no page faces another.

**A document type** (step 12, record 0198) says in its file only what its design has
otherwise than that of the type it is based on, with `plain.json` under all
(`Templates::design_of`, `laid_over`); a document holds the whole. What the type *Plain document* says is its own alone, and
under no other: it is a blank page (record 0181). What is sent to a journal or a
publisher has nothing of the pages of its base. `types_tests.rs` makes a whole document with
each, to be looked at. Everything by the style of a *division* is the type's: without one, names look
as their depth does.

**A picture in the text** has the style `figure`: what is said of a paragraph (the room
over and under, at which side, ground and border, `across`), and what only a picture has
(`Standing` in `figure.rs`): how `wide` it is of the text where the writer did not say;
whether the text goes `around` it (`none`, `square`, `shape`) and how far `away` it keeps;
its `shape` and `turn`; where what is said of it stands (`captionAt`: `under`, `over`,
`beside`, `on`) and how far from it; and whether it is `putOff` where it has no room. It may be so
high (`height`), with what is too much of it cut away, of which `showX`, `showY` and `enlarged` say what is
seen; it may be `grey` or of one `ink` (`tone`); and it may stand `sideways` on a page by itself, in the running text
alone, as a table may. What
the writer said of one picture, its width, its side and whether text goes beside it, holds
over the style. Text goes past a picture on one side, the wider.

**A table** has the style `table`, with all that a picture's has, and what only a table has (`Ruled` in
`table.rs`): which `lines` it has (`top head foot rows columns sides`), how thick, the room in its cells
(`cellRoom`, `cellSides`) and where what is in them stands, the grounds of its head and of every other row,
and how wide a column is (`column-2:width`). What is in its cells has the styles `cell` and `cell-head`, and of a
column, a row or a cell alone can be said all that can be said of a text, `row-2:weight`, `cell-2-3:ground`, with what only
cells have (`Celled` in `cells.rs`): what is said of a column is of the cells that stand in it alone, what is said of a row of those that are
written in it. What the writer said in the text of how a cell stands holds over the design, and what is said by hand on
the page over both. One that is kept `together` is divided only where no page that comes has room for it. One with
`putOff` waits for the next box where it has no room, and only one that no box has room for is divided;
without, it is divided where the page ends.

**A box** has a place said as from the margins or the edges of the page (inner, outer,
top, foot, width, height; below nought is past them; what is not said follows from the
rest or from what is in it, and the inner and outer change sides with the page), and
what it carries: the running `text`; a `part`, by the name the writer gave it or the
kind it is of; the `name` of the element; a `picture` of it; the other of two texts
(`beside`); the `notes`; `words` of its own with fields (`{page}`, `{name-1}`,
`{title}`); an `image` that the design holds of its own (`held.rs`); one `element` or one `figure` of the
document, by its id; nothing. It may be no higher than a part of the page (`most`), and says which of the boxes of a text it is
(`textOrder`). It has columns, alike or as wide beside each other as its `widths` say
(`BoxDesign::columns_in`), room at each of its sides (`BoxDesign::pad`, start and end being left and right),
a ground and lines, and may say something of all text in it (`style`). One for which nothing is there is
not seen, but where it is `empty`: then it is there with its ground and its lines, and the text gives
room for it (`PageBox::stays`). With `away` the texts of all other boxes give room for it, and
goes `around` it as it does round a picture: along its `shape` (`square`, `round`, or
`points` in parts of its width and height), or that of the picture in it. It may have round
`corners`, its lines a `borderDash`, and be turned with all that is in it (`turn`, degrees).
A line is a box with a line at one side, or a ground and little height. What is in front is
said by `order`.

**A ground**, of a paragraph, a box, a page, the head and the other rows of a table, is a colour or
shades from one to another: `linear(90, @accent, #ffffff)`, `round(#fff, @accent 80%, #000)` (`colour.rs`).
Its names are looked up as the design is read (`Design::name_ground`), and what cannot be read is let go
of there: so whoever asks whether there is a ground need know nothing of how it was said. What shades is
the ground as it stands on the page, each part of one that is divided by itself.

**A box `by` its line** (`"by": "line"`) is many: everything it carries, the notes too, has
one of its own at the height of the line it belongs to. Its place says only the margin it
stands in and how far up and down that goes. All that share a margin are placed together,
clear of each other and of any other box there, and what is too much goes on to the next page.

**What a box names** (step 18, record 0206): `{"element": id}` and `{"figure": id}` beside `{"part": name}`. `carried.rs` settles which are
named by a box on some page that comes, and those are out of the text (`Settled::given`, `Lane::Box`); `rows.rs` has the pages each stops at: a
stretch of the text that stands on the pages of one element (*run*), and the how manyeth of its designs. A page takes what begins there
(`begin_named`), and what is left goes with `State::waits` to the next that has a box. When the text of a stretch has ended, `hold_for_named`
says whether more of its pages are made (`State::held`). The pages of the document that name something come before an element with pages of its
own (`Rows::begins_laid`). What a page sought and did not find is `Page::missed`. **Whoever lets something else name an element, as a box that is drawn on
one page (19), must have it counted in `carried.rs` before anything is read, and give it a stop.**

**A box that is drawn on one page** (step 19, record 0207) is said of that page as all else that is (`Adjusted::drawn`, `Pin`), under `drawn` in the place of
`boxes`, and `page_with` lets it in whatever the design has. What it goes with says which page that is (`Goes`): a letter, and the page that has it; what it
names, where it has no letter or one that is in what it names, and the page on which that begins, where the text comes to where it was written unless another box
had it begin before (`Maker::stands`, `passed`); or
the place of the element that keeps it, where it names nothing and has no letter. A page is made again with what is said of it until nothing more is found
(`Maker::page`): a box brings what it names to the page, and another may go with a letter of that. What such boxes name is counted before anything is read
(`Adjusted::names`, `settle`, `Read::drawn`), has no stop, and begins in the first of its boxes that comes (`begin_drawn`, `State::placed`); the next has what
is left, and what never came to a box stands after all text (`left_of_drawn`). A page keeps what was said of it alone (`Page::alone`), and where something goes
with a place it has looked at all that the text passes on it. A box says which style its text is of (`textStyle`, `BoxDesign::of_text`). In the window:
`src/lib/pages/drawn-boxes.ts`, whose head says how a box is kept there, for its page and when it is said to hold elsewhere.

**A page laid by hand** (step 20, record 0208) has a place of its own in the list of designs of its pages (`uses`, made as long as to reach it) and a
design that is its own alone (`own`, `page-<id>`); what is said of it alone, a box drawn on it among it, is said there (`PageMap.own`, `drawBox`,
`placesOf`). What is done to a page is worked out in `laying.rs` (`lay`, `laid_of`) as changes of the design, written by `src/lib/pages/laying.ts`. Such pages
are made though nothing is on them (`Pages::kept`, `hold_for_named`). A design made of a page has the name the writer gave it (`name`); `designs.rs` tells the
designs as small pages. What acts on each page, a full box and a rule broken where something was adjusted are told after the pages are made (`on_pages.rs`).

**What is in the way of a text** is asked of one place, `Maker::in_its_way` (`filling.rs`), for a box on the page, whatever text it has: the other
boxes that say `away`, and of two with text that both do the one in front. So boxes are filled in an order (`in_filling_order`): what others go
round first, but each text through its own in their order; and once more where what was in the way of one came out otherwise than it was when
that was filled. A box that is as high as what is in it, or whose text stands at its foot, is filled until it stands still (`carried`).

**A piece has a size** (`Piece::scale`, `fitted.rs`): what stands in it is in the text's own measure, and where that is on the page is asked of the
piece (`at`, `on_page`, `corner`, `foot`), never put together by hand. The map has the size as `scale` of a thing, and the window reckons with it
wherever it measures or drags (`asSaid`).

**Folds and a spine** (step 24, record 0212): a design of pages says its `panels`, from the inner edge, the page as wide as they are
together, and `fold`, the margin at a fold; a box's `panel` is placed in as a page of its own (`BoxDesign::place`, `margins_across`). A
panel that is `"spine"` is as wide as the design's `spine` comes to (`Spine::width`), given to the page as it is read (`page_with`). A box
turned a quarter whose height is known stands in the room said for it. Where pages face each other, what a box reaches past the spine is
drawn on the facing page under its own: `running.rs` finds it once all pages are made (`Running::facing`), and `drawing.rs` and the stamp
take it from there; **whatever a step lets reach over a page's edge must be found there too**.

**What a box takes**: where the pages that go on have a box for a part, it stands on the
page where the text comes to it. Where only a page that comes once has one, as the one
the element begins on, that takes it from anywhere in the element. (First settled
otherwise, that the opening always takes it from anywhere: then everything told by the
way came to the first page of a chapter, as soon as the opening was based on the other
pages.) A part that no page of the element has a box for stands in the text. What has no
room goes on in the next page's box for it, and where there will be none it stands past
the end of this one, which says so (`PageBox::over`): nothing is ever lost.

**Two texts are tied** only as the writer says (step 21, record 0209): two halves, one in each element, at a word or of
the elements all through by the ways chosen (`ties.rs`). Where a place on the pages seen together is tied to one that is
not, the text that is ahead is told where to end on each page (`Maker::limit`, the goal of `Space`, before the line that
has the place), and they are made again; a tie that cannot be kept is let be (`State::tied`). What a step lets end a
text earlier on a page is to be among what `comes` in `ties.rs` counts, or a page may wait for ever.

**An adjustment** (step 10, record 0196) is said in one of three places, and the same names and
values say it in all. *Only here* it is kept by itself: what it is made at (paragraph, words, the
space between two, a line, a picture, a page, a box), its place, and the set that is said
(`AdjustedAt` in `api/pages.ts` has each). *In an element* it is a change of the design by its
path, said of that element (`PagesRequest.within`). *Everywhere like this* the same, said of the
document; the path is told by the core (`LookTold`, `PageMap.paths`, `MapBox.path`), and never
worked out by the window. What was asked of a line or a space has the words, font and size it was
asked in, and of a line the width of its room, without which it does nothing.

**Divisions: taken back by `levels.md`** (the owner, 2026-12-16: the program is not to work out what is a part or a
chapter). What stands here is how it is until step 29 is built, and no guide for anything new.

**Divisions** (the owner's word, 2026-12-12). What a document is divided into is the
document's, and nothing in the engine or the interface is made for a chapter. Where the
sketches say *This chapter*, *Every chapter* or *The text of the chapter*, this holds
and not they: those are sketches of a novel and a textbook, which have chapters. Built in
step 10; step 12 gives the types theirs.

1. *Where an adjustment holds is found in the tree*: **Only here**; then each element
   that the thing stands in, the nearest first, by its own name (in *The tides*, in
   *Part Two*), or as the path names it where it has none; then **Everywhere like
   this**. A poster or a letter has the first and the last alone.
2. *"Every …" is said with the document's own word*: every scene, every article. Where
   there is no word for it, **Every element at this level**. What a box carries is *the
   text of* the element, by its name, or of *every scene*, and *a part of* it. A name
   that the program gives a page design says what the page is and not of what: *Opening*.
   The name in a design is one word in every language, `chapter`; `document-chapter` in
   `locales/<tag>/document.ftl` is the word for it in a document's own (`word_of` in `order.rs`), by which
   a part of the writer's is known to be one, and by which it is told of.
3. *A document type names its divisions*, from the outermost in, as many as it has: a
   novel its chapters, a play its acts and scenes. They are the parts that an element can
   be already (**Part** in its menu, `called` in what the core is given), and no second
   system beside them. Which one an element is follows from what it stands in: under one
   division comes the next, and at the top the first. One that only some documents of a type
   have, as the parts of a novel, is taken only where the writer says so. What the writer
   says of an element always wins, and what stands under it goes on from there: so an
   introduction beside *Part One* is as the chapters are, and not as the parts. Deeper
   than the last there is no word, and depth alone holds, as it does in a document whose
   type names none.
4. *All that goes by depth can go by division too*, the nearest said winning, and all under the
   name of the division as the design says it: the pages (`uses`), the style of a name and of a
   text and whether a name is printed (`parts`), where notes are counted anew (`again`), the names
   and numbers on a page (`{name-act}`, `{number-act}`), and what stands right after a name
   (`text-after-heading-scene`). Every division is counted by itself, anew in each of the one over
   it or on through them, and a sign takes the last numbers of the row: so chapters that go on
   through the parts have a section 3.2 and a figure 3.1.

   ```json
   {"divisions": [{"name": "part", "said": true}, {"name": "chapter", "through": true}, "section"],
    "uses": {"chapter": {"page": "opening", "then": ["text"]}},
    "parts": {"chapter": {"heading": "heading-chapter"}},
    "notes": {"again": "chapter"}}
   ```

   `said`: an element is one only where the writer says so. One that the writer says is a part of
   another kind, as a preface, is none, and nothing under it is; a part of the writer's own that the design
   has nothing for (`Design::speaks_of`) changes nothing; one without a name of which
   nothing is said is passed over, but where the division is `nameless`, as the chapters of a novel.
5. *Any element is numbered as the type says* (the owner, 2026-12-13), by the style of its name
   (`numbered`, `sign`), whether it has a name or not: where that is not printed the number stands
   alone. One without a number where others like it have is not counted.

**In the project's document** (Yjs, step 8: `project/model/changing/designs.ts`), as values of
the element whose type it is: the design as its type gave it (within `heldType`), the changes
of it each by its path (`design:styles/text/size`); and of any element, the adjustments made
in it, each by an id (`adjust:…`), its place kept as a relative position, as comments keep
theirs (`project/model/spots.ts`). So what two writers change at once does not collide, undo is
the project's own, and all of it goes with the element. The changes are laid on the design by
the core (`Design::changed`); one that cannot be read is left out and said. All of it is
sent at every making, also what is said within elements; only the elements that say something of
pages are looked at (`Project.elementsOfPages`). What is said is made at once, and only writing
is waited for (`Project.pagesChanged`).

**To the window**: for a page its drawing and its *map* (`map.rs`), the boxes, paragraphs,
lines and words with their places and where they came from; a map holds for one making of
the pages, since a page may look as it did and come from other paragraphs. Clicking, outlining,
the path and going to the text read the map and nothing else.

**What is taken** (step 9, record 0195) is a `Way` (`src/lib/pages/ways.ts`): the page, and
as far in as it goes a margin, or a box, a thing in it, a line, a word or a space. Each is
told by what it is and by the letters it came from, so that it is the same in pages made
anew. `Taking` holds it and finds it again after every making; the bar reads it. The map says
of a page its margins, of a box what it carries, of a line how far its spaces are from their
best, and `PageOf::on` whose pages they are; how a text or a word is set is asked for
(`pagesLook`, `map::look`): a whole `Look`, by the names that a design says it with.

**What can be adjusted** (`src/lib/pages/adjusting.ts`): the dials of what is taken, each with how
it is now and what it is said by, and the places where that can hold; `Adjusting`
(`adjusting.svelte.ts`) asks, fixes and lets go, each as one step of undo; `dragging.ts` has the
edges that are dragged. What a later step lets be adjusted is a dial there.

**What leads somewhere** (step 11, record 0197) is told with how a letter is set (`LookTold.leads`): an
address, or a place in the document and where it stands on the pages. `leading.ts` goes there. What the
program made can be taken and adjusted, but not alone, as it has no place in a text of the writer's
(`isMade` in `spots.ts`); it is called by its style (`OF_DESIGN` in `told.ts`).

## The steps

**1. Letters and lines.** `settings`, `ready`, `letters`, `lines`, `colour`.
Justified and not, hyphenation by rules (how many letters before and after, how
many lines in a row), signs that hang out, spaces and letters within limits, a
gap of a fixed width, a line ended by hand, tabs, underlining, rooms of different
widths. *Done when* tests hold each of these, ligatures and text from right to
left lead back to their letters, and a page of the novel's text looks right.

**2. A document read into paragraphs.** First the sheet of rich text is taken out,
whole: `src/lib/byhand/`, the block `rich` of the editor, `rich` and `hand` in the
document handed to the core, `headed.rs`, the commands, words, guide and scripts;
what was written in one becomes ordinary text, its paragraphs kept. Then from `Document`
(`crates/core/src/document/mod.rs`) to a row of ready paragraphs and things:
marks and kinds of words, headings with numbers, signs of lists, verse, notes,
references to figures; citations by one round to Pandoc with a paragraph for each
citation in the order of the text, formulas by `export/asked.rs`. The styles of
the design, and one plain design to have. *Read*: `document/mod.rs`, `export/asked.rs`, `Converter::inlines`
in `document/pandoc.rs`. *Done when* the
sheet is gone, a real book's document is read whole, and every letter of it leads
back.

**3. Pages of text.** One box a page, filled: room before and after, headings kept
with their text, least lines at the head and foot, kept whole, beginning on a new
page or a right one, lines on a grid, a large first letter, indents, grounds and
borders of paragraphs; no word divided at the foot. Drawn as SVG and written as
PDF from the same frames. *Read*: `words-and-findings.md`, *What a paragraph can
be given*, and `trial/README.md`. *Done when* the novel (test page 1) is right
without notes.

**4. Notes at the foot, and a book that follows a change.** Notes that go on to
the next page; numbers by chapter or by the whole. The state a page begins in, and
pages remade only until one begins as an old one did. *Done when* a test of
hundreds of changes finds the same pages as made from the start, and a change in
a book of 500 pages takes a blink.

**5. Page designs, and boxes that carry a part.** The design whole, as above.
Columns, columns brought to one height (facing pages are already, in `paging.rs`,
and by the same means), headers and feet, page numbers, designs for the first page
and the rest, texts that keep pace. *Read*:
`what-can-be-adjusted.md`, and sketches 8, 14 to 16. *Done when* test pages 2, 5
and 6 are made.

**6. Pictures, shapes, and text round them.** Pictures in the text (in boxes they are
since step 5, with what is said under them), captions, lines, shapes, turning, what
is in front; text round a square, a shape, a picture's own outline, where so far a
box in the way ends the text over or under it; what stands in the margin beside its
own line, notes among it, where so far a box has one place on the page; a thing owed
to the next page. *Done when* test pages 3 and 7 are made, and the round picture stands
in the magazine (5).

**7. The old typesetting taken out of the window.** Look, the arrangements, the
pane of typesetting and its window, the settings and calls that served only them,
with their tests and scripts; and in the core what then has no one who asks for
it (the frames, LaTeX's PDF). What the new will use is kept: the child process,
the drawing and zooming of pages, printing, the reference styles, what publishers
ask for. Exports to other kinds of file stay as they are, looking as they happen to,
until stage C of the plan. *Read*: `background.md`. *Done when* it builds, its
tests pass, and nothing in the window speaks of Look.

**8. The pages in the window.** The engine in a child process, as what is printed is
now set in one (`export/served.rs`); the calls; the map. What step 7 left for this one,
and what of the old pane is worth reading, is last in `progress.md`. What a document keeps, in the
project's model, with undo and sharing. Pages as a third view beside Diagram and
Text, also beside the text: only what is in view drawn. A double click goes to
the word in the text, and the text to its page. *Read*: sketch 2. *Done when* a
project's pages are read, scrolled and follow what is written.

**9. Clicking.** What is under the pointer outlined; the first click takes the
paragraph, the next the line, then the word or the space; the path outwards to
box and page. The small bar, with the few things most asked of what is taken.
*Read*: sketches 3 to 6, and the owner's words on the interface. *Done when* every
thing on the test pages can be taken and its path is right. The path names an element by
its own name, never by what kind of division it is taken to be.

**10. Adjusting.** More and less, asked; fixed by typing, dragging or the pin; where it
holds, from only here out through the elements it stands in to everywhere like this; let
go. Undo. Before that *Divisions*, above, in the engine: the design says which there are,
every element knows which it is, and all that goes by depth goes by them too. Among the
documents that are changed by dice is to be one with an introduction beside parts that
have chapters, and one with no divisions. *Done when* sketches 2 to 6 can be done in the
program, and the same in a play with acts and scenes, in a book in parts, and on a poster.

**11. The rest of what stands in a document.** Tables divided between pages,
numbered formulas, code, contents, lists of figures,
bibliography, references to a page, what words lead to when pressed (`Ready::links`),
in the pages and the PDF, notes at the end of the document or of a division. *Done when* test page 4 and
a thesis with all of it are made.

**12. To be tried.** A novel, a textbook and an article as types to choose, so
that a real project can be opened with each, each with its own divisions named, in the
language of the document. The pages in a window of their own, which the owner asked for:
it waits for this, since what is pressed there is to change the document in the other
window (how the old one was made is told under step 7 in `progress.md`). Every step's scripts and tests run,
the guide's words for the new view, what is known not to work listed for the
owner, and a package. *Then stop*: the owner tries it, and stages 5 to 10 of the
plan wait for their word.

**The steps from 13 on** are each said shortly: what it is, what there is to begin from where that was read in
the code (on 2026-12-13), how it could be cut between the main thread and helpers, and when it is done. Where a
step says *a helper*, that is a part that can be handed to one, and no more than that: the session judges whether
it is of use to. What is to
be built is in `plan.md`, under the stage and the headings that a step names, and a session reads those and not the
whole of it. The session may cut its step otherwise; it writes what all parts share first, in one commit, with a page
for the helpers in `.claude/briefs/`, as the steps before did. Every step ends as those before: its tests, its pages
and the scripts' pictures looked at, the guide, `progress.md`, `to-be-tried.md` with what the owner can try. A
package is made only where the owner has to test something before it goes on, or asks for one (the owner,
2026-12-14).

**How much is checked in a step** (the owner, 2026-12-15): nothing twice, and nothing that the step did not reach.

- **The tests are run once, at the end of a step, and not by each who builds a part of it** (the owner, 2026-12-16,
  when three sessions built steps side by side and their builds of the tests took the computer's memory): it is the
  building of a test program, in a target for each, that is heavy, more than the running. So a helper builds no test
  program and runs no Rust tests. It type-checks its code and the tests it writes, as a capped unit with one compiler
  (`cargo check -p glaukopis-core --lib --tests`, and clippy the same way), runs `vitest` of the files it touched and
  `svelte-check`, and says in its report which tests it wrote and that they have not been run. Where its part cannot
  be judged without running it, as a measurement it was asked for or pages that are to be looked at, it runs that
  alone, once, when its code checks: what is found only by looking is still looked for.
- The main thread, when the helpers' work is put together, and not after each: the quick checks, clippy, the Rust
  tests of the modules the step changed (`cargo test -p glaukopis-core --lib pages::` for the engine), and the new
  scripts of what was built, with their pictures looked at. An older script runs only where the step changed what
  it covers; one a helper ran is not run again unless putting the work together touched its part. Where the main
  thread builds a part itself, it type-checks that as a helper does, and runs its tests with the rest.
- **While a fault is being mended, only the test that failed is run**, by its whole name with `--exact`, and no group
  of tests with it (the owner agreed, 2026-12-16, after one part of 27d ran the same group five times over, five
  minutes each time and the building besides). The rest of what the step runs is run once, when that test passes.
  This holds for helpers and for the main thread.
- **27f and 28 are built one after the other**, with no other session building beside them (the same day).
- **Sessions that build steps side by side** each keep to this, and run their heavy builds as capped units with one
  or two compilers, reading `MemAvailable` first and waiting where less than 6 GB is free.
- **The whole of the tests and the long dice are GitHub's** (the owner, 2026-12-15: the time on tests cut where the
  end is not the worse for it). GitHub runs `cargo test --workspace` and the rest of `tests.yml` on every push, and
  on every push to this branch `dice.yml` throws the long dice (`GLAUKOPIS_DICE=20`, the tests of `book_tests.rs`
  in a build that is optimized). Neither is run on the computer in a step. A step pushes what it has put together,
  and is done when both runs of its last push have passed (`gh run list --branch typesetting`; `gh run watch
  --interval 60` waits for one): what fails is mended in the step. A session looks at both as it begins too, and mends
  what the last step left failing before its own.
- **GitHub is asked seldom** (the owner, 2026-12-16, after several sessions were refused by GitHub for asking too
  often): `gh` shares one allowance of requests an hour among all the sessions of the owner's account. A run is waited
  for with `gh run watch --interval 60`, never with its default of every three seconds, or looked at with `gh run list`
  every few minutes; nothing asks GitHub in a loop. A session that waits for another's push reads
  `origin/typesetting` in this repository, which a push from any of its worktrees moves, and fetches nothing for it.
- **At the end of the plan, and before a package the owner is to rely on**, everything is run on the computer as
  well, as a capped unit each after the other: `cargo test --workspace`, every script (`pnpm e2e`), and the long
  dice from a copy of the optimized test program (`cargo test --release --no-run`, the copy in `target/copies/`,
  run from `crates/core` with `GLAUKOPIS_DICE=20`).

**13. What is seen is what is printed.** Stage A. *Read*: `plan.md`, *What remains* A, *Kept open*; `progress.md`,
what was left for the stage then called 9 or 10 of the PDF.

- *To begin from*: the engine writes a PDF of its pages in its tests (`pages/drawing.rs`, `pdf`), by Typst's own step
  (`typst_pdf`) from the frames it draws, with what words lead to (`pressed`) and no bookmarks, since that step makes
  them only of headings Typst set. What is exported and printed goes another way: `export::export_until` has
  `document.typ` written (`document/typst.rs`, `formats/typst.rs`) and set (`export/typeset.rs`), and printing has a
  child of its own (`export/served.rs`; `preview_ready`, `preview_made`, `preview_print_pages`; the commands
  `document_preview`, `document_print_pages`, `document_export`; the window's `src/lib/print/`). The pages' child
  (`pages/served.rs`) is handed the document whole with its design and what was adjusted (`src/lib/api/pages.ts`,
  `src/lib/document/designs.ts`): what is printed is asked of it with the same. An anonymized document goes through
  `Document::for_readers` at the doors of `export/mod.rs`, and must here. The library under Typst's step (krilla
  0.8.2, in `Cargo.lock`; the core does not name it yet) has bookmarks, what a document says of itself, and the
  boxes of a page for where it is cut and how far past it is printed.
- *The main thread*: the call by which the pages of a side are written as a PDF and drawn for the system's printing,
  through the pages' child. Last, the old way out: the text written for Typst, the export of a Typst file, the child
  that set for printing, `export/both_ways.rs` and `export/measured.rs`; what of `export/typeset.rs` the engine
  still asks (the fonts, Typst's library) is moved to the engine.
- *A helper*: the PDF written by Glaukopis itself, from the pages as they are drawn straight to the library: letters,
  each with a place and an angle of its own (*Kept open*); shapes, grounds and shadings; pictures; what words lead to;
  bookmarks by the document's divisions, named as its contents names them; what the document says of itself; the box
  of a page where it is cut, with what is printed `past` it. Held to Typst's step on the documents that are tried,
  both drawn to pixels and laid over each other. The library is named as the core's own, as others that came with
  Typst were in steps 1 and 6: nothing new is fetched, and it is in the credits.
- *A helper*: the window. Export to PDF and printing by the new call; the scripts `export`, `print` and those that
  make a PDF.
- *Done when* a document exported to PDF, and one printed, is page for page what the window shows, also where
  something was adjusted by hand; the PDF has its bookmarks; no Typst file is exported and none is written to print.

**14. The other files made of the design.** Stage C, its first half. *Read*: `plan.md`, *What remains* C, and of
*The fonts and the types* what is said of the manuscript and of the types that stand on it.

- *To begin from*: Word, Writer, web pages, e-books, LaTeX and Markdown read the old form, `DocumentFormat`
  (`crates/core/src/formats/`), which every type's file says in `look`. **Not all that `look` says is of how a
  document looks**: a type's reference style is in it (`style`), and so are things as whether lines are numbered and
  what a bibliography is called. Only the novel, the textbook and the article have a `design`.
- *The main thread*: first, on one page, what of `look` is of the pages and what is of the document; the second
  stays with the type under names of its own. Then what the other files read of a design, in one place: for every
  kind of paragraph and of words its font, size, line spacing, weight, alignment, indents, room and colour, as `Look`
  has them when the design is read; of the page its size and margins; how things are numbered. And a design for the
  general *Manuscript*, by looking: one column, Liberation Serif at twelve points, lines far apart, wide margins, a
  number on every page; the types of journals, publishers and style guides stand on it from here
  (`Templates::designed`).
- *A helper*: Word and Writer. One column in the order of the tree; a style for every kind of paragraph and of
  words; real headings; notes; a contents and lists that the program fills; page numbers; the size of the page, its
  margins and the line spacing exactly as the design says. No box is imitated.
- *A helper*: web pages and e-books, with the fonts, sizes and colours of the design.
- *A helper*: the LaTeX file and Markdown, as plain as Word.
- *Done when* every kind of file is made without asking the old form how anything looks, and a manuscript in Word
  has the margins and the line spacing of its pages.

**15. The old form out.** Stage C, its second half.

- *To begin from*: some forty files name `DocumentFormat`, in the core and in the window
  (`grep -rl DocumentFormat crates src-tauri src`): among them the checklist's count of lines, the look of tables in
  the editor, the room between lines there, the numbering of figures, the search, and what the chooser says a type
  brings.
- *The main thread*: `formats/` and `look` out of every type's file, with what checks the types
  (`scripts/check-templates.mjs`, `resources/templates/README.md`) and the contract. Before it goes, the last commit
  that has what the journals' types said of their pages is written into `progress.md`, for when those types are made.
- *Two helpers*: what the window read of the old form, each a half of those files, asking the design or what the
  type keeps instead.
- *A helper*: the tests and the scripts of the old looks, deleted or made anew; the guide (*What you are writing*,
  *Printing and exporting*).
- *Known, and as it is to be*: until the types are made, a document whose type is none of the novel, the textbook,
  the article and the manuscript has the plain pages in every kind of file, where the old form gave it a look.
- *Done when* nothing reads the old form, and every script has been run once.

**16. The fonts.** Of stage D. *Read*: `plan.md`, *The fonts and the types*; the beginning of D.

- *To begin from*: the fonts are those of the computer, and where they are compiled in those that come with Typst
  (the feature `embedded-fonts`; a package for Linux leaves them to the system, `packaging/arch/PKGBUILD`). A style
  names one family, and what that lacks is set in whatever has it, unsaid. `resources/` comes whole with the program
  on a computer (`src-tauri/tauri.conf.json`).
- *A helper*: the files in `resources/fonts/`, each with its licence, where it was taken from and which version;
  found before the computer's own of the same name, on every system; the packages no longer depend on packages of
  fonts; the credits. They do not go into the app for Android. Some 24 MB.
- *A helper*: a document carries the files of the fonts it is set in that do not come with Glaukopis, among its files
  as its pictures are, so that they are synchronized and shared with it and the pages' child is given them.
- *A helper*: where a font is not there the pages say so, and with which it was set (`Trouble` in `pages/told.rs`);
  where a font is chosen it is told whether it is Glaukopis's, the computer's or the document's.
- *The main thread*: how a font is found, by all three; a script with no font installed.
- *Done when* on a computer with none of the fonts installed the pages are as on any other; a document set in a font
  of the writer's own is set the same where that font is not installed; and a font that is nowhere is said.

**17. From a file to the document that is printed, and the sketches of stage B.** *Read*: `plan.md`, *From a file to
the document that is printed*, *A text and its box*, *Pages laid one by one*, *Texts that are tied*;
`sketches/src/` for how the sketches before were made.

- *A helper*: the type chosen where a file is brought in; numbers written into names left out there, said and to be
  turned off (`crates/core/src/import/document/`, `src/lib/documents/DocumentDialog.svelte`).
- *A helper*: where the type is chosen it says what the document has of it, with *Add*, and how many of each division
  the document comes to.
- *A helper*: what an element is, seen at its row and over its name and changed there, for all rows that are chosen;
  the number of an element in its menu.
- *The main thread*: the sketches, numbered on from 18, of all that the three headings say: a text dragged out of
  the running text; a box given an element, with **Heading**; an element dragged from the list; a text through
  several boxes, numbered, its order said by hand, and what holds for all of them; a page laid by hand, with what has
  no box after it; a design made of a page; a tie made, and the three ways with what each found.
- *Done when* the case the plan measures by is done in the steps it names, with a type that has divisions today; and
  the sketches are there for the owner. *Then it waits*: step 19 is built on the owner's word of them.

**18. Every text in every box alike.** Stage B, the engine. *Read*: `plan.md`, *What remains* B, *A text and its
box*; here, *How the parts fit together*; `progress.md`, steps 5, 6 and 11.

- *To begin from*: all text is set by one means (`poured` in `filling.rs`), but the box of the running text alone is told
  what is in its way; what another box carries is set with nothing in its way (`Into::alone` in `filling.rs`), goes on
  only on a later page (`boxes` there), and is carried by the name of a part (`Carries::Part`, `carries`).
- *The main thread*, since the engine is thought by one head: what holds for the running text holds for a text in any
  box, what is in its way, its notes, its columns; a box carries one element itself; a text goes on in the next box
  that carries it, on the same page or a later one, in an order that can be said; what has no box stands in the
  running text. The dice, with boxes that carry elements among what is thrown.
- *Helpers*, each a thing of its own: text made smaller until it fits its box, and of two boxes one under the other
  the lower as high as what it holds; pictures that a design holds of its own; what is said of a column, a row or a
  cell of a table kept by its place.
- *Done when* the pages of the magazine among the tried designs are made by boxes that each carry an element, a
  picture over the edges of two of them with the text of both round it; and all that was right is as it was, as
  quick as before.

**19. Things added, drawn and moved.** Stage B, the window. On the owner's word of the sketches. *Read*: `plan.md`,
*A text and its box*; sketches 8, 9, 14, 14a, 16 and those of step 17.

- *The main thread*: the form of the calls (`src/lib/api/pages.ts`), and how a box that is drawn is kept, for its
  page alone until it is said to hold elsewhere.
- *A helper*: *Add*, a box, a line, a shape; drawing, taking hold of the edges of what is there and of the columns
  of the page; a picture that is added, put into the text at that place and then placed.
- *A helper*: what is there, dragged: a thing placed fixed, a box moved and made larger, how near text may come to a
  picture.
- *A helper*: what a box carries, in its bar, with **Heading**; an element dragged onto the page or a box from the
  list and from the text beside the pages; a text dragged out of the running text; the boxes of a text numbered
  while one is taken, their order said by hand, and what holds for all of them.
- *Done when* those sketches can be done in the program, and a poster is made of a document of a few elements, each
  given to a box.

**20. Pages laid one by one, designs of pages, and what is told of a page.** Stage B. *Read*: `plan.md`, *Pages laid
one by one*; sketches 9, 11, 15, 17 and those of step 17.

- *The main thread*: in the engine, pages that are added, taken away and moved by hand, and a design made of a page.
- *A helper*: another design chosen for a page, and a new one (sketch 15).
- *A helper*: all pages of a long book, those adjusted and those to look at marked (sketch 17).
- *A helper*: the warning beside what no longer fits and at a box that is full, with ways to mend it (sketch 9); the
  list of what was adjusted on a page, what sleeps apart (sketch 11).
- *Done when* those sketches, and two pages of a magazine that face each other are laid by hand: three texts
  beginning on them and going on elsewhere, a picture over the edges of their boxes and a small text between them.

**21. Texts that are tied.** Stage B. *Read*: `plan.md`, *Texts that are tied*; `pages/pace.rs`.

- *To begin from*: the engine ties the running text and one other by itself, in a fixed order (`pace.rs`): that goes.
- *The main thread*: the tie in the engine, between any two texts, of which the one that is ahead waits; where a page
  ends said by hand at a line; the dice with ties.
- *A helper*: the three ways of tying two texts all through, each chosen by itself, with what each found told first.
- *A helper*: the window. A tie made on the pages, shown while a box of either text is taken, listed and let go.
- *Done when* test page 2 is made of two elements that are tied by hand and by their inline numbers, with nothing
  tied that was not said; and four texts in four elements, two over each other on each of two facing pages, are held
  in step through a book by ties. With it stage B is done.

**22. Choosing a type, and a type of one's own.** Stage D. *Read*: `plan.md`, *What remains* D; sketch 1.

- *A helper*: choosing, with one's own text set in each type, and the few choices that a type names for itself.
- *A helper*: a type of one's own, what a document has of design, divisions, parts and requirements saved by a name,
  with the fonts it carries and the pictures of its design.
- *A helper*: a type given to others as a file and taken in from one, and the same on the writer's computers.
- *The main thread*: the styles of a type that a box can take are offered for the text of a box, beside the kinds of
  paragraph and the writer's own (the owner, 2026-12-14: *we should be able to add styles from types when they can be
  taken by a box*). Today the list of the style of a box (`src/lib/pages/boxes/contained.ts`, `textStylesOf`) leaves
  out all of a type's own styles, since some are none of a paragraph, as `title-page`; which can be taken is to be
  known of each style, by the core or by the type, and not guessed by its name.
- *Done when* sketch 1, and a type as a journal asks for it is made of the general manuscript in the window alone,
  nothing written by hand in a file; and a box in a document of the textbook can be given a style of that type, as its
  standfirst.

**23. The types of books and of what is handed in.** Stage D. *Read*: `plan.md`, *The fonts and the types*;
`progress.md`, step 12.

- *The main thread*: front matter numbered by itself, in the engine; and every type looked at, in two languages.
- *Helpers*, each a family, made on the pages by looking: *Non-fiction* and *Academic book*; *Poems*, *Play* and
  *Screenplay*; *Paper*, *Thesis*, *Report* and *Letter*. The novel, the textbook, the article and the manuscript
  are looked at again beside them, and those that stand on another are given their parts.
- *Done when* a whole document is made with each and looked at, and they are among what the dice throw.

**24. The types that are laid page by page.** Stage D.

- *The main thread*: the folds of a leaflet and the spine of a cover, in the engine.
- *Helpers*: *Picture book* and *Magazine*; *Poster* and *Leaflet*; *Book cover* and *Presentation*.
- *Done when* test pages 8, 9 and 10 are made, and each type with a document of its kind. With it stage D is done.

**25. Print: inks.** Stage E. *Read*: `plan.md`, *What remains* E, *What is uncertain*; `words-and-findings.md`,
*Print* and *Smaller trials*. Which profiles of presses come with Glaukopis was asked of the owner (2026-12-15, the end
of `plan.md`): colord's, under CC0, and a profile of the writer's own that the document carries as it carries its fonts.
How that is added and carried is of step 26, where a file for print is asked for; the engine takes any profile.

- *The main thread*: how an ink is said all the way to the file, in the PDF that step 13 writes.
- *Helpers*: pictures and shadings in inks by the profile of the press (`moxcms`, which the program has); special
  inks and black as black ink alone; printed over or cut out, in a changed copy of the library, with what was
  changed written down.
- *Done when* a page with pictures, shadings and a special ink has nothing in it but inks, read in the file.

**26. Print: the standard, the marks, and where it is asked for.** Stage E.

- *Helpers*: PDF/X, in the changed copy of the library or in the file it wrote, and the PDF for archives; marks for
  cutting and folding, and what is printed past the edge; where a document is exported, what is asked of a file for
  print, and what the document lacks for it: a picture not sharp enough, and (the owner, 2026-12-14) something that
  reaches the edge of the page and is not printed past it, where the page is printed past its edge. There the press is
  chosen among the profiles that come with Glaukopis, or a profile of the writer's own is added, which the document
  carries as it carries its fonts (the owner, 2026-12-15).
- *Done when* its own checks pass: a file for a press and one for an archive read in the file as their standards ask,
  the marks and the boxes of a page, what a document lacks, and the script `export-for-print`. That a printer or
  someone with Acrobat checks a file is no part of this plan (the owner, 2026-12-15): the owner comes back to it.

**26a. Print: a booklet on one's own printer.** Stage E (the owner, 2026-12-14). *Read*: `plan.md`, *What remains*
E, and the end of *What the owner answered*; how step 13 prints (`src/lib/print/`, and `pdf.rs` of the pages).

- *The main thread*: in the engine, the pages as they are made laid two to a sheet, on both sides, in the order in
  which the sheets are folded once, one inside the other, and stapled through the fold: the last page beside the
  first, the second behind the first; with empty pages at the end where four does not go into their number. Pages
  that are larger than half the sheet are made smaller until they fit it, all alike and unasked, and it is said.
- *The main thread*, as a choice that moves nothing unless it is made: the pages of the inner sheets moved towards
  the fold. A sheet reaches further out at the outer edge than the outermost by the thickness of the sheets that are
  round it, and loses that where the booklet is cut after it is stapled; so the pages of a sheet with *n* sheets round
  it are moved *n* times the thickness of the paper. The paper is asked for by its weight, as the pack has it, and
  its thickness reckoned as for ordinary paper: a tenth of a millimetre at 80 grams a square metre, and by the weight
  from there. Who knows the thickness says that instead. A booklet that is not cut needs nothing moved, and the
  choice is said so.
- *A helper*: where a document is printed, that it is made a booklet, with the choice and the paper; for a printer
  that prints on one side only, the fronts of all sheets printed first, and the backs when the pile has been turned
  and put in again; and where a document is exported, the booklet written as a PDF, to be printed elsewhere.
- *Done when* the sheets of a booklet have the right pages beside each other and back to back, the inner ones moved
  by what was said, read in the PDF of it; and the owner has printed one and folded it. With it stage E is done.

**27. Keep the pages.** Stage F. *Read*: `plan.md`, *What remains* F; sketches 12, 13; `words-and-findings.md`,
*Changes after the typesetting is finished* and the trial's *Changes to the finished book*.

- *The main thread*: in the engine, a paragraph set a line shorter or longer, and the pages kept by doing so nearby
  once that is turned on; the trial's measuring made a test.
- *A helper*: the window, with what it says it did.
- *Done when* sketches 12 and 13, and a division no longer ends with two lines on a page of their own where a
  paragraph before it can give.

**27a to 27f: what the owner said of the list of what is not right** (2026-12-15; the list is in `to-be-tried.md`). Each is a
step of its own, and none needs another but where that is said. All of it is settled with the owner: what stands here is to
be built, and what does not is not. Where a step says how a thing can be kept or made, that is the ground as it looked
when the plan was written, and another way that comes to the same is as good. In each, beside what it names: the words in
English and Bokmål, the guide, a record of what was decided, the tests, the contract where it changed; and what is
built is taken off the list in `to-be-tried.md` and said there among what can be tried.

**27a. Copying text.** *It should copy as it is shown in the text view, so instead of "\\" for line breaks, it should be line
breaks etc.*; *copy what is selected only*; into another program *as it is shown or as plain text*, and within Glaukopis *as it is
represented in Glaukopis*. *Read*: `src/lib/editor/clipboard.ts`; where `RichText.svelte` calls it; `src/lib/pages/under.ts` and `places.ts`;
record 0195 for what a click takes.

- *What is wrong*: the plain text put on the clipboard is Org (`copiedText`, by `writeBlocks`), as record 0041 decided, so other
  programs are given its signs. And in the HTML beside it a point of a list and a quotation are a `p` with `data-kind`
  (`copiedHtml`, the schema's `toDOM`), which says nothing to Word.
- *The main thread*: **plain text as it is seen**: a line break a new line, a blank line between paragraphs and none between points
  of a list, no signs for italics or anything else, a citation as it is shown, *(Nagy 1979, 73)*, points with their bullets,
  numbers or boxes and set in by their depth, a table a line to a row with tabs between its cells, and the words of a note in
  brackets where it stands. `wordsOf` in the same file, what is copied where Org fails, is the beginning of it.
- *The main thread*: **HTML with lists as lists and quotations as quotations**. `src/lib/project/model/html.ts` writes nested lists
  for showing a text, each point holding its paragraph. Pasted into Glaukopis it still gives back all there was: kinds,
  indents, numbering, citations, notes. Text in Org that is pasted is read as it is now; the Org files, and the history shown
  as Org, are as they were.
- *A helper*: **words selected on the pages** by dragging over them, through lines, paragraphs, columns and pages, shown as a
  selection is, and copied with Ctrl+C; Escape or a click lets go. The map of a page has every word with its place in the text
  (`MapWord`, `MapLine`). It is taken from the document by those places and not from what is drawn, and goes through the same
  two functions as a copy from the text: so the hyphen of a word divided at the end of a line is no letter of it, and the end of
  a line no line break. What is selected is copied and no more: half a word is half a word. What the program makes (a contents, a
  page number) is copied as the words it shows. A drag that begins at something taken moves that, as now (`moving/`), and one
  that begins anywhere else in a text selects.
- *To be changed with it*: `clipboard.test.ts`; the scripts `org`, `copying` and `paste`, which hold that a copy is Org; in the guide
  *The clipboard* under *Your document as Org*, and *Copy the citation*; an addendum to record 0041, and to 0090, which has the
  citations among copied words by their keys.
- *Done when* a text with a line break, italics, a citation, a note, a list within a list, a table and a quotation is read from
  the clipboard as it is shown, copied from the text and from the pages; a word divided between two pages is whole; pasted back
  it is the text it was; and the HTML, read by Pandoc, has the lists and the quotation.

**27b. Boxes as the owner wants them.** *Read*: records 0206 to 0208; `filling.rs`, `paging.rs`, `drawing.rs` of the engine;
`src/lib/pages/drawn-boxes.ts`, `moving/`, `told/`.

- *The main thread*: **nothing is printed beyond a box** (*Instead of overflowing, do not print beyond the box. We do not need to
  continue the text at the end*). A line that has no room is left out whole, and so is a picture or a row of a table. Two
  things do otherwise now, and both go: a box that is full is filled once more with any height (`fill(ANY, …)` where `over` is said
  in `filling.rs`, and the same of running text that was made smaller, `made_smaller`); and what the last of several boxes
  drawn for one thing has no room for waits, and stands after all text (`drawn_again`, `hold_for_named`). What was to begin in a box
  whose page never comes still stands after all text (`left_of_drawn`), since no box has it. The sign at the box, how much is
  left over, and the ways to mend it stay; the window and the guide say that it is not printed, where they say that it is set
  past the foot. A word wider than its line is step 27d's.
- *The main thread*: **a box that is drawn goes to the page with most of the text of the page it was drawn on** (*Yes, let a box go to
  the page with most of the text it was drawn beside. It should still be easy to move it somewhere else if it is wrong*). Now it goes with the
  first letter of that page (`Goes::Letter`, and `drawBox`, which says which letter). Kept by the letter in the middle of that text
  instead, it is on the page that has the greater part of it. The page is asked for that letter as it is made without the box,
  and one that has had its page is remembered (`State::pinned`), so that the box does not push the letter away and then follow
  it. A box that names something written on that page goes with that, as now, and pages laid by hand keep their boxes.
- *The main thread*: **a box of words is printed also where nothing else is on the page.** A page with nothing of the document on it
  shows no words (`Page::is_empty`, asked in `page_drawn` of `drawing.rs`, in `map.rs` and in `told.rs`), which is meant for a page left empty
  before what begins on the next. It is to hold for such a page alone: one that has a box of its own, drawn or of a design
  laid by hand, or that is the first, is no such page.
- *A helper*: **a switch that shows the borders of all boxes**, in the bar over the pages (`PagesTools.svelte`), a thin line round each on
  the screen alone, also of a box with nothing in it, of the running text, of the head and of the number; kept as a setting of
  this computer. And **a box that was drawn can be dragged to another page** (`moving/Dragged.svelte`, which moves it on its own page
  alone), the pages scrolling where the pointer comes to their edge; from then on it goes with the text of that page, also where
  it contains something written elsewhere.
- *A helper*: **it is said before a document is printed or exported that a box does not show all its text**, each box by what it
  contains and its page, leading to it as a lack for a press does (`src/lib/print/`, `ExportDialog.svelte`, `for-print.svelte.ts`); nothing is held back. It is
  said of every kind of file made of the pages, and in none of Word and the others, which have the text whole.
- *A helper*: **what stands at the edge of the page.** Words in a box that reaches past the edge, as the caption under the magazine's
  picture page (`picture` in `magazine.json`), begin at the margin of the text and no further out. A lack for a press is said where letters
  stand past the cut or so near to it that they may be cut (`lacks.rs`, which passes over letters now). And what lies across two
  pages that face each other is in the map of both (`Running::facing` has it for drawing; `map.rs` has not), so that it can be taken on
  either, and what is said of it is said of the one.
- *Done when* each is tried by a script in the running application; a box goes to the same page however often the pages are made
  and whatever was changed before it, in the dice too; and a book whose boxes are too small has nothing past any of them.

**27c. Labels of images, tables and formulas.** *An [image] should not automatically be a figure in the interface. Only when adding an image
or something else and calling it a figure, should it get the "figure 1" caption. It should be possible to add other captions too*; and
*there should be a way to say that all images or formulas or tables have the standard caption. I just don't want it to be the default*. *Read*:
`reading.rs`, where `caption-figure`, `caption-table` and `equation` are counted, and `counting.rs`; record 0203; the guide's
*Figures*, *Tables* and *Cross-references*.

- **What it is for the writer.** An image is an image, and what is written under it is its caption, with nothing before it. It can
  be given a **label**: *Figure*, *Table*, or one of the writer's own, as *Map* or *Plate*, written where it is chosen and then in the
  list for the rest of the document. The same of a table. Each label is counted by itself, so that *Figure 2* comes after *Figure 1*
  whatever stands between; each can be pointed to from the text. A formula's label is its number, *(1)*.
- **The document type says how a label looks and is counted, never whether there is one**: *Figure 1.*, **Fig. 1.1**, over or under. No type gives
  one, the thesis neither. Now `caption-figure` and `caption-table` of `pages/plain.json` are numbered and all types with them but a few;
  *numbered* of those goes from every type.
- **Where it is chosen**: in the panel of the image in the text, in place of *Number*; in the menu of a table; and on the pages, where
  the choice of where a thing holds offers **All images**, **All tables** or **All formulas**, as it does for everything else. Said so, one by
  itself can still have none or another. A type of one's own saved from such a document has it.
- *The main thread*: how it is kept and counted. A way that fits what is there: `label` of the image, the table and the formula, nothing
  where it is as was said for all of them, empty for none, else the name of a label, in place of `numbered`; the design says the
  same for all (`labels/figure`, `labels/table`, `labels/equation`, none from the start); a label of one's own is kept in the document with its name, and is
  set by the style of the figure's caption with its own word in place of *@figure*. `numbered` as it was written before is read: yes is
  *Figure* or *Table*, no is none. A document whose type gave its images numbers has none until **All images** is said: the owner knows.
- *A helper*: the window: the panel, the table's menu, the pages, the numbers shown in the text, the choice of what words point to.
  What has no label is pointed to as it is now where it has no number. The words of the interface and the guide say *image* of an
  image, and *figure* only of what has that label.
- *A helper*: the other kinds of file: Word (a field of its own for each label), Writer, LaTeX, the web; the lists of figures and of
  tables, which have what has that label; documents brought in, where *Figure 1:* before a caption gives the label
  (`import/document/captions.rs`) and no label is given where there was none.
- *A helper*: **the width of one image among several beside each other**, asked on the pages, does what it does in the text: that one is
  as wide as asked, and the others share what is left. `shares` in `figure.rs` follows what the text says of each (`wide`) and not what the pages
  do.
- *Done when* a document with images without a label, with *Figure* and with *Map* among each other is the same in the text, on the pages,
  in the PDF and in every other kind of file, with what points to them; **All images** and one without; and the guide read through.

**27d. Lines, margins, formulas and words too wide.** Of the engine, with their settings. *Read*: `down.rs`, `keeping.rs` and `on_pages.rs`; `within.rs`; `formula.rs`
and `export/asked.rs`; record 0216.

- *The main thread*: **margins never begin a page** (*I am not sure why it is necessary with a new page when the top or foot margin changes.
  Also, why would the top and foot margin ever change mid page?*). Said within an element, the left and the right hold from where its text begins
  on the page to where it ends, and the top and the foot from the next page that begins in it to the first that begins after
  it. Now whatever an element says of its pages gives it pages of its own (`Within::paged`, by the paths `pages/` and `uses/`), and what comes
  after it begins one too. That stays for what makes a page another: its size, its boxes, its columns, which design it has. The
  inner and the outer are the left or the right by the side the page is on, also where a paragraph goes on over the spine; notes,
  pictures and tables of the element keep to its sides; heads and numbers stand as the page has them. Margins said of one page
  alone are as they are.
- *A helper*: **the least lines that stand alone** (*Should it not be possible to say for a text how many lines are allowed to stand alone
  on a page? Then the engine will try to make it so, and warn when it is not possible without making something else wrong*). The top and the foot of a page have
  it (`widows`, `orphans`, under *Keep together*); the same is to be said of **the last page before what begins a page**, beside them, and held
  as `end_alone` of `keeping.rs` now holds for one or two lines: by paragraphs before it given a line fewer, so that the page before holds
  them, or a line more, so that enough come over. And where any of the three is not kept it is said at the place, wherever it
  is: `broken` of `on_pages.rs` looks only near something adjusted by hand. How often that is in a long book with nothing adjusted is
  measured (`trial/text/`), and that it costs no time that is felt.
- *A helper*: **a formula breaks where the writer says it may** (*Should not the user be able to say where a formula can break in two?*), and
  only where it has no room in one line; in a line of text and on a line of its own alike. A button in the panel of the formula puts
  the mark where the cursor is, written as TeX has it (`\allowbreak`), between two parts of the formula and not within a fraction or a pair of
  brackets that grow, where it is said that it cannot be. The formula is set whole where it has room, with the same width as without
  the mark; broken, each part is set by itself, the sign it is broken at with the room it has about it, and on a line of its own
  what comes after the first is set in. One with no mark is made smaller, as now. LaTeX is given the mark; the others the formula.
- *A helper*: **text stays inside its cell** (*Should not a text stay inside its cell?*), and inside its box. A word that is wider than its line
  is divided where its language allows, also where dividing is turned off; and where that is not enough it is broken at the side,
  with no hyphen. A cell grows downwards as it must. `Line::too_full` in `lines.rs` is where a line has more than its room.
- *A helper, with one of these*: *Text on the same line*, of a heading, is grey where it would do nothing: where the heading or the paragraph has
  a ground, the paragraph a large first letter, or the heading goes over several columns (`runs.rs` decides it; `runIn` in
  `everything/settings.ts`).
- *Done when* the dice hold to each in boxes and cells of many widths; a text whose margins change in the middle of a page is looked at,
  at the left and the right of a spread, with a note and a picture in it; and what is asked and cannot be had is seen to be said.

**27e. The authors of a chapter, contents and registers, the screenplay.** *Read*: `made.rs` (a title block, a contents, the lists); record 0211;
`aboutOf` and `documentOf` in the project's model.

- *The main thread*: **the authors of a chapter stand where the document type puts them**: under its name, over it, or nowhere (*The name should
  come wherever the document type puts it. If it does not put it, it is nowhere*). It is said of a division beside the style of its name
  (`parts/<division>` of a design), with a style of its own, and can be said otherwise for one document as any setting. No element is
  put in for it, and it makes no difference whether the text is written in the chapter or in an element under it.
  - Only what is written in the chapter's own *Document properties* counts (*We should not print authors not asked for*). **`documentOf` gives a
    chapter without authors those of the book**, which is what the window shows in grey: its `from` says whose they are, and those that are not
    the chapter's own are not sent. An editor of the book who wrote a chapter is written as author on that chapter.
  - The types that put them: the academic book and those based on it, under the chapter's name, as its title block under a chapter
    looks now; the magazine, where its byline is. All others nowhere.
  - An anonymized document has none. Where the writer has put a title block about the chapter under it, the names are printed
    there alone. The title and the authors of the document itself are printed where a title block is put, as now.
  - The same in Word, Writer, LaTeX and on the web, which are told it as they are told the number of a heading (`told`).
- *A helper*: **a contents lists what the writer chooses.** Beside how deep it goes (`contents/upto`): **what it lists**, the names of elements, their
  first words, or both, which is the name, or the first words where there is no name; **in which order**, that of the document or of
  the alphabet of its language (`icu_collator`, which is in the program already); and **which elements**, all so deep or those of one
  part or division, as the poems and not the parts of the book. First words are the first line of verse, or as many words as have
  room in one line. What is said holds for one contents alone where it is said there, so a book of songs has one of titles and one
  of first lines, each an element with a name of its own. In the type *Poems*, a poem without a title is in the contents by its
  first line. In Word and Writer, where the program's own field cannot do it, the list is written as it stands on the pages.
- *A helper*: **the screenplay follows the rules of its trade** (*it should perhaps be followed?*). Where a speech goes on over a page, *(MORE)* stands
  under it, and the name of who speaks with *(CONT'D)* over what goes on. The engine is given it as what a style says of words
  before and after a break between pages, not as something of screenplays. The rules noted in `screenplay.json` are from Wikipedia: they are
  read first in a better source (*The Hollywood Standard*, the guides of the Academy or of Final Draft), all of them, among them where a
  speech may be parted and what Norwegian scripts write; what is otherwise in the type is mended, and the source noted.
- *Done when* a book of chapters by several authors with one that has none, a book of songs with two registers in Norwegian (æ, ø and å
  last), and a screenplay of some length are looked at, on the pages and in Word.

**27f. Less memory, and two things that follow what is moved.** *Read*: `served.rs`, `book.rs`, `letters.rs`; `model/portable.ts`, `changing/fonts.ts` and `profiles.ts`; `model/table-parts.ts`, `tables/same-cells.ts`.

- *The main thread*: **less memory** (*500Mb sounds acceptable for a long book, but it would be great if it could be reduced*). Some 520 MB are held
  for a book of 586 pages while its pages are shown and ten minutes after. 160 of them are the letters, 72 bytes each as Typst
  has them, which can be a third. What the rest is has not been measured: that is done first, and what is done is chosen by it.
  Following a change and throwing the wheel through the book take no longer than before, measured before and after.
- *A helper*: **a profile that a printer sent** is shown in the library as used by the documents that carry it, and follows an element
  that is copied with its document's settings into another document, as fonts do in both.
- *A helper*: **what was adjusted of a table stays with it** where the whole table is dragged elsewhere in the text, or cut and pasted,
  in the same document and into another: of the table, its columns, rows and cells. The binding of the editor makes a new table in
  the shared document, so what was kept at the old one no longer finds it. The same is tried of an image and a formula, and
  mended where it is so.
- *Done when* the memory is measured again and written down with what it was; and a table with a wide column and a coloured cell is the
  same after it was dragged, cut and pasted, and undone.

**28. The change-over.** Stage G.

- *Helpers*: documents written before, converted, which is their texts alone (the owner, 2026-12-16: *We don't care about
  earlier types or looks. Nobody has typeset anything with earlier versions*; the texts a little, and they can be copied
  where they cannot be converted): a conversion of types and looks was built that day and taken out again on that word;
  the guide whole and the words in both languages. Designs and types
  of one's own between two computers and with someone a document is shared with are step 28a, at another time (the
  owner, 2026-12-16: they cannot try that now). The owner asked the same day for an Arch package at once, made while
  this step is begun (0.3.3-8).
- *The main thread*: every script; what is known not to work, for the owner; the installers for Windows and macOS
  only when the owner asks, and tried by them.
- *Done when* the owner says so. Nothing goes into `main` before.

**28b. What the owner said of the list, the second time.** The owner went through what is known not to be right (`to-be-tried.md`)
on 2026-12-16. All of it is settled: what stands here is to be built. Where a step says where in the code a thing is, that was
read on that day; another way that comes to the same is as good. *Read*: records 0204 (fonts), 0209 (ties), 0217 and 0219 (what has
no room, and what is too wide), 0200 (everything about one thing) and 0029 (kinds of one's own). Beside what each part names:
the words in English and Bokmål, the guide, one record of what was decided with addenda to 0029 and 0204, the tests, and the contract.
It can be one session with three helpers, as it is cut here.

*The main thread*: **how a kind looks is said in one place.** *For me it seems unintuitive to change in one place of the text view how a
kind that pertains to the whole document should look*; *it should be possible to change a kind that is not in use*; and of a button
**Look**, that it should *take you to the place where the look of the kind is set, not to a place on the pages*.

- *What is wrong*: the dialog of a kind of one's own (`project/PassageKindDialog.svelte`) keeps a font, a colour, a size, spacing and more
  with the kind (`look` of `PassageKindRecord`), which only the text view reads (`passageKindsCss` in `editor/kinds.ts`). The pages and the files
  read the design, `styles/<the kind's id>`, which is what **Everywhere like this** writes. `OwnKind` of the core has no look at all.
- **The dialog has the name, what the kind is based on, and the button Look.** *How it differs* goes, and with it `editor/kind-rows.ts`, `look` of
  the record and all that carries it: `changing/passage-kinds.ts`, `model/portable.ts`, `model/import.ts`, `document/own-types.ts`, `document/carrying-fonts.ts`,
  `org/properties.ts` with `org/of-project.ts` and `org/read.ts`, and the kinds remembered across documents (`settings.passageKinds`,
  `own-kinds.svelte.ts`). What an earlier version kept there is passed over where it is read (the owner, the same day: earlier looks do not
  matter). Where a kind is being made, **Look** makes it first.
- **Look opens the panel of everything that can be said, on the kind itself**, whether any text is of that kind or not: the name of the kind
  at the top, the path *Document* and the kind, nothing marked on the pages, and the pages where they were. What is said there holds for the
  whole document, is said under `styles/<id>` as **Everywhere like this** says it, and is a step of undo as any other; no other place to
  hold is offered. The pages follow it as they follow any adjustment.
- **The kinds that come with Glaukopis have it too** (*yes*): a submenu **Look** in **More…** of the kind menu and in the menu of the kinds
  of words (`moreItems` and `wordsItems` in `editor/WritingTools.svelte`), with the kinds in their groups and the writer's own last.
- *From where*: the panel is already shown with nothing taken, of the whole document (`over: 'document'` in `pages/ways.ts`,
  `AskedOf::Document` in `pages/everything.rs`, `now` in `adjusting.svelte.ts`). A kind is another such way, with the kind's id: the core is asked for
  the look that the design gives that style (`Design::paragraph` or `Design::words`, with the writer's own kinds), its path and what is said
  by the name of a colour or a font (`said_by_name`), with no place in a text. `groups.ts` gives it the groups of a paragraph or of a word, less
  what can be said of one place alone. It is asked for from the text through `pages/going.svelte.ts`, as `showOnPage` is: in the
  pages beside the text, or in their own window, or else the side turns to its pages.
- *To be seen to*: where an element is carried into another document with its document's settings, and the kind has another id there,
  what those settings say of `styles/<id>` is to be said of the kind by its new id.
- **The text view shows what of a kind is set on the pages, and decides nothing**: whether it is italic, bold or in small capitals, and its
  colour, of every kind, where that is otherwise than the text's. The core tells it with the rest that a text shows of the design
  (`Shown` in `export/form/window.rs`, asked by `design_shown` with the writer's own kinds, kept by `shownAt`); the style sheet in
  `ProjectView.svelte` is made of that, for each document by its own design, since a project may hold several. What else a kind is
  shown by there stays (`CUES`). A colour is made readable on the ground of a dark theme.
- Italics, bold, underlining, small capitals, raised and lowered letters, highlighting and language are set while writing, of what is
  selected or written next and of nothing else, as now.
- *Scripts*: `kinds-of-passage` changed to it, and a new one: a kind made and given a look before anything is of it, then a paragraph given
  that kind, the same in the text, on the pages and in a Word file; and a quotation's look said in a document that has none.

*A helper*: **nothing is lost or let be in silence.** Of the engine (`crates/core/src/pages/`) and of `src/lib/pages/told/` and `ties/`.

- **Things beside each other that are higher than a page** (`What::Row`, hung in one by `Flow::hung` in `figure.rs`, put in by `pictures` in `down.rs`) are
  never divided, so that a table beside a picture runs off the paper. Where such a row is higher than the highest the text can have on
  a page, what is in it is set under each other instead, each as it would be by itself, a table divided between pages and a picture made
  less to its room. A row that has room on a page of its own is as now, and in a box what has no room is left out and said, as now.
  That it runs off the paper and is not told was read in the code and not seen: a test shows it first.
- **What stands past the foot all the same is told**: a thing of the running text that nothing can hold, and a table turned a
  quarter whose head and first row are higher than the page is wide. Nothing tells of it now: `over` of a box of the running text
  is said only where its text was made smaller (`filling.rs`). It is found in the pages as they were made (`on_pages.rs`) and told as a
  `Trouble` of its own, with its place: a sign there, what it is and that it stands past the page, and a line for each before printing and
  exporting a PDF or a booklet, as a box that does not show all its text has (`print/short.ts`, `ShortDialog.svelte`). Nothing is held back.
- **A tie that does not hold says so.** A tie whose two words came to stand on pages where it does not hold them, because one of the texts has
  no box there or because two ties ask for what cannot both be, is let be, as now, and is told: by the sign of the tie and in its bar
  (`TieBar.svelte`), with which it is, and in the list of what was adjusted on the page. It can be read off the pages when they are made: the two halves
  stand neither on one page nor, where that is enough, on two that face each other.
- **A full stop after an abbreviation ends no sentence** where a paragraph is parted at the end of one (`ends_a_sentence` in `lines.rs`, which knows
  nothing of the language): a short list for each language that the program is written in, *Mr.*, *Dr.*, *St.*, *f.eks.*, *bl.a.*, and a single capital
  letter with a full stop, as in *J. R. Tully*. Where it is in doubt it is taken for an abbreviation, since the speech is then parted at
  another sentence.
- *To be changed with it*: the dice put no word wider than its line into a table that stands beside a picture (`book_tests.rs`, 195405d3), and
  `page_tests.rs` lets a turned table stand past its page: the first goes, and the second holds that it is told.

*A helper*: **the fonts a document carries.** `library/fonts.rs`, `pages/fonts.rs` and `fonts_of` in `pages/told.rs`; `document/carrying-fonts.ts`, `pages/remarks.ts`,
`changing/fonts.ts`.

- **The fonts that stand in are carried too** (*let documents carry its fonts*): where letters that a font has not are set in a font of the
  computer, the document carries the files of the faces that they were set in, and the pages are the same on another computer. They are
  still told of.
- **A font larger than 50 MB is carried, with a warning and the choice to leave it out** (*should get a warning and option to leave it out, not a
  refusal*). Where the document is shared through a server that takes no file so large, the warning says that the others do not get it,
  by what that server says is its most, whatever the size. The limit of 50 MB that is Glaukopis' own goes for fonts wherever one passes:
  `take_in_one` and `keep_font`, the project as one file (`projectfile.rs`), and the files fetched for a shared document (`sharing.rs`).
  It stays for pictures.
- **A font whose file says that it may not be handed on is carried only after a yes**, asked once for each document (*Only the restricted
  ones*: the embedding right *restricted* alone, as `files_of` reads it, and no other of its marks). What is asked says that the font is marked
  so by its maker, that its file goes to all who are given the document, and that the writer may have leave for it. Until there is an answer it
  is not carried.
- *How it is asked*: a message in the window as the pages are first made with the font (`ui/toast.svelte.ts`), which stays until it is answered or
  put away, and the same choice afterwards at its line under the sign in the bar of the pages, where it can be changed. What was chosen is
  kept with the document, by the name of the font, and goes with it. A font left out is told of there as one that this document does not carry.
- An archive's PDF still cannot have a restricted font, and says so.
- *Script*: `fonts-carried`, with a font marked restricted and a limit made small for the trial, as the script `file-too-large` does it.

*A helper*: **two kinds of file, and what the server takes.**

- **An SVG image in a LaTeX file is a PDF beside it.** Pandoc writes `\includesvg`, which needs Inkscape and leave for LaTeX to start it. For LaTeX, `place_files` in
  `export/mod.rs` writes each drawing as a PDF of one page, by krilla-svg as the pages draw it (`pages/pdf/pictures.rs`), under its own name
  and with the ending `pdf`, which the document that Pandoc is given says too; without its details where the document is anonymized. The test of
  LaTeX that takes the drawings out before it compiles (`export/tests/latex.rs`) keeps them.
- **A contents in Writer gives the numbers of pages as the pages have them**, v and x and not 5 and 10: `text:reference-format="page"` is left out of
  `text:bookmark-ref`, in `page_of` of `export/writer/content.rs` and in `export/made.rs`. LibreOffice then writes the number as the style of its
  page has it (tried in 26.8: *iii* before the text, *2* in it).
- **The settings say what the server takes.** *It should be informed in the settings window in the section on sharing and synchronizing what the limits
  are set to.* `/api/info` of the server tells its limits: one file and all files of a shared document, a document's own text and history, one
  file and all files between the writer's own computers (`Config` in `crates/server/src/lib.rs`). `ServerInfo` of the core has each where the server
  tells it, and a server that does not is as before. In the section *Synchronization* of the settings (`sync/SyncSettings.svelte`) they stand under
  the server, in few words and in megabytes or gigabytes; where documents are shared through other servers, those with theirs. On the phone, which
  has the same section, stand those between the writer's own devices alone. `docs/server.md` says it beside the options.
- *Script*: `synchronization`, with limits given to the server.

*The main thread, at the end*: **the list brought up to date.** Out of `to-be-tried.md`, because it was mended before this step: the box
with nothing in it (the switch for the borders of boxes shows it), the placed picture that is numbered, the width of one image among several, the caption
past the edge, what lies across two pages, the window of the pages and the reference added a moment before. Out of it as it should be: the
heading at the foot of a page, the top and foot margins, the press file without links. Out of it, since elements are printed where they stand in
the document and can be moved to where they are to be: figures and tables at the end. Out of it, because it is built here: all that is above. What is new is
said among what can be tried.

*Done when* a table beside a picture on many pages is whole in print, or said; a kind not yet in use is given a look and has it where it is
first used; a document with letters from a font of the computer is the same where that font is not installed; a restricted font is not in a
document before a yes; the LaTeX file of a document with a drawing compiles without Inkscape; and the limits of a server with others than the
usual stand in the settings. The owner's own server shows its limits only when it has been brought up to this version: that is said to the owner,
and a package for it or for trying is made when they ask. Then nothing is marked as next: 28 is done when the owner says so, and 28a waits for them.

*How the steps with helpers went*, which no session on another computer remembers:

- A helper has a worktree of its own, made by hand from `typesetting` (`git worktree add`), and commits every part
  on its branch; its commits are taken in as they come, by cherry-pick or by `git merge --squash`, and the worktree
  is removed when it is done. Never `cd` into one from the main thread: `git -C` and whole paths.
- Each builds Rust in a `target` of its own, or they wait for each other: some 26 GB each for the whole program,
  less for the core alone. Read `MemAvailable` and what the disk has first; two compilations of the core at once
  under 8 GB stand still, so few jobs (`CARGO_BUILD_JOBS`), and what is heavy as a capped unit (`./capped.sh`).
- A worktree whose `node_modules` is a link to the main folder's never runs `pnpm`, which installs through the
  link: the tools are in `node_modules/.bin`. Sixteen test files do not load there (Vite refuses a font
  outside the folder): a throwaway configuration with `server.fs.strict: false` runs them.
- **Each helper builds in a target of its own** (`CARGO_TARGET_DIR=<its worktree>/target`, `CARGO_INCREMENTAL=0`), some 4 GB for the
  core, taken away after it. A target shared with the main folder mixes the helpers' code (step 25): Cargo names `crates/core` and
  `crates/krilla` by their place in the tree, the same in every worktree, so what another helper built after one's last edit counts as
  fresh, and a test runs another's code. The main folder's `target/debug/build/` keeps every build of the past beside the new; what of
  Glaukopis's own has not been touched for a day can be taken away when the disk runs short. Each copies its program away at once, into
  `target/copies/` and never into `/tmp` or the scratchpad, which on the first computer are held in memory (two such
  copies of a gigabyte each were among what stopped the builds of step 24), and names the copy by `GLAUKOPIS_E2E_BINARY`.
- Tell helpers never to wait by `pgrep -f`, which finds its own command, and to leave the long dice and the whole of
  the tests to GitHub (see *How much is checked in a step*).
- `cargo test` builds the program without its window's files: `pnpm e2e:build` again before any script.
- Look at the pages and at the scripts' pictures, also where every check passes: in each step so far something was
  found only so. A new dependency that the core names is in the credits (`src/lib/settings/credits.ts`), or
  `pnpm test` fails.
