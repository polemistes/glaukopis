# What is done with references

The one menu that references have, wherever they are listed, and where they are cited, which is asked before one is deleted.

| File | What it does |
| --- | --- |
| `reference-items.ts` | The menu: in the view of the references, at the head of what is said of one, and beside a document |
| `citing.svelte.ts` | Which documents cite a work; each keeps it as it is before it is deleted |

It lies over the store of references, the documents and the search; the views are `library/` and `project/ReferencePanel.svelte`.
Tests beside the files. Scripts: `library`, `pane-adding`.
