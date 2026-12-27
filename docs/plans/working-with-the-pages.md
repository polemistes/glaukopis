# Working with the pages

A plan, written 2026-12-23. All of it is built (2026-12-24). What was decided on the way, and what the owner is to be told, stands
at its end. The owner goes through the wishes beside the sketch in the program.

**It is to be easy to understand how to get to the result one wants.** The owner, of how
it is today: it was difficult even to know whether certain things were possible, and that
made one reluctant to find out. Someone who wants something done is to find the way to it
without getting confused. Everything below serves this, and is judged by it.

The means is one way of working: **a thing on a page is selected, and then changed**, in
the same way whatever it is. The box that holds the text of a novel is selected and
changed as a box on a poster is.

There are four steps, all done. The code is moved, with nothing changed for the writer. The owner
gets a sketch that can be clicked, and judges it. Then what the page engine is to be able to
do is built, and then the window.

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
  changed in step 3, and only in what is listed there; in step 4 what is no longer used is taken out
  of it, where that is said. Where something more is wanted that it cannot give, the owner is asked first. (Nobody has set a page with Glaukopis yet, the owner
  says, so nothing is converted: documents that are there need not look as they did.)
- What can be said of a thing (*All settings*), and what levels, page numbers, ties, texts
  in step, document types and *Keep page breaks* do, but for what is said below. Where they are found may
  be another, if the sketch shows that it should.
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
  numbers of lines, *Continued on page*, the numbers of chapters and notes, *(MORE)* before a page
  break. Nobody writes these, and they are not in the tree. A line or a shape shows nothing.
- **On the next page a text goes on, or is the same.** A box that comes on many pages says which:
  *Goes on* or *The same*. In both cases the text is an element.
- **A box has a text of its own, or goes on from another box.** The boxes that a text runs
  through are its *run*, and are one unit. A text goes forward through the pages, never back.
  Three columns are three boxes that go on from each other; where they are alike, one box with
  three columns does the same.
- **A text of its own is like a new document, with its element at the top.** Its name is a title
  and not a heading: *Heading*, at the box, prints it, and is off from the start. Its levels are
  counted from it, and its chapters and notes are numbered from 1. So is what is counted in it, by a switch at the box,
  *Count from 1*.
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

- **One that belongs to a text stays in it**, and is in every kind of file.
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
- **A caption is a paragraph of a kind** (the owner, 2026-12-24), written in and set as any other. An image, a table and an
  equation can have one, all in the same way, and it is no part of any of them. What holds it there is that a kind of
  paragraph can keep with what comes before it or after it, as any kind can already (*Keep with previous*, *Keep with
  next*). There are two kinds, since the two hold different ways: *Caption* keeps with previous, and stands after an image
  or an equation; *Table caption* keeps with next, and stands before a table.
- **Where a caption stands** is said at what it is kept with, as today at an image: under it, over it, *beside* or on it. The
  number beside an equation is a caption that stands *beside*: at the end of the line, level with the equation, which keeps
  clear of it. The *Plain document* has that for equations, as any other setting that can be changed.
- **What is kept with an image, a table or an equation goes along with it**, wherever that stands on the page and whether
  or not the text flows around it, and where it is moved, copied or deleted. It is as wide as the image. There can be
  several paragraphs, as a caption and a line with the source. Only paragraphs of the same text count: the name of an
  element, which is kept with what follows, never goes along.
- **The document type says what a caption begins with** (the owner, 2026-12-24): a text for images, one for tables and one
  for equations, each with fields in it, as *Figure Count.*, or empty. They can be changed for the document, under
  *Captions*, beside the levels. What is added gets that text as a caption, in the language of the document, and from
  then on it is the writer's own: it is not changed when the language or the text for new ones is.
- ***Add captions*** gives one to every image, table and equation that has none, by what the document says, and never
  touches one that is there. It is an action beside the pages, and a choice where a document type is chosen, off each time.
  A caption that is still just as the old type made it is as the new type makes it, or goes, as with the elements in *Boxes*.

### Counting

Settled with the owner, 2026-12-24. **What has a label is counted by a field, *Count*, and by nothing else.** It can be put
in any text, and the program prints no number of an image, a table or an equation by itself.

- **It says how many there have been by now with the same standing before it** in its paragraph, as that is shown: *Figure
  3*, *Plate 3*, *Supplementary Figure 3* and *(3)* are each counted by themselves. So the label is what the writer writes,
  and there is no list of labels. Whether letters are bold or italic and which kind of space stands there makes no
  difference; a field that says something of the page counts for nothing.
- **Numbers within a chapter** are had by writing the number of the chapter before it: *Figure 2.1*, *2.2*, and then *3.1*,
  since what stands before it is then another.
- **How the number is written**, as *3*, *iii* or *c*, is said at the field.
- **What is counted together**: all that is typeset, but for a text in a box where *Count from 1* is on. It is on from the
  start for a *Text box* and off for an *Image box*. What is in one text comes in the order of that, and several texts
  with each other in the order of the pages.
- **A cross-reference** to what has such a number says the words up to it, with it, and with the parenthesis closed where
  one was opened: *Figure 3*, *(3)*; or the number alone.
- **A list of figures** is a list of all with the label that the writer chooses, and there can be one of maps.
- A label written in two ways begins two counts. That is seen on the pages, and is not told.

### Pages

- **A box can have pages added.** For as long as its text has more to come, the program adds another
  page like the one it is on, with all that is on that: the boxes, the head, the number. It is said at the box, by
  *Add pages*, and not at the page: when the box is deleted nothing goes on, and no page repeats. The box of the text of the
  document has them added from the start; one that is drawn where it is chosen, or where it comes on every page of some that are added already. Chosen for one
  box, the others on that page have none. Where a text has no more room and none are
  added for it, that is told, as today.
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

### Document types of the writer's own

