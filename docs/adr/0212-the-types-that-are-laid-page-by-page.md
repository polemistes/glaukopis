# 0212 — The types that are laid page by page

Date: 2026-12-15. Status: built on the branch `typesetting`, as step 24 of `docs/plans/typesetting-anew/steps.md` (the last of stage D of its plan). Supersedes nothing that is on `main`.

## Context

The plan (*The fonts and the types*) names the last general types: the *Picture book* and the *Magazine*, and the single sheets *Poster*, *Leaflet*, *Book cover* and *Presentation*. What such a document is made of is laid on its pages one by one, more than it runs through them. Stage D is done when test pages 8, 9 and 10 are made: a folded leaflet, a book cover with its spine, and a presentation with each element a page and its text fitted to it. The plan puts the folds of a leaflet and the spine of a cover in the design, not in printing.

## Decision

1. **A page can be folded.** A design of pages says its `panels`: the parts between its edges and its folds, each by its width, from the inner edge, as inner and outer are. Where any are said, the page is as wide as they are together. `fold` is the margin at each side of a fold, the outer margin where nothing is said. A panel narrower than its margins shares its width out between them, so that nothing placed in it leaves it. The window is told where each page is folded, and draws the folds as thin dashed lines that are never printed. Marks for folding in a PDF for print are of step 26.
2. **A box can stand in a panel** (`panel`, counted from 1 at the inner edge). It is then placed as on a page of its own: from the panel's edges, or from its margins, which are the page's at its edges and the fold's at a fold. A text goes through a box in each panel as through columns. A box that says no panel, or one the page does not have, is of the whole page.
3. **A panel can be the spine** of the book that a cover is for (`"spine"` among the panels). The design says the spine (`spine`): its width, or the book's pages and its paper. The width is half the pages, rounded up, times the thickness of a leaf. That thickness is said, or follows from the paper's weight: a tenth of a millimetre at 80 g/m², and in proportion. So a cover grows with the book. The pages are the writer's to say: a cover is a document of its own, and does not count those of another.
4. **A box turned a quarter stands in the room said for it**, where its height is said or follows from its top and its foot: what is in it is set in that room turned. So words run along a spine whatever its width. A box whose height follows from what is in it, and one turned otherwise, are as before.
5. **What reaches past the spine is printed on the facing page too.** Where two pages face each other, whatever a box on one reaches past the spine onto the other is drawn there as well, under that page's own boxes. There is no setting for it. So a picture lies across a spread. It is taken and adjusted on the page where it was placed.
6. **The running text of a box that says `shrink` is made smaller where it is to end**: where no later page of its element has a box for the text. It is made smaller in the same way as text in a box that carries a part, its pictures with it. What has no room even at the least size stands past the foot of the box, which says that it is full; it is never sent on to another page. So a slide of a presentation holds its element.
7. **The six types have pages of their own and their few choices**, each made by looking at whole documents of its kind in English and Norwegian.
   - The *picture book*: each element a spread with its picture across both pages and its words at the foot of the right one.
   - The *magazine*: three columns, a cover, and each element an article with an opening page. It has seven designs of pages to lay a page by.
   - The *presentation*: pages for a screen, each element one.
   - The *poster*: one sheet, its title as large as it fits.
   - The *leaflet*: a sheet folded in three, as a zigzag or in two.
   - The *book cover*: the back, the spine and the front of a book on one sheet.
8. **What a single sheet is made of is said by the type's divisions**, each an element only where the writer says so with **Part**: *When*, *Where* and *Details* of a poster; *Front*, *Back* and *Flap* of a leaflet. They are not parts of the catalogue, so that no other document's menu offers them. The picture book's spreads and the magazine's articles are divisions as chapters are. The cover takes *Blurb* and *About the author* from the catalogue.

## Consequences

- A text that goes on from a wide box into a narrower one on the same page can stand past the narrower one with a table whose columns were set for the wider. That was seen in the dice, which now throw boxes of one width.
- The words of a box take no `textStyle` of their own, and the running text's box neither its `style` nor a height that follows from what is in it. So words over a picture have a band of a fixed height behind them, which also stands where there are no words.
- A poster and a leaflet are written by scripts (`scripts/templates/`), as each size of paper and each fold has numbers of its own.
- There is no illustrator among the contributors: a picture book's illustrator is a second author.
- Words of a spine run from the top, whatever the language of the document (the owner's word, 2026-12-15). From the foot is a choice of the type.
- A cover has no frame for a bar code and no place for a publisher's mark: each is a box or a picture added to the page with **Add** (the owner's word, 2026-12-15).
