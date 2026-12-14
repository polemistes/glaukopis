# 0208 — Pages laid by hand, each with a design of its own

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 20 of `docs/plans/typesetting-anew/steps.md` (of stage B of its plan). Supersedes nothing that is on `main`.

## Context

The owner had agreed to how a document is worked whose pages are laid one by one (the plan, *Pages laid one by one*, and its sketches 24 to 25a): all of it is on the pages at once; page by page boxes are drawn and given elements; what has no box yet stands after the pages laid; pages are added, taken away and moved by hand in the view of all pages; a design is made of a page and chosen for others. With it, what is told of a page (sketches 9, 11, 15, 17 and 22).

The engine could make pages laid one by one where a design said them: the pages of the document, or of an element that has its own, are a list of designs in `uses`, the first for the first page and the last for all the rest (0206). A box drawn on one page was an adjustment that goes with a letter of that page (0207); on a page that holds nothing but boxes those letters move where the boxes' texts do, and the box with them.

What was to be decided: what a page laid by hand is, so that it stays where it was laid whatever the text does; and how adding, taking away and moving pages is kept, with undo and between writers.

## Decision

1. **A page laid by hand has a place of its own in the list of designs of its pages, and a design that is its own alone** (`own`, by a name the program gives it, `page-<id>`). Where the page was made by the last of the list, the list is first made as long as to reach it, each page before it by the design it had.
2. **What is said of a page laid by hand alone is said in its design**, by its path, and not as an adjustment that goes with a letter: a box drawn on it is a box of that design, and its margins and its boxes *only on this page* are said there. *Every page like this* is said in the design that its own is made on.
3. **What is done to a page is worked out by the core as changes of the design**, and written by the window as the writer's own, on the element whose design it is, as one step of undo: what is said of a design of a page that goes is let go first, then what is said. So undo is the project's own, and what two writers do at once is kept as any change of a design is.
   - *A page added*, after or before another, is empty: its design is based on that of the pages that come after all those laid, without what carries the running text, which goes on after it.
   - *A page whose boxes are copied* stands after it, with its boxes, those that named an element or a picture naming nothing and waiting for what they are to contain.
   - *A page taken away* takes its boxes and never a text: what they named stands among what is not placed yet.
   - *A page moved*, or two that face each other, stands before another of the same pages, or after the last of them.
   - *Another design for a page* is said of it alone, as the design its own is made on, or of every page like it: of all elements of its division where the page has its design from what is said of those, and else of the document.
   - *A design made of a page* is its boxes and how they look without what they contain, with a name the writer gives it (`name`); the page is then made by it and keeps what each of its boxes contains.
4. **Pages laid by hand are made though nothing is on them** and the text has ended before them, as the pages that name something were held already (0206).
5. Where the document's own list of pages after the first is changed, the elements that took theirs from it are said to keep what they had.
6. **The window is told** of each page what it is among its pages (`PageLaid`: its design, whether that is its own, whether it can be taken away and moved, whether it is the first, and the document's word for the division whose every page is like it), and of a map whether its design is its own.

7. **All pages** is a view of its own over the pages as they are read, chosen where the size is chosen: the pages small, in groups by the elements that have pages of their own, or as *Laid by hand* and *Not placed yet*, with a dot at a page adjusted by hand and a triangle at one to look at. Pages are added, taken away and moved there, by the menu of a page and by dragging; the same menu is that of a page as it is read. Only a page that has a place of its own can be taken away and moved: one laid by hand, or one whose design is another than that of the pages after it.
8. **The design of a page** is said in the bar of a page that is taken, as the design it is made on where its own says nothing but what its boxes contain, and else *Of its own*. The designs of the document are shown as small pages drawn of what the core tells of each, and the one pointed at is shown on the page, made under a key of its own. A box that waits for what it is to contain is a dashed frame with *Choose an element*, which takes it for this page alone.
9. **What is told of a page**: what was adjusted by hand on it, at the head of *Everything* about the page, with what sleeps apart and the whole document by page; a box that is full, with how much is left over and four ways to mend it; and where something adjusted on a page makes it break a rule that it keeps otherwise, a heading or a line left alone, something divided that is to be kept together, a picture put off, said at once beside the place, with the ways to mend it that are plain. Nothing of it is printed.

## What follows

- The pages of a design that holds within one element, and the pages that a text comes back to after another element's, cannot be laid by hand: the window offers nothing there.
- A box drawn on a page that holds nothing but boxes and was not laid by hand, as a poster of one page, is still an adjustment that goes with a letter (0207).
- What a box has no room for is still set past its foot, over what is there, where no later box takes it (0206); sketch 22 has it stand after the pages laid. That was built in this step and taken back: the long dice found that a part a box carries came to stand twice, in its own box and with the rest of the element after all text, and that a page kept after a change said its box was full where the same page made anew did not.
- A page laid by hand among an element's own pages is made though the element's text ends before it, before the next element begins.