**If Glaukopis had no document types, the writer could make all those that it has, with the tools that are there** (the
owner, 2026-12-24). It holds strictly, for everything that a type says. To base a type on another is a convenience, and
never needed: one can begin from a plain document, which is only how everything is where nobody has said otherwise.

A type is made as today: a document is set up as it is to be, and *Save as a type of your own* saves that.

- **What captions begin with** is written under *Captions* in any document, with *Field* as in any other text.
- **The row of pages goes into the type**, also pages with a place of their own, with all boxes on them. Today the pages that
  the writer has laid one by one are left out, so that a poster, a leaflet or a book cover cannot be made into a type.
- **The elements in *Boxes* go with it**, as the header and the page number do in the types of the program. A box that shows
  an element which stands elsewhere goes empty, and waits for one. What follows the text is the document's own.
- **Choices**, as *Page size* with *A5* and *A4*, stand in the panel of what is typeset, under *Choices*, also after the type
  is chosen. *New choice* and *New option* make them, each with a name. The pencil at an option begins to change it: until
  *Done* is pressed, which stands over the pages with the names of the choice and the option, all that is said of the whole
  is said of that option alone, whatever it is: a size, a font, a box more, another page. The other options keep what was
  there. Where something of it is changed later, no option is shown as chosen. The choices of the program's types are made in
  the same way, and can be changed.
- **What a kind of paragraph begins with**: *Begins with*, a text with fields, is a setting of any kind of paragraph, as
  *Theorem Count.* or *Example Count.* A paragraph that is given the kind gets the text at its start, and loses it again
  when it is given another kind, if it is unchanged. A caption that comes with an image, a table or an equation has what is
  said under *Captions*.
- **The keys of the kinds**, *Ctrl+Alt* with a digit, and which kinds stand in the menu, are said at the kind.
- **What the bibliography and the notes are called** is what they are called in the document that is saved.
- **From how many words or lines a quotation stands by itself**, and the note, are fields among the requirements.
- **A few words about the type** are written where it is saved, and stand where types are chosen.

A word can be written so that it follows the language of the document, as *@more* today, also in these texts: *@figure*.
Which kinds of file a type makes belongs to the other kinds of file, and comes with them.

### Fields

**A field can be put in any text, also in the text view**: *Page number*, *Number of pages*, *Title*, *Author*,
*Page of the next box*, *Page of the previous box* and *Count*; and for each level that the document has, the name and
the number of an element of it, by what the document calls the level: *Chapter name* in a novel, *Scene name* in a play.
In a text it is the element that this stands in. In what stands in none, as a header, it is the one that begins on the
page, or else goes on there. No level is known to the program by its name (the owner, 2026-12-24): the document type gives
its levels, the document can rename them, and what an element is follows from how deep it stands or what it is set as, as
today (`{name-1}`, `{name-chapter}` in `running.rs`). Where there are no pages a field shows what it is called, but for
those that say the same everywhere, as the title and the author, and those that the text itself tells, as *Count*.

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

## Step 2. A sketch that can be clicked: done 2026-12-24

It opens in the browser, outside the program: `docs/plans/working-with-the-pages/sketch.html`.
Made 2026-12-23, and tried and judged by the owner until 2026-12-24. It looks as Glaukopis does. Its text is set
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

What of the rules it does not have: a contents and a bibliography, the numbering of chapters and
notes, texts kept in step in other ways than by ties, a part printed alone, the text view, and files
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
  every page. *From here on* is this page and those that follow, whatever their design, and adds none (the owner,
  2026-12-27). *Every page like this*, on a page that does not repeat, where the box has a text: pages are added for it from
  then on, with the one it faces where that repeats already, and what else is on it stays on this page alone. Where there is only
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
  on it for *This page*: the text needs them. It is the only reason for which a page or a box cannot be deleted. So one
  left empty before a chapter is grey, and the only page of a chapter with *Pages of its own* while that has a box for
  the text.
- **A document may have no pages.** The last one can be deleted as any other: the view is then empty, and *Add page*
  adds the first.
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
  text box. Among pages that repeat two by two, two are added, or pasted, so that the two keep facing each other;
  the writer can use both. Where only one of them is left the program sets a blank one beside it.
- **Which side the first page is on, and which side the spine**, are said by the writer, with *Single pages*,
  in what is said of the pages of the whole. With the spine at the right the pages run from right to left.
- And in small: an image that is pasted on a text goes into that text, and one pasted beside all texts gets a
  box. An image that had no room on the page it is written at goes to the page of the *Text before* or *Text
  after* when it is dragged. An image in line that has no room on any page, since something on every page
  stands in its way, is made smaller to the room there is. Of two pages that repeat together *Move earlier* and
  *Move later* let them change sides. A page that is made to repeat takes what was said of it alone along to
  those that come of it. *Cut* is an action beside *Copy*.

Captions, counting and the document types of the writer's own were settled after that, the same day, and stand among the
rules above. The sketch has them, but for equations, *Begins with*, and the keys of the kinds.

Nothing on the list of what was to be settled is left. What can be done with what is the table in
`the-rest-of-the-program.md`.

**The sketch is kept until step 4 is done**, and shows how everything below is to behave and what it is called. Where
it and this plan say different things, the plan holds, and it is written under *Decided on the way*.

## Step 3. What the page engine is to be able to do

One point at a time, in this order, each into `main` when it is done. Nothing in the engine is to take the text of
one element for the main text. How the engine goes about its work, and where a change is made, is in
`crates/pages/README.md`; the files named here are in `crates/pages/src/`, in the folder of their part.

**What a box carries now** (`Carries` in `sheet.rs`) stays as it is all through this step, since the window and the
document types say it until step 4. When the window says it no longer, `Words`, `Part` and `Image(OwnPicture)` are taken
out, in the fourth piece there. What stays is the text of the typeset element, an element, the notes, and the name and the
number of the element that the page is of: these are a heading that stands in the text, printed in a box, and no text
besides. `Figure` stays as the way in which an image of a text has a place of its own on a page.

