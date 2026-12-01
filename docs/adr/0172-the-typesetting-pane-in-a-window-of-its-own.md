# 0172 — The typesetting pane in a window of its own

Date: 2026-12-01. Status: accepted by the owner on 2026-12-01 (the plan `docs/plans/the-columns-of-files-a-file-uncluttered-the-spelling-menu-and-bars-on-one-line.md`, part 5). Adds to 0064 (the typesetting pane with Look as its column) and 0085 (windows).

## The owner's words

> How difficult would it be to make the panes and the preview detachable, so they don't take up width for the window they belong to? It would be especially practical when one has more than one monitor.

Told that the pages are the easiest to take out and the panes that act on the cursor the hardest, and that where Look belongs is a question of its own:

> 7. Let us wait with this. I am not sure what is best. 8. Ok, what if only the typesetting together with its look pane can be detached? What do you think?

Answered that it is the right cut (the widest pane, which reads the text and sets the look and needs nothing of the cursor; Look stays with its pages), the owner said to build it all.

## What was decided

- **In a window of its own** (Lucide `picture-in-picture-2`) in the head of the typesetting pane takes the pane, its pages and its Look, out into a window of its own (labelled `typesetting-<the window's label>`, one for each window), and the sides have the room. The window shows what the pane would: the document of the side whose Typesetting button was pressed, the element marked as the document or the element in view.
- **What the two windows tell each other** (`typesetting/between.ts`): the window it belongs to tells it what to set as the side moves, and where the text's cursor is (at most four times a second, and only what changed); it tells that window to show an element in the text, which then comes to the front, and that it is ready to be told. The shell tells the window it belongs to when it is gone, however it was closed, and the pane is back there. The window closes when the window it belongs to does.
- **The project is opened in it as in any window** (`typesetting/opener.ts`): what is written in the text comes to its pages through the changes the windows send each other, and what Look changes there goes to the project and to the other windows. It is not counted among the projects last opened, and what is kept of how the project is looked at is not written from it: that is the other window's. Undo of a change in its Look is its own, as a change made in another window is.
- **Typesetting** in the bar and **Ctrl+T**, while the pane is apart, bring its window to the front, turned to the side whose button was pressed, and do not close it. Its × is **Put back into the window**.
- **Its place and size** are kept in the setting `typesettingWindow`, which stays on the computer, and given back where the system lets a program place its windows (not on Wayland). It opens 1100 by 900 the first time.
- **Memory**: on Linux its page is put in the web process of the window it belongs to, as a new window's is; measured, taking the pane out costs about 50 MB (623 MB → 674 MB for the application with a small project).
- The page of a window of its own begins with the language and look of the settings in `shell/page-start.ts`, shared with the window of a snippet.

## Choices made in building this

- Whether the pane stands apart is not kept: a window begins with its pane in it.
- Look stands beside the pages in the window as the pane had it when taken out, and is opened and closed there after; its width there is its own.
- A press on the pages that goes to the text brings the first window to the front; where the desktop does not let a program take the focus, it is only marked.
- Print in the pane's head prints from the window it stands in; Print… in More of the bar of a side prints the document out of sight, as with the pane closed.

The checks: `between.test.ts` (3: what the window is told, its label, the Typesetting button and Look bringing it forward without closing it), and `e2e/typesetting-window.mjs` (15: the pane taken out and the sides wider, the pages of the document in the second window with Look, its title, a word written in the first set in the second, a font chosen in its Look found in the first window's Look after, no third window from the Typesetting button, its × putting the pane back, no errors in either window).
