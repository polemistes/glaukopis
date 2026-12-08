# 0173 — The surface anew: cards, stacks, frames, and a stack opened three ways

Date: 2026-12-02. Status: asked for and approved by the owner on 2026-12-01 (the plan `docs/plans/the-surface-anew-with-stacks-and-folders.md`, parts 1 to 4 and 7; their words are in the brief, *the surface planned anew*). Replaced in part by 0175 (the frames gone; a line dragged out of a stack stays in it; a folder pressed moves nothing). Replaces in part 0143 (the surface of an element), 0147 (one surface, the row in lines), 0126 (a stack on the surface as a column, folded where long) and 0159 (a press on a folder showing that folder alone on the page).

## The owner's words

> Now it is pure chaos … Let us forget how it works now, and plan it from what I say here. … I want to be able to place any snippet on the surface, get an overview of them, arrange them, put some in one basket others in other baskets, still visible on the surface. … I think the stack idea was good, but it must be visualized in a clever way. It must be easy to see what is in a stack, without it taking way too much space. Perhaps it just scrolls. It should be possible to look at it as a stack, as well as text and diagram modus, I think.

> Many snippets are images. It seems nice to be able to resize them on the surface.

Of what the plan asked: a project's surface by the same rules; a card dropped on a card a stack of the two in a project too; the wheel scrolling a stack only where it is chosen; and, changing their mind the same day, "Make the association lines as you suggested. Show the handle when the card is selected."

## What was decided

**Nothing moves by itself.** What the writer has put somewhere stays there until the writer moves it. Three things lie on a surface, each with one look and a size known before it is drawn; nothing on it is measured.

- **A card** is an element with nothing under it: its name on one line, then the beginning of its text cut where the card ends, or its picture shown whole. It has the usual size (240 by 150) or the one the writer gave it, kept in `card` as before; chosen, it is sized at its edges and corner, a picture by its proportions, read from the picture once shown and kept nowhere.
- **A stack** is an element with elements under it: a head with its name and how many it holds at every depth, the edges of a pile behind it, and a line for each thing in it in the order of the tree (a small picture, its name or its first words; a stack in it a line with its count), drawn by `FixedRows`, so that a stack of a thousand costs what one of ten does. It is 260 wide and as high as its lines up to 300, or as the writer made it; the rule of 24 goes. The wheel scrolls it only where it, or one of its lines, is chosen; else it moves the surface. A line is dragged within the stack to change the order, or out to lie loose.
- **The pile** of what has no place on the surface waits at its own place (kept among the places under `:pile`, a name no element has) or the top left corner, and is not there where nothing waits: *Not placed* in a project, *New* in Snippets. *Spread out* in its head places it all in lines under what is placed, or under the pile where nothing is, so that the pile lies over nothing when something waits again. Its head moves it.
- **A frame** is a folder of Snippets: Snippets has one surface, of its top, on which every folder is a frame with its name at its head and its cards and stacks inside it, in the frame's own measure from its corner. A frame is moved by its head with all in it and sized at its edges, never smaller than what it holds; frames never placed stand in a row in the order of the tree, and the first time one is moved or sized every frame is written where it stands, so that none follows it. A folder made later is placed to the right of the last frame. A project has no frames.

**A drag shows what it will do before it is let go**, decided by the pointer itself, not by the outline of what is dragged: on ground an outline where each will lie, and it lies there (from another folder into this one, from a stack out of it); over a stack a line between two of its lines, and it goes in there; over a card the card lit, and the two become a new stack where the card lay, the card first (in a project a new element over the two, as Ctrl+G makes one; in Snippets a stack, as Snippets makes one); over the pile the pile lit, and it is placed no more. Between frames nothing takes a drop. A stack dropped on a card lies on the ground there. What is dragged follows the pointer as a copy, and stays, faint, where it was, so that nothing else moves. Every drop is one step of undo (`changing/surface.ts`).