### A text in any box

1. (*Done 2026-12-24.*) **Fields in any text.** A field is one thing in a line, as a cross-reference is: in the document as the window hands it
   over (`crates/document/`), in what is read (`reading.rs`), and in the map, so that it can be selected. It says what the
   words of a box can say today (`running.rs`): page, pages, title, author and the others there, and the name and the
   number of each level by its id: in a text those of what it stands in, else those of the page. In a line it has the room
   that the number of a page has there today (`leads.rs`). ***Count*** is worked out when the text is read
   (`counting.rs`), by what stands before it in its paragraph, and only for boxes that are counted with the rest when the
   pages are made. It takes the place of the labels of images, tables and equations and of how they are numbered (`labels`
   in the design, `reading.rs`), which stay until the third piece of step 4. A cross-reference and the lists of figures and of
   tables (`made.rs`) go by it.
2. (*Done 2026-12-24.*) **A box can show any element under the typeset one that is in no other text on the pages**, also one under an element
   that is *Not printed* (`settle` in `carried.rs`). What is *Not printed* never reaches the engine today, since the
   window leaves it out (`src/lib/project/model/document.ts`). What a box shows of it is handed over beside the text, and is
   in no contents and no count. That an element is taken out of a text for a box goes with the fourth piece of step 4,
   since the window does it until then.
3. (*Done 2026-12-24.*) **A box can show the same text on each of its pages**, with its fields as they are on that page. Today only the words of
   a box do, which stand in the design.
4. (*Done 2026-12-24.*) **What is kept with an image, a table or an equation goes along with it.** Any kind of paragraph can keep with next or
   with previous today (`with_next` and `with_before` in `settings.rs`), and that is enough where the image stands in line.
   Where it stands elsewhere on the page, or the text flows around it, the paragraphs that are kept with it are to be set
   within its width and stand with it, as its caption is today. Where that stands, *beside* or *on the image* too, can be
   said as today (`CaptionAt` in `standing.rs`), now of an equation too, where *beside* is the place that its number has
   today (`formula_in` in `flow.rs`, `putting.rs`). The caption that belongs to the image itself, and the number that
   belongs to the equation, stay until the third piece of step 4, since the window has them until then.

### A text of its own

5. (*Done 2026-12-24.*) **It can do what the main text can.** Today chapters in an element that is in a box have no pages of their own
   (`settle_with` in `carried.rs`), a page break that is written does nothing, lines are not numbered, notes do not go into
   the box for notes, and what no longer fits is not looked for. And the box of the main text cannot be as high as what
   is in it, nor have a text style. (21, 36 and 37 in `page-engine-doubts.md`.)
6. (*Done 2026-12-24.*) **It is as a new document**: its levels, its numbers, its name that is not printed, its document type or none. Today it is
   numbered, and has its levels, by where it stands in the tree (`reading.rs`).
7. (*Done 2026-12-24.*) **The lines** *Continued on page* and *Continued from page*, that a box prints itself, in the writer's words, and
   which take no room where they are not printed; and the fields *Page of the next box* and *Page of the previous box*, of
   the text that they stand in.

### The row of pages

8. (*Done 2026-12-24.*) **Any page in a row can repeat**, with others after it, alone or with the one it faces. Today it is always the last of the
   pages of a document, or of an element (`pages_of` in `sheet.rs`), and one that is put after it is passed by when the
   text becomes longer.
9. (*Done 2026-12-24.*) **A fixed page that the text no longer reaches** stands right after the last page of the run. Today empty pages are made
   up to it (`kept` in `carried.rs`). A page that the text had made, and that has something of its own, stays likewise.
10. (*Done 2026-12-24.*) **A page that is added can follow the text**, or stand after the last page of a run.
11. (*Done 2026-12-24.*) **A box that comes on many pages can begin at a place in the text, end at one, and be left out on a single page**, or
    contain something else there. The place follows the text as that of an adjustment does. Where a text ends in such a box
    and there is more of it, that is told as of any box that is full.
12. (*Done 2026-12-24.*) **The first page at the left or the right, and the spine at the left or the right.** Today a page with an even number is
    at the left (`paging.rs`, `book.rs`, `running.rs`, `ties.rs`), or the pages are single. First the question is
    gathered in one function, which changes nothing, and then the function is changed.
13. (*Done 2026-12-24.*) **An image that is not in line can go with the text after it.** Today it goes with the place it is written at.

### What writing on the pages needs

14. (*Done 2026-12-24.*) **Where each letter of a paragraph stands, and which letter is nearest a point.** The map has only words (`MapWord`),
    and one letter at a time can be asked for (`pages_find`). It is asked of the paragraph that the cursor is in, and never
    of whole pages. An empty paragraph has a place, and so has a box with no text yet.

*Done when* a document with nothing in boxes of its own gives exactly the same pages as before, but
for the empty pages that 9 takes away.

## Step 4. The window

Twelve pieces, in this order. Each goes into `main` when it is done, but for 6 and 7, which go together. What a piece replaces
is taken out whole, and not kept beside the new. The files named are in `src/lib/pages/` where nothing else is said.

**The sketch is the list of what there is to be made**: `doing.js` has what can be done with each kind of thing,
`settings.js` what stands in the panel for each, with the words. What the program has besides and the sketch does not, stays:
all settings, levels, page numbers, texts in step, *Keep page breaks*, the marks beside what is wrong.

### 1. What is typeset is saved in the document (done 2026-12-24)

- **An element is typeset where it has a document type**, and the top always is. *Typeset from here* on an element gives it
  the *Plain document* until another is chosen. Taken off, it keeps what was said of its pages, and has it again when it is
  put on. So the mark that is kept with how a project was looked at goes (`marked` in `src/lib/sides/layout.ts`).
- A side shows the pages of the nearest typeset element at or over the one in view (`holderOf` in
  `src/lib/document/documents.svelte.ts`).
