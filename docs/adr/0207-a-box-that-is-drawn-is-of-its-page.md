# 0207 — A box that is drawn is of its page, until it is said to hold elsewhere

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 19 of `docs/plans/typesetting-anew/steps.md` (of stage B of its plan). Supersedes nothing that is on `main`.

## Context

A design could say a box that names one element or one picture (0206), and nothing in the window could lay one. The owner had agreed to how texts and boxes are brought together (the plan, *A text and its box*, and its sketches 8, 9, 14, 14a, 16 and 18 to 23): a box is drawn on the page, or a text is dragged out of the text it stands in; a box is given an element that is there, and nothing is written into it; *a box that is drawn holds for its page alone until it is said to hold elsewhere*.

What was to be decided: what *its page* is in a document whose text moves from page to page as it is written, and how the engine knows of a box that no design has.

## Decision

1. **A box that is drawn is one adjustment**, as all that is said of one place (0196): `drawn`, with a name of its own, and `said` is all of it, as a design says a box: what it carries, its place from the margins, and whatever else is said of it. So it is kept by an element, goes with that wherever it is copied or moved, is undone as one step, and two writers who draw at once both have their box.
2. **Which page it is on follows from what it is kept by.**
   - *What it names*, where that begins on the page it was drawn on: it is kept by the element that it names, or that has the picture, without a place in the text, and stands on the page where that begins: where the text comes to where it was written, or where another box has had it begin before. So a text that is taken out of the text it stood in, and a picture that is placed, stay with what is about them when something is written before them; and a second box drawn beside the first for the same text stays beside it.
   - *A letter of the page*, the first that is not in what the box names: it stands on the page that has that letter, as a margin that was said of one page does. So a box for something that was written elsewhere, a line, a shape, stays with the text of the page it was drawn on.
   - *The document*, on a page with no letter on it.
3. **What it names is out of the text**, as what a box of a design names is, and counted before anything is read. It begins in the first of its boxes that comes, on whichever page; what has no room there goes on in the next box that names it; with one box alone it stands past the end of that, which says so. What was to begin in a box whose page never came stands after all text: nothing is lost.
4. **A page is made again with what is said of it until nothing more is found.** A box brings what it names to its page, and another box may go with a letter of that: on a poster every element is in a box, and the page has no other letters.
5. **Said to hold elsewhere, in an element or everywhere, it is no adjustment any more**: each thing that was said of it is a change of the design by its path, `pages/<design>/boxes/<name>/<setting>`, kept by the element it holds in, and from then on it is a box of the design as any other. That goes one way; undo takes it back. A box of the design is taken away by saying nothing of it any more, or, of one that the type has, by saying that it is gone.
6. **A box says which style its text is of** (`textStyle`): the paragraphs in it that would be of the style `text` are of that one. So a small text that stands by itself is formatted by its box and not in its element, and what is adjusted of it *everywhere like this* is said of that style.
7. **The window is told** which boxes of a page were drawn there (`MapBox.drawn`), the columns of a box, on which pages each thing stands that boxes name (`PagesMade.boxed`), and all boxes that name one thing in the order it goes through them (`pagesBoxes`).

## What follows

- A box that goes with a letter goes to another page when its letter does: where something is taken out before it, the first letter of a page may come to stand at the foot of the page before, and the box with it. That is as it is of everything said of one page.
- On pages that are laid one by one a box goes with a letter of what another box has on that page, and follows that letter if the text of that box comes to stand elsewhere. Such a page is to have a design of its own, and what is drawn on it is to be said there: step 20.
- The letters of what is named are read once, with what the first of its boxes says of them, as in 0206.
- Where a design has a box for something and one is drawn for it too, it begins where the design says, and the box that was drawn has what is left.
- Of two boxes that were drawn for one thing, the last that is full has what is left wait, and that stands after all text; a box that is alone says that it is full. What is told at a box that is full, with ways to mend it, is step 20.

## Addendum, 2026-12-18: what is drawn lies in front

The owner drew a box over the image of a poster and could not take it: every click took the image. Boxes that say
the same `order` are drawn in the order of their names, and a box that is drawn has a name made of chance that
begins with `b`, so it lay behind the image and behind most boxes of the type; a picture or a box drawn later lay
there too, and seemed not to have been added.

1. **A box that is drawn, placed or made by dragging onto a page lies in front of every box there**: it is said with
   an `order` one more than the highest of its page (`inFront` of `drawn-boxes.ts`), at most 99, unless what makes it
   says one. The setting is *In front of others*, where it can be put further back. The map tells the order of each
   box (`MapBox.order`). Text that goes through several boxes of a page goes through them in that order where
   nothing else is said, so through boxes drawn for one text in the order they were drawn, after the box of the
   running text.
2. **A box that holds nothing is taken by a click where it lies in front of a picture, an image, a table or a
   formula**; a click goes through it only to a text behind it, as before (`under.ts`).
