# 0143 — The surface of an element

Date: 2026-11-29. Status: built the same day; the owner decided what the surface is for and that a part of a project is sorted on it in place; the rest is proposed and not yet confirmed. Stage 4 of `docs/plans/a-general-writing-program.md`. Snippets keeps its own surface until it is on elements (stage 5).

## Context

- The owner, 2026-11-29: the surface is for an overview of things collected over time, moved around to get a feeling of them and then ordered into their places; also of a tree already made; and a part of a project is sorted on a surface in place, on the elements themselves ("Great!").
- The owner, the same day: diagram, text and timeline are views already; the surface makes four.
- Snippets has a surface of its own, of snippets and stacks (records 0103, 0126); a project had none.

## Decision

1. **The fourth view of an element**, beside the diagram, the text and the timeline: a button in the bar of a side, after the text's, and **Ctrl+Shift+U**, which turns to it and back to the diagram. The path says where one is; an element is entered by a double click or Enter, and its surface is shown.
2. **What it shows**: each element directly under the one in view. One with nothing under it is a **card**: its name, and the beginning of its text, or its first picture where it begins with one. One with elements under it is a **column**: its name and how many it holds at every depth, then what is under it in the order of the tree, cards, and columns set in. A column of more than 24 is its head alone.
3. **Where a card lies is the surface's**: kept with the element in view, by the ids of what lies on it (`surface`), apart from where each stands in the diagram. What has not been placed stands in a row in the order of the tree, under what has: a chapter of five sections opens as five columns side by side.
4. **Moving changes the tree itself, in one step of undo** (`changing/surface.ts`): within a column the order; into another column, under that element, at the place pointed at; out onto the surface, directly under the element in view, where it is let go; into the row, the order there. Where something lies on the surface changes no order, as in the diagram (record 0083). A column is moved by its head, with all it holds.
5. **Ctrl+G** makes a new element over what is chosen, where the first of it stood in the tree and on the surface; **Ctrl+Shift+G** takes apart an element without text of its own, what was under it standing where it stood. **Alt** with the arrows moves one among those beside it.
6. **The element's menu** is there as in the diagram and the text, by the right button.
7. **Associations** are drawn from card to card, an end inside a column drawn as its head alone drawn at the column.
8. **Drawn as the surface of Snippets is drawn**: only what the view shows, and a little round it; the cards measured together after they are drawn; on the view that pans and zooms which the diagram has. The layout is `surface/layout.ts`, the view `surface/SurfaceView.svelte`.

## Chosen in the building, to be told

- The key, Ctrl+Shift+U: Ctrl+D stays diagram or text, and the free letters were few.
- Taking apart is refused for an element with text of its own, which would be lost; its name goes, as a stack's does.
- A copy keeps where what is under it lies on its surface, by the ids of the copies.
- The width of a card is fixed; cards are not made wider or higher by hand, as a snippet's can be.
- What is lost: nothing; a project made before has nothing placed, and opens as its row.

## What was tried

- `surface/layout.test.ts` (the row in the order of the tree, columns set in, heights as measured, placed and unplaced, long and folded columns, the column and the place under a point); `project/model/surface.test.ts` (places kept apart from the diagram; each move as a change of the tree, undone in one step; gathered and taken apart; copies).
- `e2e/surface.mjs`: a small book opens as its chapters side by side; a card dragged into the other chapter is under it, as the outline says, and Ctrl+Z takes it back; a card dragged out is directly under the book; Ctrl+G gathers; a double click enters. `e2e/huge-shared.mjs` turns to the surface of a book of 1500 elements and enters it, and measures how long the window stands still.