- **The row of pages and the fixed boxes belong to that element.** Today a chapter that is typeset alone has those of the book
  too (`designOf` in `src/lib/document/designs.ts`). What is said of its own pages is kept apart from what is said within
  it in the book: today both are the same values at the element (`designSaid`), and what was said in the book is passed
  over there once the element has a type of its own (`hasDesignOfItsOwn`). What follows the text is kept with the text,
  as today, and is right in both.
- A new document is a *Plain document*, with nothing in its tree but the top.

### 2. Fields in the text (done 2026-12-24)

- A field in the schema of a text (`src/lib/project/model/schema.ts`), as one letter, shown in the text view as what it is
  called, or as what it says where that is the same everywhere. *Field* puts it in, where the other things are put in.
- The levels are listed by what the document calls them (`src/lib/document/levels.ts`), and none is known by its name.
- It is in all that a text goes through: copying, search, comparing, and the readable copy of the project.

### 3. Captions (done 2026-12-24)

- *Caption* and *Table caption* are kinds of paragraph as the others (`src/lib/editor/base/kinds.ts`), and an image and a
  table have no text of their own (`figure` and `table_caption` in the schema), nor an equation a number, nor any of them a
  label (`src/lib/project/model/schema.ts`, `labelOf`). The switch *Caption* at an image, a table or an equation puts in a
  paragraph of the kind, with what the document says that it begins with.
- What the captions begin with stands in the document types that have such (`resources/templates/`), with *@figure* for
  the word in the language of the document, and is changed under *Captions*, where the levels are. A type of the writer's
  own takes it along.
- *Add captions*, where a document type is chosen (`src/lib/pages/choosing/`), and as an action, which gets its place in the
  panel with piece 5. Each is one step of undo.
- The menus for labels go, and what is said of labels in a design. The text view shows what *Count* says, without waiting
  for the pages.
- All that knows of captions follows: some 75 files in 25 folders of the window and 35 in the core (counted 2026-12-24).
  Nothing is converted.
- Then the caption that belonged to the image or the table, and the number of the equation, are taken out of the engine.

### 4. *Boxes*, and the document types (done 2026-12-24)

- **The element *Boxes*** is made by the first that needs it, under the typeset element and last there. It is *Not
  printed* and has a mark of its own, and its name is in the language of the document. *New texts in* chooses another.
- **A document type has elements**, each with an id, a name, and a text with fields. A box in its design names the id. When the
  type is chosen (`src/lib/document/held-types.svelte.ts`) they are made in *Boxes*, in the same step of undo, and what the
  design names is found by the id that the type gave. So the type is held as it is.
- **When another type is chosen**, those that the old one made go, but for those whose text the writer has changed.
- **All types in `resources/templates/` are turned over**: every box with words, and every box that waits for an element or an
  image. Those of the poster and the leaflet are written by `scripts/templates/`. A type of the writer's own takes the
  elements with it, and the images in them (`own-types.ts`, `type-file.ts`).
- **A type of the writer's own has the row of pages too.** Today what is laid by hand is taken out of the design that is
  saved (`Design::for_type` in `crates/pages/src/read/design.rs`), and stays with the document (`kept`).
- **What a box contains** is chosen from all elements that are in no other text on the pages (`boxes/contained.ts`).
  Nothing is dragged out of a text into a box, and *Back into the text* goes (`through/dropping.ts`, `boxes/back.ts`).
- **An image box shows an element with an image.** The images that a design holds itself go, with what follows them through a
  project (`src/lib/project/model/changing/design-pictures.ts`), a book cover's among them.
- Then `Words`, `Part` and `Image(OwnPicture)` go from the engine and from the contract.
- *Tried* by every type making the same pages as before, but for its captions, by the tests in
  `crates/pages/src/types_*tests.rs`.

### 5. The table, and the panel beside the pages (done 2026-12-24)

- **What can be done is data**: the kinds of things, the actions, and which kind has which. An action is made once, with its
  name, icon and keys, and whether it can be done now. The panel, the right click and the keys read this, so that they never
  say different things. What cannot be done is grey, and is never left out.
- **The panel** has first the name of what is selected and what can be done with it, then its settings, then *Layers*. Where
  nothing is selected it is of all that is typeset. One search finds actions and settings.
- `TakenBar.svelte`, `bar-place.ts` and the three dots go. What only stood there gets its place in the panel. So does what
  stood in the menu of a page (`all/menu.ts`).
- **One test goes through the table** and does each action with each kind of thing, in the project as it is in the window's
  tests. What does not hold yet stands in a list in the test, which can only grow shorter, and is empty after piece 10.
- The scripts of `e2e/` that find things by the bar are changed here, once.

### 6. Selecting (done 2026-12-24)

- **What lies under the pointer is one list**, from front to back, made from the map; and one rule says which of them a click
  takes: the one in front, whatever it is. The special rules in `under.ts` and `ways.ts` are taken out whole. What
  was mended there on 17 and 18 December is first written as tests of what is to be selected, so that none of it comes back.
- **The first click takes the box**, the image or the table, and the next puts the cursor in its text. This holds for every
  box alike. A cell of a table is selected as in the sketch.
- What can be selected is a page, a box, an image, a table, an equation, a cell, and several boxes together, with *Shift*
  or by drawing around them. A paragraph and a word are what the cursor is in, and what is marked.
- *Layers* lists all that is on the page, and a line in it can be dragged. A right click lists all that lies there.
- What is selected is found again when the pages come anew, by its place in the text or its box, as today (`renewed`).

### 7. Writing on the pages (done 2026-12-24)

**The largest piece.** The program has nothing of it today: a double click goes to the text.

- **An editor that is not seen has the text.** It is the editor of the text view (`src/lib/editor/RichText.svelte`), with the
  same text, the same keys and the same undo. It takes what is typed, pasted and composed, and stands where the
  cursor is, so that the windows of an input method come at the right place. What is seen is the page, with the cursor and
  the marking drawn over it by what the engine tells of the letters. So nothing is written in two ways, and no line is
  chosen by the window.
