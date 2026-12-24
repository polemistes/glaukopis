# Working with the pages

A plan, written 2026-12-23. The owner reads it before anything is built, and says
when to begin.

**It is to be easy to understand how to get to the result one wants.** The owner, of how
it is today: it was difficult even to know whether certain things were possible, and that
made one reluctant to find out. Someone who wants something done is to find the way to it
without getting confused. Everything below serves this, and is judged by it.

The means is one way of working: **a thing on a page is selected, and then changed**, in
the same way whatever it is. The box that holds the text of a novel is selected and
changed as a box on a poster is.

There are five steps. The code is moved, with nothing changed for the writer. The owner
gets a sketch that can be clicked, and judges it; it does not wait for the moving. Only then
is anything built: what the page engine is to be able to do, that the typesetting always starts
at an element under the top of the tree, and then the window, which is written out when the
sketch is judged.

**The obviously right thing, most of the time, is enough** (the owner, 2026-12-23). The program
is not to take care of everything that can happen to a text and its pages: sometimes the writer
moves a page or an image by hand. And what can be done with what is there gets no
infrastructure of its own.

**It is when the text is finished that the pages can be set as they are to be** (the owner,
2026-12-24). It is to be easy to follow them while one writes, and what one says of them is to stand
where it most likely belongs when the text changes; what then stands wrong is adjusted at the end.

**Nothing is explained in the interface** unless one would not understand what happens without
it (the owner, 2026-12-23). It is to be understood by where things stand and what they are
called. The sketches of the pages from December 2026 settle nothing: they were an earlier
model's suggestions.

## What must not change

- The pages, the PDF and what a document says of its design. The page engine is
  changed in step 3 alone, and only in what is listed there. Where something more is wanted that
  it cannot give, the owner is asked first. (Nobody has set a page with Glaukopis yet, the owner
  says, so nothing is converted: documents that are there need not look as they did.)
- What can be said of a thing (*All settings*), and what levels, page numbers, ties, texts
  in step, document types and *Keep page breaks* do. Where they are found may be another,
  if the sketch shows that it should.
- **A commit either moves code or changes what the program does, never both.**

## One kind of page and one kind of box

Settled with the owner, 2026-12-23. The sketch and what is built follow this.

### What a box contains

- **A box is a place, and contains something**: a text, an image, words such as the number of
  the page, or nothing. What can be done with a box, and what can be said of it, is the same
  whatever it contains.
- **A box has a text of its own, or goes on from another box.** The boxes that a text runs
  through are its *run*, and are one unit. A text goes forward through the pages, never back.
  Three columns are three boxes that go on from each other; where they are alike, one box with
  three columns does the same.
- **A text of its own is like a new document, with its element at the top.** Its name is a title
  and not a heading: *Heading*, at the box, prints it, and is off from the start. Its levels are
  counted from it, and its chapters, notes and images are numbered from 1.
- **A text stands in one place only.** What stands under an element that is in a box cannot be put
  in another box: a text in a box of its own always comes from outside the other texts. So nothing
  is dragged out of a text on the pages, and nothing goes back into it. A chapter that is laid by
  hand stays in the text of the book, in boxes that go on from the previous ones.
- **It has no document type from the start.** It takes the font and the size of the document
  whose pages it is on, and has no chapters and no numbering. A type that the writer sets on the
  element holds in the box.
- **There is no main text.** Most document types have a box that contains the element marked
  *Typeset from here*, since a type is made before the element is there. That only points to an
  element, whose text is as any other.
- **Several texts on a page each go on in their own boxes.** Where one has ended before another,
  its box is empty on the pages that follow, unless the writer changes it.
- **Texts are kept in step** as today, all through or by words that are tied to each other.
- **A contents and a bibliography take what stands under the same element in the tree**, whether
  or not it is in boxes of its own, as today. An element is in a contents where its name is
  printed.
- **A box follows the text it stands in, or is fixed on the page**, as the writer chooses. A new
  one follows the text where there is text on the page to follow, and is otherwise fixed.

### New boxes and their elements

- **The writer puts an element in a box, or writes in it.** Where they write, a new element is
  made, with the first letter and not before. It comes last under the top of the tree, beside what
  is typeset, or under the element that the writer has said is the place for such.
