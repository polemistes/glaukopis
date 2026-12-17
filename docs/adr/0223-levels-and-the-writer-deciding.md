# 0223 — Levels, and the writer deciding

Date: 2026-12-17. Status: built on the branch `typesetting`, as step 29 of `docs/plans/typesetting-anew/steps.md`, by
the plan `docs/plans/typesetting-anew/levels.md` and its sketches 29 to 36; what was built and decided on the way is in
the section of step 29 of `progress.md`.

## Context

The owner tried the typesetting on 2026-12-16: *The system seems to have an exagerated eagerness to make decisions on the
behalf of the user*, and *it is not about what it is possible to do, but about how the engine takes control out of the
user's hand instead of giving easy to use tools to do things*. The engine worked out what is a part, a chapter or a section
from a list of names (`divisions`, with `said`, `through` and `nameless`), from where an element stands, whether it has a name,
and what the writer's own labels were called, read as words in the language of the document. So a book marked *Del* came out
otherwise when its language was changed, a word the writer typed in a number was made another language's, and an element
stopped being a section when the pages of its label were said. What a chapter does was said in some ten places, in its style,
its uses, the bases of the catalogue, its part and the type, and shown in none. A part of the catalogue was based on a front
section, a back section or a page of its own; a document printed one abstract; a contents went down so many levels; the pages
before the text were numbered by themselves by one rule; a picture went into a box by itself; words were moved in from the
edge of the page.

The measure the owner agreed to: a default is good where it is seen and changed at the thing. Not good is what recognises a
word or a meaning, what comes out otherwise because something that has nothing to do with it was changed, what changes or
leaves out what the writer wrote, and a rule with no way out. And no rule is made for one document type: what one type can do,
every type can, through the window.

## Decision

### Levels and other parts

1. **An element's level is how deep it stands in the tree, and nothing else.** One without a name is as deep as any other;
   one deeper than the last level has the last level. In a document with no levels names go by depth, and nothing is
   numbered by a level.
2. **A design has `levels` and `others`, lists of ids in their order**, in place of `divisions`. Each is known by an id that
   is never shown and never read as a word: those of the types that come with Glaukopis are `part`, `chapter`, `section`, so
   that another type chosen finds them again; one a writer adds has an id that is made up. What it is called
   (`parts/<id>/called`) is the writer's, for showing alone; where nothing is said, the word that comes with the id in the
   language of the document (*Kapittel*) is shown until the writer names it.
3. **Set as**, in the menu of an element and at the word that says what it is, makes it another level or an other part: *As
   it stands*, the levels, the other parts, *More…* with those of the catalogue the document has not, and *A part of your
   own…*. It is kept with the element as `as`, an id; what stands under it goes on from there. The document the window sends
   has `as` on each section and part, in place of a kind and what it is called. What an element is (`Is { id, level, like }`)
   is worked out by the core alone (`pages/order.rs`) and told to the window (`DesignNumbers.is`). Where the type in use has no
   such id it does nothing, and that is told where what does nothing under another type is told.
4. **An other part is like a level** (`parts/<id>/like`): it has that level's looks, pages and beginning where it says nothing
   of its own, and what stands under it goes on from there. This is in place of the front section, the back section and the
   page of its own that parts of the catalogue were based on; a part that the program makes is an other part wherever it
   stands. Each kind of other part is counted by itself.
5. **The writer's own labels are a menu of their own, Label**, and change nothing that is printed. An element may have a label
   and be set as something. A label is no longer based on a part, and puts nothing in a box.
6. **As many of a part as the writer has are printed.** The rule that a document has one abstract goes, with its sign, its
   remark in the checklist and `doubled`.

### What a level does, said in one place