- **Up, down, *Home* and *End* go by the lines on the page**, from box to box and from page to page, and so does what is
  marked by dragging. This takes the place of `selecting/`.
- What an editor opens, as a citation, a note or an equation, opens here too.
- **The pause before the pages are made anew** (`AFTER` in `pages.svelte.ts`) goes for what is written here. The next change is
  sent when the pages of the last have come, so that they never queue. First the time from a key to what is seen is measured,
  in the program and in a book of 588 pages. The engine takes 30 to 50 ms to read the document: if that is felt, it is to
  read only the text that was changed.
- **An element is made with the first letter** in a new box, and gets its name from its first words when the writer
  leaves it.
- The panel is of the paragraph that the cursor is in, or of the words that are marked.

### 8. Things are moved, resized and deleted alike (done 2026-12-24)

- **The box of the main text is as any other.** Where it is an exception today it is taken out: `moving/Dragged.svelte`,
  `adjusting.ts` and `adjusting.svelte.ts`, `boxes/back.ts`, `through/dropping.ts`, `drawn-boxes.ts`, `under.ts`.
- What is turned can be moved and resized. *Shift* moves straight, and what is dragged up or down keeps its place across until
  it is taken well aside. *Centre on page*.
- *Bring to front* and *Send to back*; *Cut*, *Copy* and *Paste*; the arrow keys, which turn the pages where nothing is
  selected; several things together. Each is one step of undo.
- **Deleting a box or a page deletes no text.** Deleting an image or a table deletes it from the document.
- What is added is drawn with a cross, and nothing follows the pointer.

### 9. Boxes and their texts (done 2026-12-24)

- *On the next page*: *Goes on* or *The same*.
- *Go on in another box*, and the red sign at a box that is full: then a box is pressed, or one is drawn. All boxes of the run
  are outlined and numbered, with *Previous* and *Next*, and *Line between boxes* is a switch.
- *Applies to*: *This page*, *From here on*, *Every page like this*, *All pages*; and *Begins here* and *Ends here*. What was
  taken out of a single page stands in *Layers*, to be put back.
- *Mirror on facing pages*. *Continued on page* and *Continued from page*. *Heading*.
- *Page*: *Follows the text* or *Always this page*. *Count from 1*.

### 10. Pages, images and tables (done 2026-12-24)

- **Pages**: *Add* has the page, after this one or after a run. Which pages the program has added is seen on them, and a
  page that can be moved has its grip. *Add pages*, at a box, also two and two; among such, two pages are added. *Pages of its own* for an
  element. Which side the first page and the spine are on. *Delete* of a page that repeats takes those that came of it.
- **Images, tables and equations** in a text: *Position*, in line or anywhere on the page of the *Text before* or the *Text
  after*, and *Text wrap*, in all cases.

### 11. Document types of the writer's own (done 2026-12-24)

- **Choices**, as in the sketch (`choices.js`). A choice is kept as today, in the type: each option a piece of design by its
  paths (`Choice` in `src/lib/api/templates.ts`), now with names that the writer gives. Which option a document has is found as
  today, by the design having all of it (`templatesChosenIn`). All options of a choice say the same paths.
- *Begins with*, the key and the place in the menu, at a kind of paragraph (`src/lib/project/PassageKindDialog.svelte`, and in
  the panel), also for the kinds that come with the program.
- The rest of what is listed under *Document types of the writer's own* and is not there yet.
- *Tried* by a test that goes through all that the types in `resources/templates/` say, and fails where nothing in the window
  writes it. For the settings of pages there is one already (`everything/groups.test.ts`), which finds nothing lacking. And
  the novel and the poster are made from a plain document by what the window does, saved, and give the same pages as those
  of the program.

### 12. The whole gone through (done 2026-12-24)

- The list of wishes beside the sketch is gone through in the program, each in the way that the sketch has it.
- The list in the test of the table is empty. `src/lib/pages/README.md` and the guide say what holds now.
- The table in `the-rest-of-the-program.md` holds, and the sketch is taken away when the owner says so.

*Done when* the owner has gone through the wishes in the program.

## How the work is done

- **The pages and the PDF are all that counts here** (the owner, 2026-12-24). The other kinds of file, as Word, LaTeX, web
  pages and EPUB, wait until these are as they should be: they are to compile and to write a file, and what that then
  lacks, as headers and captions, is left. A test of them that fails by it is put aside by its name, in the list in
  `the-rest-of-the-program.md`. To print or export only a part of a document waits too.
- **What is already written does not count.** Nothing is converted, and it is no reason for or against anything.
- On the branch `modular`. Each point of step 3 and each piece of step 4 gets *done* and the date after its
  heading, in the commit that finishes it, so that whoever goes on sees where the work stands.
- **Step 3 is one session's work and step 4 another's**, or several's after each other. Whoever begins reads
  `CLAUDE.md`, this plan from *One kind of page and one kind of box*, and the `README.md` of the part, and tries the
  sketch.
- While working, only the test of what is changed. When a point or a piece is whole, what `CLAUDE.md` says under
  *Checking*; the scripts of the pages four at a time, which takes about four minutes.
- The `README.md` of the part, the guide and the words in English and Bokmål are changed in the same commit as what they
  tell of. The guide tells how it is now, and never how it was.
- **The owner is away while it is built, and the work does not stop for a question** (the owner, 2026-12-24). What turns out
  not to be settled is decided by whoever builds: by the rules above, then by the sketch, then by what the program does
  today, and else the plainest way, which is easy to change later. It is written under *Decided on the way*, below, in the
  commit that has it.
