# The Inbox and surfaces: what comes from outside is a document, and a surface is a thing of its own — the build plan

Asked for by the owner on 2026-12-10: read the section of that day in `docs/brief.md` named *a document and nothing on its page, the Inbox, and surfaces*, which holds their words and what was decided from them. This plan is the half of it that is about Snippets and the surface. The other half, `docs/plans/a-document-and-nothing-on-its-page.md`, is built first; this plan says *document* for what the code still calls a project.

**Being built**, on the owner's word of 2026-12-10, after the other half. Built: stage 1 (record 0185); of stage 2 the surfaces kept, exchanged, listed and shown; of stage 4 the Inbox as a folder, a document made of an element, and what arrives through the inbox made documents; of stage 5 the conversion and the form of the home raised. Being built by agents in worktrees of their own: the cards of stage 2, stage 3, the other ways in of stage 4, and Snippets taken out (stage 5). Remaining: stage 6.

| Stage | What |
| --- | --- |
| 1 | One rule for every drag between documents: it moves, and Ctrl copies; a whole document moved into another, asked first |
| 2 | Surfaces: made, named and listed above the Inbox; copies laid out as cards that expand, with the cards of what is under them inside; gathered, ordered and nested; saved as a document or copied into one |
| 3 | Many documents: a home of thousands measured, and what is slow mended |
| 4 | The Inbox: a folder with folders in it, one of which receives; everything taken in is a document; *Quick document*, *Glaukopis image grab* and the words of the plugin |
| 5 | Snippets converted into the Inbox, and Snippets taken out |
| 6 | The surface of an element taken out; the guide, the words, the scripts, the records, the map |

Each stage is committed and checked before the next. The order matters: the surfaces are there (2) before Snippets' own surface goes (5), and many documents are borne (3) before the conversion makes them (5).

## What the owner wants

**The Inbox.**

- **What comes from outside is a document**, and nothing else is special about it. The names *snippet* and *stack* go.
- **The Inbox is a folder**, with folders in it, and the writer chooses which of them receives what comes in.
- **No tags.** *Not looked at* and the starting texts go.
- **The tab *Snippets* of the document pane goes**, and with it *Put in as a quotation* and a thing dragged into a text becoming text there.
- **Where many documents are too much for the synchronization, the synchronization is looked at**: a writer may have many documents outside the Inbox too.
- **The app for a phone keeps its name for now.**
- **The window in which a thing is written by itself is *Quick document*, and the cut of a part of the screen *Glaukopis image grab*.** The plugin for Firefox says ***Send selection to Glaukopis*** and ***Capture image to Glaukopis***.

**Dragging.**

- **One rule for every drag**: it moves, and Ctrl copies. Onto a surface and off it, a drag copies.
- **A whole document is moved into another only after a warning, and never where it is shared**: then a message says why it cannot be done.

**Surfaces.**

- **A surface is no view of a document or an element.** It is a thing of its own, made and named, and there are several.
- **The surfaces stand in the list at the left as a third thing, above the Inbox**, tied to no document.
- **Any document and any element is spread out on a surface**, of any document, as cards, rearranged and moved about for an overview.
- **What is put on a surface is a copy.** Nothing changes where it came from, by anything done on the surface. The copy is not tied to its original: it neither changes nor goes with it, and no card says that its original changed.
- **Cards that expand.** A card of text scrolls, so that the whole text is read. It is not edited there. **An element with elements under it is a card a little wider and a good deal higher, which scrolls: the elements under it are cards inside it, under its own text, and those under them inside them, as deep as it goes.**
- **New elements are made of the others**, and things are moved into and out of one another. **No text is joined or divided.**
- **No associations between cards.**
- **An element on a surface is saved as a new document, or copied into a document at a place in its tree.**

**What was written before.**

- **Snippets is converted into the Inbox with as little lost as possible.** The tags are dropped. Neither the surface of Snippets nor the surface of any element is converted.

## The list at the left, as it is to be

```
┌──────────────────────────┐
│ ▾ Surfaces               │   made and named, each a row
│     The order of part two│
│     Letters to sort      │
│ ▾ Inbox                  │   a folder; one of its folders receives
│   ▸ From the phone    ⤓  │
│   ▸ Fraktur              │
│     A page of the web    │   a document as any other
│     A photograph         │
│ ▸ A folder               │   the documents and their folders, as today
│   A document             │
└──────────────────────────┘
```

## Stage 1: one rule for every drag

