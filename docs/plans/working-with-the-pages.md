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

There are three steps. The code is moved, with nothing changed for the writer. The owner
gets a sketch that can be clicked, and judges it; it does not wait for the moving. Only then
is anything built, and that step is written out when the sketch is judged.

**Nothing is explained in the interface** unless one would not understand what happens without
it (the owner, 2026-12-23). It is to be understood by where things stand and what they are
called. The sketches of the pages from December 2026 settle nothing: they were an earlier
model's suggestions.

## What must not change

- The pages, the PDF and what a document says of its design. This is about the
  window alone, `src/lib/pages/`; the page engine is not touched. Where something is
  wanted that the engine cannot give, the owner is asked first.
- What can be said of a thing (*All settings*), and what levels, page numbers, ties, texts
  in step, document types and *Keep page breaks* do. Where they are found may be another,
  if the sketch shows that it should.
- **A commit either moves code or changes what the program does, never both.**

## One kind of page and one kind of box

Settled with the owner, 2026-12-23. The sketch and what is built follow this.

- **A box is a place, and contains something**: a text, a picture, words such as the number of
  the page, or nothing. What can be done with a box, and what can be said of it, is the same
  whatever it contains.
- **A text in a box is an element, with all that is under it.** The main text is the document
  itself in a box, as a chapter can be in one. What has a box of its own elsewhere is taken out
  of it.
- **A box can go on in another box**, and the text runs on there. The boxes that a text runs
  through are then one unit. Three columns are three boxes that go on in each other; where they
  are alike, one box with three columns does the same.
- **A page can repeat.** For as long as any text on it has more to come, the program adds another
  page like it, with all that is on it: the boxes, the head, the number. It is the page that
  repeats, and not a box. Where a text has no more room and no page repeats, that is told, as
  today.
- **Two pages that face each other can repeat together.** With a text in a box on the left one and
  its translation on the right one, both are added for as long as either has more.
- **Several texts on a page each go on in their own box.** Where one has ended before another, its
  box is empty on the pages that follow, unless the writer changes it.
- **An element can have pages of its own**: a chapter has one that it opens with, and then one that
  repeats.
- **A page that the program has added is a page like any other.** It is only that it cannot be
  deleted or moved by itself, since the text would have it made again.
- **A page that was changed by itself stays for as long as what was changed is still on it**, also
  when the text becomes shorter. One with nothing of its own goes when no text comes to it.
- **A document type is pages of this kind, made beforehand.** In a type with no pages and no boxes
  nothing of the text is on a page before the writer adds a page, puts a box on it and gives it a
  text.
- **Texts are kept in step** as today, all through or by words that are tied to each other.

**What the page engine does of this already**, by its code and its tests:

- To it the main text is one of the things that a box can carry (`Carries` in `crates/pages/src/read/sheet.rs`), and a box
  can be told to carry it in the window too.
- It adds pages for as long as any box that comes again has more to carry, also where there is no
  main text: `four_texts_two_over_each_other_are_held_in_step_through_a_book` in `ties_tests.rs` has
  four texts on pages that face each other, two over each other on each.
- Two pages that repeat together are to it one design, with what is otherwise at the left
  (`left`).

**What it does not do**: of the pages of a document, or of an element, it is always the last that
repeats (`pages_of` in `sheet.rs`). See *Still to be settled*.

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
| Picture, line or shape placed on the page | yes | yes, **not one that is turned** | **the same** | **only as a number** | **no** | yes |
| Picture, table or formula in the text | yes | to a place on the page and back, **not from a cell or beside another** | by dragging; **a formula only by the size of its letters** | | | |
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
| `choosing/asked.svelte.ts`, `levels/asked.svelte.ts` | `document/DocumentType.svelte` |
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
Glaukopis' own. There are three documents:

- a novel, with its running text, a head and a page number;
- a poster, where boxes, a picture and a shape lie over each other;
- two pages of a magazine that face each other, with a picture and a table in the text,
  and a box that is turned.

**It was made before *One kind of page and one kind of box* was settled, and is to follow it:**

- *Contains* offers the document and its elements for every box. The document is missing there now.
- The box of the main text is moved and resized, and has the same settings as other boxes. Where
  nothing is said of its place it fills the room within the margins, as today.
- A box can be told to go on in another.
- *Repeat* is said of a page, or of two that face each other. *Text page* and *Layout page* go.
- A fourth document is added: a text and its translation on pages that face each other, which
  repeat together, with words that are tied.

On all of them things can be selected, moved, resized, put in front and behind, copied
and deleted, and it can be undone. Several things can be selected, and moved or deleted
together. The arrow keys move what is selected a little at a time, and turn the pages
where nothing is. The most used settings are there and work. Where there are two sensible ways, a switch at
the top changes between them, so that both can be tried.

