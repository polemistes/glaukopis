# The view of the references

The view *References*: the list, the filters, the pane of one reference, and the windows in which
one is written, looked up, imported or found twice; and the collections, which stand apart from it.
`LibraryView.svelte` is the view. All that it shows is in one object that it is handed
(`ReferencesShown` in `api/arrangement.ts`), and it does not know the address. It stands in a side
of the window (`frame/ListSide.svelte`), and there may be two of it. Where the list and what is said
of a reference stand is `files/view/ListRoom.svelte`'s. `ReferenceHost.svelte` stands once in the
window and holds the dialogs, so that a reference can be added from anywhere.

What a reference is, and how it is brought in, is `references/`. The view of the files is
`files/view/`.

| File | What it does |
| --- | --- |
| `CollectionTree.svelte` | The collections, which stand in the pane at the left (`home/`) |
| `FilterPopover.svelte`, `filters.ts` | What of them the list shows |
| `ReferencePane.svelte` | One reference, with its files and its notes |
| `reference-items.ts` | What can be done with references: one menu, in the list and at the head of the pane |
| `SourceDialog.svelte` | A reference written as BibLaTeX |
| `ReferenceForm.svelte`, `NamesField.svelte`, `Lookup.svelte`, `filling.ts` | A reference written, or filled from a lookup without writing over what the writer wrote meanwhile |
| `ImportDialog.svelte`, `PasteDialog.svelte`, `ZoteroDialog.svelte`, `DuplicatesDialog.svelte` | Brought in, and found twice |
| `sentence-case.ts` | An English title put into small letters |
| `MapDialog.svelte`, `map.ts` | The references made a tree of elements |
| `citing.svelte.ts` | Where the works are cited, and those documents given the work as it is before it is deleted |

## What must be kept

- Nothing about a reference is sent out but what a lookup needs, and only when the writer asks.
- Two entries of the same work are never made one without the writer.
- The fields and types come from `resources/biblatex/schema.json`, which the core reads too.

## Tests

Beside the files. Scripts: `library`, `sources`, `copying`, `housekeeping`, `notes`.
