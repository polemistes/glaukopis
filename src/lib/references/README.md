# The store of references

The works of the library as the window holds them, and what can be done with one from anywhere.

| File | What it does |
| --- | --- |
| `library.svelte.ts` | Every work in short, the collections, and `fold`, by which words are compared |
| `references.svelte.ts` | One written, edited, imported; and `dialogs`, by which the window asks for it |
| `adding.ts` | The menu of the ways to add one |
| `copying.ts`, `written.ts` | Copied as a key, as BibLaTeX, or as a style writes it |
| `format.ts` | What a work is called in short, *Nagy 1979*, and other small words of the library |
| `schema.ts`, `TypeIcon.svelte`, `columns.svelte.ts` | Types and fields, their icons, and the widths of the columns |

It lies over `files/`, and the view is `library/`. How a work stands in a list is
`references/shown/`, and what is done with one, with the menu for it, `references/doing/`.

- Only summaries are held. The whole of a work is asked for when it is opened.
- *Copied* is said only when it was.

Tests beside the files. Scripts: `library`, `copying`, `sources`.