- **Elements normally have a name, and nobody is made to give one.** The name stands first in the
  panel beside the pages, where it can be changed at any time. Where none was given, the element
  is named by its first words when the writer leaves the box. From then on it is an ordinary name,
  which the program does not change.
- **When a box is deleted**, its text is still in the tree, beside what is typeset, and is on no page.

### Images, tables and equations

- **One that belongs to a text stays in it.** It is numbered with the others there, and is in every
  kind of file.
- **It can stand anywhere on the page where the text before or after it is** (the owner,
  2026-12-23), and is in its text wherever it stands: in line, where it is written, at the top of the
  page, at the foot, or where it is dragged. Its size, and whether the text flows around it, are
  chosen in all cases.
- **A switch says which page that is**: that of the *Text before* or of the *Text after*. It is
  *Text before* from the start. Only text in the same element counts: where there is none before it,
  or none after it, that choice is grey. Dragging it to the other of the two pages turns the switch.
  To have it on another page than these it is moved in the text.
- **Where it pushes its own text over to the next page, it stays where it is**, as today, since the
  two would otherwise move each other without end.
- **One that is not in the text is in a box** (the owner, 2026-12-23), and is then outside of the
  element that is typeset: an element of its own, named after its file, as on a poster, in an
  advertisement, or at the top of every page. *Add* has both, *Image box* and *Image* in the text,
  so that it is the writer who says which.

### Pages

- **A page can repeat.** For as long as any text on it has more to come, the program adds another
  page like it, with all that is on it: the boxes, the head, the number. It is the page that
  repeats, and not a box. Where a text has no more room and no page repeats, that is told, as
  today.
- **Any page in the row can repeat**, and not only the last: an article that runs, a fixed page,
  and then another article.
- **Two pages that face each other can repeat together.** With a text in a box on the left one and
  its translation on the right one, both are added for as long as either has more.
- **An element can have pages of its own**: a chapter has one that it opens with, and then one that
  repeats.
- **A page that the program has added is a page like any other.** It is only that it cannot be
  deleted or moved by itself, since the text would have it made again.
- **A page that was changed by itself stays for as long as what was changed is still on it**, also
  when the text becomes shorter. One with nothing of its own goes when no text comes to it.
- **A page is added after another page, or after a run.** The menu names the text: *After this
  page*, *After “The aurora”*. After a page, it keeps its place in the row; where the text no
  longer comes so far, it stands right after the last page of the run, and moves out again when
  the text grows. After a run, it always comes after the last page of that.
- **A page that is added has the same choice as a box**: it is fixed, or follows the text, as a page
  with an image that belongs to a scene.
- **A document type is pages of this kind, made beforehand.** In a type with no pages and no boxes
  nothing of the text is on a page before the writer adds a page, puts a box on it and gives it a
  text.

### Documents

- **The typesetting always starts at an element under the top of the tree**, and never at the top. So
  there is always a place beside it for what is to stand in boxes, and for what is not decided on.
  *Not printed* is as today.
- **A new document is made with one element under the top**, which is set as the one that is typeset. It
  opens in that, so that one can write at once.
- **The top is called what the typeset element is called**, until the writer gives it a name of its
  own.
- **The document type and the properties belong to the typeset element.** A file that is imported
  becomes an element under the top.
- **The element that the typesetting starts at is a document**, and the mark that says so, *Typeset
  from here*, is saved in the project. Today it is kept on one computer alone. There can be
  several, as the articles of a collection. One sees the pages of the nearest document at or above
  where one is; at the top, those of the one there is, or of the one that was looked at last.
- **Where nothing at or above is marked**, one sees the pages of the element one is in, as today. The
  first page or fixed box that is added there marks it as a document.
- **The row of pages and the fixed boxes belong to the document.** What follows the text is kept
  with the text, and is right wherever the typesetting starts.
- **A part can be printed alone.** It keeps the look and the levels of the document, and has none of
  its fixed pages.
- **The mark can be moved up or down**, and the program asks whether the pages are to come along.
  Fixed pages keep their place in the row, so some must be moved by hand. The levels shift, so
  chapters may need *Set as*.

### Continued on page 5

