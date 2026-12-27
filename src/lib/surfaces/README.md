# Surfaces

A surface is a thing of its own, made and named in the list. Cards lie on it where they are put.
What lies on it are copies: it is no view of a document. It is kept as a document is, in a folder of
its own, and opened as a `Project` (`open.svelte.ts`) that is in no list of documents. It is shown in
a side of the window, in one at a time (`sides/`), and does not know the address.

| File | What it does |
| --- | --- |
| `SurfaceShown.svelte`, `SurfacePage.svelte` | A surface held open while a side shows it; the ground, which is panned and zoomed, with the drags, the menu (`menu.ts`) and the keys (`keys.ts`) |
| `GroundCard.svelte`, `InnerCard.svelte`, `CardHead.svelte`, `CardText.svelte`, `CardPieces.svelte`, `CardPicture.svelte` | The cards |
| `dropping.ts`, `arranging.ts`, `sizing.ts` | What a drag will do, and the changes |
| `taking.ts`, `leaving.ts`, `dragged.ts` | Onto a surface, and off it. What lies under the surfaces asks for a copy on one by `sides/onto-surface.ts` |
| `changes.ts` | Made, renamed and deleted, with the undo of the list |
| `measured.svelte.ts` | The heights of what is drawn |

Where a card lies and how large it is, is reckoned in `surfaces/model/`.

## What must be kept

- **What is seen is the surface's own tree.** Where a card lies stands with the top of it
  (`surface`), its sizes with the element (`card`, `expanded`).
- What is put on a surface is always a copy. What goes off it is saved as a document, copied into
  one, or copied to be pasted.
- Only what is in view inside a card is drawn, and heights are measured together after drawing.
- Each change is one step of undo, in the surface's own document.

## Tests

Beside the files. Scripts: `lists-beside`, `surface-cards`, `surface-pictures`, `surfaces-list`.
