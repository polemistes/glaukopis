# 0146 — Between the trees, and Snippets with the projects

Date: 2026-11-29. Status: built the same day; the owner decided that Snippets stands with the projects ("Let snippets stand with the projects"), and earlier that day that on a surface what is loose is moved and what has a place in another project is copied; the rest is proposed and not yet confirmed. Stage 7 of `docs/plans/a-general-writing-program.md`. Changes 0128 (what a snippet becomes in a map, and that it stays in Snippets) and 0101's place of the notebook in the library (from 2026-11-19), and the rule of a drag between two sides of 0064 and the guide.

## Context

- Snippets is a tree of elements, opened by the project's own code (record 0144); an element remembers where it came from (record 0142).
- A snippet went into a project by its own reading (`notebook/into-map.ts`): a stack poured into one text, nothing of what was known of it carried, the snippet left in Snippets.
- Snippets stood in the library's place, between its references and its files.
- Elements dragged from one side to a project beside were moved by a plain drop, and copied with Ctrl.

## Decision

1. **Snippets stands with the projects**: a row of its own, the first of the list at the left, over the favourites and the folders. It opens the page of Snippets beside the list, in the place a project has, and is marked there while it is shown; the house in the row at the top is lit with it. The switch over the library is *References* and *Files*. Ctrl+3 still goes to it.
2. **One rule between the trees.** Dragged within a tree an element is moved, as before. **From Snippets into a project it is moved**: it has found its place. **From a project into another tree, Snippets or another project, it is copied**, and the copy remembers the project (record 0142). **Ctrl (or Alt) does the other of the two.** Dropped in a text, a snippet is text, as before, and stays in Snippets.
3. **What crosses is the element itself**, through the form another project can take (`project/model/portable.ts`): a stack is an element with its snippets and the stacks in it as elements under it, as they lay; a snippet keeps its sources, what is known of it, its tags and when it was collected. The reading of snippets into a map (`into-map.ts`) is gone.
4. **What Snippets alone holds of the files** of what is moved out is put among the library's files first, with where it came from: pictures, and files that are no pictures, which go to Files. Where one cannot be, it is said, and nothing is moved.
5. **What comes into Snippets** goes to the top of a box and is given the time it came where it had none: the box the list of the document pane shows, or the box that receives.
6. **Where the trees meet**: the tree and the diagram of a project and the list of Snippets in its document pane, as before, and the list at the left: elements dropped on the row of Snippets are copied into the box that receives; snippets and stacks dropped on a project's row are moved to the end of that project, open or not; elements of a project dropped on another project's row are copied to its end. The list of Snippets in the document pane takes elements of the project.
7. **Elements of two projects side by side** follow the rule: a plain drop copies, Ctrl moves. While dragging, the side says which it will be (*Copy to …*, *Move to …*).

## Chosen in the building, to be told

- **Ctrl does the other, both ways**, and not Shift for a move where a copy is the rule, as the plan had it: Shift already places an element alone where it is dropped on the diagram.
- **Snippets is not opened in a side** beside a project, as the plan had it: its page needs the width of the window, and the list at the left, which stands beside both, is where the two meet. The plan is mended.
- **A copy from a project into Snippets keeps when its original was collected**, where it was; only what had no time is given the time it came.
- **The rows of the elements in the list at the left take no drops**; only the rows of Snippets and of the projects.

## What becomes of what is there

Nothing is lost. A snippet dragged into a project from now on leaves Snippets; the snippets that went into projects before stay where they are.

## What was tried

- `notebook/between.test.ts`: which way each drag goes; a snippet moved into a project with what it remembers, and back by undo; copied with Ctrl; a stack as elements under elements; what lies in a dragged stack carried once, at a place among others; an image snippet's file put in the library first, and nothing carried where that fails; links carried; an element copied into the box that receives, at its top, given the time it came and remembering the project; into a box given; moved with Ctrl and back by undo in Snippets; the top of a project not carried; a drop between two projects a copy, a move with Ctrl. `project/elements.test.ts` changed to the new rule between sides.
- `e2e/snippets-into-map.mjs`, made anew (22 checks), and the scripts of the parts touched: `notebook`, `window-row`, `files`, `snippets-tree`, `languages`.
