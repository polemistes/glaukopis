# 0206 — A text goes through any boxes, and a box names what it carries

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 18 of `docs/plans/typesetting-anew/steps.md` (of stage B of its plan). Supersedes nothing that is on `main`.

## Context

All text was set by one means already, but the box of the running text alone was told what is in its way; what another box carried was set as if nothing were, went on only on a later page, and was found by the name of a part. The owner, 2026-12-13: all text comes from the tree, every text in every box is set alike, and pages can be laid one by one, as those of a magazine in which several texts begin on one page and go on in boxes scattered over others.

## Decision

1. **A box names one element, or one picture, table or formula**, by its id: `{"carries": {"element": "<id>"}}`, `{"carries": {"figure": "<id>"}}`, beside the part by its name that is of the element whose pages those are. What is named is out of the text it was written in, with all that is under it, wherever in the document it stands; what is under it may be named by another box. It keeps its number, its heading and its place in every other kind of file.
2. **It begins on the first page that has a box for it, and goes on in the next that has**, on the same page or a later one, of whatever element those pages are. Pages that an element has once are made for it also where the text of that element has ended before them. Where all that come after are alike, they are made until it has ended, unless something later in the document has a box for it.
3. **On a page it goes in the order in which the boxes lie over each other**, or in one that is said (`textOrder`), which is the running text's too.
4. **The pages of the document that are laid come first**, also before an element that has pages of its own; and what no box names stands in the running text after them. What a box names and no page comes for stands there too: nothing is lost, and nothing has to be said right for it.
5. **No element stands in a box on its own pages**, nor on those of something that stands in it. Of two that would each hold the other, the first has it.
6. **Every text goes round what is in its way**: every box that says how far text is to keep from it (`away`), whatever that box has. Of two boxes with text that both say so, the one in front has the room and the other gives it. A picture is gone round in front or behind. This is one rule for the running text and all other.
7. **A box that is as high as what is in it may be no more than a part of the page** (`most`), as the notes at the foot may; the rest goes on in the next box. So of two boxes one under the other, where the lower keeps text away, the lower is as high as what it holds and the upper has the rest, with no setting for that.
8. **A box can make what it carries smaller until it has room** (`shrink`, as small a part of its size as it may become). All of it is made smaller alike, notes and pictures too: it is set as it is in a room larger by as much and drawn so much smaller, so that nothing is measured again, and the largest size that has room is found by halving. A word wider than its line counts as having no room. What goes on in another box is not made smaller. Where the next box is the same one on a page like this, as on a poster, the text is made smaller first, and goes on at its full size only where that is not enough. The size of the text stays what was said of it, and beside it the window says *Shrunk to 57 %*.
9. **A design holds pictures of its own** (`image`): a mark, a letterhead, what lies behind every page. They are found where they are said, in the design, in a change of it or in what is said of one page, and go wherever the document's other pictures go. In Word and Writer those at the head and the foot of the page are there.
10. **What is said of a column, a row or a cell of one table is kept by a mark in the text** (`part`, an attribute) and not by its number. A relative position, by which everything else on the pages is kept, will not do there: a cell that becomes a heading, and one over several rows of which the first goes, are new things in the shared document, and the position dies with the old. A column is known by the marks of its cells. The core is told numbers as before, worked out when it is asked.

## What follows

- What is written in a box that names something changes the page that has it, and those that its text goes on to; not the pages about them. What has begun is kept in the state of a page by its name.
- A box on a page with a missing element is empty, and has it again when that comes back.
- The letters of what is named are read once, with what the first of its boxes says of them: what the others say of letters does nothing.
- The last box of several that a text goes through may make the rest of it smaller than what stands before, where that is said of it.
- An anonymized document keeps the pictures of its design, as it keeps those of its texts. The owner, 2026-12-14: *Anonymizing only concerns text. We cannot know what images hold.*
- A break of a page or a column in an element that stands in a box does nothing there.
- Its notes stand under it in its box, also where the page has a box for notes, which is for those of the running text.
- A picture that is named is taken out of what is right under an element, and not out of a cell, or of what stands beside something.
- How a box that is drawn on one page is kept, and how it is drawn, is step 19.