- **Nothing waits for the owner** (the owner, 2026-12-24):
  - Where something that is settled is against something else that is settled, or turns out not to be possible as it is
    written, it is reconciled: what both are for is kept as far as it goes, and what gives way is the smaller of the two.
    It is written under *Decided on the way*.
  - Where the owner's own files could lose something or no longer be opened, the work goes on, and it is written under
    *To tell the owner*, who is told when all is finished. What the program cannot read it leaves as it is on the disk, and
    never writes over.
  - Nothing closed or paid is used. A new library is fine where its licence goes with GPL-3.0-or-later and it is no matter of
    gigabytes. It is written under *Decided on the way*, with its licence.
- What nobody asked for is not built, but written under *To tell the owner*.
- The work is committed and pushed at every step, so that it can be taken up where it was if a session is broken off.

## Decided on the way

Each in a sentence or two, in plain words: what was not settled, what was chosen, and what else it could have been.

- **A name in a line that only the page knows**, as that of the chapter in a text that stands in none, has as much room as the
  longest of the names it could be, and stands on one line. It could have had the room of the shortest, and then have stood
  over what comes after it.
- **What stands in several texts on one page** is counted from the top of the page down.
- **What a list of figures lists** is what has the word *Figure* before its count, in the language of the document, and a list
  of tables what has *Table*. Another label is said in the list, and holds for that list alone.
- **In what is the same on every page a paragraph is not printed where all that its fields say comes to nothing**, as the
  strokes about a page number that is not shown. So the words of a box have it today. In any other text a field that says
  nothing leaves only itself out.
- **A text of its own looks in all as the text of the document whose pages it is on**, and not in its font and size alone: it
  has the kinds of paragraph as that has them, but no levels, no numbers and no other parts. So the articles of a
  newspaper, a header and a page number look as the document type says. To give it only the font and the size would have
  meant to say all the rest again in each.
- **Where *Heading* is on**, the name is the heading that it would be where the element stands in the tree, with the number
  of that, so that ten articles have the same heads whether they stand in boxes or not. What is under it is counted from it
  all the same.
- **What stands in a text of its own is in a contents outside it as what it is in the tree.** So a contents that has the
  articles and not their sections is as it was.
- **The notes of a text of its own** stand at the foot of its box, or in the box for notes where the page has one, after
  those of the main text. Notes that stand at the end stand at the end of that text.
- **Every line of a text of its own is numbered** where that is said within its element. What the document says of its own
  lines is of its own text, and not of headers and captions.
- **An element in a text of its own has pages of its own** where that is said of the element itself, and they have a box for
  the text; the document's own text waits meanwhile, where they have none for it. They cannot have a box for an element that
  has none elsewhere: that stands in the text then, as before.
- **What stands before an image and keeps with next, and is no caption**, as a heading of the writer's own, goes along with
  the image only where that stands elsewhere on the page or the text flows around it. In line it keeps its own width, and is
  not set as wide as the image. A caption is a kind that is based on *Caption*.
- **Where there are paragraphs on both sides of an image or a table**, *Under* and *Over* say where its caption stands, which
  comes after an image and before a table; what is on the other side in the text, as a line with the source under a table,
  stays on that side.
- **Any count can be pointed to**, also one that belongs to no image, as *Theorem 3*: the count has an id of its own for that.

- **A text goes on on another page** also where the writer ended the page in the middle of it: the lines *Continued on page*
  and *Continued from page* are printed there. They are not where an element that begins a page comes next, nor where the
  rest stands in another box on the same page.
- **The lines are in a kind of paragraph of their own**, *Continued*, somewhat smaller than the text and in italics, so that they
  can be made to look otherwise as any other. In the text of the box they are not: nothing can be said of them that would
  move with the text.
- **A page of the row that is neither laid by hand nor said to repeat** comes as the text comes to it, and is passed by where
  the text has ended. So the types can go on saying what the second page of a chapter is like, without a chapter of one page
  getting an empty one.
- **Where chapters have pages of their own**, these stand in the place of the page in the document's row that the text goes on
  on, and what comes after that in the row stands after the last chapter.
- **Two pages that repeat together** begin on two that face each other: where the first of them would stand at the wrong side a
  page is left empty before it.
- **In a row where no page repeats, what has no room is left out**, and told at the box. So is a chapter that was to begin on
  a page that does not come.
- **A page of the writer's own that follows the text** has what is on every page about it, as the header and the number, and no
  text that goes on. Several can follow the same place, in the order they were added.
- **Which pages a box is on is kept in the text** where it follows the text: that it begins there, that it is the last page
  with it, that it is taken out from there on, or out of that page alone. Where the box is
  to stand on a certain page whatever the text does, *Page* has *Always this page*, which is that number in the whole document.
- **A book that is bound at the right** has its PDF say that it is read from there, and is laid so as a booklet. Where the
  first page stands beside the second, a booklet has an empty front.
- **An empty paragraph has a line on the page while the writer is in it**, and the text after it moves down; when the writer
  leaves it, it is not printed, as today. Else the cursor would stand on top of the next paragraph.
- **Where the cursor can stand** is told line by line, with every place in it, and not letter by letter. Letters that the font
  draws as one have each their part of that, and a field is one letter.
- **The leaflet, the poster and the magazine of the program have *Heading* on** for the elements in their boxes, so that they
  come out as before.

- **A type that is chosen for an element is said by that element**, also where it is the type of the document over it. To have
  it follow that again, *Typeset from here* is taken off. It keeps its type, and what was said of its pages, for when it is put
  on again.
- ***Document properties* in the menu of an element opens for that element**, also where it is not typeset, as the language of
  a part and the author of a chapter are said there.
- **The lines of an element with a type of its own, in a box, are numbered** where it says so itself.
- **Pieces that do not depend on each other were built at the same time**, 5 beside 1 and 2, and each went into `main` when it was
  done.
- ***Count* is *Løpenummer* in Bokmål**, and the fields are those that the words of a box have, with *Subtitle*, *Affiliation*, *Email*,
  *Date* and *Place*, which the types need. Where a document has no levels, they are called *Level 1 name* and so on.