7. **The panel Levels**, beside the pages as everything about a thing is, opened by **Levels** in the bar of the pages and by
   **Levels and parts…** under *Document type*, has every level and other part with all its lines, each changed where it
   stands as one step of undo: *Called*, *Like* (other parts alone), *Begins* (`uses/<id>/begins`), *First page*
   (`uses/<id>/page`), *Number* (`styles/heading-<id>/sign`, written as an example), *Number shown* (`parts/<id>/numbered`:
   `always`, `named`, `nameless`, `never`), *From 1 again* (`parts/<id>/again`, the id of a level over it), *Name shown*
   (`named`), *Set together* (`together`: `before`, `over`, `under`, `apart`), *After the heading* (`after`: `on` or `page`),
   *In the contents* (`contents/has/<id>`), and *Look*, which opens everything about the number, the name or the first
   paragraph. A level is added over or under another, renamed, taken away, or made as it was in the type.
8. **Every level and other part has the three styles `heading-<id>`, `heading-<id>-sign` and `text-after-heading-<id>`**,
   also where nothing is said of them: the core tells their paths, based on those of what it is like, and `heading-<id>` of a
   level on `heading`. The `-nameless` styles go: that is *Number shown*, *where there is no name*.
9. **Where an element begins is said by its own level alone**, never by the one before it, and no more in the style of its
   name as well. *After the heading: New page* ends the page of the heading, whatever comes next. What follows an element with
   pages of its own still begins a page, since a page has one design (decided while putting the first wave together); the
   owner's case, a part alone on its page before a chapter that begins the next, comes out as asked.
10. **A number is counted with those of its level**, from 1 again in the nearest element over it of the level `again` names,
    and through the whole where it stands in none. One that shows no number where others do is not counted; where numbers are
    shown only where there is no name, the named are counted all the same. **Of several numbers in an example the last is its
    own**, and those before are of what it stands in, written as they are there (*A.1* under an appendix), and nothing where
    that has none. What stands deeper than the last level is counted with the last level of what it stands in. What is said
    by hand of one name wins.
