# The surface anew, with stacks and folders, and pictures edited beside it — the build plan

Asked for by the owner on 2026-12-01: read the section of that day in `docs/brief.md` named *the surface planned anew*, which holds their words and what was decided from them. The surface as it was built (records 0143 and 0147) could not be understood in use: "pure chaos". It is planned again from what the owner wants of it, and what is there is kept only where it serves that. The owner has read the plan and answered what it asked (*What the owner answered*, below). **Built on 2026-12-02**, all seven parts, each committed and checked before the next (records 0173 and 0174): part 1 `ee6d2d69`, part 2 `81f0371e`, part 3 `114809b1` (the view and the page split along their seams in `32b9dcc7`), part 4 `bc327d82`, part 5 `6859474f`, part 6 `a736b4a7`, part 7 the commit that marks this. Its parts 1 to 3 were changed the same day by `docs/plans/the-surface-without-frames.md` (record 0175): the folders are no frames on the surface any more, and a line dragged out of a stack stays in it.

| Part | What |
| --- | --- |
| 1 | The rules: what lies where, and what a drop does |
| 2 | The surface drawn: cards, stacks, the pile of what is not placed |
| 3 | Snippets on one surface, its folders as frames |
| 4 | A stack opened: as a stack, as text, as a diagram |
| 5 | A picture edited beside the surface |
| 6 | *Split the pages…* for a stack alone |
| 7 | The guide, the records, the words, and what is no longer used taken out |

## What the owner wants, in short

- Any snippet placed on the surface, an overview of them, arranged by hand.
- Some in one basket, others in other baskets, all still in view. The baskets are the folders of Snippets.
- Snippets put together into ordered wholes: stacks. A stack must be easy to make, easy to see as a stack, and easy to look into without taking much room: it scrolls.
- A stack looked at as a stack, as text and as a diagram.
- Pictures made larger and smaller on the surface.
- A picture edited beside the surface, not beside a project.
- A picture is split in the editor, by *Edit*, and gives its two halves. *Split the pages…* is for a stack of pictures alone, and makes a new stack, the old left as it is.
- The lines of association between cards stay, and the handle that draws one shows only on the card chosen.

## Why it was chaos, so that it is not built again

- **Two ways of lying on one surface.** What was placed lay where it was put, and everything else stood in a block laid out by the program *under what was placed*: the block moved whenever a placed card moved.
- **A stack had no look of its own.** It was a column of whole cards, columns set into columns, and over 24 its head alone. It was made by Ctrl+G and by nothing that could be seen.
- **Any drag could change the tree**, and nothing showed what it would do before it was let go.
- **Cards as high as their text** were measured after they were drawn, and what stood near them was laid out again.
- **A handle on every card** drew lines of association: a fourth thing to understand.

The flicker while a card is moved and the cards that vanish were not traced to their cause. They are in code this plan replaces; what replaces it is held to them by a script (part 2).

## The surface, as it is to be

Three things, each with one look, and one rule over them: **nothing moves by itself.** What the writer has put somewhere stays there until the writer moves it.

```
┌─ Unsorted ───────────────────────────┐  ┌─ Fraktur ─────────────────────────┐
│ ┌ New (12) ──┐  ┌─────────┐ ┌───────┐│  │ ┌─────────┐  ╔═ Chapter 3 (41) ═╗ │
│ │ A thought  │  │ A note  │ │ [pic] ││  │ │ A note  │  ║ 1 Title page    ▲║ │
│ │ Page 3     │  │ first   │ │       ││  │ │ first…  │  ║ 2 Page 1        █║ │
│ │ …         ▼│  │ words…  │ │       ││  │ └─────────┘  ║ 3 Page 2        ▼║ │
│ └────────────┘  └─────────┘ └───────┘│  │              ╚══════════════════╝ │
└──────────────────────────────────────┘  └───────────────────────────────────┘
```

### A card

- An element with nothing under it. Its name on one line, then the beginning of its text, cut where the card ends; or its picture, shown whole, never cropped.
- **Every card has a definite size**: the usual one, the same for all, or the one the writer gave it. No card is as high as its text, and no card is measured after it is drawn.
- **Resized by hand** at its edges and corner when it is chosen. A picture keeps its proportions; a text shows as much as fits. The size is kept with the element (`card`, as today).
- The dot of *not looked at*, and the menu of the right button, as today.

### A stack

