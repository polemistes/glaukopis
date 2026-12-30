# The pages in the window

Shows the finished pages of a document, and lets the writer work on them: a thing
on a page is clicked, is then *taken*, and what it is can be changed where it stands.
The pages themselves are made by the page engine (`crates/pages/`), which has a
`README.md` of its own; nothing here chooses where a line or a page ends.

This file says how the parts hang together and what must be kept. Each file says at
its head what it does; that is not repeated here.

- [What comes from the engine](#what-comes-from-the-engine)
- [The doors](#the-doors)
- [From a click to what is taken](#from-a-click-to-what-is-taken)
- [Writing on the pages](#writing-on-the-pages)
- [The numbers along the texts](#the-numbers-along-the-texts)
- [What can be done with it](#what-can-be-done-with-it)
- [The panel beside the pages](#the-panel-beside-the-pages)
- [What a box contains](#what-a-box-contains)
- [What can be said of it, and where it holds](#what-can-be-said-of-it-and-where-it-holds)
- [How a change is written, and undone](#how-a-change-is-written-and-undone)
- [What a view is made of](#what-a-view-is-made-of)
- [The words of the code](#the-words-of-the-code)
- [Which file does what](#which-file-does-what)
- [Rules that must be kept](#rules-that-must-be-kept)
- [Where a change is made](#where-a-change-is-made)
- [How it is tested](#how-it-is-tested)

## What comes from the engine

The engine runs in a process of its own. All that is asked of it is in
`src/lib/api/pages.ts`, with what comes back, and what is asked of some pages names the *key*
that they were made under. `Pages` (`pages.svelte.ts`) has them for one view:

| What | Asked for |
| --- | --- |
| The list of pages: size, number, *stamp*, whose pages they are, how they can be laid by hand; and what is wrong (`trouble`) | When the document or something said of its pages is another (`pagesMake`) |
| The drawing of a page, as SVG | For the pages in view and those beside them, where the stamp is another than of the drawing there is |
| The *map* of a page (`PageMap`): every box, thing, line and word, where it stands and which letters of the text it came from | When something is clicked, pointed at or marked on it |
| How one thing is set, with the path by which the design says each setting (`LookTold`, `AllTold`) | When it is taken |
| Where the letters of a text stand, line by line with every place the cursor can be at (`LettersLine`); the place nearest to a point; the line that the first letter in a box would stand on | When one writes on the pages |
| Where a letter of the text stands | When one goes from the text to the pages |

What is sent is put together in `request.ts`: the document, its design, all that is said
of its pages, and the fonts it carries. Printing and exporting ask with the same, so
that they get the same pages. A text that was sent before is not sent again.

The drawing is put on a canvas (`drawn.ts`, `painted.ts`, `outlined.ts`). It is a
picture and nothing else: **where something stands is asked of the map.**

## The doors

The rest of the window takes what it needs from `index.ts`, where each thing has a
sentence. What is asked before any pages are shown is in the small door, `before.ts`,
which loads none of them: the phone and the window of a snippet never show pages, and
are not to wait for them. `door.test.ts` fails where someone goes another way in, where
such a window comes to load the pages, and where files here depend on each other in a
circle.

What others need and is not of the pages does not go through a door, but to where it
belongs: `project/model/design-paths.ts` and `fonts/design-names.ts` (paths and names in a
design), `editor/base/places.ts` (a place in the text, in an editor), `ui/FontField.svelte`.

## From a click to what is taken

1. `PagesView.svelte` makes of the click a *point*: the page, and how far across and
   down it in points.
2. `Taking.press` (`taking.svelte.ts`) has the map of the page. Where what is there
   belongs to the page that faces this one and reaches over the spine, the point is moved
   to that page (`facingAt`).
3. `pileAt` (`under.ts`) says **what lies at the point: one list, from front to back**, of the
   boxes there, each with the way into it: table, cell, thing, line, word. A click, what is
   outlined under the pointer and the menu of a right click read this list and nothing else, and *Layers*
   has the same for the whole page. What is in front is what is seen: so a box with none of its
   words at the point, as where they go round another box, comes after those that have something
   there, and words come before a box that holds nothing. A point near the edge of a box is of that
   box, but not from within the one that is taken.
4. `waysAt` (`ways.ts`) makes a *way* of each: the whole way from the page to the innermost,
   told by the names of boxes and by places in the writer's text. The last is that to the page.
5. `inwards` (`ways.ts`) is **the one rule of what a click takes**: of the first of the list the
   box, whatever it is; and where something of its way is taken already, what is a step further in, as the
   image or the table, the cell, the paragraph, and a small sign in that. No click takes less than a paragraph but for such a sign. Where that is
   a text the writer writes in (`isText`) nothing is taken by the click: `Taking.press` gives the way back, and
   the cursor is put there (below), which takes it.
6. `Taking.take` holds the way as `taken`, asks for the maps of the pages in view, and for
   how the thing is set (`look`).

**Several boxes** are held as `Taking.several`, and then `taken` is nothing: `Taking.all` has what is
taken, be it one or several. How each of them is, is in `Taking.looks`, and `Adjusting.together` has each as one that is taken by itself. They are taken with Shift (`pressMore`), or by drawing round them
(`drawn-round.svelte.ts`), which begins where a press could be for nothing else. What the other boxes
stand on, as the running text and the header (`isGround`), is not taken so.

**A small sign** of a text, as the number of a note or the bullet of a list, is told by the map (`MapSign`), with its
style and which words of which lines it is, and is a step further in than its text (`Way.sign`). A click goes into it where
the cursor is in that text, or the text is taken (`Taking.#into`); but not the second of a double click, which marks
the word, nor a right click. The first words of a paragraph (`lead`) are written in: a click takes them only where the
cursor is in them already, and the next puts it there again. What is said of a sign is said of its style, and of
first words also of them alone, as of any words. The number of a name is no such sign: it is taken in place of the name.

What can be taken is a page, a box, an image, a table, an equation, a cell, several boxes, and what is
in a text. A margin is a setting of its page, and is dragged by its edge while that is taken.

The way in at the head of the panel (`pathOf`) leads outwards again, to the page, an element or the whole
document; and *Layers* takes any box of a page, and brings it into view.

`thereOn` goes the other way, from a way to where it stands on a page. What is marked
(`Marked.svelte`) and what can be dragged is worked out by it. A text that begins or ends on a line with
another, as a note that stands after a note, or what a heading is run into, has its lines there too (`Area.lines`), and
is marked along them, over nothing of the other.

Other things done with the pointer, all begun in `PagesView.svelte`: Ctrl and a click follows what
the words lead to (`leading.ts`); a drag moves something, marks words or draws round boxes (see *What is moved*); a
right click takes what is under the pointer and gives the menu of
that (`doing/right-click.ts`). Escape lets go of what is taken, and of a text first to what holds it
(`holderOf`).

## What is moved

A press on the page (`onpointerdown` in `PagesView.svelte`) may begin a drag, and what it is of is known at once, in
this order: a number along a text; what is taken, one or several; an image of a text, which leaves it for a place of its own (`placing.ts`); another box
than those that the rest stands on; words to be marked, in the text; else a frame that takes the boxes it
touches. A press that is let go of within `STILL` is a click and nothing else.

**`Moving`** (`moving/moving.svelte.ts`) is what moves, whatever it is and however it is asked: by the pointer, by the arrow keys
(`nudge`) and to the middle of the page (`centre`). There is no case for the box of the main text, nor for what stands turned.
`sizing.ts` works out where something comes, by its inside or by a handle: what it takes hold of (`snapping.ts`),
what keeps it straight, and a form that is kept; and `placeOf` what is to be said for it to stand there. `Moved.svelte`
shows it, with the lines it stands at, until the pages have been made with it; `Dragged.svelte` has the handles of the one box that is taken.

**With Alt nothing takes hold** (`Drag.free`): no edge and no middle, nor its own place across. It holds from the moment that the key is
pressed, and is asked of the key as well as of the pointer, since many desktops move the window by Alt and a press: there it is pressed once the drag has begun. The one other thing that Alt
does here is to turn one handle of a curve alone, which takes hold of nothing in any case.

**The page itself takes hold too**, by its edge and by how far past that it is printed (`Paper` in `snapping.ts`), and what is drawn
goes as far (`reachOf`), also where it is begun beside the page (`drawnOn` in `laid.ts` says of which page it is then). Past the spine there is
the page that faces it, and no bleed. The page of what is taken does not cut off what lies past its edge (`held` in
`PagesView.svelte`), so that its handles are there to be dragged; `pointAt` finds the page that the pointer is over, whichever heard it.

What is said of one box holds where *Applies to* has it. Of several, and of what is done to a box that is not taken, it holds for the page
alone (`sayOfBoxHere` in `boxes/here.ts`). **Boxes that are deleted from one page** go by `goingHere` in `boxes/going.ts`,
one or several: each is taken out of the page, where *Layers* has it to be put back; but where the box of the main text is
among them the page is laid by hand, since what is said of a page goes with a letter of its text. Where the page is the
only one of its design yet, both are of all pages that come of it (`isOnly`).

**What stands on its side**, turned a quarter, says the room that it has there, while the map tells of it as it is before
it is turned: `roomOf` in `drawn-boxes.ts` stands between the two, wherever a place is said. **What stands in a panel of a
folded page** says its place from that, as from a page of its own: the map tells which it is (`MapBox.panel`). **The image of an
image box** is moved with its box, and has no place of its own to be given.

**The points of a shape** (`EditingPoints` in `shapes/editing-points.svelte.ts`) are changed over what is taken, by *Edit points*: each is
told where it stands on the page before that is turned, and is said again in parts of the box, which is made as large as the
shape reaches. Its keys come before all others while it lasts, and a press elsewhere on the pages ends it. The two ends of a straight
line are there as soon as it is taken, instead of the handles of a box. A line that was drawn is where it is seen, and nowhere else
in the room of its box (`isOnLine` in `under.ts`).

## Writing on the pages

What is written goes into **one editor that is not seen** (`writing/Pen.svelte`): that of the text view, with the
name or the text that the cursor is in, mounted anew where the cursor goes to another. It stands where the
cursor is, so that an input method has its windows there. **What is seen is the page**: the cursor and what is marked are drawn
over it by the letters that the engine told of (`writing/Written.svelte`). Nothing asks the DOM of that editor where its
text is: what opens beside a place in it asks `seenAt`, a hook of the editor (`editor/base/ui.svelte.ts`). Of a note it
gets all notes of the page as well, which the panel that one writes in is not to lie over (`clear` in `ui/floating.ts`).

`Writing` (`writing/writing.svelte.ts`) holds the two together.

- **A place in the text and a place on the pages are not the same** while what was just written is on no page
  yet. `Writing` keeps the text as the shown pages have it, with all that was changed since (`Track`), and finds one from the
  other by that. `Pages` tells it when the text is read for new pages (`read`), and when they are there (`came`).
- **What is written here is asked for at once** (`Pages.written`), and the next when the pages of the last have come, so
  that they never queue. The page with the cursor is drawn first.
- **It takes what is written in** (`Taking.take(way, follows)`), so that the panel is of the paragraph, of the words that are marked, or of the
  line where that was asked for. Where what is marked goes over several paragraphs, what is said of the paragraph here alone is said
  of each of them (`Follows.over`). `Taking.follows` is there while one writes: what is taken is then told by the
  cursor and not found again in the new pages, and one click puts the cursor in any other text of the same box.
- **The keys that go by lines** are done here, before the editor sees them (`Writing.key`): only the pages know the lines. `writing/flow.ts`
  says which line is under another, through columns, tables, boxes and pages. All other keys are the editor's own.
- **What is marked over more than one text** has only its own part in the editor; the whole of it is read by the
  maps (`marked.ts`), and can be copied (`copying.ts`) and nothing more.
- **A line that a box prints itself**, *Continued on page 5*, is in no element (`Step` `onward`), but in the design of the box. The
  editor of it is one of letters and fields alone (`writing/Line.svelte`), its words are those of the dial that the panel has
  (`writing/printed.ts`), and while the cursor is in it the box is what is taken, so that *Applies to* is that of the box. How the
  line looks, in the style `continued`, is a step further in from there (`Writing.onward`).
- **In a box that shows no text** (`Writing.into`) the cursor goes to the end of what flows there, where that ends before
  the box. Else a field waits for the first letters, which are put in the element that the box contains, or in one that is
  made of them where new texts go (`writtenInBox` in `writing/made.ts`).

## The numbers along the texts

The numbers that the numberings of a document give its texts (`src/lib/numberings/`, whose README has what they are) are worked
with on the pages as in the text: with the same field, menu, drag and changes, and nothing done in a second way. What is of the pages
is in `numberings/`.

- **The map tells them** (`MapThing.numbers`): each at the text that it is of, with the line that it stands at, also one that is counted and
  not printed and a line that is counted by none, with the room that a number would have there. `asNumber` (`on-page.ts`) makes of
  one what the menu, the field and the drag take: the number that the window counts at that place itself, with all that it knows of
  it (`numbersOfTexts`), or, of a numbering that the pages alone count, what the map says. While a text is another than the pages have
  (`Pages.isAsMade`) none of its numbers is one, since it may stand elsewhere there, and a click on one waits for the new pages.
- **A number is asked for before anything else** at a press, a click, a right click and as the pointer moves (`NumbersOnPages`), by the map of
  the one page there. What it takes from what else a page is pressed for is small (`numberAt`): one that is printed takes no more
  than itself, and nothing where a box lies in front of it; the room of one that is not printed is beside its line
  in the margin, where no box is. There a click is for the number, which is shown in grey as it is pointed at; but **a drag from it draws round
  boxes**, as from all of the margin: only a number that is printed is dragged. With Shift or Ctrl a press is for what lies there, and
  so is one on an edge or a handle. Nothing is taken by a number, and what is taken stays so.
- **The field goes along with its number** as the pages are scrolled, made larger or made anew, and is left once it is out of view.
- **A drag** lands on the line of the same numbering that begins last over the pointer, in the column that it is in (`landingOn`), on whichever
  page the pages are scrolled to; near the top and the foot of the view they scroll by themselves. A number at a place lands on a letter, or beside the
  text where the line there begins; which letter the engine is asked for as it is let go of. Of a numbering that the pages alone count, `dropNumber` is given all its lines from the
  page where the drag began to that where it ended, whose maps are asked for then: no others are changed by it.
- **While *Place numbers* is on** a click in a text puts the next number at the letter there (`NumbersOnPages.place`), and nothing is marked by a drag.
- **What is said of a number is seen at once**: `Project.pagesChanged` rises with it, and with what is said of a numbering.
- `Numbers.svelte` draws the one that is pointed at, and a thin line under each that was changed by hand, for as long as the signs of
  formatting are shown (`panes.marks`). For that the maps of the pages in view are asked for, but only of a document that has a numbering.
- **How the numbers of a document look** is said of two styles, `number-margin` and `number-text`, which are always among *Styles*. *Format* of one
  numbering lies over that, in its settings.

## What can be done with it

What can be done is data, in `doing/`: the panel, the menu of a right click, the keys and the
search all read the same table, so that they never say different things.

- **The kinds of things** (`things.ts`): document, page, box, image, table, equation, cell,
  paragraph, words that are marked, several together, and besides these the number of an element that stands by
  itself, a tie, and the line that a box prints itself while it is written in. `thingOf` tells what is taken as one of them: a line and a small sign are of their paragraph.
- **The actions** (`actions.ts`): `ACTIONS` has each once, with its name (a message, whose `.also`
  has other words it is found by), its icon, its keys (an entry in the table of keys,
  `shell/keys.svelte.ts`), whether it can be done now, and what does it, which is a call into the
  part it is of. What they need of the view is what it lends them (`lent.ts`). `HAS` says which kind
  of thing has which, in their order. What is drawn on a page from the menu *Add* is in `ADDS`.
- **`Doing`** (`doing.svelte.ts`) is the table as it is now: what something is done with (`on`), what
  that has and what of it can be done (`list`), the same as entries of a menu (`items`), and the
  doing of it (`run`).
- **What can be done in several ways asks in which** (`asks`): a page is added after the one that is
  taken, or after all that a text goes on on. The panel asks in a menu, and a menu has the ways in it.
- **What cannot be done now is grey, and is never left out.**
- **Each action has a case for each thing that has it**, in `doing.svelte.test.ts`: it is done in a project, the case
  says what it changes, and one undo takes it back.

`layers.ts` tells all that lies on a page, from front to back, by its map, and what of it lies at a
point; `pile.ts` puts it in another order, for the page alone, as a line of *Layers* is dragged, or in front of
all else and behind it;
`finding.ts` is the search, over the actions, the settings of `everything/` and the rows of their own
that have a name (`ROWS`). Each is found by its name and by the words in `.also` of its message, which are never shown: so *page
size* leads to *Size*, and *header* to *Add text box*. What is called just what was written stands first, then what has it in
its name. The palette of Ctrl+K is another search, of what has keys.

**Where an image goes that is put on the pages** is one rule, in `adding/into.ts`, whichever way it comes: into a text where the cursor is, or where it is let go of, also in a cell of a table; into a box
that is selected, or that it is let go of on; and else into a box of its own, with an element where new texts go, as one that is drawn has wherever that is. So are a table and an equation
pasted. In a text it stands between two paragraphs, and never in a place of its own on the page, which it is given by dragging it there. Where one writes, a paste by the menu is given to the editor as that of the key is (`Writing.paste`).

**What is copied** (`copying.ts`) is held for the whole window (`clip.svelte.ts`), and holds nothing of the project it came
from: a text is held as what another project can take in (`Portable`), and a page as the design that the engine gives a copy of it. So it can be put on
the pages of any document that the window shows. An image, a table or an equation that was cut is the same one where it is put,
with its id and what was said of it; a copy is another. Where the putting is undone, what is held is again what it was before that (`asNow`). They are on the clipboard of the system as well, for a
text. An image that was copied elsewhere since, or one thing of a text with its captions, is taken from there as it is pasted, and is held from then on (`outside.ts`). *Paste* can be done as long as nobody has looked whether there is such a thing (`clip.isOlder`).
What lay there already as something was copied on the pages is no newer than that: it is known again by its sign (`clip.sign`), which the core
reads at the copy, on Linux alone (`copyHere`). Elsewhere only a paste may read it, and what lay there is taken for new once the window was left.

## The panel beside the pages

`panel/Panel.svelte` is of what is taken, or of the document where nothing is (`Adjusting.now`), of
several boxes, of words that are marked, or of a tie. From the top: the search; the way in, the name and what is told
of it; its actions; of a paragraph its *Kind*, which is its own wherever anything else holds, and is the menu that stands over
the text (`editor/ParagraphKind.svelte`); *Applies to*, where what is said holds (`Place`); its settings; and *Layers*.

The settings are those of `everything/`, and nowhere else is there a list of them. What is
taken and is said otherwise than in the design has rows of its own before them: the design of a page
(`designs/PageDesign.svelte`), what it is in the row (`row/PageRows.svelte`), what was adjusted on it (`told/AdjustedHere.svelte`), what a box
contains (`boxes/Contains.svelte`), what its text is in step with (`in-step/`), which box of a
text it is (`through/BoxOf.svelte`), which of its pages it is on (`boxes/OnPages.svelte`), where an image, a table or an equation of a text
stands (`moving/PlacedRows.svelte`), and the numbers of pages (`numbers/PageNumbersRows.svelte`);
a caption, and what has one, has its shorter one (`panel/ShortCaption.svelte`), which is said in the text;
and the document has its type first (`choosing/TypeRow.svelte`), where new texts go (`boxes/NewTextsIn.svelte`), and *Choices* first among its
groups (`choosing/Choices.svelte`), and *Styles* last (`styles/StylesRows.svelte`). Such a row is a `panel/Field.svelte`.

It stands beside the pages as the document pane stands beside a side: with the same width where
nothing was dragged, and the same line to drag. Whether it is shown and how wide it is are the
window's (`panes.pagesPanel` in `sides/panes.svelte.ts`), so that nothing on the pages moves when
something is taken; what of it is open is kept with the view (`panel/state.svelte.ts`). In a view
that has no room for both it lies over the pages, and is closed there until it is asked for.
*Levels* stands in its place, and what is taken stands over that.

## What a box contains

A box shows an element of the document, or nothing, but for those that carry what the pages are made
of: the text of the document itself (`text`), its notes, the name and the number of the element that
the page is of, and an image of a text that was given a place on the page (`figure`). A header, the
number of a page and a mark that is on every page are elements as any other, with a field or an image
in them.

- **What is new in a box goes where the writer says** (`document/boxes.ts`), and it is asked the first time that something is made for
  one (`boxes/NewTextsAsked.svelte`, by `Adjusting.newTexts`): whoever makes something asks before it does, and goes on once it is
  answered. Letters that are typed meanwhile come after the first; what a story or a chapter is stands where it belongs in the tree, and has a box all the same. What a document type calls those that it brought is kept with them,
  and the design names them so; the engine and its maps tell of each by its own id.
- **A text stands in one place only**, and what a box shows is out of every other text by that alone (`project/model/standing.ts`): of
  the main text, and of what another box shows that it stands under. `elementsOf` in `boxes/contained.ts` says which are free for a
  box: all but those that another box has, what is *Not printed* with all under it, and the element whose own page it is on. The list of the panel has the others grey, and
  what is dragged onto the pages is taken only where it is free. Nothing goes back into the text by itself: what loses its last box
  is *Only in boxes*, in the same step of undo, whatever took the box away (`boxesChanged` in `project/model/changing/in-boxes.ts`).
- **What was drawn beside a text that is given to a box stays on its page** (`boxes/staying.ts`): its letter goes with the text, and it is
  given another, or its page. `Adjusting.contain` and what is dragged onto the pages see to it, before the change.
- **Something new for a box** is made by `Adjusting.containNew`, in the step of undo that has the box
  contain it. An image that is put in a box makes an element with that; in one that shows an image it
  takes the place of that, in the element or in the text that it is of.
- **On the next page** the text of a box that comes on many goes on, or is the same (`same`). It begins as the same where all of it has
  room (`boxes/same.ts`): as a box is put on more pages than one, as the first letter is written in one that is on many, and as such a box is
  given an element. That is said once, and is the writer's from then on. It can be
  the same where it is whole in the first of its boxes (`Adjusting.canBeSame`). What is the same runs through
  no boxes: it has no *Box 2 of 3*, and its letters say of no page which it is (`isTheSame` in `drawn-boxes.ts`).
- **A text goes on in another box** by *Go on in another box*, or the red sign at a box that is full
  (`told/Marks.svelte`): `through/going-on.ts` says in which it can, never back, and what is said for it.
- Whoever deletes a box leaves its element where it is in the tree. A copy of an element for which a box was drawn has one too, a little
  aside of the first (`pagesAside` in `project/model/changing/designs.ts`).
- **It is a box that has pages added** for its text (*Add pages*, `boxes/add-pages.ts`; `MapBox.adds`), and a page repeats for
  that: the engine tells of none as repeating that has no such box. Where the last goes from all pages like it, `comesNoMore` in `boxes/going.ts` has the page left as one that
  repeats no more.
- **There may be no pages** (`Pages.hasNone`): the view is empty, the panel is of the document, and *Add page* adds the first.

## What can be said of it, and where it holds

`Adjusting` (`adjusting.svelte.ts`) reads what is taken, and gives all that the panel shows of
its settings. The plain functions under it are in `adjusting.ts`.

**A dial** (`Dial`) is one setting of what is taken: its name, its value as it is now, how
it is turned or chosen, and by which names it is said. They are in groups (`everything/`):
`settings.ts` has every setting once, `groups.ts` which kind of thing has which, what is asked for
most in the first group, which has no name. What does nothing to it as it is now, as the thickness of a border that
it has not, is `off`, and its row is grey; and where nothing is said, less and more begin from what it comes to (`from`).
Both are in `special` of `groups.ts`.

**A place** (`Place`) is where what is said holds: here alone, from this page on, all boxes that a text runs
through, within one element, or everywhere (`placesOf`). Of a page and a box on it that is this page
alone, until more is chosen, unless no other page is of its design yet (`firstPlace`); of a text in a box of its own it is that
text. All of a kind are called by the name that the lists of kinds and of levels have, and the text, which all others are based on, *All text* (`everyTold`, `everyPageTold` in `told.ts`); and a
design that was made by hand and has no name by the page that is taken. One is shown as chosen; where a dial
cannot be said there, the nearest where it can is used (`placeFor`). Where another is chosen, what was just said goes along to a
wider one alone, which has all that the other has (`isWider`); else it stays, and what is said next holds at the one that was chosen
(`Adjusting.choose`).

**Of a text in a box that says something of all text in it**, as that a page number is centred, everything is said of the style of
the text. Within an element, *In “…”*, that is nearer to it, and holds over what the box says. For all of such texts, *All Header and
footer*, every box with such a text in it lets go of the same (`null` by its path), whatever design it is of and whether it is on a page
yet: which they are and what they say is told by the engine (`LookTold.boxes`, `inBoxes`). Said no more, those go too, and the
document type holds again. Less and more begin from what the box had. The same goes for a style that is taken by itself, where the
running text has nothing of it.

**The document has the size and the margins of its pages**, as a page has them (`dialOfAll` in `everything/groups.ts`): they are said
in the design that all pages are based on, or, where none of those of the document has them from there, as in a poster that
lies, in each that they have them from. *Landscape* turns each as it is. What a page of another design says of itself stands.

A length is asked to be so much more than it would be, `{ by: 2 }`, or fixed as a number.

**A box is on all pages of its design, or on some of them** (`boxes/on-pages.ts`): it *begins* on
one, that is the last it is on (*ends*), it is on none from there on (*stops*), or it is not on one alone
(*out*). Each is an adjustment with a letter of the text beside the box, `said: { here: … }`, so that it
goes along with that; or, where the writer has it always on that page or the page has no letter, one of the
document with the number of the page, `said: { here: …, onPage: 3 }` (`goWithText`). A text that comes again in
several boxes ends in all of them at once (`besidesOf`). *From here on* means this page and all that follow and have the box, whatever their design: it makes another box of it, by the
same name with a full stop and an id after it, which begins there while the first stops, and what is said of that is said in every
design that says the same thing of it (`inEveryDesign`); chosen to hold for all pages again, it takes the
place of that. A box that one page alone has, drawn there or in the design of a page laid by hand, becomes one
of a design (`holdElsewhere`): *From here on* of `text`, which all others are based on, so that it is on every page after it, also one
that is made later, and no page comes of it; for every page like its own, where there is none like that, the page comes again from then
on (`boxes/again.ts`). What was taken out of one page stands last in *Layers*, to be put
back (`takenOut`). `boxes/in-design.ts` says what a design has of a box, and makes and takes away all of it.

**A box that one page alone has** follows the text there, or is always on that page
(`boxes/following.ts`): it is an adjustment with a letter of the text, or is said in the design that the page
has alone, being laid by hand. The one is made the other by *Follows the text* and *Always this page*
(`panel/PageField.svelte`), as a page itself is (`row/PageRows.svelte`).

**A box stands from the spine**, and so mirrored on two pages that face each other. *On facing pages* (`onFacing`) has it
at the same place on both, which is then said at the left as at the right (`placeOf` in `moving/sizing.ts`), or on those at the one
side alone. It stands in the panel with *Applies to* (`WITH_APPLIES` in `everything/groups.ts`), and is said in the design that the box
is of (`Dial.home`), or within an element where one was chosen.

**Several boxes have the settings that all of them have** (`sharedBy` in `everything/shared.ts`), but what is of a box on all its
pages. Where they are not alike a dial is `mixed`, with nothing as its value, and its field is empty. What is said is said of each by
its own dial, on its page alone, or for all like it where that is the only one yet, in one step of undo (`Adjusting`, `#sayOfAll`).

**How far a box is from its outer side or from the foot** is nothing to one that is said to stand from the other side and to be so
wide or so high: as a number is written there, the width or the height is let go of, in the same step (`GIVES_WAY`, `Adjusting`).

**Placed from other edges a box stays where it is**, and how far it is from each side is another number, said in the same step (`placedFrom` in `moving/sizing.ts`).
So it is as that is reset: the box is then placed from what the document type has, or what is said further out (`#under`).

**As how a box is turned is let go of**, it lies or stands as what lies under that has it, about its own middle and with the room that it takes so
(`#turnedBack`): one box, several that are taken, or all that a text runs through, at every place where it can be said. How it is turned by
then, and what room it says it has, is read of the project where the pages have not come with that yet (`#saidByNow`).

**Of all boxes that a text runs through** what is written or chosen goes for all, also where the one that is taken has it already (`fields/again.ts`).
But every number of a box is asked to be less or more from what each has itself (`#askEach`; a field is told so by `each` of `stands`), and what
does nothing to some of them is not asked of those. What each keeps of its own as something is written or chosen is in `isOfItself`: where it stands,
as it is placed from other edges; the middle that it is turned about, also as that is let go of; how high it is, where it is no longer as high
as its text; and of the line at one side what was not given. How each is, is asked of the engine first, since most of them are on pages that are not in view (`#sayOfEach`).

**What is of a box on all its pages, or of none**, as whether its text goes on, is marked `ofAll` in
`everything/settings.ts`: it is said in the design whatever place is shown, or in the element that alone has the box
(`Place.has`).

**At the left of the spine** a design of a type can say something of a box otherwise, as how its text is aligned, under
`pages/<design>/left/boxes/<name>`, and the path of a box that it does so of (`MapBox.path`) leads there on a left page. What is said of the
box is said there only where that very thing is, and else for both sides: whoever says something of a box by that path has
`settingsSaid` say where (`boxes/in-design.ts`). Of a page laid by hand it is said for both, since that may come to stand on the other.
A box that is taken away goes from both sides (`letBoxGo`).

## How a change is written, and undone

What is said is kept in the project, with the element it belongs to
(`project/model/changing/designs.ts`), in one of these ways:

| What is said | Is kept as |
| --- | --- |
| Of one place in the text alone | An *adjustment* (`project.adjust`), tied to letters of the text, so that it follows them |
| Of a line, of the space between two words, or of how the lines of a paragraph fall (*Lines more or fewer*) | The same, with the surroundings that it was asked in (`asked`), and by itself (`isOfLines` in `adjusting.ts`). Where those are no more it does nothing, the engine tells so (`Pages.asleep`), and it is listed with why under *Not in use now* in the panel of the page (`told/`) |
| Within an element, or everywhere | A change of the design by its path, `styles/text/size` (`sayDesignIn` in `document/designs.ts`), with that element or with the one whose pages these are. The two are kept apart: a chapter that is typeset by itself too says of its own pages what the book does not have |
| Of the pages of one element, *Only here* | A change of the design of the document by the id of that, `uses/#<id>/begins`, as its *Pages of its own* are |
| Of a page laid by hand | A change of the design that this page has alone (`laying.ts`). Such a page may have no letters to tie anything to. Where it repeats its design is of all that came of it, and what is said of one alone is an adjustment |
| Where a page of the writer's own stands that follows the text | An adjustment `on: 'after'` with the letter it stands after, which names its design (`writeFollowing` in `laying.ts`). It is not listed with what was adjusted |
| Of a box drawn on one page | One adjustment that says all of the box (`drawn-boxes.ts`) |
| Of any box, taken or not, for its page alone | Where such a box is kept, one of the three before this (`sayOfBoxHere` in `boxes/here.ts`) |
| Whether something has a caption, or whether a name is printed (`Dial.printed`) | In the document itself, as its menu there says it |

In a design `undefined` takes away what was said, so that the type's own holds again, and
`null` says that there is to be none.

Every change is one step of undo. `Adjusting.change` makes most of them; `layPage`, the panel
of levels, the numbers of pages and what is added make their own. After a change
`project.pagesChanged` is another, and `Pages` has the pages made again at once; after writing
in the text it waits until the writing pauses. When they come:

- `Taking` finds what is taken again in the new pages, and has all that is told of it
  before any of it is shown, so that the panel does not blink, and a field that is written in is
  left as it is;
- the view keeps what was in the middle of it in the middle (`followed` in `laid.ts`);
- a dial shows the value it was asked for until the pages with it are there.

Undo is that of the project, and nothing here undoes by itself.

## What a view is made of

In a view (`PagesView.svelte`) there is one of each of these. The view is made for one document
of one project, and made anew for another. Each is a class with runes that is handed those it
reads; what it must keep up with it does from its `follow()`, called as the view is made.

| | Holds |
| --- | --- |
| `Pages` | The pages, their drawings and maps |
| `Taking` | What is taken, one thing or several boxes, and what a click would take |
| `DrawnRound` | The frame that is drawn round boxes |
| `Adjusting` | What can be said of it, what is said, and the changes |
| `Doing` | What can be done with it |
| `PanelState` | What of the panel is open |
| `EditingPoints` | The points of a shape while they are changed |
| `Writing` | The cursor, what is marked, and the editor that is written in |
| `NumbersOnPages` | The number that is pointed at, and what the pointer does with one |
| `Drawing` | What is being added, from the menu *Add* |
| `GoingOn` | The box that a text goes on from, while another is asked for. It draws one as `Drawing` does, which it is made of |
| `Through` | What is dragged onto the pages, and the boxes a text runs through |
| `Telling` | What is marked beside the pages, and what was adjusted on one |
| `Tying` | Words tied to each other |
| `Designs` | The designs of pages, and a page shown as another would make it |
| `Bordered`, `AllShown`, `Choosing` | The borders of all boxes; all pages, small; the choosing of a document type |
| `Changing` | The choices of the document, and the option of one that is being changed |

`Telling` and `Designs` are reached from within the view by `tellingOf` and `designsHere`, which
give nothing outside one.

Over each page lie the marks that belong to it, inside the page's own element. What must not
be cut off at the edge of a page, as the line of a tie, lies over all of them in the same sheet and
goes with it when it is scrolled. What does not go with them, as the panel, stands beside the
scroller.

## The words of the code

Some words have two meanings, since they were chosen in different files.

| Word | What it is |
| --- | --- |
| taken | Selected, by a click |
| marked | Of words: from one place of the cursor to another. Of what is taken: outlined on the page |
| way, step | The way to something from the page in, and the last that it leads to |
| thing | What stands in a box: a paragraph, a picture, a table, a formula, a note |
| said, told | What the writer or a type has asked for; what the engine says that it is |
| place | `Place` in `adjusting.ts`: where what is said holds. `TextPlace`: where something is in the writer's text. `Place` in `laid.ts`: a point on a page, that the view is scrolled to |
| drawn | Of a box: made by the writer on one page. Of a page: put on its canvas |
| through | A text that runs through several boxes, and the steps that a way leads through |
| kept | Pages kept as they are, by the switch in the bar (`keeping/`). `Kept` in `through/all-boxes.ts` is a box with where it is said |
| laid by hand | Of a page: it has a design of its own, `PageLaid.own` |
| the row | The pages of the document, or of an element that has pages of its own, as the design says them. One that repeats is one of the row, whatever comes of it; one that follows the text is none |
| stamp | A number that is another where a page, or a text, is another |
| spot | A letter in the writer's text |
| boxed | Of an element: it stands in a box, on these pages |

Lengths are in points from the top left corner of the page, pages are counted from 1, and
`scale` is how many pixels a point is shown as.

## Which file does what

| File | |
| --- | --- |
| `index.ts`, `before.ts` | The doors |
| `PagesView.svelte` | The view: scrolling, zoom, the pointer and the keys, and everything put together |
| `PagesTools.svelte` | The bar over the pages |
| `pages.svelte.ts`, `request.ts` | The pages asked for and kept |
| `drawn.ts`, `painted.ts`, `outlined.ts` | The drawing of a page put on its canvas |
| `laid.ts` | Where the pages stand in the view, and how large |
| `sides.ts` | At which side of the spine a page stands, and which page faces it: asked here alone |
| `under.ts`, `ways.ts`, `taking.svelte.ts` | From a click to what is taken |
| `drawn-round.svelte.ts` | Several boxes taken by drawing round them |
| `adjusting.ts`, `adjusting.svelte.ts` | Where what is said of it can hold, how it is said, and the changes |
| `Marked.svelte`, `Folds.svelte` | What is marked on a page; where it is folded |
| `ui/Asked.svelte` | What is waited for, over the pages: another word that one is tied to, or a box that a text goes on in |
| `Edges.svelte`, `dragging.ts` | A length changed by dragging an edge |
| `snapping.ts`, `HeldLines.svelte` | What is dragged or drawn takes hold of the edges and the middles near it; the thin lines that show which |
| `drawn-boxes.ts` | A box drawn on a page: how it is kept, carried to another page, and taken away |
| `laying.ts` | Pages laid by hand: what the engine works out, written into the design |
| `names.ts` | What stands under a name of the engine's in words: the message of a setting, and what a design of pages is called |
| `told.ts`, `leading.ts`, `remarks.ts`, `changes-told.ts` | In words: what something is and a few facts of it, where words lead, what is wrong with the pages, what goes when another type is chosen |
| `going.svelte.ts` | From the pages to the text, and back |

| Folder | |
| --- | --- |
| `doing/` | What can be done with what is taken: the table of it, a right click, the search, what is copied, and what lies on a page and in which order |
| `panel/` | The panel beside the pages |
| `everything/` | All that can be said of what is taken: every setting, which thing has which, what several boxes have together, and the row of one |
| `fields/` | The fields that a setting is changed in. Words with fields among them are `FieldsText.svelte`, where a count has the menu that it has in a text; and `font-for-script.ts`, the menu that the triangle has of fonts for a script that a font lacks letters of |
| `boxes/` | What a box contains, and which elements are free for it; where new texts go; the style of its text, whether it can be taken away; what is said of one for its page alone; whether pages are added for its text; on which page an element has its box |
| `moving/` | What is moved, by the pointer, the keys or to the middle of its page: boxes, to another page too, and an image of a text to a place of its own, or by its *Position*; a box made another size; the number of a heading off its name; how near text comes |
| `through/` | An element or images dragged onto the pages from beside them; the boxes a text runs through, their order, and another box that it goes on in |
| `adding/` | Drawing a box, a picture, a line or a shape, and a shape point by point; what an image goes into that is put on the pages, and how large one is there that was not drawn |
| `images/` | A colour picked in an image on the page |
| `shapes/` | The points of a shape, and what is done to them: `runs.ts` as plain functions; *Edit points* on the page |
| `writing/` | Writing on the pages: the editor that is not seen, the cursor and what is marked, the keys that go by lines, copying, an element made in a box |
| `designs/` | The design of a page, chosen or made |
| `all/` | All pages, small, with the page in the middle kept there; which pages are moved together, and where to; the arrows from page to page |
| `row/` | The row of pages: which hang together, which can be deleted (all but those that a text needs) and moved, *Page* and *Pages of its own* in the panel, and the tab under each page, by which it is moved |
| `levels/` | The panel of levels and other parts |
| `numberings/` | The numbers along the texts: which is at a point, pressed, dragged, and marked where they were changed; `testing.ts` puts them into the maps of a test |
| `numbers/` | The numbers of pages: at the box of one, and in *Page numbers…* of an element, in both as the page has them, whoever said so |
| `styles/` | *Styles* in the panel: every style of the design, each opening what can be said of it, also of what stands on no page |
| `kinds/` | What is said of a kind besides how it looks: the group *Paragraph kind*, or *Words kind* of one that is for words alone, where a kind or a paragraph of it is taken; the dialog of a kind has the same rows. *Ordinary paragraph* stands over the list of styles (`styles/`) |
| `told/` | Marks beside what is wrong, with ways to mend it; what was adjusted by hand on a page |
| `ties/`, `in-step/` | Two words kept on the same or facing pages; two texts kept beside each other all through |
| `ending/`, `keeping/` | A page ended by hand; pages kept as they are |
| `borders/` | The borders of all boxes, on the screen alone |
| `choosing/` | A document type chosen, each seen as a page of the document; with *Add captions*, off each time; also where a document is begun or a file is brought in, in a window of its own (`documents/TypeField.svelte`). A document without text has grey lines there, where the type has a text stand (`standing-in.ts`; the engine draws them, `UNWRITTEN` in `set/lines.rs`). And *Choices* in the panel: another option chosen, and one changed until *Done*, while all that is said of the whole is of that option |
| `window/` | The pages in a window of their own, and what the two windows say to each other. The dialogs of references, which a citation asks for, lie over the pages, and are handed in by `main.ts` |

## Rules that must be kept

**What is taken is told by its place in the text**, never by its number on the page. The
pages are made again all the time, and what is taken must be found in the new ones
(`renewed`). Where its text has been changed it is let go of. *Else* the panel comes to speak of
another paragraph.

**While an option of a choice is changed the document is changed as always** (`choosing/changing.svelte.ts`),
and what its design was and is are compared at *Done*. So whoever says something of the whole says it in the
design (`sayDesignIn`), and nowhere besides; and a box that is drawn meanwhile is said there too (`drawBox`).

**What was asked for may come too late.** Every answer of the engine takes a moment, and
meanwhile something else may be taken or the pages made anew. So whatever waits for an answer
keeps a number that rises (`#turn`) and does nothing where that is another when the answer
comes. *Else* an old answer is shown of a new thing.

**A map holds only until the pages are made again**, also of a page that looks as it did: it may
come from another place in the text. A drawing holds as long as the stamp is the same.

**The path of a setting of what is taken comes from the engine** (`paths`), and is not worked out
from what the thing is. Only which design of pages it is said in is changed here (`pathFor`,
`namesAt`). *Else* a setting is written where nothing reads it. What stands on no page has its
path written here: what is said of a level or of the numbers of pages (`levels/lines.ts`,
`numbers/numbers.ts`), and a colour or a font of the document by its name.

**Whoever writes makes the step of undo, once.** The plain functions over the project
(`drawBox`, `carryBox`, `letBoxGo`, `writeLaid`) write, and make none: whoever calls them does.
*Else* one thing done takes two steps to undo, or goes with what was done before it.

**What cannot be laid by hand** (`PageOf.laid` is not there) has no design of its own to write
in. What is said of such a page alone is tied to the first letter of its text, and the box of
the running text cannot be taken from it, since that letter would go with it. Its rows in the panel (`PageRows`,
`PageDesign`) and its menu where all pages are shown are those of any page, and grey.

**A press on an action, on the way in or on a layer leaves the keys with the pages**, and what is
dragged a few pixels is still a click: each has a `STILL` for it. A drag that moved something swallows the click that
the browser makes of it.

**Only the pages near the view stand in the document**, and nothing is worked out for all pages
at every scroll or keystroke. A page that something is dragged from is kept there until it is
let go of (`Across.hold`). *Else* a book of a thousand pages cannot be scrolled, or a drag ends
by itself.

**What is drawn over a page is on the screen alone.** Marks, borders, folds and the frames that
wait for something are elements over the canvas. What is to be printed is said in the design,
and drawn by the engine.

**The attributes `data-…` are what the scripts of `e2e/` find things by**, and some of the code
too (`[data-page]`, `[data-panel-of]`, `[data-edge]`). One that is given another name is given
it there as well. How the panel, an action and a setting are found is written once, in
`e2e/harness.mjs` (`app.panel`).

**The small numbers were tuned by hand**: how near an edge takes hold, how long the pointer
rests. They are not changed in passing.

## Where a change is made

- **A new setting in the engine**: `everything/groups.test.ts` fails until it has a place, in
  `everything/settings.ts` and `groups.ts`, with its words in `locales/en/` and `locales/nb/`.
- **A new way of changing a setting**: a kind in `DialOf` (`adjusting.ts`), a field in `fields/`,
  and its row in `everything/Row.svelte`.
- **A setting that is asked for more, or less**: the first group of its kind in `everything/groups.ts`
  stands open.
- **Something that can be done**: `ACTIONS` and `HAS` in `doing/actions.ts`, its words in
  `locales/en/doing.ftl` and `nb`, its keys in `shell/keys.svelte.ts`, and its case in
  `doing/doing.svelte.test.ts`.
- **A new kind of thing**: `doing/things.ts`, `HAS`, and what it is called in `doing/finding.ts`.
- **What a click takes**: `pileOf` and `inBox` in `under.ts` for what lies at a point and in which order,
  `inwards` in `ways.ts` for how far in. What once could not be taken is held by `clicks.test.ts`.
- **Where the cursor goes by a key**: `writing/flow.ts` for which line, `Writing.key` for which keys.
- **What can be dragged**: `edgesOf` in `dragging.ts` for one length by an edge; `thingOf` in
  `moving/moving.svelte.ts` for what is moved, `handlesOf` in `moving/sizing.ts` for what is made another size, and
  `onpointerdown` in `PagesView.svelte` for what a press begins.
- **Something new that is added**: `Added` and `saidOf` in `adding/adding.ts`, and `ADDS` in
  `doing/actions.ts`.
- **What is done to a page by hand**: `laying.ts` for what it asks of the engine.
- **Something that another part of the window needs**: a line in `index.ts`, or in `before.ts` where
  a window that shows no pages needs it.
- **Something new asked of the engine**: `crates/pages/README.md`, *Where a change is made*.

## How it is tested

The tests of a file stand beside it. All of them take some half a minute:
`pnpm vitest run src/lib/pages`.

| Test | Holds |
| --- | --- |
| `door.test.ts` | The doors, what is loaded with them, and that there is no circle |
| `clicks.test.ts`, `under.test.ts`, `ways.test.ts` | What a click takes. The last goes through whole pages that the engine made (`tests/page-maps/`), and takes everything on them |
| `everything/groups.test.ts` | That every setting the engine knows can be found and changed |
| `everything/types.svelte.test.ts` | That the writer could make every document type that comes with Glaukopis: what they say, path by path, is said from a plain document by what the window calls; and the novel and the poster are made whole, saved and compared. What nothing says yet stands there by name (`LACKING`) |
| `doing/doing.svelte.test.ts` | The table: each action with each thing that has it, done and undone in a project; what is copied, and what is dragged |
| `writing/writing.svelte.test.ts` | Writing in the view, with a small engine that sets lines of twenty letters (`writing/testing.ts`) |
| `numberings/on-pages.svelte.test.ts` | The numbers along the texts in the view, with the same engine: pressed, dragged from page to page, placed, and their menu |
| `adjusting.svelte.test.ts` | What each change writes in the project, and that it is undone |
| `PagesView.svelte.test.ts` | The view and the panel in a browser made for tests, with an engine that answers from a list |

What several tests use is in `fixtures.ts` (a table and its lines, as a map tells of them) and
`fields/testing.ts` (a field mounted as the panel has it).

What the real program does is tried by the scripts of `e2e/`: those called `pages*.mjs`;
`writing`, `alike`, `wishes`, `taking`, `drawn-boxes`, `boxes-and-texts`, `laid-pages`, `rows-of-pages`, `reach` (where what is said holds, and several boxes), `poster-boxes`, `boxes-put` (images put on the pages), `magazine-by-hand`, `numbers-on-pages` (the numbers along a text) and
`keeping-the-pages`; `everything`, `adjusting`, `tables-adjusted`, `captions`, `levels` and `number-at-the-name` for what is said in the panel;
and `choosing-a-type`, `new-document` and `type-of-ones-own`. They find words
on the pages and look into the project by `window.__glaukopisPages`, which `PagesView.svelte` has
only while they run. `docs/checking.md` says how they are run.
