# Reference styles

The styles that citations and bibliographies are written in (CSL). `ReferenceStyle.svelte` is the
choice in Document properties, `StyleBrowser.svelte` finds more, `StyleEditor.svelte` with `csl.ts`
changes one, and `NewStyleDialog.svelte` with `new-style.ts` begins one.

`held-styles.svelte.ts` says when a document takes a copy of a style, and lets it go.

- **A document cites with the copy it holds**, never with the computer's style of the same name, so
  that it looks the same to everyone.
- A style is changed in place in its XML: what the editor does not know of stays as it was.
- One watcher follows an open document, and only when something is said of its documents, not when a
  text is written.

Tests beside the files. Scripts: `editors`, `styles-held`, `copying`.