- An element with elements under it, anywhere but a folder of Snippets (below). It is **one thing of a card's size with a look of its own**: a head with its name and how many it holds at every depth, the edges of a pile drawn behind it, and under the head **one line for each thing in it**, in the order of the tree: a small picture where it is one, its name or its first words. It **scrolls inside**. However many it holds, it is as large as the writer made it; the rule of 24 goes.
- A stack in a stack is a line with its count.
- **A line is dragged**: within the stack to change the order, out onto the ground to lie loose as a card again. **A card is dropped in** at the line pointed at.
- Made taller or wider by hand, as a card is.
- Two presses, or Enter, open it (part 4; in a project, enter it as today).
- The lines are drawn by `ui/FixedRows.svelte`, which draws only those in view: a stack of a thousand pages costs what one of ten does.

### A frame, which is a folder of Snippets

- In Snippets, what stands directly under the top is a folder, and a folder is a **frame** on the one surface of Snippets: its name at its head, and inside it its cards and stacks, lying where they were put. All folders are in view together, so that a card is dragged from one into another.
- A frame is moved by its head, with all that is in it, and sized at its edges, never smaller than what it holds.
- A project has no folders and so no frames: its surface is the ground of the element in view, with cards and stacks on it.

### What is not placed

- What has no place on its surface (a snippet just collected, an element made elsewhere, everything in a folder never arranged) **waits in a pile**: a stack that is the surface's own, at the top left corner of its frame or ground until the writer moves it, and not shown where nothing waits. Snippets calls it **New**; a project, **Not placed**.
- A line dragged out of it onto the ground is placed. **Spread out**, in its head, places all that waits in lines under what is placed, in one step of undo.
- The pile is no element: dropping onto it takes a card off the surface again.

### What a drag does

A drag does one of three things, and **the surface shows which before it is let go**:

| Over | Shown | Let go |
| --- | --- | --- |
| Ground (inside a frame, in Snippets) | An outline where it will lie | It lies there. From another folder it goes into this one; from a stack it leaves the stack. |
| A stack | A line between two of its lines | It goes into the stack at that place. |
| A card | The card lit as a stack | A new stack of the two, where the card lay, the card first: in a project a new element over the two, as Ctrl+G makes one. |

- The pointer itself decides what it is over, not the outline of what is dragged.
- Between the frames of Snippets nothing takes a drop: the card goes back.
- Several chosen and dragged together lie as they stood to each other; into a stack they go in the order the surface is read.
- A stack is dropped on ground or into a stack, not onto a card.
- Every drop is one step of undo, a change of the tree where it changes the tree, as today (`changing/surface.ts`).

### What can be seen to do

- With two or more chosen, a button **Stack** stands over the surface (Ctrl+G does the same, as today). *Take apart* stays in the menu of a stack (Ctrl+Shift+G): what was in it lies loose in lines from where the stack stood.
- The band with Shift, the arrows, Ctrl+A, Delete, Ctrl+J, Alt with the arrows, files dropped, *New element here* and *New snippet here*: as today.

## What the owner answered

The plan asked six things; the owner answered them on 2026-12-01, and the parts below are written by the answers.

1. **The lines of association stay, and the handle shows only on the card chosen.** The owner first said that no lines were needed, and changed their mind the same day. Associations are drawn from card to card as today; one is drawn from the handle at the foot of a card, which stands only on the card that is chosen, not on every card.
2. **A project's surface goes by the same rules**: cards, stacks and the pile *Not placed* on the ground of the element in view, no frames.
3. **A card dropped on a card does the same in a project as in Snippets**: the two become a new stack. In a project that is a new element without a name over the two, as Ctrl+G makes one. To put an element under another that holds nothing yet, the writer uses the diagram or the text, as before.
4. **The wheel over a stack** scrolls the stack only where the stack is chosen; otherwise it moves the surface. The bar at the stack's edge is always dragged.
5. **Only a stack of pictures is split by *Split the pages…***: not a folder, not a picture, not pictures chosen.
6. **No *Split* in the menu of one picture.** *Edit* is enough: the editor has the line that splits.

## What holds for every part

