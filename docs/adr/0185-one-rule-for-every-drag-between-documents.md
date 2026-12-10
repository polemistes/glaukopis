# 0185 — One rule for every drag between documents

Date: 2026-12-10. Status: asked for by the owner on 2026-12-10 (their words are in the brief, *a document and nothing on its page, the Inbox, and surfaces*); stage 1 of `docs/plans/the-inbox-and-surfaces.md`. Changes 0146 (from Snippets a drag moved, from a project it copied, and Ctrl did the other), in part.

## The owner's words

Asked what a drag out of the Inbox does:

> A move by default. Holding ctrl would copy it, as with other dragging I presume?

asked whether every drag should follow one rule:

> One rule.

and of a whole document dragged into another:

> Not for shared documents. Give the user a message about why it cannot be done. Also for non-shared documents, the user should get a warning when doing this, I think.

## Why

What a drag between two trees did depended on where it began: out of Snippets it moved, out of a project it copied, and Ctrl did the other of the two. Within a text and within a tree a drag moves and Ctrl copies. With Snippets becoming documents in a folder, the difference would have had no reason left.

## What was decided

**Everything dragged from one document to another is moved, and with Ctrl held it is copied.** So between two documents side by side, onto the rows of the list at the left, and between Snippets and a document while Snippets is there. *Move to* and *Copy to* in the menu are the same two things, as they were.

- **A copy remembers the document it was copied from**, as before. **What is moved keeps what it remembered, and no more**: it says of no document that it was copied from it.
- **The rows of the list take what is dragged.** The row of a document took elements dragged out of another document's views; it now takes another document whole, and elements dragged by their rows in the list, of a document open or not. **The row of an element takes the same**, and what is dropped there goes under that element. What is dropped goes to the end of what stands under the row.
- **A whole document moved into another** becomes one element there, named as the document was, with the document's own text as its text, its sources, and all that stood in the document under it. It is then no document of its own, and goes to the trash, from which it is brought back. **It is asked first, each time**, in a dialog that says what will happen, with *Move* and *Cancel*. With Ctrl it is copied, and nothing is asked.
- **A shared document is not moved into another**: others write in it. A message says so, and that it can be copied with Ctrl.
- **Each is one change of the list**, which Ctrl+Z in the list takes back: what was made is taken away, and a document that went to the trash is brought back. A move of elements between two documents is one step in both, as it was.
- **What a document knows of the files its texts show goes with what is carried**: what a file is called, when it was taken, its source and the words read in a picture, for a document that does not know the file. The words read in a picture stayed behind before.

## How it is built

`home/into-document.ts` is what a drop on the row of a document or of one of its elements does (`documentInto`, `elementsInto`); `ProjectList.svelte` gives its rows to it. A whole document is read as one element by `portableWhole` (`project/model/portable.ts`), through `readElsewhere` (`project/elsewhere.ts`), which opens a document that is not open only to read it. `carryCarried` and `sendElements` leave out where a thing came from when it is moved. The drops that read the rule the old way are turned: `putDragged` and the diagram's drop for two sides, the line over a side that says what a drop will do, and the rows, the pane and the page of Snippets.

For the stages that follow, `project/document-of.ts` makes a document of an element, whose top the element becomes (`makePortable` with `fill`), and `makePortable` can keep the ids the elements had (`keepIds`).

## What is not kept

Nothing written is touched. A writer who dragged an element between two documents to copy it now moves it, and holds Ctrl to copy.

## Choices made in building this, not confirmed by the owner

1. **The rows of elements in the list take drops**, and **elements dragged by their rows are taken by the rows of another document**, which before only Snippets took. The plan asked for a whole document dropped on the row of a document or of an element; elements dragged by their rows follow the same rule on the same rows.
2. **A whole document dropped on a document's row is asked about**, where before it was put in the folder that document stands in. A document is put in a folder by dropping it on the folder.
3. **What is dropped on a row goes to the end** of what stands under it.
4. **The message for a shared document is a dialog with *Close***, not a line that fades: *“…” cannot be moved into another document. It is shared, and others write in it. Hold Ctrl while you drag to copy it.*
5. **A whole document moved keeps, at the element it becomes**, what is known of it, how far its writing has come, when it is in time, and what it said of itself as a document (its type, as it was when chosen, and its look), so that it is set as before where the typesetting starts there.
6. **Several documents chosen and dragged together** onto a document's row are not taken: they go into its folder as before.

## Checks

`home/into-document.test.ts` (asked first and left alone on Cancel; made one element with its text and all in it, and in the trash; brought back by undo; under the element whose row took it; copied with Ctrl and remembering the document; a shared one not moved, said and not asked, and copied; elements by their rows moved and carried back, and copied); `project/model/portable.test.ts` (one element that the place becomes; the ids kept; what a document knows of its files going along, and what the other knows left as it is); `project/document-of.test.ts`; `project/elements.test.ts` and `notebook/between.test.ts` (a drop from the document beside moves, Ctrl copies, and only the copy remembers); `e2e/into-document.mjs` (20 checks: the dialog, Cancel, Move, the trash, Ctrl+Z, Ctrl, the row of an element, elements by their rows, two documents side by side), and the scripts of Snippets that drag between the trees, turned to the rule.
