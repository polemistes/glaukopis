# 0171 — The bar of a side on one line, and More

Date: 2026-12-01. Status: accepted by the owner on 2026-12-01 (the plan `docs/plans/the-columns-of-files-a-file-uncluttered-the-spelling-menu-and-bars-on-one-line.md`, part 4). Amends 0064 (the bar of a side, which wrapped), 0091 (Print… and Export… in the bar) and 0098 (Find in the bar).

## The owner's words

> The toolbars over the text and diagram views should not wrap. The least used icons should, as on the andoid app, move into menus. Especially print and export are least needed there, since they are also on the typesetting pane.

Asked about the order in which buttons leave the bar: "Wrapping the much used buttons on the left is much worse, so it sounds good."

## What was decided

- **The bar of a side never wraps.** It is one line, whatever the width.
- **More** (three dots) stands at its end, after *Document*, and always holds **Print…** and **Export…**; their keys and what they act on are as before (0091).
- **What has no room goes into More**, one group at a time, and comes back in the opposite order as the room returns: the marks of whitespace; spelling (its menu, record 0170, a submenu); Find; undo and redo; then the two menus of kinds show the icon of the kind and not its name; last the outline's button. The views, the menus of kinds and marks, Bold, Italic, Insert, Typesetting and Document stay.
- **The end of the bar stays whole**: Typesetting, Document and More are never cut; where even the deepest level has no room, what stands before them is cut.
- **How the room is known** (`project/bar-fit.ts`): the bar's buttons stand in a row as wide as they are, measured by one ResizeObserver with the bar's room, once a frame. What each level needed when it was measured is kept, and the bar goes back a level only where the room is at least that, so that no level is brought back to be folded again; a level not yet measured is tried once.

## Choices made in building this

- In More each thing is a line with its name and its key, ticked where it is on (the outline, Find), off where it cannot be used (undo, redo); spelling and the marks of whitespace are submenus holding their menus.
- The row of writing tools elsewhere, in the box over the diagram, the editor of a snippet, the window of a snippet, still wraps where it has no room: those places have no More of their own, and the owner named the bars over the text and the diagram. The phone's row is as it was.
- What a level needs is kept while the window lives; a kind's name that becomes shorter does not bring a level back until the room changes.

The checks: `bar-fit.test.ts` (6: in and out without a loop), `e2e/bars.mjs` (15: everything in the bar wide, More with Print and Export, each group in More in its turn as the window narrows, the bar's height the same at every width, More always in sight, Find from More, everything back wide), `e2e/print.mjs` (51, Print and Export from More).