There are two more fields: *Page of the next box* and *Page of the previous box*. In a text that goes
on in other boxes the field tells of that text. A line under a text stands in a box of its own, since it
would otherwise move with the text, and what is in that box goes on nowhere. So when the field is added
there the writer is asked, at the box itself, to press the text box that it is to tell about. Nothing is
chosen for them, and until then the field says nothing.

What a field tells about is kept with the field, and not with the box it stands in (the owner,
2026-12-24), so that two fields in a box can tell about different texts. Where the cursor stands at a
field the panel has *Field*, with what it shows and what it *Tells about*, and that text box is outlined,
with a line to it. The page number is always that of the page it stands on.

Nothing is printed already of a box of words where none of its fields has anything to say
(`running.rs`), so the line is gone when the text does not go on.

### A newspaper, as an example

Ten articles begin on the front page, and go on elsewhere among others. Each article has a run of
its own. One run for them all would have to go back to the front page for the next article, and one
that became longer would flow into the first box of the next. All of them stand under one element
in the tree, and the contents stands there too. No box contains that element whole, so each of them
can have boxes of its own. *Heading* is on for each, which gives it its headline and its line in the
contents. Advertisements and the TV programme stand elsewhere in the tree, and so are not in the
contents.

### What the page engine does of this already

By its code and its tests:

- To it the main text is one of the things that a box can carry (`Carries` in
  `crates/pages/src/read/sheet.rs`), and a box can be told to carry it in the window too.
- Several texts each go through boxes of their own, forward through the pages.
- It adds pages for as long as any box that comes again has more to carry, also where there is no
  main text: `four_texts_two_over_each_other_are_held_in_step_through_a_book` in `ties_tests.rs` has
  four texts on pages that face each other, two over each other on each.
- Two pages that repeat together are to it one design, with what is otherwise at the left
  (`left`).
- What is said of a line, a word, an image or a tie is kept with the text it is said of, and so is
  a box drawn on a page that the text has made.
- An image that was dragged out of the text keeps its place on the page, goes along when its text
  comes to another page, and stays where it is when it pushes that text on (`filling.rs`).

What it does not do is step 3.

## How it stands today

### Why it is hard to know what is possible

- **What cannot be done is not shown at all.** On a page that cannot be laid by hand a
  right click gives no menu, and nothing says why. So one cannot tell whether something
  is impossible, or stands elsewhere.
- **Before something is clicked, nothing says what can be done**, but for *Add* and *Levels*
  in the bar over the pages.
- **Actions stand where one would not look.** *Delete the box* is last in the menu *Applies
  to*. *Document types* is in the menu for the size of the pages. To put a box behind
  another is a number, *In front of others*, in the group *Place* under the three dots. A
  page is added from the menu of a page, not from *Add*.
- **What belongs together stands apart**: the bar at a thing, the three dots, the bar over the
  pages, *Levels*, *All pages* and the right click each have some of it.
- **The search finds settings and no actions**, and is seen only after the three dots.

### What can be done with a thing

By the guide and the code. What is in bold is missing, or can be done only at times.

| Thing on a page | Look | Move | Resize | In front or behind | Copy | Delete |
| --- | --- | --- | --- | --- | --- | --- |
| Box | yes | **not the box of the running text, a turned one, or one that stands beside its line** | **the same** | **only as a number, under the three dots** | **no** | yes |
| Image, line or shape placed on the page | yes | yes, **not one that is turned** | **the same** | **only as a number** | **no** | yes |
| Image, table or formula in the text | yes | to a place on the page and back, **not from a cell or beside another** | by dragging; **a formula only by the size of its letters** | | | |
| Cell of a table | yes | | its column by dragging, **its row only as a number** | | | |
| Paragraph, line, word | yes | | | | | |
| Element | yes | into a box | | | | |
| Margin | | | yes | | | |
| Page | yes | **only one laid by hand, and only in *All pages*** | in its settings | | **its boxes, without what they contain** | **only one with a place of its own** |
| The whole document | yes | | | | | |

### What is selected by a click

- The first click takes the paragraph, the next the line, then the word. A box with words
  in it is taken by the path over the bar, or where it has no words.
- **What lies behind something else cannot be selected** where the thing in front is
  taken. Which of them a click takes is worked out by a row of special rules in
  `under.ts`. They were mended four times on 17 and 18 December, each time because
  something could not be taken.
