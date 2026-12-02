# 0175 — The surface without frames: where a thing lies and where it is kept

Date: 2026-12-02. Status: asked for by the owner on 2026-12-02 (the plan `docs/plans/the-surface-without-frames.md`; their words are in the brief, *the surface without the folders on it*), and the two things the plan asked answered as it proposed. Replaces in part 0173 (the folders of Snippets as frames on its surface, a folder pressed in the list brought into view, a line dragged out of a stack lying loose).

## The owner's words

> The surface does not work now either. The way the folders are laid out is totally chaotic. … The folders must be represented in a much more intelligible way, perhaps not at all on the surface, but as they are in the side pane. So the surface only contains stacks and snippets. Putting snippets on the surface from a folder or a stack should not move it, until it is put into another stack or folder. If you put a snippet onto a stack it is moved to the stack's folder. If you put it onto another snippet to create a stack, it is also moved into the folder of that snippet.

> 1. leave the stack only when moved into another stack or a different folder. 2. Yes. 3. Yes, and yes to the folder's name.

Of what the plan asked: *Take out of the stack* in the menu, and a drop on the row of a snippet's own folder doing the same, yes; a project's surface by the same rule, yes.

## Why the frames went

A frame made the place of a card say two things at once, where it lies and which folder it is in, and the code could not hold the two together: a frame grew only to the right and down, so a card placed left of it or above its head lay outside it; frames did not keep clear of each other; and the pointer decided the folder while the outline decided the place. Each could be mended; the confusion is the frame's.

## What was decided

**Where a thing lies and where it is kept are two things.** Where it lies is its place on the surface, which only the writer changes, and changing it changes nothing else. Where it is kept is the tree: its folder, and the stack it is a line of. A drop on the ground never changes the tree.

- **The places of a surface are one map**, kept with the element whose surface it is (`surface`), of anything that stands under it at any depth, and of the pile under `:pile`. What no longer stands under it is passed over and forgotten when the map is next written. Snippets' places are kept with its top; the folders keep none.
- **Everything that has a place lies there**, whatever it is kept in: loose, or as a line of a stack. A stack shows a line for everything it holds, also for what lies on the surface, and that line is marked with a small arrow and is a little fainter; card and line are chosen together.
- **No folder is drawn.** One ground, one measure. Each card says at its foot, on one line, the name of its folder, and after it the name of its stack where it lies out of one (*Unsorted › Stack*); a stack says the same under its name. In a project, which has no folders, only a card that lies out of a stack says the stack's name.
- **One pile**, the surface's own: what is loose (directly under a folder, or in a project directly under the element in view) and has no place, of the folder chosen at the left, or of all where Snippets is chosen. What is in a stack and has no place is only a line of its stack.
- **A drag**: on the ground it lies there, kept where it was (what comes from outside the element in view of a project goes under it); onto a stack it goes in at the line and lies on the surface no more, dropped back onto its own stack too; onto a card the two become a stack where the card is kept and lay, the card first, inside the stack the card lies out of where it does; onto the pile its place is taken away. Dragged off the surface, it is the page's drag: onto a folder's row in the list at the left it is in that folder, out of any stack, and keeps its place; on its own folder's row a snippet in a stack is taken out of it.
- ***Take out of the stack***, in the menu of what is a line of a stack, on Snippets' surface and a project's alike: it stands loose after the outermost stack it was in, in the stack's folder, where it lies, or with no place waiting in the pile.
- ***Stack*** and Ctrl+G: a new stack where the first lay, kept where it is kept, and the others lie on the surface no more. ***Take apart***: what already lay stays where it lies, the rest lies in lines from where the stack lay.
- **A press on a folder** in the list chooses it and does no more: nothing moves, not the view either; what is not kept in it is faint (a class, nothing laid out again), and the pile shows what waits in it. New snippets, and files dropped on the surface, go into the folder chosen, or with none chosen into the one that receives.
- A folder made has nothing to place; a folder deleted gives what it held to the first, where it lies on the surface no more.

Nothing that was written is lost, fails to open or is damaged by this; the places kept with each folder and the places and sizes of the frames are passed over, and all of Snippets waits in *New* until it is placed again.

## Choices made in building this

- The stack's name after the folder's on a card that lies out of one; a card dropped onto a card that lies out of a stack making its new stack inside that stack; a press on a folder not moving the view (the plan's, said to the owner with it).
- A drag off the surface onto the list at the left was not there before: the plan's table had it *as today*, and the owner's answer (a drop on its own folder's row takes it out of its stack) needs it. While the pointer is outside the surface, what is dragged is the page's drag of snippets, with the name of the one or how many beside the pointer.
- A line pressed and dragged from its stack is dragged from the pointer, even where it lies on the surface as a card too; the card dragged moves the card.
- *Take out of the stack* puts a snippet after the outermost stack it stood in, so that it is loose; in a stack of a stack it does not go into the outer stack.
- What comes in from another project or Snippets is not taken on Snippets' surface, as before: the plan named it among new things, but the surface never took it, and taking it would be new.
- The marked line's arrow is Lucide's *arrow-up-right*; faint is 40 % opacity.

The checks: `layout.test.ts`, `geometry.test.ts`, `sizing.test.ts`, `model/surface.test.ts`, `SurfaceView.svelte.test.ts` and `selected-menu.test.ts`; `e2e/notebook-surface.mjs` (written anew, 21 checks, each by what the tree says), `surface.mjs`, `notebook-stacks.mjs`, and the scripts that pass over the surface.
