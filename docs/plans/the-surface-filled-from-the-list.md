# The surface filled from the list: every snippet and stack in the list at the left, and what is chosen shown at the right — the build plan

Asked for by the owner on 2026-12-02, in the evening: read the section of that day in `docs/brief.md` named *the surface filled from the list*, which holds their words and what was decided from them. The surface without frames was built that morning (`docs/plans/the-surface-without-frames.md`, record 0175), and the owner could put nothing on it: what had no place waited in a list on the surface called *New*, the view was zoomed in elsewhere, and *New* read as the button that makes a snippet. The list at the left showed folders and loose stacks only, and nothing in it could be dragged. So: **New goes, everything is reached in the list at the left and dragged from there, and what is chosen is shown at the right of the surface.**

The rule of record 0175 stands: where a thing lies and where it is kept are two things. One line of its table changes (a drop on a folder's row, below).

To be built by one session, in the main tree, each part committed and checked before the next.

**Built on 2026-12-02** (record 0176), by one session in the main tree, each part committed and checked before the next. Measured first, as *Many of a thing* asks: a folder of 5,000 loose snippets took 854 ms to unfold and a stack of 1,000 took 221 ms, so only the rows in view under Snippets are drawn and the keys take its rows from what is known; then 26 ms and 18 ms. What was chosen in building it is in the record.

| Part | What |
| --- | --- |
| 1 | The list at the left: snippets and stacks under the folders, marked, pressed and dragged |
| 2 | The right of the page: the snippet or the stack chosen, a stack as Stack, Text or Diagram |
| 3 | The surface: no New, *Remove from surface*, *Spread out on the surface*, a drop in the list puts away, elements of a project |
| 4 | *New snippet* in the list's menu; the guide, the record, the words, the scripts, the map; what is no longer used taken out |

The order matters: New is taken away (part 3) only when the list can fill the surface (part 1).

## What the owner wants

- **New is not on the surface.** Nothing waits on it; what has no place is simply not there.
- **Every snippet is reached from the folders and stacks in the list at the left**, and from there **put on the surface wherever the writer likes**, rearranged, and made into new stacks.
- **A row in the list says that its snippet or stack lies on the surface.**
- ***New snippet*** is in the list's menu, under *New project* and *New folder*. A new snippet is not put on the surface.
- **Dragging**, and by the right button on a folder or a stack in the list, ***Spread out on the surface***.
- ***Remove from surface*** by the right button on the surface. **No key for it.**
- **Dragged back into any folder or stack in the list, a thing is moved to that place and lies on the surface no more.**
- **A stack or a snippet chosen on the surface is shown at the right**, a stack as Stack, Text or Diagram, with the surface still in the middle.
- **Elements of a project can be dragged onto Snippets' surface**: copied into Snippets, as when they are dropped on Snippets' row.
- **A whole project can be dragged onto it too, and is only ever copied.**

## The page, as it is to be

```
 list at the left             the one surface of Snippets          what is chosen
┌─────────────────────┐  ┌────────────────────────────────────┐  ┌───────────────────┐
│ ▾ Snippets          │  │   ┌──────────┐   ╔═ Chapter 3 ═══╗ │  │ Chapter 3  41   × │
│   ▸ Unsorted     40 │  │   │ A note   │   ║ 1 Title page ▲║ │  │ Stack│Text│Diagram│
│   ▾ Fraktur      57 │  │   │ first    │   ║ 2 Page 1  ↗  █║ │  │ Fraktur           │
│     ▾ Chapter 3   ↗ │  │   │ words…   │   ║ 3 Page 2     ▼║ │  │───────────────────│
│         Title page  │  │   │ Fraktur  │   ║ Fraktur       ║ │  │ # Title page      │
│         Page 1    ↗ │  │   └──────────┘   ╚═══════════════╝ │  │ …                 │
│         Page 2      │  │       ┌──────────────────────┐     │  │ # Page 1          │
│       A thought     │  │       │ Page 1               │     │  │ …                 │
│       A note      ↗ │  │       │ Fraktur › Chapter 3  │     │  │                   │
│   ▸ Letters       9 │  │       └──────────────────────┘     │  │                   │
│ ▾ A project         │  │                                    │  │                   │
│     An element      │  │                                    │  │                   │
└─────────────────────┘  └────────────────────────────────────┘  └───────────────────┘
  ↗ marks what lies on the surface. Chapter 3 is chosen on the surface and shown at the right as text.
```

## The list at the left

- **A folder unfolds** to its loose stacks, by name as today, and after them its loose snippets, in the order Snippets' own list has them (`pageView.sortBy`, `descending`). **A stack unfolds** to what it holds, in the stack's own order, stacks in it unfolding the same way.
- **Folded until unfolded by hand**, folders and stacks both, kept on this computer as the folding is today. (Today a folder with stacks is unfolded unless folded; with snippets under it that would draw everything at the start.)
- **A snippet's row**: its small picture or nothing, and its name or first words, as a line of a stack on the surface shows it (`lineOf` in `SurfaceStack.svelte`: one place for what a line shows, shared).
- **The mark**: Lucide's *arrow-up-right* at the end of the row of a snippet or a stack that itself has a place on the surface, as the marked lines of a stack have it.
- **A press on a snippet's row** shows the page of Snippets where it is not shown, chooses the snippet and shows it at the right. **On a stack's row**, the same for the stack. Neither changes the folder chosen, moves the surface's view, or replaces the middle. A press on a folder or on Snippets: as today.
- **A snippet's or a stack's row is dragged** as the one drag of snippets (`snippetsDragged`), one row at a time, a stack with all it holds. The surface takes it already (`dragged`).
- **What the rows take**: a folder's row and a stack's row take what they take today. **What is dropped on either lies on the surface no more** (this replaces *its place on the surface is kept* in the table of record 0175), wherever it was dragged from: the surface, the list itself, the page's list, a stack shown at the right. On the row of its own folder a thing in a stack is taken out of it, as today, and its place taken away. A snippet's row takes nothing.
- **By the right button**: a folder's menu gets *Spread out on the surface*; a stack's row gets a menu with that alone. A snippet's row has no menu.
- **The keys of the list** go about these rows as about any (they are rows of the list: `data-row`, their parent, whether they hold and are unfolded): the arrows, folding, Enter as a press. Renaming, deleting and moving by keys do nothing on them, as on a stack's row today.

## The right of the page

- **It shows what is chosen: a snippet, or a stack**, with Snippets shown as its surface and as a list alike. A stack opened alone in the middle (`pageView.stack` taking the middle, `stackWide`) is no more.
- **On the surface**: a press on a card, or on a line of a stack, shows that snippet; a press on a stack shows the stack. It is shown when the pointer is let go without having dragged, never while a drag goes on. With several chosen, or the ground pressed, what is shown stays. The × closes it; the next thing chosen opens it again.
- **Two presses or Enter** on a card go to the snippet's text, as today; on a stack they show it at the right and go there.
- **A stack at the right**: its name, changed in place, how many it holds, the switch *Stack | Text | Diagram* (kept, `stackAs`), its menu, the ×; under them the stacks it lies in, each pressed to show it, and its folder's name. As Stack, its lines as today (`StackView` with `SnippetList`), dragged within it and out of it onto the surface or the list; Enter or two presses on a line show that snippet at the right with the stack's name over it as the way back; a stack in it shows that stack. As Text and as Diagram, what `StackAs` gives today, in the width there is; a stack entered is shown.
- **One width**, kept as the snippet's is (`notebookView.note`), with a higher upper limit so that a diagram has room.
- **Nothing on the surface moves under the pointer** when the right opens, closes or is made wider: the surface keeps its left edge, not its middle.

## The surface of Snippets

- **No New**: nothing is laid out for what has no place. Whoever shows a surface says whether what is not placed waits on it; Snippets says no. A project's surface is as it is (*Not placed* stays there; *What is not built*).
- **A drag from the list** lies where it is let go, by the table of record 0175 as it stands: on the ground it stays where it is kept; onto a stack it goes in; onto a card the two become a stack.
- ***Remove from surface***, in the menu of what is chosen and lies on the surface: its place is taken away, where it is kept is unchanged, nothing is deleted. One step of undo. The Delete key is not this: it does what it does today.
- ***Spread out on the surface***, from the list: what the folder or the stack holds directly and has no place gets a place, in lines under everything that is placed (`spreadPlaces`, given what to place in place of the pile). A folder's loose stacks lie as stacks; what a stack holds lies out of it, its lines marked. One step of undo. Snippets is then shown as its surface, the view holds what was spread, and it is chosen.
- **A surface never opens onto empty ground**: when it is shown and something lies on it but nothing of that is in the view, it shows all. Only as it is shown, never while the writer moves about.
- **Where nothing lies on it**, one line in the middle, given by the page (below, *the words*).
- **Elements of a project** dropped on it are copied into the folder chosen, else the one that receives, and lie on the ground where they were let go, whatever was under the pointer; with Ctrl they are moved (`elementsIntoSnippets`, as a drop on Snippets' row). To be dragged at all, **the rows of a project's elements in the list at the left are made draggable**, of a project that is open and of one that is not (`openElsewhere` gives the project of either). What takes elements in Snippets today, a folder's row and Snippets' row, takes these too.
- **A project** dragged by its row in the list (it is dragged already, among the folders of projects) and dropped on the surface is **copied, never moved, whatever key is held**: one new stack with the project's name, holding copies of all that stands at the top of the project, in its order, each remembering the project as copied elements do; in the folder chosen, else the one that receives; on the ground where it was let go. The project is unchanged and need not be open (`openElsewhere`). A project that holds nothing is not taken. Only the surface takes a project: the rows of the list take one as they do today.
- *New snippet here* on the ground, files dropped, *Stack*, *Take apart*, *Take out of the stack*, *Move to…* (which keeps the place): as they are.

## New snippet

- In the menu of the + at the head of the list (`actions.newMenu`), after *New folder*: ***New snippet***, with its key (`notebook-new`), and ***New snippet from a starting text*** as a submenu of what the chevron's menu holds today.
- It shows the page of Snippets where it is not shown, makes the snippet in the folder chosen, else the first (as today), and shows it at the right to be written. It has no place on the surface.
- The + and its chevron over the page go. *Add files* and *Import snippets…* stay there, and the buttons of an empty Snippets stay.

## What is not built

Each was spoken of, and none is to be built here.

- **A surface of a stack's own.** A stack is shown as Stack, Text or Diagram.
- **An element of a project lying live on Snippets' surface.** It is a copy.
- **Several rows chosen in the list.**
- **A project's surface** is not changed: *Not placed* stays, and the rows of its elements are dragged only into Snippets.
- **Order changed by dragging in the list**, and a menu for a snippet's row.

## What the plan-writer chose

Said to the owner with the plan, not asked:

- Folders and stacks in the list are folded until unfolded by hand.
- Loose snippets under a folder stand after its stacks, in the order of Snippets' own list.
- What is shown at the right changes when the pointer is let go, and stays with several chosen or the ground pressed.
- *Spread out on the surface* moves the view to what was spread.
- A surface that would open onto empty ground shows all.
- *New snippet from a starting text* goes with *New snippet* into the list's menu, and *New snippet here* stays in the ground's menu.
- An element of a project dropped on the surface always lies on the ground, never into a stack under the pointer.
- A project copied onto the surface is one stack with the project's name.
- The line of an empty surface.

## What holds for every part

- Read `CLAUDE.md` and the code of what you change, the plan of the morning (`the-surface-without-frames.md`) and records 0175, 0159 (Snippets' folders in the list), 0146 (between the trees) and 0173 (a stack opened three ways). The owner does not know the records by number: say in plain words what a decision was.
- **Do not add what the plan does not ask for.** A thing you think is missing goes into your report as a question, never into the code.
- **Nothing written before has to be kept.** The place kept for the pile and the folding kept of the list are passed over. Nothing that was written is lost, fails to open or is damaged by this; say so in the record if you find otherwise.
- **Many of a thing** (`CLAUDE.md`). The rows of the list are drawn plainly today (`{#each}` in `SnippetsRows.svelte`) and the keys read them from the page (`ProjectList.svelte`, `[data-row]`). Measure first, in the running application: a folder of 5,000 loose snippets unfolded, and a stack of 1,000 unfolded. Where unfolding, scrolling or a press is slower than the list is today with the same folder folded by more than the eye forgives (say 150 ms), draw only the rows in view, and give the keys their rows from what is known and not from the page. The mark is read from the one map of places, never by going through the tree for each row. `e2e/huge-shared.mjs` and `e2e/notebook-stack-long.mjs` must not be slower than they are.
- `notebook/NotebookView.svelte` (1,284 lines), `home/SnippetsRows.svelte` (771) and `surface/SurfaceView.svelte` (923) are large: split along their seams rather than add to them. The rows of snippets and stacks may well be a component of their own beside `SnippetsRows.svelte`.
- **Names** for what a thing is or does: whoever shows a surface says *whether what is not placed waits on it*, not that it is Snippets.
- **The words**, in `locales/en/` and `locales/nb/` together, few: *New snippet* (there is one), *Remove from surface* / *Fjern fra flaten*, *Spread out on the surface* / *Spre utover flaten*, the mark's name for a screen reader (*On the surface* / *På flaten*), and the line of an empty surface (*Drag snippets and stacks here from the list.* / *Dra snutter og bunker hit fra listen.*). `notebook-pile` goes. Never *row*, *pane*, *frame* or *box* in what the writer reads. `e2e/languages.mjs` after.
- A setting added or changed is in one of the core's two lists (`sync/settings.test.ts`); these stay on the computer, as `notebookView` and `snippetsList` do.
- Each part carries its tests, and its script in `e2e/`, run and its screenshots looked at. The checks and their order are in `CLAUDE.md`.

## Part 1 — the list at the left

The code: `src/lib/home/snippets-rows.ts` with its test, `SnippetsRows.svelte` with `SnippetsRows.svelte.test.ts`, `ProjectList.svelte` (the rows the keys read), `list-keys.ts`; `src/lib/notebook/dragged.ts`, `page.svelte.ts`, `page-view.svelte.ts`, `tree/snippets.svelte.ts`; `src/lib/state/settings.svelte.ts` (`snippetsList`).

1. `snippetsRows` gives, under a folder that is unfolded, its loose stacks and then its loose snippets, and under a stack that is unfolded what it holds, to any depth, each row with its depth and whether its thing lies on the surface (given the map of places). Pure, tested: the order, the depth, a stack in a stack, the mark, nothing under what is folded.
2. Folding of folders and stacks kept as what was unfolded by hand.
3. The rows drawn: a snippet's as a line of a stack shows one; the mark; pressed, they choose and show (`pageView`, and what part 2 reads); dragged, they are `snippetsDragged`.
4. A drop on a folder's row or a stack's row takes the place of what was dropped away, in the same step of undo as the move (`moveToBox`, `putInStack`; `unplaceEverywhere`).
5. The keys go about the new rows.
6. The measuring of *Many of a thing* above, and what follows from it.

Verify: the tests above; `e2e/notebook-surface.mjs` begun anew with: a folder unfolded shows its snippets; a row dragged onto the surface lies there, is still in its folder and is marked in the list; a card dragged onto a folder's row is in that folder and lies on the surface no more. Until part 3 New is still there, and the script says nothing of it.

## Part 2 — the right of the page

The code: `src/lib/notebook/NotebookView.svelte`, `StackView.svelte`, `StackAs.svelte`, `page-view.svelte.ts`, `selected-menu.ts`; `src/lib/surface/SurfaceView.svelte` (what it tells of what is chosen, and its view kept still by its left edge); `src/lib/ui/pan-zoom.svelte.ts`.

1. What the right shows: the snippet chosen or the stack chosen, in both ways the page is shown; `pageView.stack` is the stack shown there.
2. `StackView` moved to the right: its head as above, its three ways, the way back from a snippet shown out of it.
3. The surface tells what was chosen when the pointer is let go without a drag; the page shows it.
4. The middle is the surface or the list always; what opened a stack alone (`openStack` and what calls it, the list's, the surface's `onenter`, the menu's *Open*) shows it at the right.
5. The width and its limit; the surface's left edge kept.

Verify: `e2e/notebook-stacks.mjs` brought to it: a stack pressed on the surface is shown at the right and the surface is still there; as Text and as Diagram; a line opened and the way back; a card's place on the screen is the same to the pixel before and after the right opens; a press and drag of a card opens nothing until it is let go.

## Part 3 — the surface

The code: `src/lib/surface/layout.ts`, `order.ts`, `SurfaceView.svelte`, `SurfaceStack.svelte`, `dropping.ts`, `geometry.ts`, `moving.svelte.ts`; `src/lib/project/model/changing/surface.ts` with `model/surface.test.ts`; `src/lib/notebook/NotebookView.svelte`, `between.ts`; `src/lib/home/ProjectList.svelte` (the rows of elements dragged), `SnippetsRows.svelte` (the menus).

1. A surface is told whether what is not placed waits on it. Told no: no pile is laid out, nothing is hit as one, and `spreadOutOnSurface` takes what to spread.
2. *Remove from surface* in the menu on Snippets' surface.
3. *Spread out on the surface* in the menus of the list, with the view moved and what was spread chosen.
4. Shown with nothing of what lies on it in view, the surface shows all.
5. The line of an empty surface, given by whoever shows it.
6. The rows of a project's elements dragged; taken by Snippets' surface at the point, and by the rows that take elements today.
7. A project's row dropped on the surface: copied as one stack, at the point (`between.ts`, beside `elementsIntoSnippets`; tested there without a page: the stack's name, what it holds and in which order, the project unchanged, and no move with Ctrl).

Verify: `layout.test.ts`, `model/surface.test.ts`, `SurfaceView.svelte.test.ts`; `e2e/notebook-surface.mjs` finished: nothing called New anywhere; *Remove from surface* takes a card off and deletes nothing; *Spread out on the surface* on a folder and on a stack, each seen in the view after; a surface left zoomed in on empty ground shows all when Snippets is shown again; an element of a project dragged from the list lies on the surface as a copy, the project unchanged, and with Ctrl is moved; a project dragged from the list lies on the surface as one stack with its name, holding what the project holds, the project unchanged, with Ctrl held too. `e2e/surface.mjs` unchanged and passing: a project's surface is as it was. The scripts that used New brought to the list: `notebook-stacks`, `notebook-import`, `notebook-stack-long`, `snippet-image-edit`, `split-image`, `split-pages`.

## Part 4 — New snippet, and the rest

1. *New snippet* and *New snippet from a starting text* in the list's menu; the + over the page and its chevron gone. The page is told to make one where it was not shown (as the review is asked to open, `review/asked.svelte.ts`).
2. `docs/guide.md`: *Snippets*, *The surface* under it, *Stacks*, in the guide's own voice: how a thing is put on the surface, taken off it, and where a stack is read.
3. A record (the next number), saying what of 0175, 0173 and 0159 it replaces, with the index `docs/adr/README.md`; the map in `CLAUDE.md` brought to it (`home/`, `notebook/`, `surface/`); this plan and the morning's say what was built.
4. What is no longer used taken out: the pile in Snippets and its words, a stack opened alone in the middle, `stackWide`.
5. `e2e/languages.mjs`, and every script named in parts 1 to 3 once more after the last change.

The report to the owner says, in plain words: what was built, what was chosen in building it, what was measured of the list with thousands of rows, and every question that came up.