- A right click gives the menu of the page, whatever is under the pointer.
- *Delete*, *Escape* and *Ctrl+C* for words are all the keys there are for what stands on
  a page.

### The code

160 files and 31,500 lines, and 591 tests that take nine seconds. It hangs together
better than most of the program: only three of its files depend on each other in a
circle. But others reach straight into 21 of its files, 102 comments name old plans and
sketches, and there is no one place that says what can be done with what.

## Step 1. Moved, with nothing changed: done 2026-12-23

1. **A `README.md`** in `src/lib/pages/`, for someone who is to change it and has read
   nothing else: what comes from the engine, how a click becomes a thing that is
   selected, how a change is written and undone, which file does what, what must be kept,
   and how it is tested.
2. **One door.** What others may use is named in one file, with a sentence for each thing.
   A second, small one is for what is asked before any pages are shown, so that the window
   starts as quickly as today. What others use and is not of the pages goes to where it
   belongs, as the field that a font is chosen in, which the settings use too.
3. **The circle of three files is undone**: `boxes/contained.ts`, `changes-told.ts` and
   `everything/groups.ts`.
4. **A test** that fails where anyone outside goes another way in, or a new circle comes.
5. **The comments** say the reason itself, and no longer name old plans, steps or
   sketches.

What others take today, counted 2026-12-23 in `src/`, tests left out:

| File in `src/lib/pages/` | Taken by |
| --- | --- |
| `PagesView.svelte`, `PagesTools.svelte` | `project/` (the sides and their bar) |
| `going.svelte.ts` | `editor/`, `print/`, `project/` |
| `window/between.ts`, `window/mount.ts`, `window/asked.svelte.ts` | `main.ts`, `App.svelte`, `api/`, `document/`, `print/`: before any pages are shown |
| `window/apart.svelte.ts` | `document/`, `project/` |
| `request.ts`, `remarks.ts` | `print/`, `document/` |
| `told.ts`, `told/areas.ts`, `ways.ts` | `print/short.ts` |
| `changes-told.ts` | `document/` |
| `choosing/asked.svelte.ts`, `levels/asked.svelte.ts` | `document/window/DocumentType.svelte` |
| `numbers/asked.svelte.ts`, `boxes/in-the-list.svelte.ts` | `home/`, `project/elements.ts` |
| `laid.ts`, `places.ts`, `drawn-boxes.ts` | `project/` |
| `fields/FontField.svelte` | `settings/`, `ui/settings/` |

It is done beside the work on the sketch, by a session of its own in the same folder: this
one keeps to `src/`, `e2e/` and the README, and in this plan writes only that the step is
done. Nobody else builds meanwhile.

*Done when* the test holds, all tests and the 20 scripts of the pages pass, and nothing
the writer sees is another.

## Step 2. A sketch that can be clicked

It opens in the browser, outside the program: `docs/plans/working-with-the-pages/sketch.html`.
Made 2026-12-23, and to be judged by the owner. It looks as Glaukopis does. Its text is set
simply by the sketch itself, so that it moves as things are moved; it is not as good as
Glaukopis' own. It follows *One kind of page and one kind of box*, and has the list of elements at
the left, with the number of the page that each stands on. There are five projects:

- a novel, with a page that repeats, chapters, and a dedication that stands on no page yet;
- a poster, where each text and the image is an element in a box of its own;
- four pages of a magazine, with several articles in boxes of their own. One goes on on a later page,
  with *Continued on page* under it, and one has no room for all of its text;
- a text and its translation, on two pages that face each other and repeat together, with words that
  are tied;
- a new one, with one element that has no name and is written in at once.

What of the rules it does not have: a contents and a bibliography, the numbering of chapters, notes
and images, texts kept in step in other ways than by ties, a part printed alone, *Not printed*, and
files that are imported.

On all of them things can be selected, moved, resized, put in front and behind, copied
and deleted, and it can be undone. Several things can be selected, and moved or deleted
together. The arrow keys move what is selected a little at a time, and turn the pages
where nothing is. The most used settings are there and work. Where there are two sensible ways, a switch at
the top changes between them, so that both can be tried.

