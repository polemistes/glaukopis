# 0199 — The pages in a window of their own

Date: 2026-12-13. Status: built the same day on the branch `typesetting`, as part of step 12 of `docs/plans/typesetting-anew/steps.md`. The owner asked for it of the old typesetting pane on 2026-12-01 (*especially practical when one has more than one monitor*), and of the new pages on 2026-12-12 (the answers at the end of `plan.md`). Takes up what 0172 had and 0193 took out.

## Context

The pages are a view of a side (0194), and are adjusted there (0195, 0196). With two screens one is to have the text on the one and the pages on the other.

## Decision

1. **In a window of its own**, in the bar over the pages, opens a window with the pages where one was reading, and the side turns to its text. The window has the pages and their tools, the name of the document, and nothing else: the same view, the same bar at what is taken, the same dragging as in a side.
2. **It belongs to the window it was opened from**, one for each, and shows the document of the side it came from, also when that side goes to another element or another document. Where that side is gone it follows what has come in its place, else the other side.
3. **What is adjusted there is the document's.** The document is open there as in any window, so that what is written in the one comes to the pages in the other, and what is adjusted on the pages is in both. It is undone where it was done. That it is open there is not counted as the writer's having opened it.
4. **A double click on a word** goes to it in the text in the window it belongs to, which comes to the front. **Show on the page** goes to pages that stand beside the text; else to the window of the pages, where that shows the document, and it comes to the front; else the side turns to its pages. Ctrl+T turns a side as before.
5. **Put back into the window** closes it, and the side shows the pages again where one was reading. Closed by its ×, it is only gone.
6. **It goes with the window it belongs to, and is asked to close** and not merely taken away: what was adjusted in it last is saved by its page first. Where it stood and how large it was is kept on the computer, where the system lets a window be placed.

## What is not tried

That it comes to the front, and its place on the screen, which the desktop decides and the scripts have none of; Windows and macOS; the memory it costs; a shared document in it.

## Why not otherwise

- *The pages drawn by the first window and only shown in the second*: each would have had to tell the other of every click, and what is done on the pages would not have been the same code.
- *Any number of such windows*: nobody has asked for it, and a double click must know which window has the text. Another window of Glaukopis may have one of its own.
