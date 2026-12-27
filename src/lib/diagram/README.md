# The diagram

The element in view and what is under it, drawn as boxes with lines between them.
`MapDiagram.svelte` is the view. It has the pointer, the camera, what is selected and what is
dragged; the reckoning is in plain functions.

| File | What it does |
| --- | --- |
| `layout.ts`, `contour.ts` | Where each element stands: branches packed beside one another |
| `DiagramNode.svelte`, `measuring.ts` | One box, and how large the boxes are as they are drawn |
| `lines.ts`, `AssociationCurves.svelte`, `AssociationLabels.svelte` | Lines, associations, and the words on them |
| `slots.ts` | Where an element dragged would go in the order |
| `keys.ts` | The keys |
| `picture.ts`, `fonts.ts` | The diagram as SVG and PNG, with its fonts |

## What must be kept

- **Boxes are measured together, after all are drawn**, never as each is put there: a size told in
  the middle makes what the next one reads stale, and it is worked out anew for each of thousands.
  `huge-shared` measures it.
- **The diagram is laid out where the tree, a place, a fold or a size has changed, never for a letter that is
  written in a text** (`Project.arranged`): each letter gives its element a new record.
- A place given by hand is kept. It changes the order of nothing.
- The keys that make, enter and move elements are the same as in the text (`text/`).

## Tests

Beside the files. Scripts: `maps`, `associations`, `chain`, `map-icons`, `diagram-picture`,
`ordering`, `tree-keys`, `text-structure`, `huge-shared`.
