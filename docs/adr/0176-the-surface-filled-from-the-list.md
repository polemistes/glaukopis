# 0176 — The surface filled from the list, and what is chosen shown at the right

Date: 2026-12-02. Status: asked for by the owner on 2026-12-02, in the evening (the plan `docs/plans/the-surface-filled-from-the-list.md`; their words are in the brief, *the surface filled from the list*). Replaces in part 0175 (the pile, *New*, on Snippets' surface; a drop on a folder's row keeping the place), 0173 (a stack opened alone in the middle of the page) and 0159 (the list showing folders and their stacks only, a stack pressed opened alone, the folders unfolded unless folded).

## The owner's words

> Ok, the surface was zoomed in, so I did not find New. So, New cannot be on the surface. All the snippets should be reacable from the folders and stacks in the pane, and I should easily be able to place them on the surface whereever I like. … The stacks should also be viewable as diagram and text. So perhaps a stack must be selected and viewed as a pane to the right of the surface?

> 2. New Snippet should not be on the surface, but under New Project and New Folder in the the left pane. 3. Yes, dragging and right click "Spread out on the surface".

> 5. No delete key, but right click "Remove from surface". Dragging it back into any folder or stack in the side pane, moves it to that place, and takes it off the surface.

> Let project's elements be able to be dragged onto the snippet's surface in this build. … selecting a stack or a snippet on the surface, displays the stack or the snippet in the right pane, right?

> Let projects be dragged onto the surface, but only copied.

## Why

With the frames gone, what had no place waited in a pile on the surface called *New*. With the view zoomed in elsewhere the pile was not found, *New* read as the button that makes a snippet, and nothing in the list at the left could be dragged. The surface is for laying out what the writer has chosen; what there is to choose from is the list.

## What was decided

**What has no place is not on Snippets' surface.** Everything is reached in the list at the left and put on the surface from there. The rule of 0175 stands: where a thing lies and where it is kept are two things.

- **The list at the left**: a folder unfolds to its loose stacks by name and then its loose snippets in the order of Snippets' own list; a stack unfolds to what it holds, its snippets and then its stacks. Folders and stacks are folded until unfolded by hand, kept on this computer. A row shows what a line of a stack shows (one place for both, `surface/line.ts`), and Lucide's *arrow-up-right* where its snippet or stack lies on the surface itself. A row is dragged as the one drag of snippets; pressed, its snippet or stack is shown at the right of the page, and nothing else changes.
- **A drop on a folder's row or a stack's row** moves what was dropped there and takes its place on the surface away, in one step of undo, wherever it was dragged from (this replaces *it keeps its place* in the table of 0175). *Move to…* in the menu still keeps the place.
- **The right of the page shows what is chosen**: a snippet, or a stack as Stack, Text or Diagram, beside the surface or the list. On the surface what is pressed and let go without a drag; in the list in the middle what is chosen alone; from the list at the left what is pressed. With several chosen, or the ground pressed, what is shown stays; the × closes it. A stack opened alone no longer takes the middle. A snippet opened out of the stack shown has the stack's name over it as the way back. The right is as wide as the snippet beside the surface was, up to 1400 pixels, and the surface keeps its left edge when the right opens, closes or is made wider.
- **Snippets' surface**: no pile; whoever shows a surface says whether what has no place waits on it, and Snippets says no (a project's surface keeps *Not placed*). Where nothing lies on it, one line: *Drag snippets and stacks here from the list.* A surface shown with nothing of what lies on it in view shows all, as it is shown only.
- ***Remove from surface***, in the menu of what is chosen on the surface: its place is taken away, nothing is deleted. No key.
- ***Spread out on the surface***, in the menu of a folder and of a stack in the list: what it holds directly and has no place is placed in lines under everything placed, a folder's stacks as stacks, what a stack holds out of it; one step of undo; the surface is shown with what was spread in view, chosen.
- **Elements of a project**, dragged by their rows in the list at the left, of a project open or not, are copied into Snippets on the surface where they are let go, moved with Ctrl, as a drop on Snippets' row or a folder's row copies them. **A whole project**, dragged by its row onto the surface, is copied as one stack with its name, holding copies of what stands at its top, whatever key is held; a project that holds nothing is not taken.
- ***New snippet*** and ***New snippet from a starting text*** are in the menu of the + at the head of the list, after *New folder*; the snippet is made in the folder chosen, else the first, shown at the right to be written, with no place on the surface. The + and its chevron over the page are gone.

Nothing that was written is lost, fails to open or is damaged by this. The place kept for the pile in Snippets is passed over, and the folding kept of the list is read anew as nothing unfolded.

## Choices made in building this

