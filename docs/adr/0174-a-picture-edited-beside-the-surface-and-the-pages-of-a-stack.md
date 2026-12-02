# 0174 — A picture edited beside the surface, and *Split the pages…* for a stack alone

Date: 2026-12-02. Status: asked for by the owner on 2026-12-01 (the plan `docs/plans/the-surface-anew-with-stacks-and-folders.md`, parts 5 and 6; their words are in the brief, *the surface planned anew*). Replaces in part 0135 (an image snippet edited in a side), 0136 (a snippet split in the editor) and 0137 (*Split the pages…* on image snippets selected).

## The owner's words

> First, when selecting edit, the edit window comes beside the current project. It should be beside the surface, right? And when I select split pages, I get the split pages page for that image. When I say split, I get another copy of the same image, it seems, unsplit. I expected two new images, one of each side.

> Only stacks of images can be split. … We do not offer split in the menu of one picture. We have edit, which is sufficient.

## What was decided

- **The editing of an image is a part of its own**, apart from where it is shown: what it knows and does (`viewer/image-editing.svelte.ts`) and its drawing (`viewer/ImageEditor.svelte`). The side of files uses it for the files it shows, as before.
- **A picture of Snippets is edited beside the surface**, or beside the list, where a snippet opened stands (`notebook/PictureBeside.svelte`). The window does not leave Snippets and the surface stays as it was; asked for from elsewhere, the window goes to Snippets. Kept, left or split, the snippet is chosen again. A picture of a project is edited in a side beside the project, as before.
- **A picture is split by *Edit***, by the line that splits, which the editor has: *Keep* makes it two in its place, the first where it lay and the second beside it on the surface, one step of undo. Nothing is added to the menu of a picture.
- ***Split the pages…* is offered on one stack that holds pictures of pixels, and on nothing else**: not on a picture, not on pictures chosen, not on a folder; in a project, on one element with elements under it. The new stack, named with *(pages)*, is made beside the old, which is left as it is, and on the surface it lies beside it.
- **"Beside" on a surface is to the right, in the same line, past whatever lies there already** (`placeBeside`), so that what is placed lies over nothing placed: the new stack of pages, and the second half of a picture split.
- **Pictures that could not be split are said in a line of their own** in the message, which then stays until it is closed.

## The fault the owner saw

Tried on one wide picture chosen alone, as the owner did: the core made both halves (552 and 648 pixels wide of a picture of 1200, neither of them the whole), and the message said a stack of two pages was made. The splitting was not at fault. The new stack was made inside the stack the picture lay in, after the picture, and was not placed, so that the surface as it was drew it as a column within the column, its halves under the picture, which is left whole: it read as one more copy. Offered on a stack alone, and placed beside it, this does not arise.

## Choices made in building this

- The editor beside the surface is as wide as an opened snippet, and its edge is dragged as that one's is.
- A stack of one whose snippet is dragged out becomes a snippet with its name, as Snippets has had it (0144): the plan did not change this.

The checks: `edit-image.svelte.test.ts` (a picture of Snippets edited beside, and what is put in place when it is kept or split), `SnippetImage.svelte.test.ts`, `items.test.ts` and `selected-menu.test.ts` (offered on one stack alone, on no folder), `split-pages.svelte.test.ts`, `layout.test.ts` (`placeBeside`); `e2e/snippet-image-edit.mjs` (18), `split-image.mjs` (32), `split-pages.mjs` (37), `edit-all.mjs` (18), and `image-editing.mjs` for the side of files, whose one failure is older than this work (the pane of a file in Files writes *Made from* in a cell of its own since record 0161, which the script does not yet know).