**It is judged by wishes, not by functions.** Beside the pages stands a list of some fifteen
things that one could want, in the words of someone who does not know the program: *the
picture should be at the foot of the page*, *the text should not go so near the edge*, *this
should be behind the picture*, *no page number here*, *all chapter names smaller*, *one more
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
  what can be done, lists it from front to back, with a small picture of each thing. The list is
  the same whatever is selected, which is marked in it. A line selects its thing, however well
  hidden, and is dragged up or down to change the order. (The owner lost a small circle behind a
  picture, and then found that a list of only what lay under the selected thing changed with each
  selection and gave no clear view.)
- **What is selected is what *Delete* deletes**: a picture or a table is gone from the document,
  whether it stands in the text or has a place of its own on the page. (Before one could write on
  the pages the owner wanted a picture of the text deleted in the text alone; with a cursor that
  takes it out, it was unexpected that selecting it and pressing *Delete* did nothing.)
- **It feels good to write on the pages, and two clicks to get there are right.** That the lines of
  a paragraph move as one writes is acceptable: the pages are not to be the main editor.

**Still to be settled:**

1. **Writing on the pages.** The owner, 2026-12-23: people will find it frustrating that the text
   cannot be edited there, and ways of doing it are needed. In the sketch, for the owner to try:
   the first click takes the box, the next puts the cursor in its words, and then one writes. The
   panel is of the paragraph the cursor is in, or of the words that are marked; *Paragraph* and
   *Word* are no things to select any more. A new text box is written in at once. The page number
   and the head are not written in. With the cursor in the text a picture there can be deleted, as
   in the text itself. The engine is quick enough: in a book of 588 pages the pages follow a
   changed word in some 7 ms, after 30 to 50 ms in which the document is read. The third of a
   second that one waits today is a pause that is waited for on purpose (`AFTER` in
   `pages.svelte.ts`). From a key to what is seen has not been measured, and is to be tried in the
   program before it is decided.
2. **What deleting a box with text does.** The owner deleted the box of the main text on a page
   of the novel, and got an empty page that could not be deleted, with the text on the next. In the
   sketch that box is now grey to *Delete* on a page that the program has added, which is there
   because of its text; on one that the writer has made it goes, and the page stays. Not settled:
   what becomes of the pages that were added when the page that repeats, or its box, is deleted; and
   what becomes of an element whose own box is deleted, back into the text it stood in, as in
   Glaukopis today, or off the pages.
3. **Whether a change holds for this page alone, or for the page that repeats and all like it**: how
   one sees it, and how one chooses. Many changes are made because of how the text happens to fall
   on a page, and lose their sense when it falls otherwise. The program cannot tell which. The aim
   is tools that make such changes seldom needed, and not marks or warnings about them.
4. **What a right click gives**: the actions of the thing under the pointer, the same as beside
   the pages and in the same order.
5. **Whether one search finds everything**, actions as well as settings.
6. **The table itself**: whether each *yes* and each empty place in `the-rest-of-the-program.md`
   is as the owner wants it.
7. **Whether what is changed on one page goes with the text, or stays with the page.** Today it is
   both. A box drawn on a page that the text has made goes with that text when it comes to another
   page; on a page laid by hand it stays with the page, also where the page has nothing else. With
   one kind of page there is to be one rule, or a choice at the box.
8. **Where a text belongs that is written straight into a new box.** Proposed: it becomes an element
   of the document, since all text is in the tree and a box contains an element. Where in the tree
   it comes, and what it is called, is then to be settled.
9. **A page after a text that has ended**, as the last page of a book. The engine lets only the last
   page of a row repeat, so a page put after it is passed by when the text becomes longer. To mend
   that is a change of the engine.
10. **What works only in the main text**: a page break that is written, the numbers of lines, and
    the box for notes do nothing for a text in another box, and the box of the main text cannot be
    as high as what is in it, nor have a text style (*Boxes* in `page-engine-doubts.md`). With one
    kind of box all of it is to work in every box. That too is a change of the engine: whether, and
    when.

*Done when* the owner finds the way to the wishes on the list, and has judged each of these.
What is settled is then written here in place of this list, and step 3 is written out by it.
**Nothing of step 3 is built before that.**

## Step 3. Built, one thing at a time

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

Each thing on the list is of use by itself, and goes into `main` when it is done. The guide
and the words in English and Bokmål go with it.

## How the work is done

- On the branch `modular`, as with the page engine. Each step gets *done* and the date after
  its heading.
- The 591 tests are run after every change. The 20 scripts are run once at the end of each
  step, four at a time, which takes about four minutes.
- A fault found on the way in step 1 is told to the owner, and not mended there.