**With two or more chosen, *Stack* stands over the surface**, as Ctrl+G. *Take apart* (Ctrl+Shift+G) leaves what was in a stack loose in lines from where it lay. The handle that draws an association stands only on the card or stack chosen alone; associations are drawn card to card as before, an end in a stack at the stack, an end waiting at the pile.

**Snippets' page**: one switch *Surface | List* and one camera for all of Snippets, kept on this computer, in place of one for each folder. A press on a folder in the list at the left brings its frame into view, fitted and lit; a press on *Snippets* shows them all; what is chosen is not let go when another folder is brought into view. The frame's head has the folder's menu, the folder's name as the list says it, and the tray where snippets from outside come into it.

**A stack opened alone** has *Stack | Text | Diagram* beside its name, kept with how the page is looked at. Text and Diagram are the text view and the diagram of a project, given Snippets' tree, which is a document of a project's shape, with the stack as the element in view; they take the whole width of the page.

## Choices made in building this

- The usual sizes (a card 240 by 150; a stack 260 wide and up to 300 high; a frame 720 by 440) and the heads (a stack's 40, a line 28, a frame's 34) are the builder's.
- A card's text fades where the card ends whether it is cut or not, so that nothing is measured.
- *Spread out* does not choose what it placed.
- Counts are written as numbers are elsewhere (1,000).
- In the text view and the diagram of a stack the menu of an element is the project's whole menu (Document properties, A document into it, Comment, Time stamp, Kind, Status, Name as a heading, Leave out of the document, Arrangement, Clone other element, Copy to and Move to among projects): it is left as it is and said, not worked around with a second view. The document a side marks and the references a side keeps are not given; the folding lasts while the stack is looked at.
- `surface/SurfaceView.svelte` is shorter than before (936 lines, was 1038): the layout, what is under the pointer, what a drop does, the choosing, the keys, the associations and the moving and sizing are modules beside it. Snippets' page is too (1262, was 1289).

The checks: `layout.test.ts`, `geometry.test.ts`, `sizing.test.ts`, `model/surface.test.ts`, `SurfaceView.svelte.test.ts` (12 on the drawn surface, frames among them); `e2e/surface.mjs` (19, among them that every other card and stack is where it was to the pixel, and as many drawn, while one is dragged), `notebook-surface.mjs` (17), `notebook-stacks.mjs` (23), `notebook-stack-long.mjs` (15; the surface with a stack of a thousand drawn in 11 ms), `notebook-boxes.mjs`, `snippets-folders.mjs`, `snippets-stack-views.mjs` (7), `element-tools.mjs` and `huge-shared.mjs` (the surface of a book of thousands drawn with the window still for at most 41 ms).

## Addendum, 2026-12-08: a card that is a picture is as high as its picture

Asked for by the owner on 2026-12-08 (their words are in the brief of that day): a part cut from the screen lay on the surface in the usual card of 240 by 150 whatever its shape, with empty room round it, and a small one stayed small in a card made larger.

- **The card of a picture is laid out by the picture's proportions** (`pictureCardSize` in `surface/layout.ts`): as wide as the usual card, or narrower where the picture would be higher than 240 or is itself narrower, and as high as the picture is at that width with its name over it and the name of its stack under it. A width the writer gave is kept and the height follows it; two presses on any edge give back the usual, width and height.
- **The proportions are known before the card is drawn** (`surface/shapes.svelte.ts`): from what was kept of the element when its picture was taken in (its pixels, and how the camera was held), and from the picture itself once it was shown. Where neither says, the card is the usual one until the picture is shown. This replaces "read from the picture once shown".
- **The picture fills its card** (`Thumb` with `fill`): a small picture is drawn larger in a card made larger, where it stayed its own size.
- **Things brought to the surface together lie one under another by how high each is** (`stacked` in `surface/geometry.ts`), where each was given the room of the usual card: a tall picture lay over the one under it.