**It is judged by wishes, not by functions.** Beside the pages stands a list of some twenty-five
things that one could want, in the words of someone who does not know the program: *the
image should be at the foot of the page*, *the text should not go so near the edge*, *this
should be behind the image*, *no page number here*, *all chapter names smaller*, *one more
page*. A few are not possible, and that too is to be seen quickly. Nothing says how any is
done. Where the owner looks in the wrong place first, or is in doubt, the sketch is changed
and not explained.

**Settled by the owner, who tried it, 2026-12-23:**

- **What can be done stands beside the pages**, in one fixed place: of what is selected, and of
  the document where nothing is. There is no bar at the thing.
- **What cannot be done is grey** in its place, with no word of why.
- **The first click takes the box**, the next the words in it. The owner is not certain of this;
  the sketch can do both.
- **Which pages the program has added is seen on them**, and not explained. In the sketch they hang
  together on a line under them, and a page that can be moved has a grip there that it is dragged
  by. The owner found that clear. The line begins at the page that repeats.
- **All that is on a page lies in one pile**, and the pile is always in view: *Layers*, under
  what can be done, lists it from front to back, with a small image of each thing. The list is
  the same whatever is selected, which is marked in it. A line selects its thing, however well
  hidden, and is dragged up or down to change the order. (The owner lost a small circle behind an
  image, and then found that a list of only what lay under the selected thing changed with each
  selection and gave no clear view.)
- **What is selected is what *Delete* deletes**: an image or a table is gone from the document,
  whether it stands in the text or has a place of its own on the page. (Before one could write on
  the pages the owner wanted an image of the text deleted in the text alone; with a cursor that
  takes it out, it was unexpected that selecting it and pressing *Delete* did nothing.)
- **It feels good to write on the pages, and two clicks to get there are right.** That the lines of
  a paragraph move as one writes is acceptable: the pages are not to be the main editor.

**Still to be settled:**

1. **Writing on the pages.** The owner, 2026-12-23: people will find it frustrating that the text
   cannot be edited there, and ways of doing it are needed. In the sketch, for the owner to try:
   the first click takes the box, the next puts the cursor in its words, and then one writes. The
   panel is of the paragraph the cursor is in, or of the words that are marked; *Paragraph* and
   *Word* are no things to select any more. A new text box is written in at once. With the cursor in the text an image there can be deleted, as
   in the text itself. The engine is quick enough: in a book of 588 pages the pages follow a
   changed word in some 7 ms, after 30 to 50 ms in which the document is read. The third of a
   second that one waits today is a pause that is waited for on purpose (`AFTER` in
   `pages.svelte.ts`). From a key to what is seen has not been measured, and is to be tried in the
   program before it is decided.
2. **What becomes of the pages that were added when the page that repeats, or its box, is
   deleted.** The owner deleted the box of the main text on a page of the novel, and got an empty
   page that could not be deleted, with the text on the next. In the sketch that box is now grey to
   *Delete* on a page that the program has added, which is there because of its text; on one that the
   writer has made it goes, and the page stays.
3. **Whether a change holds for this page alone, or for the page that repeats and all like it**: how
   one sees it, and how one chooses. Many changes are made because of how the text happens to fall
   on a page, and lose their sense when it falls otherwise. The program cannot tell which. The aim
   is tools that make such changes seldom needed, and not marks or warnings about them.
4. **What a right click gives**: the actions of the thing under the pointer, the same as beside
   the pages and in the same order.
5. **Whether one search finds everything**, actions as well as settings.
6. **The table itself**: whether each *yes* and each empty place in `the-rest-of-the-program.md`
   is as the owner wants it.
7. **The word *document*.** In the program it is the whole tree, as it stands in the list at the left. In
   this plan it is the element that is typeset. One of them needs another word.
8. **A box that contains a part of every chapter**, as its *Key terms*, is possible today, and takes
   that out of the text of the chapter. By the rule that a text stands in one place only it goes. None
   of the document types that come with Glaukopis has such a box.

