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
- **That two pages are of different kinds is seen on them**, and not explained. A *text page* is
  made by the text: there are as many as it needs, and they cannot be moved or deleted. A
  *layout page* the writer has made, and it can. In the sketch the text pages hang together on
  a line under them, a layout page has a grip there that it is dragged by, and the name of the
  kind stands beside that of the page. The owner finds
  the difference clear so.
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
2. **What deleting a box with text does.** The owner deleted the box of the running text on a page
   of the novel, and got an empty page that could not be deleted, with the text on the next. In the
   sketch that box is now grey to *Delete* on a text page, which is there because of its text; on a
   layout page it goes, and the page stays. What becomes of an element whose own box is deleted is
   not settled: back into the running text, as in Glaukopis today, or off the pages.
3. **How the box of the running text is selected and changed**, and how one sees whether it is
   changed on this page or on all pages like it.
4. **What a right click gives**: the actions of the thing under the pointer, the same as beside
   the pages and in the same order.
5. **Whether one search finds everything**, actions as well as settings.
6. **The table itself**: whether each *yes* and each empty place in `the-rest-of-the-program.md`
   is as the owner wants it.

*Done when* the owner finds the way to the wishes on the list, and has judged each of these.
What is settled is then written here in place of this list, and step 3 is written out by it.
**Nothing of step 3 is built before that.**

## Step 3. Built, one thing at a time

What is certain already, whatever the sketch settles:

1. **The table is data in the code**: for each kind of thing, what can be done with it. The
   panel, the menu and the keys all read it, so that they never say different things.
2. **One test goes through the table** and tries each action on each thing. What does not hold
   yet stands in a list in the test, which can only grow shorter.
3. **Selecting is made anew, not mended again.** From what the engine tells of a page comes one
   list of all that is under the pointer, from front to back, and one rule says which of them a
   click takes. The special rules are taken out whole. What was mended in December is tried by
   tests first, so that none of it comes back.
4. **Each action is made once**, for everything that has it. What there is today of it, in
   several places, is taken out in the same step.
5. **What cannot be done is grey**, from the same table: no action is left out.
6. **Several things can be selected**, and moved or deleted together, as one step of undo.
7. **The arrow keys** move what is selected.
8. **Deleting a box or a page deletes no text.**

Each thing on the list is of use by itself, and goes into `main` when it is done. The guide
and the words in English and Bokmål go with it.

## How the work is done

- On the branch `modular`, as with the page engine. Each step gets *done* and the date after
  its heading.
- The 591 tests are run after every change. The 20 scripts are run once at the end of each
  step, four at a time, which takes about four minutes.
- A fault found on the way in step 1 is told to the owner, and not mended there.