- Today a drag between two trees depends on where it begins (`src/lib/notebook/between.ts`): out of Snippets it moves, out of a project it copies, and Ctrl does the other. **Every drag that goes from one document to another moves what is dragged, and Ctrl held copies it**, as within a text and within a tree. *Move to* and *Copy to* in the menu are the same two things.
- A copy remembers where it came from, as today; a thing moved keeps what it remembered.
- A move from a document that is shared, or that is not open, is one step that undo takes back in both, as a move with Ctrl is today.
- **A whole document dragged into another**, onto its row or the row of one of its elements, is moved there as an element with all that stands under it, and is then no document of its own: it goes to the trash, from where it is brought back. **It is asked first**, each time, in a dialog that says what will happen, with *Move* and *Cancel*. With Ctrl it is copied, and nothing is asked.
- **A document that is shared is not moved into another.** A message says so and why: others write in it. It can be copied, with Ctrl.
- The guide wherever it says which of the two a drag does.

## Stage 2: surfaces

**What a surface is kept as.** A document of a project's shape, in a folder of its own beside the documents (`surfaces/<id>/`, kept as `projects/<id>/` is and as the tree of Snippets is today in `snippets/`): its top is the surface and has its name; what lies on it stands under the top; where each thing lies is the top's map of places and how large it is drawn is kept with the thing (`surface` and `card`, as `src/lib/surface/order.ts` reads them today). It is the same on the writer's computers, exchanged as a document is. **It is no document to the writer**: not among the documents, not searched, not shared, not kept as Org.

**In the list.**

- A row ***Surfaces***, first in the list, above the Inbox, unfolding into the surfaces by name. ***New surface*** in the list's menu and in the row's; a surface is renamed and deleted from its row, by the keys of the list too, and a deleted one is brought back as a deleted document is.
- A press on a surface shows it in the window, as a press on a document shows the document.

**Onto a surface.**

- **Dragged from the list at the left**: a document, an element of a document (open or not), several chosen together, a folder (each document in it). Dropped on the ground it lies where it was let go; dropped on something that lies there, it goes into it.
- **It is always a copy**, made through the form in which elements are carried between documents (`carryCarried` of `src/lib/project/elsewhere.ts`), with all that stands under it, and it remembers where it came from as every copy does. Ctrl changes nothing. Nothing is written into the document it came from.
- A picture is the same file in the library's store, not a second one.

**On a surface.**

- **What is seen is the surface's own tree.** A thing dragged out of another onto the ground is out of it; dropped on another it is in it; dropped on a card, a new element holds the two. Nothing lies in one place and is kept in another.
- ***Gather*** (Ctrl+G, and the menu) puts what is chosen under a new element, whose name is written at once. A name is changed by two presses on it or F2.
- **Ordered** by dragging within what holds them.
- **A card is collapsed or expanded**, by the arrow in its head. Collapsed it is of the size cards have today and shows its name and how its text begins, and of one with elements under it how many. A thing arrives collapsed.
- **Expanded, a card of text** is higher, shows the whole text, and scrolls. The text is read and selected, and not changed.
- **Expanded, a card with elements under it** is a little wider and a good deal higher, and scrolls: its name, its own text, and under that the elements it holds as cards inside it, in their order, each collapsed or expanded by itself, and showing those under it inside it the same way, as deep as it goes. The stack of today, a head with a line for each thing, is not drawn any more.
- **One card scrolls**: the one that lies on the surface. A card inside another is as high as what it shows. The wheel is the card's own only where the card is chosen, as a stack's is today, and moves the surface otherwise.
- **Only what is in view inside a card is drawn** (*Many of a thing* in `CLAUDE.md`): a card may hold a book, or the three hundred pages of a scan.
- **A card inside another is dragged as any**: onto the ground it is out of what held it; between two cards inside another, where a line shows, it stands there.
- A card is sized by its edges, as today, collapsed and expanded each with its own size. **A card that is a picture** is as high as its picture, as today.
- **Nothing is shown at the right of a surface**: the card is where a thing is read.
- **Not there**: writing or changing a text, *Join*, dividing (Alt+Enter), associations and their handle on a card, the pile of what has no place, *New*, a stack opened as Stack, Text or Diagram.
- ***Remove from surface*** by the right button takes the copy away, with what is under it. No key for it, as today.

**Off a surface.**

- ***Save as a document*** in the menu of a thing on the surface: a new document made of it, with all under it, where a new document is put; the copy stays on the surface.
- **Dragged onto the list at the left**: onto a document's row or an element's row it is copied there, last under it; onto a folder's row it is a new document in that folder. *Copy to…* in the menu chooses the document and the place in its tree, as *Copy to* does today.
- Nothing is ever moved off a surface.

