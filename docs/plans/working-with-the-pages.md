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

There are four steps. The code is moved, with nothing changed for the writer. The owner
gets a sketch that can be clicked, and judges it; it does not wait for the moving. Only then
is anything built: what the page engine is to be able to do, and then the window, which is
written out when the sketch is judged.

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

Settled with the owner, 2026-12-23, and 2026-12-24 for what a box shows and where that stands in the
tree. The sketch and what is built follow this.

### What a box contains

- **A box is a place, and shows an element, or nothing.** What can be done with a box, and what can be
  said of it, is the same whatever it shows. A header, a footer and a page number are boxes as any
  other, that come on every page and show an element with a field in it. An image box is a box that shows
  an element with an image.
- **What is written comes from an element. What the program works out for itself is a setting**: the
  numbers of lines, *Continued on page*, the numbers of chapters, notes and images, *(MORE)* before a page
  break. Nobody writes these, and they are not in the tree. A line or a shape shows nothing.
- **On the next page a text goes on, or is the same.** A box that comes on many pages says which:
  *Goes on* or *The same*. In both cases the text is an element.
- **A box has a text of its own, or goes on from another box.** The boxes that a text runs
  through are its *run*, and are one unit. A text goes forward through the pages, never back.
  Three columns are three boxes that go on from each other; where they are alike, one box with
  three columns does the same.
- **A text of its own is like a new document, with its element at the top.** Its name is a title
  and not a heading: *Heading*, at the box, prints it, and is off from the start. Its levels are
  counted from it, and its chapters, notes and images are numbered from 1.
- **A text stands in one place only.** What stands under an element that is in a box cannot be put
  in another box, but for what is *Not printed*, which is no part of that text. So nothing is dragged
  out of a text on the pages, and nothing goes back into it. A chapter that is laid by hand stays in
  the text of the book, in boxes that go on from the previous ones.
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
- **A box follows the text it stands in, or is fixed on the page**, as the writer chooses: *Page* in the
  panel has *Follows the text* and *Always this page*. It says which page the box is on when the text
  changes, and not where on the page it stands. A new
  one follows the text where there is text on the page to follow, and is otherwise fixed.

### Boxes: where the elements of boxes stand

- **What a typeset element needs for its boxes stands under it, in an element called *Boxes***, which is
  *Not printed*: its header, its page number, its title page, and what the writer puts in new boxes. *Not
  printed* is as today: it stays in the tree and is left out of the text, wherever the typesetting starts.
  What is new is only that a box can show what is under it.
- **It is made when something needs it**, by the document type or by the first new box, and stands last. It is
  an ordinary element: it can be renamed and moved. The program knows it by a mark, and not by its name, which
  is in the language of the document (*Boxes*, *Bokser*).
- **New texts go there, or where the writer says.** *New texts in* has *Boxes* from the start, and any other
  element can be chosen.
- **A box can show any element that is in no other text on the pages**, and not only those in *Boxes*. The
  articles of a newspaper stand directly under it, and are in every kind of file.
- **Each typeset element has its own.** A chapter that is typeset by itself has one, and the book leaves it out.
- **When the document type is changed**, the elements that the old one made go with it, but not those that the
  writer has written in.
- **Where the writer writes in a new box**, the element is made with the first letter and not before.
- **Elements normally have a name, and nobody is made to give one.** The name stands first in the
  panel beside the pages, where it can be changed at any time. Where none was given, the element
  is named by its first words when the writer leaves the box. From then on it is an ordinary name,
  which the program does not change.
- **When a box is deleted**, its element stays where it is in the tree, and is on no page.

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
- **One that is not in the text is in a box** (the owner, 2026-12-23), as an element of its own that has
  the image in it, named after its file, as on a poster, in an advertisement, or at the top of every
  page. *Add* has both, *Image box* and *Image* in the text, so that it is the writer who says which.
  Today a box can show an image that is in no element (`OwnPicture` in `sheet.rs`); that goes.