9. **What the sketch does where the rules above say nothing**, or say two things:
   - An image that is pasted on a text goes into that text, and one that is pasted beside all texts
     gets a box.
   - A box that is copied takes a copy of its text along, as a new element, where the whole text
     stands in that box. Where the text goes through several boxes, it goes on in the copy.
   - An image that had no room on the page it is written at, and so stands on the next, goes to the
     page of the *Text before* or *Text after* when it is dragged, though it was dragged on another.
   - Of two pages that repeat together, *Move earlier* and *Move later* let them change sides. A page
     that is put between them and those that come after stands with a blank one beside it, so that the
     two still face each other.
   - A new page has the page number and no header.
   - An image in line that has no room on any page, since something that comes on every page stands in
     its way, is made smaller to the room there is.
   - A page that is made to repeat takes what was said of it alone, as that it has no header, along to
     the pages that come of it.
   - *Cut* is an action beside *Copy*, so that an image can be moved in its text: it is pasted where the
     cursor is.
   - *Applies to* has *Every page like this* for a page that repeats, between *This page* and *All pages*.

10. **Fields in any text.** The owner asked why the page number cannot be written in, and whether the
   writer can put in such fields: *This is page x*. In the sketch, for the owner to try: *Field* is an
   action where the cursor is, in any text, with *Page number*, *Number of pages*, *Title*, *Page of the
   next box* and *Page of the previous box*. A field is as one letter of the text. The page number and
   the header are boxes with such words, and are written in as any other; what is written there holds
   on every page that has the box.
   Any box with a text is called *Text box*, whether the text is an element or the box's own (*Own text*).
11. **A text in a box that comes on every page** goes on from box to box, from the first letter and however
   short it is: a box is drawn beside another text, *Every page like this* is chosen, also while the box is
   empty, and what is written in it runs through all of them (the owner, 2026-12-24). A press in one that
   the text does not reach yet puts the cursor where the text ends. In the sketch, for the owner to try,
   *On the next page* at the box says *Goes on* or *The same*: with the other the words are the box's own, the
   same on each page, as a page number is, and are no element of the tree. It can be turned back.
12. **How one says where a text goes on, and sees it.** The owner did not find how the birthday was to go
   on in another box. In the sketch the red sign at a box that is full is pressed, or *Go on in another
   box*, and then a box, or a new one is drawn. Where a box of a text is selected, all its boxes are
   outlined and numbered, and the panel says *Box 2 of 3*, with *Previous* and *Next*. *Line between
   boxes* is a switch there, for all documents, and draws a line from each to the next. Whether the boxes
   are one that comes again or each made by the writer makes no difference.
13. **Moving straight.** What is dragged up or down keeps its place across, and the other way, until it is
   taken well aside; with *Shift* it always does. *Centre on page* puts one thing, or several together, in
   the middle, across or up and down.

14. **Mirrored, or at the same place.** A box that comes on every page is mirrored on the pages at the other
   side, as the margins are, so that what stands at the outer edge does so on all. The owner found no
   way to have it at the same place on every page. In the sketch *Mirror on facing pages* is a switch
   at the box, and is on from the start; on the page one is at, the box stays where it is.

15. **What is added is drawn** (the owner, 2026-12-24): the pointer is a cross, nothing follows it, and the box
   is as large and of the form that one draws it. An image keeps its own form. With *Shift* anything else is
   as wide as it is high.

16. **Where a box that comes on many pages begins, ends, and is left out.** Not by the numbers of pages, which
   change with the text (the owner, 2026-12-24), but at the boxes themselves. In the sketch, for the owner to
   try:
   - *Applies to* has *From here on*, between *This page* and *Every page like this*: a new box begins on
     the page one is at, and a change of one that is there holds from that page.
   - *Ends here* is a switch at the box: there are no more after it. For a text it is the last of the boxes
     that come again with it, on the same page too, and what is left over is told. *Begins here* is the other
     end. After a break the text goes on by *Go on in another box*, and *From here on* there.
   - With *This page*, one box is deleted or contains something else, as an image instead of one of two boxes
     with a text, and the text goes on in the next. What was taken out stands in *Layers*, to be put back.
   - All of this goes along with the text beside the box to another page, by the same rule as a new box, or
     is fixed on the page, by the same switch. Where there is no other text on the page it is fixed. The
     header and the page number are always fixed.
   - An image that comes on many pages says *Box 12 of 50*, with *Previous* and *Next*, as a text does.
   Where several boxes after each other are taken out one at a time and text is then written in the midst of
   them, a box can come between them. For a long break *Ends here* and a new beginning is the way.

*Done when* the owner finds the way to the wishes on the list, and has judged each of these.
What is settled is then written here in place of this list, and step 5 is written out by it.
**Nothing of steps 3 to 5 is built before that**, and the owner says when each begins.

