# The surface without frames: snippets and stacks on it, the folders in the list — the build plan

Asked for by the owner on 2026-12-02: read the section of that day in `docs/brief.md` named *the surface without the folders on it*, which holds their words and what was decided from them. The surface built the day before (`docs/plans/the-surface-anew-with-stacks-and-folders.md`) drew every folder of Snippets as a frame, and it could not be understood: "there does not seem to be any system as to whether snippets inside a folder are shown inside or outside the folder window". The frames go. Everything else of that plan stays as it was built: cards of a definite size, stacks with lines that scroll, the pile, a drag that shows what it will do, a stack opened three ways, a picture edited beside the surface.

**Built on 2026-12-02** (record 0175), by one session in the main tree. The owner answered the two things asked (*What the plan asks*, below) as the plan proposed: *Take out of the stack* in the menu and on the row of a snippet's own folder, and a project's surface by the same rule. The rules, the surface drawn and Snippets' page (parts 1 to 3) were built and checked together, one commit, since none of them builds or passes its tests without the others; part 4 is the commit after it. The same evening the pile on Snippets' surface, *New*, gave way to the list at the left (`docs/plans/the-surface-filled-from-the-list.md`, record 0176), and a drop on a folder's row takes the place away.

| Part | What |
| --- | --- |
| 1 | The rules: what lies where, and what a drop does |
| 2 | The surface drawn: no frames, cards that say where they are kept, lines that lie out |
| 3 | Snippets' page and the list at the left |
| 4 | The guide, the record, the words, the scripts, and what is no longer used taken out |

## What the owner wants

- The surface holds **snippets and stacks only**. The folders stand in the list at the left, as they do now, and nowhere else.
- **Putting a snippet on the surface does not move it.** It stays in its folder, and in its stack, until it is put into another stack or folder.
- Put **onto a stack**, it goes into the stack, and so into the stack's folder.
- Put **onto another snippet**, the two become a stack in the folder of that snippet.
- A snippet dragged **out of a stack** onto the surface stays in the stack: "leave the stack only when moved into another stack or a different folder".
- **One pile** of what is not placed, showing what waits in the folder chosen at the left, or all that waits where Snippets is chosen.
- A press on a folder at the left **lights what is in it** on the surface and makes the rest faint, with nothing moved.
- **Each card says the name of its folder.**

## Why the frames could not be understood, so that it is not built again

A frame made the place of a card say two things at once: where it lies, and which folder it is in. The code could not hold the two together:

- **A frame grew only to the right and down** (`laySurface`, `layFrame`). A card whose place was left of the frame or above its head was drawn outside it, and places kept from before the frames were read as they were.
- **Frames did not keep clear of each other.** One that grew to hold its cards grew over its neighbour, and its cards lay in the neighbour's window.
- **The pointer decided the folder, the outline the place** (`dropAt`): a card let go near an edge went into the folder under the pointer while most of it lay over another.

Each could be mended. The confusion would stay, because it is the frame's.

## The one rule

**Where a thing lies and where it is kept are two things.**

- *Where it lies* is its place on the surface. Only the writer changes it, and changing it changes nothing else.
- *Where it is kept* is the tree: the folder it is in, and the stack, if it is in one. It changes only when a thing is put **onto a stack**, **onto a card**, or **onto a folder's row** in the list at the left (and by *Stack*, *Take apart* and *Take out of the stack*).

A drop on the ground never changes the tree. That is the whole of it, and every case below follows from it.

## The surface, as it is to be

```
 list at the left          the one surface of Snippets
┌──────────────────┐  ┌──────────────────────────────────────────────────────┐
│ ▾ Snippets       │  │ ┌ New (12) ──┐   ┌──────────┐    ╔═ Chapter 3 (41) ═╗ │
│   ▸ Unsorted  40 │  │ │ A thought  │   │ A note   │    ║ 1 Title page    ▲║ │
│   ▾ Fraktur   57 │  │ │ Page 3     │   │ first    │    ║ 2 Page 1  ↗     █║ │
│       Chapter 3  │  │ │ …         ▼│   │ words…   │    ║ 3 Page 2        ▼║ │
│   ▸ Letters    9 │  │ └────────────┘   │ Fraktur  │    ║ Fraktur          ║ │
│                  │  │                  └──────────┘    ╚══════════════════╝ │
│                  │  │        ┌──────────────────────┐      ┌ ─ ─ ─ ─ ─ ┐    │
│                  │  │        │ Page 1               │        a letter        │
│                  │  │        │ [pic]                │      │ (faint)   │    │
│                  │  │        │ Fraktur › Chapter 3  │        Letters         │
│                  │  │        └──────────────────────┘      └ ─ ─ ─ ─ ─ ┘    │
└──────────────────┘  └──────────────────────────────────────────────────────┘
  Fraktur is chosen: what is kept in it is lit, the rest faint; New shows what waits in Fraktur.
  Page 1 lies on the surface and is still the second line of Chapter 3 (the line is marked).
```