- What the plan-writer chose, said to the owner with the plan: folded until unfolded by hand; loose snippets after the stacks; the right changes when the pointer is let go; *Spread out on the surface* moves the view; a surface that would open onto empty ground shows all; *New snippet from a starting text* beside *New snippet*; an element dropped on the surface lies on the ground; a project copied is one stack with its name; the line of an empty surface.
- **Measured** in the running application, before anything was drawn only in view: a folder of 5,000 loose snippets took 854 ms to unfold, and a stack of 1,000 took 221 ms, against 13 to 27 ms for a press with the folder folded. So the rows under Snippets are drawn only where they are in view (`home/rows-window.svelte.ts`), all of one height, and the keys of the list take Snippets' rows from what is known (`keyRows`), not from the page. Unfolding then took 26 ms and 18 ms, a press 24 to 35 ms, a key 29 ms.
- A press on a folder or on Snippets in the list leaves what is shown at the right as it is: it no longer closes a stack, since the stack no longer stands in the middle.
- The stack at the right has its own choosing of its lines, apart from the page's, so that choosing a line there does not change what the right shows; Enter or two presses on a line show it.
- The rows of a project's elements are dragged as a drag of their own, naming the project by its id (`ELEMENTS_OF`), since a project that is not open has no document in the window; only Snippets takes it.
- *Show* in the message of the pages of a PDF made a stack shows the stack at the right, as a press in the list does.
- *Remove from surface* has the icon *square-dashed*; *Spread out on the surface* has *layout-dashboard*, the icon of the surface.

The checks: `snippets-rows.test.ts`, `SnippetsRows.svelte.test.ts`, `model/surface.test.ts`, `layout.test.ts`, `SurfaceView.svelte.test.ts`, `selected-menu.test.ts`, `between.test.ts`, `StackView.svelte.test.ts`, `pan-zoom.svelte.test.ts`, `snippets.test.ts`; `e2e/notebook-surface.mjs` (written anew), `notebook-stacks.mjs`, `surface.mjs` unchanged, and the scripts that used New or the + over the page.

## Addendum, 2026-12-03: several chosen in the list, and a folder dragged onto the surface

Asked for by the owner on 2026-12-03 (their words are in the brief, *the conversion asked first, several snippets chosen, a folder onto the surface*):

> There is also an issue with the snippets. It should be possible to select several snippets in the usal manner and put them on the surface. It should also be possible to put all the snippets in a folder on the surface by dragging it on the surface.

Until now one row of the list was selected at a time, so the surface was filled one snippet at a time or by *Spread out on the surface*, which chooses no place.

- **Several snippets and stacks are chosen among their rows in the list at the left** as anywhere (the rules of `SnippetSelection`, which Snippets' own list and the surface use): Ctrl and a press one more or one less, Shift and a press all from the one pressed last, Shift with the arrows up and down the same by the keys (`ListSurface.extend`). What is chosen is marked as a row of Snippets' own list is. Pressed with a key held, what the page shows at the right stays; pressed alone, one of several is chosen alone and shown. A press on any other row of the list, a folder's or a project's, chooses nothing, and so does folding away what was chosen.
- **What is chosen is dragged together by any one of it**, as the one drag of snippets, in the order of the rows, a stack without what is chosen in it; a row that is not chosen is dragged alone and is then the one chosen. So it goes wherever a snippet goes: the surface, a folder's or a stack's row, a project.
- **Several brought onto the surface from elsewhere lie in lines** from where they are let go, none over another, as *Spread out* lays things (`landing` with lines), where what is dragged on the surface itself out of a stack still lies one under another from the pointer. Over a stack or a card they go into the stack or make one, as one does.
- **A folder dragged by its row onto the surface is laid out there**: what it holds directly and has no place, its stacks as stacks, in lines from where it is let go (`laidOutAt`; the surface's `laidOut`), in one step of undo, chosen. What lies there already stays where it lies. It lies on the ground whatever is under the pointer: nothing of a folder goes into a stack it is let go over, and no stack is made of it. A folder that holds nothing without a place is not taken. The first folder is dragged so too; among the folders it still stays first, and no folder's row takes it.
- **The order is the list's**: a folder's stacks by name and then its snippets as Snippets' own list sorts them (`looseIn`, `home/rows-order.ts`), for a folder dragged and, from now on, for *Spread out on the surface* on a folder, which laid things out in the order of the tree.

Choices of the builder: lines and not one under another for several from the list (a row of cards that can be read, where a fan of thirty covers itself); very many shown as one outline around them all while they are dragged (over sixty), since an outline each for thousands is drawn anew at every move of the pointer; what is dragged from elsewhere is read once for each drag; no entry in a menu for what is chosen in the list, which was not asked for.

Nothing that was written is lost, fails to open or is damaged by this.

The checks: `surface/dropping.test.ts`, `home/SnippetsRows.svelte.test.ts`, `home/snippets-rows.test.ts`, `home/list-keys.test.ts`; `e2e/notebook-list-chosen.mjs`, new.