**The code.** The view is `src/lib/surface/` (`SurfaceView.svelte` and what it is made of), which takes from whoever shows it what a drop does, its menu and its keys. The rule of record 0175, that where a thing lies and where it is kept are two things, is not the rule of a surface any more: `layout.ts` and `dropping.ts` are made simpler by it, once Snippets' page no longer uses them (stage 5).

## Stage 3: many documents

Before anything makes thousands of documents, a data folder of 5,000 small documents in one folder is made by a script, and a home of the same on a server (`crates/server/tests/synchronization.rs`). Measured, and mended where slow:

- the start of the program, and the list at the left with the folder unfolded (only the rows in view are drawn, as the rows of Snippets are today, `src/lib/home/rows-window.svelte.ts`);
- the search, and its index;
- a round of the synchronization in which nothing changed, and one in which one document did;
- the first round of a computer that has nothing, which fetches every document, one request at a time today (`crates/core/src/sync/engine.rs`).

What was measured, before and after, is said in the record. `e2e/huge-shared.mjs` is the script of this kind there is.

## Stage 4: the Inbox

- **A folder *Inbox*** (*Innboks*) among the folders of the list (`projects/folders.json`), always there, standing under *Surfaces* and above the others. It is not renamed, moved or deleted. In everything else it is a folder: it holds documents and folders, which are made, renamed, moved and deleted as any.
- **One folder receives**: the Inbox itself, or a folder in it. *Receive here* in the menu of the Inbox and of each folder in it; the one that receives is marked, as the folder of Snippets that receives is marked today. Which one it is follows the writer to their other computers.
- **A document in the Inbox is a document as any other**: opened, written in, typeset, shared, moved to any folder, deleted.
- **A document made of an element**: one operation, which makes a document whose top is the element, with all that stands under it, what it remembers of where it came from, when it was collected as the day the document was made, and what the document knows of its files. It is what the taking in uses, the conversion (stage 5), *Save as a document* (stage 2), and an element dragged onto a folder's row.
- **Everything that made a snippet or a stack makes a document in the folder that receives**:
  - what the plugin for Firefox hands over, and what a phone collected (`src/lib/notebook/inbox.ts`; the core's `notebook/inbox.rs` and `sync/collected.rs`, which do not change);
  - what is written in the window of its own (`src/lib/notebook/window/`), which is ***Quick document*** (*Hurtigdokument*): the entry of the system's menu that was *New snippet*, the window's own words, and its button, *To the Inbox*;
  - files added or dropped, and a paste outside any text (`taking.ts`, `from-file.ts`);
  - a part of the screen cut, which is ***Glaukopis image grab*** where it was *A part of the screen*; *The same part again* stays;
  - the pages of a PDF made pictures (`pdf-pages.svelte.ts`): one document, an element for each page;
  - the notes of other programs (`importing.ts`): a document for each note.
  A thing of several parts is one document with an element for each part. A file that is neither text nor picture goes to Files, as today.
- **A document's name** is the name the thing has; one that has none is named by its first words, as its row showed it.
- **Nothing is dropped into a text as text.** What a snippet dropped in a text did (`src/lib/notebook/out.ts`: its paragraphs or its picture put where it was dropped), *Put into the text* and *Put in as a quotation* go with the tab *Snippets*. A document or an element dragged over a text view is dropped among the elements, as any element is.
- **In the code** the inbox is already what waits to be taken in (the core's `notebook/inbox.rs`, the map `inbox` of the home). The folder of the list is another thing and gets a name of its own there.
- **The settings**: the section of Snippets is *Inbox*, with what a name begins with and the setting up of Firefox.
- **The plugin for Firefox** (`extension/firefox/_locales/`) says Glaukopis where it said Snippets, by two entries the owner worded and the others after them: *Send page to Glaukopis*, ***Send selection to Glaukopis***, *Send image to Glaukopis*, ***Capture image to Glaukopis*** (a part of the page marked and taken as a picture), *Capture the same part again*; its button *Send to Glaukopis*, its sign *Sent to Glaukopis*. Its name at Mozilla, *Glaukopis Snippets*, is left. A new version of it is signed by the owner (`packaging/firefox/README.md`).
- **The app for a phone is not changed.**

## Stage 5: Snippets converted, and taken out

**The conversion**, at the first start of the new version, asked first as the conversion of projects is (`src/lib/home/shaping.ts`, `ShapingFirst.svelte`), and after a round of the synchronization where the computer has others:

- each **folder** of Snippets is a folder in the Inbox, by its name and in its order; the one that receives still receives;
- each **snippet** is a document, and each **stack** a document with its things as elements under its top, in their order;
- with each go its name, its text, its pictures, what was read in them, where it came from and what is known of it, and when it was collected;
- **every document is the document of its element's own id**, and its elements keep theirs, so that two computers make the same documents; one that is already there is not made again;
- a computer that still has only the notebook of before makes the tree of it first, with the code there is (`src/lib/notebook/model/to-elements.ts`), and converts that.

**What is not carried**: the tags; whether a thing was looked at; the starting texts; associations between snippets; where things lay on the surface of Snippets; the history of Snippets, which is one history of the whole tree. The folder `snippets/` is left on disk as it was, and nothing is written into it again.

**Older versions are stopped.** The form of the home rises, so that a computer with an earlier version makes no more rounds and says that an update is needed (the rule there is, `State::Outdated`): otherwise it would go on taking what a phone collected into a Snippets that no other computer reads.

**Taken out**: the tab *Snippets* of the document pane (`SnippetsPanel.svelte`, `SnippetCard`), whose place the list at the left has, and the ways into a text (`out.ts`); the page of Snippets and what it alone uses (`NotebookView.svelte`, `SnippetList`, `SnippetEditor`, `SnippetImage`, `SnippetFacts`, the filter and the tags, the starting texts, `StackView` and `StackAs`, `PictureBeside`, `right.svelte.ts`, `page*.ts`, `tree/`), its rows in the list (`src/lib/home/SnippetsRows.svelte`, `SnippetsThingRow.svelte`, `snippets-rows.ts`), the route `notebook`, the drags of snippets (`dragged.ts`, `between.ts` beyond what stage 1 left), the words *snippet* and *stack* wherever the interface of a computer says them. A picture of a document in the Inbox is edited as a picture of any document is, in a side. The notebook's own model (`src/lib/notebook/model/`) stays only as far as the conversion reads it.

## Stage 6: the surface of an element, and the rest

- **The surface as a view of an element goes**: the fourth view (Ctrl+Shift+U, `project-surface`), and the places kept with elements of documents, which are left where they are and read by nothing.
- **The guide**: *Snippets* and *The surface* written anew as *The Inbox* and *Surfaces*; the list at the left; dragging.
- **The words** in English and Bokmål; `languages` finds English left in the Norwegian.
- **The scripts**: 55 of `e2e/` say snippet or stack. Those of what is gone are taken out, those of taking in are made to look for documents in the Inbox, and new ones cover a surface (made, filled from the list, gathered, saved as a document, copied into a document) and the conversion.
- **The records**, one for the Inbox and one for surfaces, the index saying what they supersede; and the map in `CLAUDE.md`.

## What could be lost

Said to the owner on 2026-12-10, who accepted it: the tags, *Not looked at*, the starting texts, the associations between snippets, the places on the surface of Snippets and on the surfaces of elements, and the history of Snippets. Every text, picture and source is carried.

## Chosen in writing the plan

The owner can say otherwise of each before it is built.

1. **On a surface, what is seen is the surface's own tree**: a thing dragged out of another is out of it. The rule that a thing lies in one place and is kept in another was made when the surface showed Snippets itself; on a surface of copies there is nothing else to keep.
2. **A folder dragged onto a surface** lays out a copy of each document in it, as a folder of Snippets does today.
3. **A document made of a thing without a name** is named by its first words.
4. **A copy on a surface remembers where it came from**, as every copy does, and shows it under *Where it came from…*. It is not tied to it.
5. **A card is collapsed until it is expanded, and one card scrolls**, the one that lies on the surface. The owner said cards that expand vertically, with the cards of what is under them inside; that a thing arrives collapsed, and that a card inside another does not scroll by itself, is the assistant's reading.
6. **The plugin's other entries are worded after the two the owner gave**, and its name at Mozilla is left as the app's is.
7. **A whole document moved into another goes to the trash**, so that the move can be taken back after the warning too.

## Checking

As `CLAUDE.md` has it: for each stage the interface's checks and tests, the core's where the Rust changed (stages 3 to 5), and the scripts of the part touched. Stage 5 is tried on a copy of a data folder that has Snippets, never on the owner's own; a trial on a copy of the owner's real Snippets is asked for first.