- **What a count counts is all that stands before it in its paragraph**: *Plate* and *Plate* are counted together, and
  *Harbour. Plate* is counted by itself.
- **A field that has nothing to say in the text view** stands there grey with its name, so that it can be found and removed.
- **In the readable copy of a project a field is a macro of Org's**, `{{{title}}}`, and what points to a count `[[count:id]]`. In
  an Org file from elsewhere such stay as they are written.
- **A field is one sign when one searches**, and is found by what it says.
- **A count is given an id by the first that points to it**, which is no step of undo by itself.
- **An image is called by the count in its caption** where words refer to it.
- **In a view narrower than 700 px the panel starts closed**, and lies over the pages when it is opened there. Elsewhere it is open or closed
  as it was left, beside the pages, and as wide as it was dragged.
- **The panel has two kinds of things besides those of the sketch**: the number of an element that stands by itself, and a tie.
- **The switch *Heading* that stood in the bar is gone**, since the setting *Heading* of a box says it now.
- **An action that is of something further out** is not done from the search at once: the search goes to that, and shows its button.
- **A margin counts as its page**, and *Delete* deletes the page by it.
- ***Text wrap* of an image** has *Above and below* where it had *None*, which is what it does.
- **A name in a box that the writer has taken off the pages** is not printed, and nothing waits for it.
- **An image or a table in a text is taken by the second click**, as in the sketch: the first takes the box of the text.
- **Two things in the order of what lies under the pointer**: a box with a text that has none of its words there comes after
  the boxes that have something there; and words are reached through an empty box in front of them, as a border drawn
  round the text.
- **A margin is no longer taken by itself.** A click there takes the page, whose margins are moved by their edges.
- **A box is taken by its edge too**, from both sides of it.
- **Drawing round boxes** begins where nothing is, and leaves out the main text, the notes, the header and the page number.
- **A line of *Layers* that is dragged** puts its box in front of another or behind it on that page alone, and the text goes
  through its boxes as before.
- **A *Plain document* has no page number**, since its design has no box for one. What a type brings is what its design names.
- **What is added last to a document goes before *Boxes***, which stays the last; and *Boxes* goes where another type is chosen and
  nothing is left in it.
- **What keeps an element that a type brought**, where another type is chosen, is that the writer has written in it, put something under
  it, or had another box show it. A new name alone does not.
- **An element that an option brought** goes when the option is turned off, unless it was written in; then it is there again when the
  option comes back.
- **An element that is typeset no more keeps its own *Boxes***, apart from those of the document it is in.
- ***Page number* stands in the list of what a box can contain**, so that one is as easy to get as before. It is an element that is the same
  on each page.
- **A text that is the same on each page**, as a header, has no *Box 2 of 3*, and is never kept with a place in the text. An image on several pages has it.
- **An element that is saved into a type of the writer's own** is the writer's in that document, and is not taken away with the type.
- **A map tells of a box that is the same on each page**, so that drawing round boxes leaves the header and the page number out.
- **What a caption begins with is words of a kind of their own, *Caption number***, by which the types say how it looks, semibold or in a
  colour, as before. In a caption it stands as anything written by hand, and can be changed there. The kind is chosen under *Captions*, beside the
  words. After it comes an ordinary space, or that which the words end with: the types of the program have a wide one.
- **Images and tables are counted** as *Figure 1* in articles, papers and reports, and with the number of the chapter in a thesis, a textbook and a book.
- **The switch *Caption* turned off** takes away all captions of the image, the table or the equation.
- ***Add captions*** passes over what stands in the cells of a table.
- **Where another type is chosen**, a caption that is still as the old type began it is begun as the new one says, or goes. One that words refer to
  stays.
- **A list of figures** has what is counted with the word for a figure before the count.
- **A table from a file** gets a caption that begins as the document says, and then has the name of the file. One that is pasted gets none.
- **While the cursor is in a text, one click puts it in any other text of the same box**, on any page and in any cell. Only a box that one is not in
  yet is taken first.
- **The cursor comes together with the letter**, when the page is made, and is not moved on ahead of it.
- **What is marked over several elements** can be copied. To type then puts the letters at the cursor, and deletes nothing.
- **Backspace at the start of a text** goes to the text before it, and joins nothing. *Enter* in a name goes to its text.
- **A note is written in its own panel**, which opens beside the note on the page.
- **An element is dragged onto the pages from the list, the text or the outline**, and no longer by its heading on the page, since a drag there marks.
- **What is said of a page or a box holds for *This page* first**, and where only one page has that design, for every page like it. It is *This page* everywhere,
  where it was *Only this page* in some places.
- ***From here on*** puts another box, alike, in the place of the first from that page on, on all that follow and have it, whatever
  their design. A box that one page alone has comes on all that follow. It is there on the first page that has
  the box too, where it is the same as every page.
- **The red sign at a full box** is for a text that can go on. What cannot, as a word that is too wide, has the mark it had.
- **Whether *Line between boxes* is on** stays on this computer.
- **A box that is empty**, with no ground and no border, is a dashed frame on the screen.
- ***Every page like this* for a box on a page that does not repeat** turns on *Add pages* where the box has a text, together with the page that faces it where that repeats
  already; for any other box it is grey. The look of the page goes along, and what else stands on it stays there alone.