- **A caption is a paragraph of the kind *Caption***, written in and set as any other. Right under an
  image, or right over a table, it belongs to that: it goes along where the image or the table is moved,
  copied or deleted, and has its label and number.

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
- **A document type is pages of this kind, made beforehand**, with boxes that show the text of the element and
  the elements in *Boxes* that it makes.

### What is typeset

- **Any element can be typeset, also the top**, and each that is has pages of its own. To typeset an element is
  to choose it and a document type: the type makes the first pages, with boxes that hold the element's text in
  its way.
- **A new document is typeset from its top, as a *Plain document***: one page that repeats, with a box for the
  text. There is nothing else in the tree. Where the box is deleted the page is empty, and is laid by hand.
- **One sees the pages of the nearest typeset element at or over the one where one is.** Since the top is typeset
  from the start there always is one.
- **The document type and the properties belong to the typeset element**, and that it is typeset is saved in the
  document. Today it is kept on one computer alone.
- **The row of pages and the fixed boxes belong to the typeset element.** What follows the text is kept with the
  text, and is right wherever the typesetting starts.
- **A part can be printed alone.** It keeps the look and the levels of what it stands in, and has none of its
  fixed pages.

### Fields

**A field can be put in any text, also in the text view**: *Page number*, *Number of pages*, *Title*, *Author*,
*Page of the next box* and *Page of the previous box*; and for each level that the document has, the name and the
number of the element of it that begins on the page, or else goes on there, by what the document calls the level:
*Chapter name* in a novel, *Scene name* in a play. No level is known to the program by its name (the owner,
2026-12-24): the document type gives its levels, the document can rename them, and what an element is follows from
how deep it stands or what it is set as, as today (`{name-1}`, `{name-chapter}` in `running.rs`). Where there are no
pages a field shows what it is called, but for those that say the same everywhere, as the title and the author. What
a page number becomes in a file without pages is decided when that is built.

### Continued on page 5

It is a setting of the text box, by two switches (the owner, 2026-12-24): *Continued on page* prints a line
at the foot of the box where its text goes on on another page, and *Continued from page* one at the top
where it comes from another. The words are the writer's own, and are written in on the page. Where the
text does not go on on another page there is no line, and its room is the text's.

**No field talks about another box.** A field says something of the place it stands at: *Page number*,
*Number of pages*, *Title*, and in a text that goes through boxes *Page of the next box* and *Page of the
previous box*, which say nothing where there is none. To tell which page something else is on is what a
cross-reference is for.

### A newspaper, as an example

Ten articles begin on the front page, and go on elsewhere among others. Each article has a run of
its own. One run for them all would have to go back to the front page for the next article, and one
that became longer would flow into the first box of the next. All of them stand under one element
in the tree, and the contents stands there too. No box contains that element whole, so each of them
can have boxes of its own. *Heading* is on for each, which gives it its headline and its line in the
contents. Advertisements and the TV programme stand in *Boxes*, and so are not in the contents.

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
the left, with the number of the page that each stands on, and *Boxes* last. There are five projects:

- a novel, with a page that repeats, chapters, and in *Boxes* the header, the page number and a dedication
  that stands on no page yet;
- a poster, where each text and the image is an element in a box of its own;
- four pages of a magazine, with several articles in boxes of their own. One goes on on a later page,
  with *Continued on page* at the foot of its box, and one has no room for all of its text;
- a text and its translation, on two pages that face each other and repeat together, with words that
  are tied;
- a new one, a plain document that is written in at once.

What of the rules it does not have: a contents and a bibliography, the numbering of chapters, notes
and images, texts kept in step in other ways than by ties, a part printed alone, the text view, and files
that are imported.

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
- **The first click takes the box**, the next puts the cursor in its text, for all boxes alike
  (decided 2026-12-24, when both had been tried).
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

**Settled by the owner, 2026-12-24**, as the sketch has it:

- **Writing on the pages.** The panel is of the paragraph that the cursor is in, or of the words that are
  marked; *Paragraph* and *Word* are no things to select. A new text box is written in at once. With the
  cursor in the text an image there can be deleted, as in the text itself. The engine is quick enough: in a
  book of 588 pages the pages follow a changed word in some 7 ms, after 30 to 50 ms in which the document is
  read. The third of a second that one waits today is a pause that is waited for on purpose (`AFTER` in
  `pages.svelte.ts`). From a key to what is seen is measured in the program before the pause is taken away.
