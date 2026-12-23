# The view of the references

The view *References*: the list, the collections at its left, the filters, the pane of one
reference, and the windows in which one is written, looked up, imported or found twice.
`LibraryView.svelte` is the view. `ReferenceHost.svelte` stands once in the window and holds the
dialogs, so that a reference can be added from anywhere.

What a reference is, and how it is brought in, is `references/`. The view of the files is
`files/view/`.

| File | What it does |
| --- | --- |
| `CollectionTree.svelte`, `FilterPopover.svelte`, `filters.ts`, `view.svelte.ts` | What the list shows, and how it was left |
| `ReferencePane.svelte` | One reference, with its files and its notes |
| `ReferenceForm.svelte`, `NamesField.svelte`, `Lookup.svelte`, `filling.ts` | A reference written, or filled from a lookup without writing over what the writer wrote meanwhile |
| `ImportDialog.svelte`, `PasteDialog.svelte`, `ZoteroDialog.svelte`, `DuplicatesDialog.svelte` | Brought in, and found twice |
| `MapDialog.svelte`, `map.ts` | The library made a tree of elements |
| `citing.svelte.ts` | Where the works are cited |

## What must be kept

- Nothing about a reference is sent out but what a lookup needs, and only when the writer asks.
- Two entries of the same work are never made one without the writer.
- The fields and types come from `resources/biblatex/schema.json`, which the core reads too.

## Tests

Beside the files. Scripts: `library`, `sources`, `copying`, `housekeeping`, `notes`.