- Read `CLAUDE.md` and the code of what you change. Records to read: 0143 and 0147 (the surface as it is), 0144 and 0159 (Snippets as a tree, its folders in the list), 0126 only for what a stack was meant to be; for parts 5 and 6: 0135, 0136, 0137 and 0138. The owner does not know the records by number: say in plain words what a decision was.
- **Do not add what the plan does not ask for.** A thing you think is missing goes into your report as a question, never into the code.
- Nothing written before has to be kept. The places and sizes kept today (`surface` of the element in view, `card` of an element) keep their names and are read as they are; what the old surface kept that the new does not know is passed over. Nothing of what was written is lost, failed to open or damaged by this.
- **Many of a thing** (`CLAUDE.md`): only what the view shows is drawn, as today (`geometry.ts`, `cardsInView`); nothing is measured per card; no `display: contents` on what there may be thousands of. `e2e/huge-shared.mjs` turns to the surface of a book of 1500 elements and must not be slower than it is.
- `surface/SurfaceView.svelte` is 1038 lines. Do not grow it: the dragging, the choosing and the keys are seams (modules of their own beside it).
- Words in `locales/en/` and `locales/nb/` together, few, no hints. Never *box* or *basket* in the interface: a folder is a *folder* (*mappe*), a stack a *stack* (*bunke*).
- Each part carries its tests, the guide, and its script in `e2e/`, run and its screenshots looked at. The checks and their order are in `CLAUDE.md`.
- Records: two, with the next free numbers when you begin (0172 is spoken for by another plan; look in `docs/adr/` first). One for the surface, stacks, frames and a stack opened three ways, which changes 0143, 0147, 0126 and 0159 in part; one for the picture edited beside the surface and the splitting, which changes 0135, 0136 and 0137 in part. Each with its line in `docs/adr/README.md`, and the lines of the records changed brought up to date there.

## Part 1 — the rules: what lies where, and what a drop does

