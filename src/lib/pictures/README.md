# The tools of pictures

What can be done with the pictures of elements in any document: their words read, one edited or all
of a group alike, one split in two, the pages of a scan split and straightened together, and a text
or a PDF made of a group.

| File | What it does |
| --- | --- |
| `items.ts` | The menu, wherever these apply |
| `elements.ts` | What the tools see: a picture, a group of them, and their order |
| `edit-image.svelte.ts`, `edit-all.svelte.ts` | One edited in a side, and the same done to all of its group |
| `split-pages.svelte.ts`, `split-pages.ts`, `SplitPagesView.svelte`, `splitting.ts` | The pages of a scan |
| `SplitLine.svelte`, `StraightenControl.svelte`, `StraightGuides.svelte`, `editing.ts` | What an edit is made of, for these and for `viewer/` |
| `reading.svelte.ts`, `book.svelte.ts`, `ReadingLine.svelte` | Words read, a text or a PDF made, and the line that says how far it has come |
| `plain.ts` | A copy of each picture without what it says of itself, where that does not go to the others |

## What must be kept

- An element *is a picture* where its text is one image and nothing else.
- `editing.ts` has the order in which an edit is done: turned, flipped, straightened, cropped,
  coloured. The core does the same, in `files/figures/`, and a change is made in both.
- What takes long runs in a child of the core, one thing after another, and can be stopped.
- A new picture takes the place of the old in one step of undo.

Tests beside the files. Scripts: `element-tools`, `image-editing`, `split-image`, `straighten`,
`without-details`.
