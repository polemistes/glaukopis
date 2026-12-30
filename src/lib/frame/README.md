# The frame of the window

What stands round the views while the window has sides, whatever they show: the row at the top, one
or two sides with their paths and bars, the document pane, and the dialogs that belong to no single view. It lies over
every view and knows them all. **No view knows it.** What a view asks of the window goes through
`sides/` and `opened/`.

| File | What it does |
| --- | --- |
| `ProjectView.svelte` | The whole: which sides there are, the keys, the title, what follows the active side |
| `SideView.svelte` | One side: opens its project, shows the element in view as diagram, text, pages or timeline, and answers for the side (`SideApi` in `opened/side-api.svelte.ts`) |
| `SideBar.svelte`, `bar-fit.ts` | The bar of a side, on one line: what has no room goes into *More*, until the views and what stands at the end are left |
| `Path.svelte`, `path.ts`, `path-rename.svelte.ts` | The path over a side. Its last crumb names the element in view, and is where that is renamed; an arrow before the crumbs goes up |
| `FilePath.svelte`, `FilesMenu.svelte` | The same over a side with files in tabs |
| `ListSide.svelte`, `ListPath.svelte` | A side with the references or the files, and the path over it |
| `SurfacePath.svelte` | The path over a side with a surface, which is `surfaces/SurfaceShown.svelte` |
| `SideTabs.svelte`, `document-pane.svelte.ts` | The document pane: its tabs, and which of them follows what |
| `TopRow.svelte`, `RowEnd.svelte` | The row over the other views, and the end of the row |
| `KeySheet.svelte`, `Palette.svelte` | The sheet of keys, and the palette |

## What must be kept

- What is of the window reads the *active* side, the one with the focus, never "the project".
- What a side shows is changed in `sides/sides.svelte.ts`, and the frame draws what that says.
- A side registers what can be asked of it while it is shown, and takes it away after.
- Each project is opened once, however many sides show it: taken and given back (`opened/`).
- An action on a document never requires closing it first.
- A document that is deleted in another window closes its sides here.

## Tests

Beside the files. Scripts: `lists-beside`, `as-left`, `bars`, `path`, `window-row`, `windows`, `keys`, `drafts`,
`page-in-place`, `review-sides`.