- **Fields in any text**: *Page number*, *Number of pages*, *Title*, *Page of the next box* and *Page of the
  previous box*, by *Field* where the cursor is. A field is as one letter of the text. The page number and the
  header are written in as any other text, and what is written there holds on every page that has the box. Any
  box with a text is called *Text box*. A title that is not given yet prints nothing.
- **A text in a box that comes on every page** goes on from box to box, from the first letter and however
  short it is, also where *Every page like this* was chosen while the box was empty. A press in one that the
  text does not reach yet puts the cursor where the text ends. *On the next page* at the box says *Goes on* or
  *The same*. In both the text stays an element.
- **Where a text goes on** is said from the red sign at a box that is full, or by *Go on in another box*, and
  then by pressing a box or drawing one. Where a box of a text is selected all its boxes are outlined and
  numbered, and the panel says *Box 2 of 3*, with *Previous* and *Next*, as for an image that comes on many
  pages. *Line between boxes* is a switch, for all documents.
- **What is added is drawn**: the pointer is a cross, nothing follows it, and the box is as large and of the
  form that one draws it. An image keeps its own form. With *Shift* anything else is as wide as it is high.
- **Moving straight.** What is dragged up or down keeps its place across, and the other way, until it is taken
  well aside; with *Shift* it always does. *Centre on page* puts one thing, or several together, in the middle.
- **Mirrored, or at the same place**: *Mirror on facing pages* is a switch at a box that comes on many pages,
  and is on from the start.
- **What is said holds for this page alone until more is chosen.** *Applies to* has *From here on* and *Every
  page like this* besides, and for the header, the number and the page itself *All pages*. A box has these on
  every page, also on one that does not repeat: such a page repeats from then on, with the one it faces where that
  repeats already, and what else is on it stays on this page alone. Where there is only
  one page yet, what is said is of all that come of it: the owner deleted all the boxes of the only page, and
  got a new page with all of them again.
- **Where a box that comes on many pages begins, ends, and is left out** is said at the boxes, and not by the
  numbers of pages, which change with the text. *Begins here* and *Ends here* are switches; of a text, the box
  that ends is the last of those that come again with it, on the same page too, and what is left over is told.
  A single one is deleted, or contains something else, on *This page*, and the text goes on in the next; what
  was taken out stands in *Layers*, to be put back. All of it goes along with the text beside the box, by the
  same rule as a new box, or is always on this page. Where several boxes after each other are taken out one at
  a time and text is then written in the midst of them, a box can come between them; that is adjusted when
  the text is finished.
- **Deleting a page that repeats** takes all the pages with it that have come of it, but not the writer's own
  among them, and no text. A page that the program has added is grey to *Delete*, and so is the only text box
  on it for *This page*.
- **A right click** gives what can be done with the thing under the pointer, as beside the pages and in the
  same order, and a list of all that lies there.
- **One search** finds actions and settings.
- **The word *document*** is the whole tree, as in the program today. What is typeset has no word of its own:
  the panel has its name where nothing is selected.
- **A box that contains a part of every chapter**, as its *Key terms*, goes, since a text stands in one place
  only. None of the document types that come with Glaukopis has such a box.
- **Tables**: their look and the width of their columns are changed on the pages, and rows and columns are
  added and taken out in the text.
- **A copy of a text box** has a copy of its text, as a new element, where the whole text stands in that box.
  Where the text goes through several boxes, the copy is one more box of the run.
- **A page that is added** has what the document type puts on all pages, as the header and the number, and no
  text box.
- **Which side the first page is on, and which side the spine**, are said by the writer, with *Single pages*,
  in what is said of the pages of the whole. With the spine at the right the pages run from right to left.