### What lies on it

- **Everything that has a place lies there**, whatever it is kept in: a snippet or a stack loose in a folder, and a snippet or a stack that is a line of a stack. A thing with nothing under it is a card, a thing with something under it a stack, exactly as they are drawn today.
- **A folder is never drawn.** There are no frames, and no ground of a folder: one ground, one measure.
- **One place for each thing**: a snippet is never drawn twice as a card.

### A card that says where it is kept

- At its foot, one small line: **the name of its folder**, as the list at the left says it. Where the card lies out of a stack, the stack's name after it: *Fraktur › Chapter 3*. A stack on the ground says its folder the same way, in its head or at its foot.
- The line is given by whoever shows the surface (a project gives the stack's name alone: it has no folders), so that the surface knows nothing of folders.

### A stack, and a line of it that lies on the surface

- A stack shows **a line for everything it holds**, also for what lies on the surface: nothing leaves a stack by being looked at.
- A line whose snippet lies on the surface is **marked** (a small Lucide arrow at its end, the line a little fainter). The card and the line are one thing, chosen together, since what is chosen is chosen by its id.
- A line dragged **within the stack** changes the order, as today. Dragged **onto the ground**, the snippet lies there and stays in the stack; dragged again, its one card moves.
- **Back into the stack**: the card dropped onto its own stack goes to the line pointed at, and lies on the surface no more. Dropped onto the pile, it lies on the surface no more and is where it was in its stack.

### The pile

- One, the surface's own, **New** in Snippets as today. It holds what is **loose in a folder and has no place**: of the folder chosen at the left, or of every folder where Snippets is chosen, in the order of the tree. What is in a stack and has no place is only a line of its stack, never in the pile.
- It does not lie in a folder: its place is the surface's (`PILE`, as today), the top left corner until it is moved.
- **Spread out** places what it shows, in lines under what is placed.
- Dropping a card onto it takes the card's place away. A card of another folder than the one chosen then waits where it is not shown until its folder is chosen: that follows from the rule and is left so.

### What a drag does

As today, the surface shows which before it is let go, and the pointer itself decides.

| Over | Shown | Let go | Where it is kept |
| --- | --- | --- | --- |
| Ground | An outline where it will lie | It lies there | **Unchanged**: same folder, same stack |
| A stack | A line between two of its lines | It goes into the stack at that line, and lies on the surface no more | The stack, and so the stack's folder |
| A card | The card lit as a stack | A new stack of the two where the card lay, the card first | Where the card is kept: its folder, and inside its stack where it lies out of one (a stack in a stack, as the tree has them) |
| The pile | The pile lit | Its place is taken away | Unchanged |
| A folder's row in the list at the left | The row lit, as today | It is loose in that folder, out of any stack | That folder; **its place on the surface is kept** |

- Nothing between frames refuses a drop any more: there is ground everywhere.
- A stack is dropped on ground, into a stack or on a folder's row, not onto a card, as today.
- Several dragged together lie as they stood to each other; into a stack they go in the order the surface is read.
- Every drop is one step of undo.

### What else changes where a thing is kept

- ***Stack*** over the surface, and Ctrl+G, with two or more chosen: a new stack where the first of them (as the surface is read) lay, kept where that one is kept. The others leave what they were in.
- ***Take apart*** (Ctrl+Shift+G): what the stack held is kept where the stack was. What already lay on the surface stays where it lies; the rest lies in lines from where the stack lay, or waits in the pile where the stack had no place.
- ***Take out of the stack*** (asked below): in the menu of a card that lies out of a stack, and of a line. The snippet is loose in the stack's folder, where it lies or, with no place, waiting in the pile.

### Snippets' page and the list at the left

- **A press on a folder** chooses it (`pageView.box`, as the list keeps it today). On the surface what is kept in that folder is drawn as it is, everything else **faint**; the pile shows what waits in that folder. **Nothing moves, and the view is not moved**: Ctrl+0 shows all, as today. Faint things are pressed, dragged and dropped onto as any other.
- **A press on Snippets**: nothing faint, the pile shows all that waits.
- **A new snippet made on the surface**, files dropped on it, and elements dragged in from a project go into the folder chosen, or with none chosen into the folder that receives (the one with the tray in the list), and lie where they were made or let go.
- **A folder made** has nothing to place. **A folder deleted** does to what it holds what it does today.
- *Surface | List*, the one camera, a stack opened alone as Stack, Text or Diagram, a picture edited beside the surface, *Split the pages…* (the new stack beside the old, past whatever lies there): as they are.

### A project's surface

A project has no folders and never had frames. Its surface is of the element in view, and by the answer asked below it goes by the same rule: a line dragged out of a stack lies on the ground and stays under its element; what stands directly under the element in view and has no place waits in *Not placed*.

## What the plan asks

Two things are the plan-writer's and not the owner's. Each is written above as the plan-writer would have it.

1. **Taking one snippet out of its stack, to lie loose in the same folder.** By the owner's words a snippet leaves its stack only for another stack or a different folder, so there is no way to have it loose where it is but *Take apart*, which empties the whole stack. Proposed: ***Take out of the stack*** in the menu of such a card and of a line, and a drop on the row of its own folder at the left doing the same.
2. **A project's surface by the same rule.** A line dragged out of a stack onto the ground of a project stays under its element, where today it leaves it. Proposed: yes, one rule for every tree; a project has no rows of folders, so *Take out of the stack* is there how a line is taken out.

Three smaller things were chosen in writing this and are said to the owner with it, not asked: the stack's name after the folder's on a card that lies out of one; a card dropped onto a card that lies out of a stack making its new stack inside that stack; and a press on a folder not moving the view.

## What holds for every part

- Read `CLAUDE.md` and the code of what you change, and the plan of the day before, whose parts 1 to 3 this changes. Records to read: the one for the surface anew (0173), and 0144 and 0159 (Snippets as a tree, its folders in the list). The owner does not know the records by number: say in plain words what a decision was.
- **Built by one session, in the main tree**, each part committed and checked before the next.
- **Do not add what the plan does not ask for.** A thing you think is missing goes into your report as a question, never into the code.
- **Nothing written before has to be kept.** The places kept with each folder (its own `surface`) and the places and sizes of the frames are passed over and not converted: all of Snippets waits in *New* until it is placed again. Nothing that was written is lost, fails to open or is damaged by this.
- **Many of a thing** (`CLAUDE.md`): what lies on the ground is read from the places, not by going through the tree, so that a Snippets of thousands with a few placed costs what the few cost; faint is a class on what is drawn, and choosing a folder lays nothing out again; only what the view shows is drawn; nothing is measured; no `display: contents` on what there may be thousands of. `e2e/huge-shared.mjs` and `e2e/notebook-stack-long.mjs` must not be slower than they are.
- `surface/SurfaceView.svelte` is 935 lines and gets shorter by this: do not grow it.
- Words in `locales/en/` and `locales/nb/` together, few, no hints. Never *frame*, *box* or *basket*: a folder is a *folder* (*mappe*), a stack a *stack* (*bunke*).
- Each part carries its tests, and its script in `e2e/`, run and its screenshots looked at. The checks and their order are in `CLAUDE.md`.

## Part 1 — the rules: what lies where, and what a drop does

The code: `src/lib/surface/layout.ts`, `geometry.ts`, `dropping.ts`, `order.ts`; `src/lib/project/model/changing/surface.ts` with `model/surface.test.ts`.

1. **The places of a surface are one map**, kept with the element whose surface it is (`surface`, as today), holding the place of **anything that stands under it, at any depth**, and of the pile under `PILE`. `placeOnSurface` takes and keeps those, and forgets what no longer stands under the element. The maps of the folders are read no more.
2. **`laySurface` without frames.** The source says whether what stands directly under the element are folders (`folders`, in place of `frames`), and which of them the pile is of (one, or all). It gives:
   - for each place in the map whose element still stands under the one in view and is no folder: a card or a stack at that place, with what it is kept in (`folder`: the folder it is in at whatever depth, none in a project; `within`: the stack it is a line of, none where it is loose);
   - the pile: what is loose (directly under a folder; in a project directly under the element in view) and has no place, of the folder asked for or of all, in the order of the tree;
   - for a stack, its lines as today, each known to lie out or not.
   - `LaidFrame`, `frames`, `frameOf`, `inMeasureOf`, `keptInFrame`, `framesAsLaid`, `nextFramePlace`, the sizes of a frame, and the frame of a thing and of a pile: gone.
3. **`spreadPlaces`**: what the pile shows, in lines of `PER_LINE` under everything that is placed.
4. **`readOrder`**: what lies on the ground from the top down and from the left, each followed by what it holds that does not lie on the ground itself; then the pile. Each thing once.
5. **`hitAt`** (`geometry.ts`): the pile, a card or a stack, or the ground. The head of a frame and *nothing* are gone.
6. **What a drop does** (`dropping.ts`, `changing/surface.ts`), each one step of undo and tested without a page:
   - on ground: a place for each, **no change of the tree**, whatever they are kept in;
   - into a stack: under the stack at the line, their places taken away; into the stack it is already in, moved to that line and its place taken away;
   - onto a card: `gatherOnSurface` as it is, the new element where the card stands in the tree (under its folder, or under the stack it is a line of), at the card's place, which is the card's no more;
   - onto the pile: the place taken away, the tree unchanged;
   - *Take apart*: what already has a place keeps it; the rest in lines from the stack's place, or none;
   - *Take out of the stack* (if the owner says yes): moved to stand after its stack under what the stack stands under, its place kept;
   - `setFrames` and the frames of `spreadOutOnSurface`: gone.
7. `sourceOf` and `placedBoxes` (`order.ts`) by the one map; `placedBoxes` gives everything placed on a surface, which is what *Split the pages…* and a picture split in two keep clear of.

Verify: `layout.test.ts`, `geometry.test.ts` and `model/surface.test.ts` brought to the above, among them: a thing with a place whose folder is deleted is laid out no more; a line that lies out is both a card and a line; a drop on ground changes no parent for a thing of any folder or stack; the pile of one folder holds nothing of another. `pnpm check`, `pnpm test`.

## Part 2 — the surface drawn

The code: `src/lib/surface/SurfaceView.svelte`, `SurfaceCard.svelte`, `CardPieces.svelte`, `SurfaceStack.svelte`, `moving.svelte.ts`, `links.ts`; `SurfaceFrame.svelte` goes. Tried first in a project (`project/SideView.svelte`; `e2e/surface.mjs`).

1. **No frames**: `SurfaceFrame`, the moving and sizing of frames in `moving.svelte.ts`, and the props `frames`, `onframemenu`, `frameName`, `marked`, `shownFrame`, with `showFrame`. `showAll` and Ctrl+0 fit what lies on the ground and the pile.
2. **What the surface is given instead**, each named for what it does:
   - whether what stands under the element are folders, and the one the pile is of;
   - what a card says of where it is kept (a function of an id giving the line, or nothing);
   - what is faint (a function of an id).
3. **A card** with the line of where it is kept at its foot, on one line, cut where it is too long; the card's sizes are as they are, the line within them. **A stack** with the same line.
4. **A line that lies out** marked in its stack. A line dragged out onto ground follows the pointer as a card, as today; its line stays.
5. **Faint**: a class on a card or a stack, which changes how it looks and nothing of what it takes.
6. **The drag** as today, with the table above: ground everywhere, never refused.
7. **The ends of an association**: at the card where it lies on the ground; else at the nearest stack over it that does; else at the pile where it waits there and the pile shows it; else not drawn.
8. `onfiles` and `onnew` give the point alone: whoever shows the surface knows where new things are kept.
9. **In a project** (if the owner says yes to the second thing asked): a line dragged out stays under its element; the line of a card that lies out says its stack's name.

Verify: `SurfaceView.svelte.test.ts` brought to the above. `e2e/surface.mjs`, and added to it: a line dragged out of a stack is still counted in the stack's head and still one of its lines, marked; dropped back, the card is gone and the line is not marked; while one is dragged every other card and stack is where it was to the pixel, as the script holds today.

## Part 3 — Snippets' page and the list at the left

The code: `src/lib/notebook/NotebookView.svelte`, `page-view.svelte.ts`, `tree/snippets.svelte.ts`, `selected-menu.ts`, `between.ts`; `src/lib/home/SnippetsRows.svelte`; `src/lib/pictures/splitting.ts`, `split-pages.ts`.

1. **`SnippetTree` keeps places in the one map** of the top of the tree, for anything under it: what it does today with the surface of each box (`#unplaceFrom`, `unplace`, the placing of what is made and moved, a stack made and taken apart, a folder made *to the right of the last frame*) is brought to the rules of part 1, through the changes of `changing/surface.ts` where they are the same thing. A thing moved to another folder (`moveToBox`, a drop on a folder's row) **keeps its place**.
2. **The surface is given** the folder chosen (`pageView.box`) for the pile and for what is faint, and the line of where a thing is kept: the folder's name as `boxName` says it, and after it the stack's (`stackName`) where it is a line of one.
3. **A press on a folder or on Snippets** in the list chooses and no more: `pageView.bring`, `asked`, and what the page does with them go. What is chosen on the surface is kept, as today.
4. **A drop on a folder's row** (`dropOnFolder`): into that folder, loose, out of any stack; on the row of its own folder a snippet in a stack is taken out of it (if the owner says yes to the first thing asked).
5. ***Take out of the stack*** in the menu of what is selected (`selected-menu.ts`), where one snippet in a stack is (if the owner says yes).
6. **New things**: a snippet made on the surface, files dropped, elements of a project dropped (`between.ts`) go into the folder chosen, else the folder that receives, at the point.
7. The folder's menu, which the head of a frame gave, is the list's alone again (`pageView.folderMenu` and `giveFolderMenu` go if nothing else asks for them).
8. *Split the pages…* and a picture split in two place what they make by `placedBoxes` of the one ground.

Verify, scripts written to the new rules: `e2e/notebook-surface.mjs`, `notebook-stacks.mjs`, `notebook-boxes.mjs`, `snippets-folders.mjs`, and those that only pass over the surface run again (`snippets-stack-views.mjs`, `split-pages.mjs`, `split-image.mjs`, `snippet-image-edit.mjs`, `snippets-tree.mjs`, `notebook-import.mjs`, `notebook-stack-long.mjs`). Held to, each by what the tree says and not by what is drawn alone:

- a snippet dragged from *New* onto the ground is in the folder it was in;
- a snippet of one folder dropped onto a stack of another is in the stack and counted in that folder at the left;
- a snippet dropped onto a snippet of another folder: one new stack, in the folder of the snippet dropped on;
- a line dragged out of a stack is still in the stack; dropped on another folder's row it is loose in that folder and lies where it lay;
- a folder pressed: every card and stack where it was to the pixel, the view where it was, those of other folders faint, *New* holding only what waits in that folder;
- no element of the page is a frame.

## Part 4 — the guide, the record, the words, and what is no longer used

1. **The guide** (`docs/guide.md`, the part on Snippets' surface, which says frames throughout, and the line on notes imported *waiting in New in its frame*), in its own plain voice.
2. **A record** with the next free number (look in `docs/adr/` first), which replaces in part the record of the surface anew (the folders as frames, a folder pressed brought into view, a line dragged out lying loose), with its line in `docs/adr/README.md` and the line of the record it changes brought up to date. An addendum to the brief is not needed: the owner's words are there.
3. **The words**: those of frames taken out of `locales/en/` and `locales/nb/` and of the other languages where they stand; *Take out of the stack* / *Ta ut av bunken* if it is built. `e2e/languages.mjs`.
4. **The map** in `CLAUDE.md`: the rows of `surface/`, `notebook/` and `home/` say frames; bring them to what is there.
5. **What is no longer used** taken out, found by `pnpm check` and by grep, not left behind a switch.
6. The plan's head marked built, with the commits of its parts; the first paragraph of the plan of the day before says that this one changed its parts 1 to 3.
