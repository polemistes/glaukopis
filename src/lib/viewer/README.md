# A file in a side

A PDF or an image among the files, shown in a side of the window in tabs, or read in the view of the
references or of the files.

| File | What it does |
| --- | --- |
| `TabsSide.svelte`, `TabRow.svelte` | The side, and its tabs |
| `PdfView.svelte`, `PageText.svelte`, `ImageView.svelte`, `picture.ts` | The pages of a PDF with their text over them, an image, and how a picture is drawn |
| `ViewerBar.svelte`, `PlacesPopover.svelte`, `bookmarks.ts`, `LibraryTrees.svelte` | The bar, bookmarks and contents, and the files to choose from |
| `to-notebook.svelte.ts`, `MarkPart.svelte` | *To the Inbox*: words or a part of a page |
| `ImageEditor.svelte`, `EditRow.svelte`, `CropFrame.svelte`, `image-editing.svelte.ts` | An image edited |
| `viewers.svelte.ts` | What is known of the files that are shown |

Which tabs there are is in `sides/sources.svelte.ts`, and where pages stand in a side in
`ui/pages.ts`.

## What must be kept

- Pages are asked for only near what is in view, and let go again. A book of hundreds of pages
  scrolls smoothly (`viewer-speed` measures it). Those from the first to the last with words
  selected stay for as long as they are, with their text alone: what is copied is what stands there.
- What is known of a file (`viewers.svelte.ts`) is asked for anew each time a side comes to show it,
  and where the list of the files says something else of it.
- An image that the web view does not read is shown as the core draws it, and one that cannot be
  shown says why.
- An image that is edited is never changed: it becomes a new file, made from the one in view.
- What the editor shows is what the core makes of it. `pictures/editing.ts` is the one place where
  the two agree.

Tests beside the files. Scripts: `file-view`, `source-tabs`, `viewer-speed`, `image-editing`,
`split-image`, `straighten`, `notebook-from-file`.
