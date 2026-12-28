# What is done to documents and folders

Made, renamed, moved, copied, deleted and brought back, from the list, from the path, from the phone
and by what is taken in.

| File | What it does |
| --- | --- |
| `changes.ts` | Each change, made, said and remembered |
| `undo.svelte.ts` | The undo of the list |
| `in-document.ts` | What is done from the list to an element of an open document, which is a step of undo there as well |
| `inbox.ts` | The Inbox, and the folder in it that receives |
| `document-of.ts` | A document made of an element, which becomes its top |
| `closed.svelte.ts` | The elements of documents that are not open |

## What must be kept

- Each change goes to `homeUndo` with its way back. One that cannot be undone now says why and is
  kept (`NotNow`). Whoever makes a document, of a file or of an earlier version as of nothing, tells it by `projectMade`.
- What was done last in the list is what Ctrl+Z there takes back, and nothing else: so an element that is moved by the keys goes to
  `homeUndo` too (`movedInList`), and is put back by itself where something was written in its document since. What was undone in the document itself is passed over.
- Elements carried between two documents are on the disk where they went before they are taken away where they were.
- A document that is open is closed and saved before it goes to the trash.
- The core keeps the Inbox: it cannot be renamed, moved or deleted.

Tests beside the files. Scripts: `list`, `inbox`, `housekeeping`.
