# 0188 — Surfaces: a thing of their own, on which copies are laid out

Date: 2026-12-10. Status: asked for by the owner on 2026-12-10 (their words are in the brief, *a document and nothing on its page, the Inbox, and surfaces*); stages 2 and 6 of `docs/plans/the-inbox-and-surfaces.md`. Supersedes 0143, 0147 in what it says of the surface, 0173, 0175 and 0176 (the surface as a view of an element and of Snippets; where a thing lies and where it is kept as two things; stacks, the pile, associations).

## The owner's words

> The surface will no longer be a view of a document or element. We will keep it as a separate view where you can spread out any document or element, rearrange them, move them around to get an overview of them. You can move or copy sub-elements into or out of documents or elements into each other. I am not yet sure how it all should be displayed, but I think we should keep the card metaphor. But a text card should be scrollable, so the whole text can be viewed, but not edited. But you can make new elements built from the others. But nothing happens to the projects or elements while they are moved around on the surface. What you can do, is to save an element on the surface as a new document, or copy it into an existing document, at some place in its tree.

Asked whether there is one surface or several, and whether what lies on one is tied to its original:

> Good idea, a surface is a thing you create and name, and you can have several. One question is whether the elements placed on it are linked to their originals and change or are deleted with them. I think not. […] I think not. […] No dividing or joining text, I think.

Where the surfaces stand, and what a drag onto one does:

> The surfaces are not conneted to specific documents. They should be able to carry elements from any document. I suggest a third category folder in the pane above the inbox. […] Copy (putting things on the surface never changes anything where the things come from).

And how an element with elements under it is drawn:

> Let us make vertically expandable cards, so an element with elements becomes a bit wider and quite a bit higher (and scrollable), and its sub-elements are shown as cards inside under its own content. This goes for their sub-elements as well.

> No association, and no conversion of surfaces.

## Why

The surface was a fourth view of an element, and the page of Snippets: it showed the tree itself, so that every move on it was a change of a document, and it needed a rule of its own to tell where a thing lay from where it was kept. What the owner wants of a surface is an overview that costs nothing: things laid out, turned about and built into new things, with the documents untouched.

## What was decided

**A surface is a thing of its own, made and named, and there are several.**

- **Kept** as a document of a project's shape in `surfaces/<id>/` of the data folder, by the code that keeps a project: its top is the surface and has its name, what lies on it stands under the top, where each thing lies is the top's map of places (`surface`) and how large it is drawn is kept with the thing (`card`, and `expanded` for whether it is expanded and its size then). It is the same on the writer's computers, exchanged as a document is; one deleted on one computer is deleted on the others. **It is no document to the writer**: not among the documents, not searched, not shared, not kept as Org, in no menu of documents. The app for a phone has none.
- **In the list at the left** the surfaces stand first, above the Inbox, under a row *Surfaces* by name. *New surface* in the list's menu and the row's; a surface is renamed and deleted from its row and by the keys of the list, and a deleted one is brought back as a deleted document is. A press shows it, by the route `surface`.
- **What is put on a surface is a copy**, with all that stands under it, whatever key is held: a document, an element of a document open or not, a folder (a copy of each document in it), dragged from the list onto the surface or onto its row. Nothing is written into the document it came from. A copy remembers where it came from as every copy does, and is not tied to it: it neither changes nor goes with it, and no card says that its original changed.
- **Cards that expand.** A card arrives collapsed: its name, how its text begins or its picture, and of one with elements under it how many. Expanded, a card of text is higher, shows the whole text and scrolls; the text is read and marked, and not changed. Expanded, a card with elements under it is a little wider and a good deal higher and scrolls: its name, its own text, and under that the elements it holds as cards inside it, each collapsed or expanded by itself, as deep as it goes. One card scrolls, the one on the surface; the wheel is its own only where it is chosen. Only what is in view inside a card is drawn.
- **What is seen is the surface's own tree.** A card dragged onto the ground is out of what held it; between two cards inside another, where a line shows, it stands there; onto a card that holds elements it goes into it; onto a card that holds nothing, a new element holds the two. *Gather* (Ctrl+G) puts what is chosen under a new element, named at once. Nothing lies in one place and is kept in another.
- **Not there**: writing or changing a text, joining and dividing, associations, the pile of what has no place, *New*, a stack opened as Stack, Text or Diagram, anything shown at the right.
- **Off a surface**: *Save as a document*, *Copy to* a place in the tree of a document, and a card dragged onto the list (copied into a document or an element by its row; a new document in a folder by its row). The copy stays: nothing is ever moved off a surface.
- **The surface as a view of an element goes** (the fourth view, Ctrl+Shift+U), and with the page of Snippets its surface. The places kept with elements of documents are left where they are and read by nothing. Neither is converted.