11. **Images, tables, formulas and notes have *From 1 again* too** (a style's `again`, `notes/again`), with the same choices,
    each label by itself; it is no more worked out from which levels the type has.
12. **A contents has a switch for each level and other part** (`contents/has/<id>`, unsaid is yes); said within one contents
    they hold for that alone. *How deep* (`contents/upto`) goes. What it lists, in which order and *Only* stay. A line of a
    contents of an element with no style of its id goes by how deep the element stands.
13. **The number and the name each by itself**: `together: apart`, said in the panel, or by dragging the number off the name
    on the pages, takes the heading out of the text, and the number and the name each stand in a box on the first page of the
    level (`carries: "number"` and `"name"`). The level is first given a page design of its own, made on the one it had, as a
    page laid by hand is, so that nothing else with that design changes (`Laying::Apart`). Said of one element alone it holds
    there alone. *Back to the name* undoes it. In Word, Writer, LaTeX and the web the number stands before or over the name.
14. **What the writer types is printed as it was typed.** No word is read back to a name; the words that come with a type
    (`@chapter`) follow the language of the document until the writer writes in that field.

### Page numbers

15. **There is no one place for them.** At the number of a page, or by *Page numbers…* in the menu of an element, it is said
    whether they are shown, whether the page is counted, what the page is, and how they are written, `1`, `i`, `I`, `a`, `A`
    or an example of the writer's own; and where that holds: on one page, from there on, in an element, in every one of a level
    or an other part, from where the levels begin, or on all pages. What is not said goes on as before it. Of a page or an
    element it is an adjustment `on: 'numbers'`; of a level, an other part, the levels and all pages it is said in the design,
    `numbering/<id>`, `numbering/levels` and `numbering/all`. *Page numbers…* lists every place where something is said of them.
16. **A page that is not counted has no number**, and the contents and the words that point to it show none; one whose number
    is not shown keeps it for them. No empty page is put in. `front`, *Pages before the text* and *First page number* go: the
    types that numbered the pages before the text by themselves say `numbering/all` *i* and `numbering/levels` *1 from 1*.
17. Word, Writer and LaTeX have how the numbers are written, from which number, and that they are not shown, where an element
    begins a page; a page that is not counted they count, and that is told at the export.

### Boxes, and what has no room

18. **Two switches make things smaller, and no other rule.** *Shrink to fit*, on every box, the one of the running text too.
    *Make smaller to fit* (`fits`), on an image, a table or a formula: it alone, to the room where it stands; on from the start
    for images and formulas and off for tables. Off, a thing has its own size, what is past its box is not printed, and its
    sign says so; a table too wide, on, has its letters made smaller with it, and off, its columns give way.
19. **Words stand where their box puts them.** The rule that moved them in from the edge of the page goes (`pad_on`); *Room
    inside* is the writer's. The warning of the export for a press stays.
20. **No picture is put into a box by itself.** `carries: "picture"` goes. A box for an image that has none, and one for an
    element that has none, wait (`waits`): dashed frames, *Drag an image here* and *Drag an element here*, that print nothing
    and that no text goes round. An image of the library dragged onto one fills it. The poster, the leaflet, the book cover and
    the letter have such boxes, the letter one for whom it goes to; *When*, *Where*, *Details*, *Front*, *Back*, *Flap*,
    *Recipient* and *Blurb* go from the catalogue.
21. **Every box can be taken away**, an empty one, one the type gave, and the box of the running text: by Delete or Backspace,
    and by *Delete the box*, last in the menu of where it holds, from this page alone or from all pages like it, one step of
    undo. Deleted from one page, a box of the design makes the page one laid by hand, with a design of its own; where the page
    cannot be laid by hand it is said at the first letter of the page.
22. **No box of text is put in by the engine.** Gone from one page, the running text goes on in the next that has a box for it;
    the last design of the pages still comes again until the text has ended. Gone from all pages, what stands in no box is not
    printed and no page is made for it, which is told on the pages and before they are printed, as a box that is full is.
23. **A box may contain an other part by its id**, as every chapter's *Key terms*; a label puts nothing in a box.

### What is brought in, a type of one's own, and what was written before

24. **Leave out the numbers** is one check, of the numbers written into names and of the words and numbers before captions,
    and off until it is checked. Off, a caption keeps *Figure 1:* as its words and has no label.
25. **A type of one's own** is saved with its levels and the other parts the document has, each with a check, in the order they
    stand, those the type has and the document has not unchecked; whoever chooses it has them under *Other parts* with *Add*.
    Nothing is asked of requirements. *What the document has of its type* under *Document type* goes, for *Levels and parts…*.
26. **What was written before is converted as a document is opened**, once (`labelsOut` of `project/model/migrate.ts`): an
    element of a part of the catalogue is set as it; one of a label that was based on a part is set as that part; one of a
    label by the name of a level of its type, in any of the languages and any case, is set as that level, which is the one
    conversion that reads a word, since it reads what the earlier version read. The labels stay, and print nothing more. The
    type a document holds, where it is of the shape before, is taken anew by its id, and what was said of it by paths that are
    no more is let go.

## What it supersedes

- **0196**, its section *Divisions* (11 to 15): the design names no divisions, and nothing goes by a division.
- **0198**, its section *Divisions* (6, 8, 9): no type names a division by a word, a label is no division, and `-nameless` goes.
- **0205**, in part: what the document has of its type under *Document type* (4) goes; the word where an element is opens *Set
  as* (5); the numbers written into names are one check with those of captions, off (3).
- **0211**, in part: front matter numbered by itself (2) and the part *Recipient*.
- **0220**, in part: a contents goes down no number of levels (8), and *Only* is of a level or an other part.
- **0190**, in part: what an element is, is what it is set as; a part of one's own based on a part that belongs in front (its
  addendum) is no more.
- **0182** and **0118**, in part: the parts of an element's menu are *Set as*; a second of a part beside the first is printed,
  and the checklist says nothing of it.
- **0038** and **0025**, in part: a part of a document is an element set as it, not of a kind of the catalogue; there are no
  bases, no part of which there is one, and a kind of the writer's own is a label based on nothing.
- **0217**, in part: words are no more kept within the margins at an edge.
- **0197**, in part: notes at the end are of a level or an other part, and a formula is made smaller only by *Make smaller to
  fit*.
- **0212**, in part: no picture goes into a box by itself, and the single sheets have empty boxes in place of parts.
- **0218**, in part: where a label is counted from 1 again is said of it, *From 1 again in*, and not by the type's levels.