The code: `src/lib/surface/layout.ts`, `geometry.ts`, `order.ts`; `src/lib/project/model/changing/surface.ts` with `surface.test.ts`; `src/lib/notebook/model/places.ts` (the limits of a card's size).

1. **`layout.ts` is written anew.** From the tree, the places and the sizes it gives:
   - for each element directly under the one in view that has a place: a card or a stack, at its place, of its size or the usual;
   - the pile, where something has no place: at its own place (kept in `surface` under a name no element has) or the top left corner, holding what is not placed in the order of the tree;
   - and where it is told that the element in view holds folders (Snippets' top): for each folder a frame, at its place and of its size, and inside it the same again for what stands under the folder, in the frame's own measure from its corner.
   - A stack is laid out as its frame and how many lines it has, nothing more: its lines are the view's (`FixedRows`).
   - The row of what is not placed, the columns, the columns set in, `LONG`, `LINE`, the heights as measured: gone.
2. **Frames that were never placed** stand in a row in the order of the list, each of the usual size of a frame. The first time one is moved or sized, the places and sizes of all are written in that same step, so that none moves by itself afterwards. A folder made later is given the place to the right of the last when it is made; one that arrives without a place (from another computer) is shown there.
3. **The size of a frame** is the one the writer gave it, and never less than what it holds with a margin.
4. **What a drop does** (`changing/surface.ts`), each one step of undo, tested without a page: placed on ground; into another folder at a point; into a stack at a place; out of a stack to a point; onto a card (the two gathered under a new element where the card lay, the card first; whoever shows the surface makes the element, as it makes one for Ctrl+G today, so that Snippets names its stack as it does); onto the pile (its place taken away); several together; *Spread out* (all that waits placed in lines under what is placed, the frame grown to hold them); *Take apart* (what was under it placed in lines from where it stood).
5. **What is under the pointer** (`geometry.ts`): a frame, the ground of a frame, a card, a stack and the place between two of its lines, the pile, or nothing.
6. **The order the surface is read in** (`order.ts`, used by Stack and Join): what is placed from the top down and from the left, as today; the pile after.

Verify: `layout.test.ts` and `surface.test.ts` written anew for the above; `pnpm check`, `pnpm test`.

## Part 2 — the surface drawn

The code: `src/lib/surface/SurfaceView.svelte`, `SurfaceCard.svelte`, `CardPieces.svelte`; `SurfaceColumn.svelte` goes, and a stack is a component of its own in its place, `links.ts`. Built and tried first in a project (`project/SideView.svelte` shows it; `e2e/surface.mjs`), where there are no frames.

1. **A card** of a definite size, its text cut and its picture whole, resized at its edges and corner when chosen, a picture by its proportions (read from the picture once it is shown, not kept anywhere). `Measuring` is no longer used here.
2. **A stack**: its head (name, count, menu, *Fold* gone), the edges of a pile behind it, its lines by `FixedRows`, a line dragged, a line shown where a card would go in. The wheel scrolls it only where it is chosen, and otherwise moves the surface; the bar at its edge is always dragged.
3. **The pile**: a stack with the surface's own name for it (given by whoever shows the surface, as `nameless` and `newLabel` are today) and **Spread out** in its head.
4. **The drag**, with what it will do shown before it is let go (the table above): an outline on ground, a line in a stack, a card lit. What is dragged follows the pointer as a copy of itself; nothing else on the surface moves while it is dragged.
5. **Stack**, the button over the surface while two or more are chosen.
6. **Associations** are drawn from card to card as today (`links.ts`, the curves and words of the diagram), with an arrow, a colour and words as they have them. The handle that draws one stands at the foot of the card chosen, and of no other; with several chosen, of none. An end that lies in a stack is drawn at the stack; an end that waits in the pile is drawn at the pile.
7. What a side of a project gives the surface stays what it gives today, with the name of the pile (*Not placed*).

Verify: `SurfaceView.svelte.test.ts` written anew. `e2e/surface.mjs` written anew:
- a small book opens with its chapters in the pile; *Spread out* places them; Ctrl+Z takes them back;
- a card dragged to a place lies there, **and every other card and stack is where it was before, to the pixel, and as many are drawn as before** (this is the script that holds the new surface to the faults of the old: read the places before, during and after the drag, with a screenshot in the middle of it);
- a card dropped into a stack at a line is under that element at that place, as the outline says; a line dragged out is directly under the element in view;
- a card dropped on a card; two chosen and **Stack** pressed; a stack of 200 scrolls and draws few lines;
- a picture's card made larger keeps its proportions;
- no card shows a handle until it is chosen; from the handle of the one chosen an association is drawn to another card, and is there as a line.

`e2e/huge-shared.mjs` and `e2e/element-tools.mjs` brought up to date and run.

## Part 3 — Snippets on one surface, its folders as frames

The code: `src/lib/notebook/NotebookView.svelte` (1289 lines: split along its seams rather than add to it), `page-view.svelte.ts`, `tree/snippets.svelte.ts`, `home/SnippetsRows.svelte` and `snippets-rows.ts`, `surface/`.

1. **Snippets has one surface**: of its top, told that what stands under it are folders. Shown where the switch *Surface | List* says Surface; one camera for it, kept on this computer, in place of one for each folder.
2. **The list at the left moves the view.** A press on a folder brings its frame into view, fitted, and marks it; a press on *Snippets* shows all the frames. A press on a stack under a folder opens the stack (part 4), as today. Shown as List, everything is as it is today.
3. **The frames**: drawn, moved by their heads, sized at their edges; a card or a stack dragged from one into another goes into that folder. The menu of a frame's head is the folder's menu of the list. The frame of the folder that receives is marked as its row in the list is.
4. **New**: what was collected and not placed waits in the pile of its folder.
5. What Snippets gives the surface stays what it gives today (its menu, Enter opens a snippet beside the surface, a stack opened, its toasts, files dropped made snippets where they are let go, *New snippet here*), with the name of the pile (*New*).
6. The filters and the words searched for hold in the list and not on the surface, as today.

Verify: `e2e/notebook-surface.mjs`, `notebook-stacks.mjs`, `notebook-stack-long.mjs`, `notebook-boxes.mjs` and `snippets-folders.mjs` brought up to date (find what each presses that is gone) and extended: two folders seen together; a card dragged from one frame into the other is in that folder, as the list at the left says; a press on a folder in the list brings its frame into view; a snippet collected appears in *New* of the folder that receives and nothing else moves; a frame moved takes what is in it along; screenshots of each. `e2e/languages.mjs` for the new words.

## Part 4 — a stack opened: as a stack, as text, as a diagram

The code: `src/lib/notebook/StackView.svelte` (a stack opened alone, which stays), `NotebookView.svelte`, `project/text/MapText.svelte`, `project/diagram/MapDiagram.svelte`, and `project/SideView.svelte` for how a side gives those two what they ask for.

1. A stack opened alone in Snippets gets a switch at its top: **Stack | Text | Diagram**. *Stack* is what is there today. *Text* is the stack as the text view of a project shows an element: the name of each snippet as a heading and its text under it, written in there. *Diagram* is the stack at the centre and what it holds around it. How a stack was last looked at is kept with the rest of how the page is looked at.
2. Snippets is a document of a project's shape, and the two views take a project and an element. **Try this first, before anything else of the part**: show the text view and the diagram of a stack of Snippets on the page, and write down what they reach for that Snippets does not have (the sides, the panes, the document marked, kinds, numbers, the items of an element's menu that mean a project). Give them what they need as `SideView` does; what cannot be given is said in the report, not worked around with a second view.
3. In a project nothing changes: an element entered is shown by the side's own four views.

Verify: unit tests where the views are given something new; a new script `e2e/snippets-stack-views.mjs`: a stack opened, turned to Text, a word written into the second snippet and found in that snippet afterwards, turned to Diagram, turned back; screenshots of the three.

## Part 5 — a picture edited beside the surface

The code: `src/lib/pictures/edit-image.svelte.ts`, `splitting.ts`, `items.ts`; `src/lib/viewer/FileSide.svelte` (813 lines), `ImageView.svelte`, `EditRow.svelte`, `CropFrame.svelte`, `SplitLine.svelte`, `StraightenControl.svelte`, `show.ts`; `notebook/NotebookView.svelte`.

Today *Edit* on a picture of Snippets shows its file as any file is shown (`showFile`): in a side of a project, so that the window leaves Snippets for the project last open.

1. **The editing of a picture is lifted out of the file side** into a part of its own: the picture, the row of the editor, the frame of the crop, the line that splits, the straightening, and the keeping; given a file, and telling when it has kept, kept as two, or been left. The file side uses it for the files it shows, with nothing changed there.
2. **In Snippets it stands beside the surface**, where a snippet opened stands, and beside the list where Snippets is shown as a list. The window does not leave Snippets, the surface stays where it was, and when the editing is kept or left the snippet is chosen again. `snippetImageEdit` no longer goes by the route there.
3. **In a project** a picture is edited in a side beside the project, as today.
4. **A picture is split there**, by the line that splits, which the editor has already: *Keep* makes the picture two in its place, on the surface where it lay, the second beside the first; one step of undo. This is what `replaceByHalves` does today. Nothing is added to the menu of a picture: *Edit* is the way in.

Verify: `edit-image.svelte.test.ts` brought up to date; `e2e/snippet-image-edit.mjs` and `e2e/split-image.mjs` brought up to date: the editor stands beside the surface and the route is still Snippets'; kept, the card shows the edited picture; split, two cards lie where the one lay; screenshots. A script of the files' image editor (`grep -l` its words in `e2e/`) run to show that the file side is as it was.

## Part 6 — *Split the pages…* for a stack alone

The code: `src/lib/pictures/items.ts`, `split-pages.ts`, `split-pages.svelte.ts`, `SplitPagesView.svelte`, `elements.ts` (`isGroup`).

The owner chose *Split the pages…* on one picture, pressed *Split*, and saw what looked like one more copy of the picture, unsplit, where two halves were expected.

1. **Find that fault first**, before changing anything: with `e2e/split-pages.mjs` on a stack of one picture wider than high, and on a picture chosen alone as the owner did. Either the halves are made and the surface draws the new stack so that it reads as a copy, or the picture could not be cut and was put in whole. Say in the report which, and mend it where it is a fault of the splitting.
2. **Offered on one stack that holds pictures of pixels, and on nothing else**: not on a picture, not on pictures chosen, not on a folder. In a project, on one element with elements under it. For pictures chosen loose, the writer makes a stack of them first.
3. **A new stack beside the old, as today**, named with *(pages)*, the old left as it is. It lies on the surface beside the old one, placed.
4. **Where a picture could not be split, it is said plainly** in the message, as a line of its own that is not missed, with how many.

Verify: `split-pages.test.ts`, `split-pages.svelte.test.ts`, `items.test.ts` brought up to date; `e2e/split-pages.mjs` brought up to date and extended: not offered on one picture nor on a folder; a stack of two double pages gives a stack of four beside it, seen on the surface; screenshots.

## Part 7 — the guide, the records, the words, and what is no longer used

1. `docs/guide.md`: *The surface* (about line 1136) and *Snippets › The surface* with what is said of stacks (about lines 2028 to 2570) written anew in the guide's own voice, short: the card, the stack, the frame, the pile, what a drag does. The parts on editing and splitting a picture.
2. The two records, and `docs/adr/README.md`.
3. `CLAUDE.md`: the rows of `surface/`, `notebook/`, `pictures/` and `viewer/` in the map brought up to date.
4. Taken out: `SurfaceColumn.svelte`, what is left of the row and the columns in `layout.ts`, the words no longer said (from every language), tests of what is gone. A message whose English changed its meaning is taken out of the other languages (`node scripts/prune-locales.mjs`, read its head).
5. Every script named in parts 2 to 6 run once more, one after another, and `e2e/languages.mjs`.

## Your report

What was built and where; the choices you made where the plan left one; what was verified, with its numbers; what was not; what the text view and the diagram could not be given in Snippets (part 4); what the fault of the unsplit copy was (part 6); and faults found outside your files, said and not mended.