## How it is built

The core: `surfaces.rs` (a store of projects in a folder of its own, which tells `Area::Surfaces`), `sync/surfaces.rs` (the maps `surfaces` and `surfaces-gone` of the home), the engine's round of the projects made twice, by a `Shelf`. The shell: `commands/surfaces.rs`, a computer's alone. The interface: `src/lib/surfaces/` (the map in `CLAUDE.md` names its files), `home/SurfacesRows.svelte`. The form of the home was not raised for the surfaces: an older version reads neither map.

## Measured

A card of a thousand elements: copied onto the surface in 1.4 s; expanded in 65 ms, with eleven or twelve of its cards drawn; a step of scrolling with its two frames 33 ms (32 ms with nothing done), 64 ms at the most; a card dragged in it at 9 ms a frame, 24 ms at the most (`e2e/surface-cards.mjs`, on the first computer, 2026-12-10).

## Choices made in building this, not confirmed by the owner

1. **The row *Surfaces* is folded at the start**, unless *Unfolded at start* is ticked in its menu, as folders and the favourites are; the setting follows the writer.
2. **Deleted surfaces are reached from the menu of the row *Surfaces***, in the dialog of the deleted, and not among the deleted documents.
3. **Making, renaming and deleting a surface are undone as the list's changes are**; delete asks first; Alt+Enter on a row of the surfaces makes a new one.
4. **A surface written on two computers apart is brought together and nobody is told**; there is no review of a surface.
5. **Dropped on a card**: into it where it holds elements; a new element of the two, named at once, where it holds nothing; inside an expanded card only at the lines between cards, and into a collapsed card that holds elements.
6. **Sizes**: a card of text expands in height only, to its text up to 420; a card with elements is 80 wider and up to 560 high; sized by an edge, a card has exactly that size, collapsed and expanded each its own.
7. **No arrow** on a picture, nor on a card with neither text nor elements.
8. **A thing dropped on the ground lies over the others**, and an expanded card over the collapsed.
9. **What has no place lies in lines under all that has**; there is no pile.
10. **A collapsed card is dragged by all of it, an expanded one by its head**, so that its text can be marked.
11. **Enter expands and collapses; Alt with the arrows orders a card inside another; no key removes.**
12. ***Copy to* lists the documents** and then asks the place in the one chosen; with thousands of documents that list is long.
13. **How far a surface is zoomed and where it is looked at** is kept while the window is open, not on the disk.
14. **A folder dragged onto a surface** lays out a copy of each document in it, and of those in the folders under it.

## What was found and is not mended

- **A picture used only on a surface is not told to the library**: Files says where a file is used from what each document said when it was last saved, and knows no surface. A file removed there is not said to be shown on a surface; the file itself stays in the store, and a card still shows it.
- **A document never opened is begun the first time it is read**, also where it is only read to be copied onto a surface: its top is made then, which is a write, though nothing of the copy.

## Checks

`src/lib/surfaces/*.test.ts` (89 tests: the layout of the ground and of the inside of a card, what a drag will do, the changes, what is taken onto a surface and what leaves it, the page), `home/SurfacesRows.svelte.test.ts`, `home/surfaces-rows.test.ts`; the core's `crates/server/tests/synchronized_surfaces.rs` (made, named and filled on one computer and there on the other; deleted and brought back on both; written apart; the app that collects takes nothing); `e2e/surfaces-list.mjs` (47 checks), `e2e/surface-cards.mjs` (34 checks, with the documents the copies came from byte for byte the same on disk afterwards).
