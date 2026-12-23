# Working with the pages

A plan, written 2026-12-23. The owner reads it before anything is built, and says
when to begin.

How one works with the pages is to become one simple thing: **a thing on a page is
selected, and then changed**, in the same way whatever it is. The box that holds the
text of a novel is selected and changed as a box on a poster is.

There are three steps. First the code is moved, with nothing changed for the writer.
Then the owner gets a sketch that can be clicked, and judges it. Only then is anything
built, and that step is written out when the sketch is judged.

## What must not change

- The pages, the PDF and what a document says of its design. This is about the
  window alone, `src/lib/pages/`; the page engine is not touched. Where something is
  wanted that the engine cannot give, the owner is asked first.
- All that can be said of a thing (*Everything*), levels, page numbers, ties, texts in
  step, document types, *Keep page breaks*. They stay as they are, and are reached
  from what is selected, as now.
- **A commit either moves code or changes what the program does, never both.**

## How it stands today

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

## Step 1. Moved, with nothing changed

1. **A `README.md`** in `src/lib/pages/`, for someone who is to change it and has read
   nothing else: what comes from the engine, how a click becomes a thing that is
   selected, how a change is written and undone, which file does what, what must be kept,
   and how it is tested.
2. **One door.** What others may use is named in one file, with a sentence for each thing.
   A second, small one is for what is asked before any pages are shown, so that the window
   starts as quickly as today. What others use and is not of the pages goes to where it
   belongs, as the field that a font is chosen in, which the settings use too.
3. **The circle of three files is undone.**
4. **A test** that fails where anyone outside goes another way in, or a new circle comes.
5. **The comments** say the reason itself, and no longer name old plans, steps or
   sketches.

*Done when* the test holds, all tests and the 20 scripts of the pages pass, and nothing
the writer sees is another.

## Step 2. A sketch that can be clicked

One file that opens in the browser, outside the program: `docs/plans/working-with-the-pages/sketch.html`.
It looks as Glaukopis does, and its pages are made by Glaukopis. There are three:

- a page of a novel, with its running text, a head and a page number;
- a poster, where boxes, a picture and a shape lie over each other;
- two pages of a magazine that face each other, with a picture and a table in the text,
  and a box that is turned.

On all of them things can be selected, moved, resized, put in front and behind, copied
and deleted, and it can be undone. Settings are only shown. Where there are two sensible
ways, a switch at the top changes between them, so that both can be tried.

**What it is to settle:**

1. **What the first click takes**: the words, as now, with the box a step out; or the box
   first and the words with the next click, as in programs for layout.
2. **How the box of the running text is selected and changed**, and how one sees whether
   it is changed on this page or on all pages like it, before it is done.
3. **How one reaches what lies behind something else.**
4. **Where the actions stand**: in the bar, in the menu of a right click, or both. The
   right click is then of the thing under the pointer.
5. **What is shown where something cannot be done**, as a page that cannot be moved: the
   reason, in a few words.
6. **The table itself**: whether each *yes* and each empty place in
   `the-rest-of-the-program.md` is as the owner wants it.

*Done when* the owner has judged each of them. What is settled is then written here in
place of this list, and step 3 is written out by it. **Nothing of step 3 is built before
that.**

## Step 3. Built, one thing at a time

What is certain already, whatever the sketch settles:

1. **The table is data in the code**: for each kind of thing, what can be done with it. The
   bar, the menu and the keys all read it, so that they never say different things.
2. **One test goes through the table** and tries each action on each thing. What does not hold
   yet stands in a list in the test, which can only grow shorter.
3. **Selecting is made anew, not mended again.** From what the engine tells of a page comes one
   list of all that is under the pointer, from front to back, and one rule says which of them a
   click takes. The special rules are taken out whole. What was mended in December is tried by
   tests first, so that none of it comes back.
4. **Each action is made once**, for everything that has it. What there is today of it, in
   several places, is taken out in the same step.
5. **Deleting a box or a page deletes no text.**

Each thing on the list is of use by itself, and goes into `main` when it is done. The guide
and the words in English and Bokmål go with it.

## How the work is done

- On the branch `modular`, as with the page engine. Each step gets *done* and the date after
  its heading.
- The 591 tests are run after every change. The 20 scripts are run once at the end of each
  step, four at a time, which takes about four minutes.
- A fault found on the way in step 1 is told to the owner, and not mended there.

## Asked of the owner

Not in the plan before it is answered:

1. Should several things be selected at once, to be moved or deleted together?
2. Should the arrow keys move what is selected a little at a time?
3. Are there things on the pages that are a trouble to you and are not named here?