## Step 3. What the page engine is to be able to do

One thing at a time, each into `main` when it is done. Nothing in the engine is to take the text of
one element for the main text.

1. **A text in any box can do what the main text can.** Today chapters in an element that is in a box
   have no pages of their own (`settle_with` in `carried.rs`), a page break that is written does
   nothing, lines are not numbered, notes do not go into the box for notes, and what no longer fits
   is not looked for. And the box of the main text cannot be as high as what is in it, nor have a
   text style. (21, 36 and 37 in `page-engine-doubts.md`.)
2. **A box can contain any element that stands in no text that is in a box**, and nothing is taken out
   of a text for a box any more (`settle` in `carried.rs`). Today a box contains one under the element
   that the typesetting starts at: the engine is given no others, and the window takes none
   (`ofDocument` in `through/dropping.ts`).
3. **A text of its own is as a new document**: its levels, its numbers, its name that is not printed,
   its document type or none. Today it is numbered, and has its levels, by where it stands in the
   tree (`reading.rs`).
4. **Any page in a row can repeat**, with others after it. Today it is always the last of the pages of
   a document, or of an element (`pages_of` in `sheet.rs`), and one that is put after it is passed by
   when the text becomes longer.
5. **A fixed page that the text no longer reaches** stands right after the last page of the run. Today
   empty pages are made up to it (`kept` in `carried.rs`).
6. **A page that is added can follow the text.**
7. **The fields** *Page of the next box* and *Page of the previous box*, each with the text box that it is
   to tell about.
8. **An image that is not in line can go with the text after it.** Today it goes with the place
   it is written at.

*Done when* a document with nothing in boxes of its own gives exactly the same pages as before, but
for the empty pages that 5 takes away.

## Step 4. Typesetting from an element under the top

All that is said under *Documents* above of the top, of new documents and of the mark. It reaches
beyond the pages, to new documents, import, the list at the left and the phone: the code names the
top of the tree (`PROJECT`) in some 150 places in 55 files, though not all of them need a change.

**What it touches is divided first**, by `dividing-the-rest.md`. It can be made at the same time as step
3, by another session: that is the engine, and this is the window.

## Step 5. The window, one thing at a time

What is certain already, whatever the sketch settles:

1. **The window treats the box of the main text as any other.** Where it is made an exception today,
   as in `moving/Dragged.svelte`, `adjusting.ts`, `boxes/back.ts` and `through/dropping.ts`, that is
   taken out.
2. **The table is data in the code**: for each kind of thing, what can be done with it. The
   panel, the menu and the keys all read it, so that they never say different things.
3. **One test goes through the table** and tries each action on each thing. What does not hold
   yet stands in a list in the test, which can only grow shorter.
4. **Selecting is made anew, not mended again.** From what the engine tells of a page comes one
   list of all that is under the pointer, from front to back, and one rule says which of them a
   click takes. The special rules are taken out whole. What was mended in December is tried by
   tests first, so that none of it comes back.
5. **Each action is made once**, for everything that has it. What there is today of it, in
   several places, is taken out in the same step.
6. **What cannot be done is grey**, from the same table: no action is left out.
7. **Several things can be selected**, and moved or deleted together, as one step of undo.
8. **The arrow keys** move what is selected.
9. **Deleting a box or a page deletes no text.**
10. **New boxes make elements**, beside what is typeset or in the place chosen for them, and named as
    above.
11. **Follow the text, or fixed**, is chosen at a box and at a page that is added, and a page is added
    after a page or after a run.
12. **An image, a table or an equation stands in line, or anywhere on the page of the text before or
    after it**, with the switch.
13. **The row of pages belongs to the document.** Today a chapter that is typeset alone has the pages laid by hand for the book too (`designOf` in
    `src/lib/document/designs.ts`), and those laid by hand for a chapter are not used in the book.

Each thing on the list is of use by itself, and goes into `main` when it is done. The guide
and the words in English and Bokmål go with it.

## How the work is done

- On the branch `modular`, as with the page engine. Each step gets *done* and the date after
  its heading.
- The 591 tests are run after every change. The 20 scripts are run once at the end of each
  step, four at a time, which takes about four minutes.
- A fault found on the way in step 1 is told to the owner, and not mended there.