## Consequences

- A book comes out the same when its language is changed, its levels renamed or a label given.
- The types were put into the new shape by a script as they were, and are made anew from the plain type in the third wave of
  the step; what the window cannot say goes on a list for the owner, and not into a type's file.
- What could be lost of a document written before: a label based on a part whose element was already set as something keeps
  that; what the document had said of its type by the paths that are gone, as its divisions, how deep its contents went and the
  pages before the text, is let go, and the type's own is taken.
- An element without a name is counted where its level shows numbers where there is no name, or always; a book that had a
  nameless chapter between named ones may number its chapters otherwise.
- A table is off for *Make smaller to fit* from the start: one too wide has its columns give way as before.

## Addendum, 2026-12-17: the number said at the name

The owner, who tried the package 0.3.3-10: *I am not able to get the chapter number alongside the chapter title.* The panel
did it; at the name on the pages, where one looks first, it could not be done. The bar said *Number: None* of a chapter
whose number was printed, since it read the style of the name, and whether a number is shown is said of the level since this
record; what was chosen there for all chapters was written into that style too, and did nothing. *On a line of its own*,
under the three dots, was the same: the level's *Set together* held over it. So, with nothing else decided:

- **What is said at a name of its number is the line of its level.** The core tells there whether the number is there
  (`numbered`, with its path `parts/<id>/numbered`), where such numbers are shown (`parts/numbered`) and how the number
  stands to the name (`parts/together`). Given a number at one name for every one like it, a level shows its numbers always;
  where it shows that one already, where it shows them stays and the form alone is another; given none, never. It holds also
  in an element, of those that stand in it, which the counting did not see.
- **Set together stands at the name**, right under its number and among *Bullets and numbers*, with the same four choices and
  the same words as in the panel, for the level, in an element or for that name alone. *On a line of its own* stays where no
  level says it: in a document with no levels, and for *All names*, which the panel then shows.
- Of one name alone it is kept as `setTogether` and no more as `together`, which says of a name, as of any paragraph, that
  its lines are not parted.
- **The box made for a number that stands by itself has a name that no box of the page has.** In the types of books the
  number of the page stands in a box named `number`: the two became one box, as high as the page, which pushed the text aside
  and took the page's number from it.

## Addendum, 2026-12-17, later: the number taken by itself, and what is dragged in from outside

The owner, trying the package 0.3.3-11: *Why can I not set the font size of the numbering?*; that a number of their own
was had only by Enter; *Dragging an image onto the poster does not work*; and that what is dragged is shown far from the
pointer, on a screen of Hyprland.

- **A click on the number of a name takes the number**, as the number that stands by itself is taken: its bar has its
  font, size and colour, said for that one alone (by hand, at the place `number` of its element, which the engine now
  reads also where the number stands with its name), in an element, or of all of its level (`styles/heading-<id>-sign`).
  The core tells its look as it is printed. A click on the name takes the name, as before.
- **A field under the three dots tells what was written in it as it closes**, as any field does when one goes from it: it
  was gone before it could, so that only Enter did. There is no button for it (the owner: *the field should work just like
  the other fields*).
- **A frame that waits for an image takes one dragged from the desktop**, which is taken into the library's images as one
  added by *Add* is; before, only images of the library and of the document were taken.
- **What is dragged in from outside is where the pointer is.** On Linux the web view tells the position in the units of the
  window, though Tauri calls it physical; divided by the scale of the screen, it fell short of the pointer, the more the
  further from the top left. Only the zoom of the page stands between them there. Elsewhere it is divided as before.
- **An image in a text is dragged by its picture** to another place in that text (the owner: *it was stuck*). A figure is
  draggable as a formula and a citation are, and the editor moves it as it moves what is selected. It is selected, and its
  panel opened, when it is clicked and no more as the button goes down, which kept the web view from beginning a drag. An
  undo that takes away a node that was selected, as an image just dropped, puts the cursor where it stood: the library
  that shares the text selected it again without asking whether it was there, and threw.