- **A page that repeats and was changed by hand** belongs to the run still. A copy of it, and a page that is pasted, are the writer's own, and can be deleted alone.
- **The only text box of a page that the program added** cannot be deleted from that page alone.
- **Under each page stands its number as a tab**: pale where the program added the page, with a grip where it can be moved, and a sign where it repeats. The page is dragged by it.
- ***First page* and *Spine*** are there only where pages face each other. Where the spine is moved, the first page goes to the other side with it.
- **A page is moved within its own row**, and not from the pages of the document into those of a chapter.
- ***Pages of its own* turned off** gives a chapter the pages of others like it, and lets go of all that was said of its own.
- **A page that is laid by hand** is called by its number where designs are listed, as *Page 4*. A box with a field alone is called what the field says.
- **In a document where nothing is written yet** a page put before the first leaves that where it is, to be written on.
- ***Text wrap* of an equation in line** is grey: it stands above and below.
- ***Position*** has *In line*, *Top*, *Bottom* and *Free*, and then on which page: that of the *Text before* or the *Text after*.
- **The heading, the count and the style of the text** of a box are said of all the boxes that the text goes through, and not of one of them.
- **An image box** that comes on many pages has the same image on each, and has no *On the next page*.
- ***First page design*** and ***Pages after it*** say for a chapter with pages of its own which designs these have, beside the row of pages, where the
  same can be done with the pages themselves. Designs made for it are named after it.
- **A text that begins in a new box** is an element where new texts of the project go, *Boxes*, unless it is moved, and keeps the name that the writer gives it.
- ***Go to the text*** takes the cursor along to the same letter.
- **While an option of a choice is changed**, what is said of the whole is said of it alone. What is said of one page, one element or one place belongs to no option.
- **A choice of the writer's own stays** when the same type is chosen again, and goes, which is told, when another is.
- **A paragraph gets what its kind begins with when it is given the kind**, and not by *Enter*.
- **A kind that is based on another** does not take over what that begins with. *Text* has no key and begins with nothing.
- ***Styles***, in the panel of the document, lists every style, so that also what stands on no page can be given its look.
- **A text can be made smaller to 5 %** to fit its box. The least was 20 %, and the poster of the program needs 8.
- **The lines *Continued on page* and *Continued from page*** are written in on the page, or in the panel, and have no bold and no italic: the look of the whole
  line is a style, *Continued*. One that is emptied stays empty. They are printed only where a line of the text has room beside them.
- ***Field*** stands among what can be done with a box, and can be pressed while the cursor waits in one that is empty.
- **The text of a box** goes round what lies in front of it, and stands on what lies behind it.
- **What is drawn on a page follows the text** only where the page has the main text, and no text that is itself in a box that was drawn.
- ***Is hidden by it* and *Is printed over it*** bring the box in front of all others on the page, or behind them.
- **What is turned a quarter** stands on its side, with the room for its text along its length.
- **What is dragged need not be selected first**: a press that moves takes it.
- **Where a thing is moved that stands on several pages**, *Applies to* says for which. Several things that are moved together are moved
  on their own pages alone.
- **A line** has a handle at each end. **An image** has them at its corners and keeps its form, but for while *Shift* is held.
- **The arrow keys** that are pressed one after another are one step of undo.
- ***Ctrl+A*** takes all boxes of the page but the main text, the notes, the header and the page number, as drawing round them does.
- **An image of the text that is placed on a page is deleted with its caption** from the document, as one in line is.
- **A box that is copied** takes a copy of its text with it where it has the whole of it. An image that is pasted goes into the text where the cursor is, or
  into a box of its own, with an element in *Boxes*. What was copied in another window is not pasted.
- **A page that is copied and pasted** has copies of the texts of its boxes, and says where it stands as a page that was added.
- **The box of the main text can be moved to another page**, but has no *Follows the text* and no *From here on*, since the text is what it follows.

## To tell the owner

When all is finished: what could be lost of the owner's own files, and what was thought of and not built.

- **In documents that are there already**: what was changed within an element (*In “…”*) no longer shows on the pages of the
  whole, unless it is said again, as it is read as said of the element's own pages. Where the typesetting was set to start is
  forgotten. An element that already had a type has pages of its own as soon as one is in it, also a document whose type was
  chosen and that was then brought into another.
- **A project with a field in it cannot be opened by an earlier version of the program**, nor be shared with one. It says so, and
  leaves the project as it is.
- **On the phone** a paragraph with nothing in it but a citation or a field now counts as text.
- **Documents that are there already** get no elements in *Boxes* by themselves: their headers and page numbers are gone from the pages until the
  document type is chosen again. An image that a design held itself, as a mark on a cover, is no longer in the project.
- **The leaflet**: its front, back and flap can show new texts, or what is *Not printed*, but not what stands in the text, since its
  inside has that.
- **In files for Word, Writer and LaTeX** captions are written as ordinary paragraphs with their numbers as they are, and the lists of figures and of
  tables in them are empty for now.
- **Documents with tables, or with images that have captions, written before this cannot be opened.** The program says so, and leaves them as they
  are on the disk.
- **In a preface**, which has no number, a caption in a thesis, a textbook or a book reads *Figure .1*.
- **In documents that are there already** only *Ctrl+Alt+0* is a key of a kind of paragraph, and the menu has only the kinds in use, until the document type
  is chosen again. So it is with types of the writer's own that were saved before.
- **Where a paragraph that a page of the writer's own follows is deleted**, or another document type is chosen, that page is no longer shown. Undo brings it back.
- **Not built**: what is otherwise on pages at the left can be changed where a type says it, but not begun, but for where a box stands (*Mirror on facing pages*).
- **In the program for the phone** nothing of this was tried.
- **While one writes on the pages** there are no marks for spelling and no writing tools: these are in the text view. Input methods, for writing Chinese
  and Japanese, were not tried.
- **Text in a circle** begins at the top at the left, partly outside the circle, until it is aligned by hand. **Text on a dark ground** stays black until it
  is given a colour.
- **A new magazine shows its cover alone** until something is written, so its text is begun in the text view.
- **Where an element has pages of its own**, the group *Pages* of the whole document does not say so.
- **The colour of a page** and *Rotation* stand in groups that are closed: one step more each than in the sketch.
- **The name of the computer** is not kept with what is collected in the Inbox: what is to give it is called by nothing. It is older than this work, and was
  left.
- **18 commands of the program's shell** are called by no window, most of them for the snippets as they were. They were left.
- **Words that got another name**, in English and Norwegian, have the old one in the other languages.
