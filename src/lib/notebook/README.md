# What is taken in from outside

What comes from the Firefox plugin, the window *Quick document*, *Glaukopis image grab*, a phone, a
file that is read, a PDF whose pages are wanted as pictures, or another program's notes. Each
becomes a document in the Inbox. In the code much of it is still called notes and snippets, which it
once was.

| File | What it does |
| --- | --- |
| `into-documents.ts` | **The one way in** (`documentsOf`): what came is made snippets in a tree kept nowhere (`tree/snippets.svelte.ts`), and each at the top of that a document |
| `arriving.svelte.ts`, `inbox.ts` | What waits is taken in, as it arrives |
| `taking.ts`, `collecting.ts`, `from-file.ts`, `importing.ts` | Each kind of thing: pasted or dropped, of several parts, from a file, from another program |
| `pdf-pages.svelte.ts`, `pdf-pages.ts`, `PdfPagesDialog.svelte` | The pages of a PDF as pictures |
| `whence.svelte.ts`, `about-words.ts`, `sources.ts` | What is known of where a thing came from |
| `to-library.ts`, `into-library.ts` | Its files put among those of the library |
| `window/` | The window *Quick document*, mounted where the window is labelled `note` |
| `converting.ts`, `ConvertingFirst.svelte`, `model/` | What Snippets held, converted at the first start. `model/` is the notebook of before, which the conversion reads and a phone still holds |

## What must be kept

- *The inbox* here is what waits to be taken in. The folder *Inbox* is `INBOX`
  (`projects/changes/inbox.ts`).
- What is stored or sent keeps its old names: the kind `note`, the label of the window, the
  commands, the settings.
- One taking at a time: what comes while something is taken in is taken right after it.
- Read the head of `model/reshape.ts` before anything of it is changed. Two devices must read the
  same thing the same way.
- The old notebook is read, and never written.
- `plugin.test.ts` holds the plugin (`extension/firefox/`) and the program to the same.

Tests beside the files. Scripts: `inbox-taking`, `note-window`, `notebook-plugin`,
`notebook-from-file`, `notes-import`, `pdf-pages-inbox`, `converting`, `cut`.
