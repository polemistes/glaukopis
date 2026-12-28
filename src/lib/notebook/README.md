# What is taken in from outside

What comes from the Firefox plugin, the window *Quick document*, *Glaukopis image grab*, a phone, a
file that is read, a PDF whose pages are wanted as pictures, or another program's notes. Each
becomes a document in the Inbox. In the code much of it is still called notes and snippets, which it
once was.

| File | What it does |
| --- | --- |
| `into-documents.ts` | **The one way in** (`documentsOf`): what came is made snippets in a tree kept nowhere (`tree/snippets.svelte.ts`), and each at the top of that a document |
| `arriving.svelte.ts`, `of-inbox.ts`, `inbox.ts` | What waits is taken in, as it arrives: a thing at a time (`documentsOfInbox`, which the phone uses too), each made as `inbox.ts` reads it |
| `series.ts`, `cuts.ts`, `one-picture.ts` | The cuts of one marked area: laid together where they come together, and else added to the document that the first went to, which is remembered |
| `taking.ts`, `collecting.ts`, `from-file.ts`, `importing.ts` | Each kind of thing: pasted or dropped, of several parts, from a file, from another program |
| `pdf-pages.svelte.ts`, `pdf-pages.ts`, `PdfPagesDialog.svelte` | The pages of a PDF as pictures |
| `whence.svelte.ts`, `about-words.ts`, `sources.ts` | What is known of where a thing came from |
| `to-library.ts` | Its files, which are the library's, given where they came from |
| `window/` | The window *Quick document*, mounted where the window is labelled `note` |
| `tree/`, `model/` | The tree in which things are taken in, and what it is made of. Surfaces and images read a text by its pieces, `model/pieces.ts`, too |
| `converting.ts`, `ConvertingFirst.svelte` | What Snippets held made documents in the Inbox, asked at the first start. For a time: `converter/README.md` says what belongs to it |
| `model/notebook.svelte.ts`, `reshape.ts`, `to-elements.ts` | The notebook that was there before Snippets, its reading, and what makes the tree of Snippets of it. The conversion alone reads it |

## What must be kept

- *The inbox* here is what waits to be taken in. The folder *Inbox* is `INBOX`
  (`projects/changes/inbox.ts`).
- What is stored or sent keeps its old names: the kind `note`, the label of the window, the
  commands, the settings.
- One taking at a time: what comes while something is taken in is taken right after it.
- A thing leaves the inbox on the disk when a document was made of it, and not before
  (`notebookInboxMade`). What cannot be made stays, stops no other, and is tried again with the next
  that comes and when the application starts. What the core cannot read it sets aside, and the window
  says so.
- **Nothing that a note holds is left out without a word** (`window/text.ts`). An earlier version may have written it: what
  that wrote otherwise, as a sheet of rich text or a caption in an image, is brought forward as in a document
  (`project/model/earlier/alone.ts`). One that cannot be read whole is not made. A note that was not sent is brought
  forward as its window opens, and one that cannot stand there whole is sent as it was kept (`window/unsent.ts`).
- Read the head of `model/reshape.ts` before anything of it is changed. Two devices must read the
  same thing the same way.
- What Snippets and the notebook held goes into documents as it stands, part for part (`asWritten`), and what is
  no longer read is brought forward there before the document is written. Nothing of it is left out without a word: one that
  cannot be brought forward is made as it stood, and told as one that failed. A document that was begun and could not be
  written is made at the next start, in the same document: it is never deleted, which the writer's other computers would do too.
- The old notebook is read, and never written. What makes one in `model/` is for the tests.
- `plugin.test.ts` holds the plugin (`extension/firefox/`) and the program to the same.

Tests beside the files. Scripts: `inbox-taking`, `note-window`, `notebook-plugin`,
`notebook-from-file`, `notes-import`, `pdf-pages-inbox`, `converting`, `earlier-versions`, `cut`.