- And in small: an image that is pasted on a text goes into that text, and one pasted beside all texts gets a
  box. An image that had no room on the page it is written at goes to the page of the *Text before* or *Text
  after* when it is dragged. An image in line that has no room on any page, since something on every page
  stands in its way, is made smaller to the room there is. Of two pages that repeat together *Move earlier* and
  *Move later* let them change sides. A page that is made to repeat takes what was said of it alone along to
  those that come of it. *Cut* is an action beside *Copy*.

**Still to be settled:**

1. **A page between two that face each other and repeat together** gets a blank one beside it, so that the two
   still face each other. The owner tries it when a document with two such pages can be made from nothing,
   which the sketch can: *New*, the box of the plain document deleted, and *First page* at the left.
2. **The table** in `the-rest-of-the-program.md`: it is filled in from the sketch when that is closed.

*Done when* the owner has judged these two. Step 4 is then written out by what is settled.
**Nothing of steps 3 and 4 is built before that**, and the owner says when each begins.

## Step 3. What the page engine is to be able to do

One thing at a time, each into `main` when it is done. Nothing in the engine is to take the text of
one element for the main text.

1. **A text in any box can do what the main text can.** Today chapters in an element that is in a box
   have no pages of their own (`settle_with` in `carried.rs`), a page break that is written does
   nothing, lines are not numbered, notes do not go into the box for notes, and what no longer fits
   is not looked for. And the box of the main text cannot be as high as what is in it, nor have a
   text style. (21, 36 and 37 in `page-engine-doubts.md`.)
2. **A box can show any element under the typeset one that is in no other text on the pages**, also one under an
   element that is *Not printed*, and nothing is taken out of a text for a box any more (`settle` in
   `carried.rs`). That the element stands under the typeset one is so already.
3. **A text of its own is as a new document**: its levels, its numbers, its name that is not printed,
   its document type or none. Today it is numbered, and has its levels, by where it stands in the
   tree (`reading.rs`).
4. **Any page in a row can repeat**, with others after it. Today it is always the last of the pages of
   a document, or of an element (`pages_of` in `sheet.rs`), and one that is put after it is passed by
   when the text becomes longer.
5. **A fixed page that the text no longer reaches** stands right after the last page of the run. Today
   empty pages are made up to it (`kept` in `carried.rs`).
6. **A page that is added can follow the text.**
7. **The lines** *Continued on page* and *Continued from page*, that a box prints itself, and the fields *Page of
   the next box* and *Page of the previous box*, of the text that they stand in.
8. **An image that is not in line can go with the text after it.** Today it goes with the place
   it is written at.
9. **The first page at the left or the right, and the spine at the left or the right.** Today a page with an
   even number is at the left (`paging.rs`, `book.rs`, `running.rs`, `ties.rs`), or the pages are single.
10. **A box that shows the same text on each of its pages**, with its fields as they are on that page. Today words
   of a box are said in the design, with fields (`Carries::Words`), and no element can be shown again.
11. **Fields in any text**, and a caption that is a paragraph of its element.

*Done when* a document with nothing in boxes of its own gives exactly the same pages as before, but
for the empty pages that 5 takes away.

## Step 4. The window, one thing at a time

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
10. **New boxes make elements**, in *Boxes* or in the place chosen for them, and named as above.
11. **Follow the text, or fixed**, is chosen at a box and at a page that is added, and a page is added
    after a page or after a run.
12. **An image, a table or an equation stands in line, or anywhere on the page of the text before or
    after it**, with the switch.
13. **The row of pages belongs to the typeset element**, and that it is typeset is saved in the document. Today a chapter that is typeset alone has the pages laid by hand for the book too (`designOf` in
    `src/lib/document/designs.ts`), and those laid by hand for a chapter are not used in the book.

Each thing on the list is of use by itself, and goes into `main` when it is done. The guide
and the words in English and Bokmål go with it.

## How the work is done

- On the branch `modular`, as with the page engine. Each step gets *done* and the date after
  its heading.
- The 591 tests are run after every change. The 20 scripts are run once at the end of each
  step, four at a time, which takes about four minutes.
- A fault found on the way in step 1 is told to the owner, and not mended there.
