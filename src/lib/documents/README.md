# Documents brought in from files

The window *Import a document*: a file of a word processor, a PDF or a picture, made a tree of
elements, under the element it is brought into, which the window names, or as a document of its own.

| File | What it does |
| --- | --- |
| `bringing.svelte.ts` | The door: asked for files or given them, it opens the window and gives what came |
| `bring-in-file.ts` | The same for a file of the library |
| `DocumentHost.svelte`, `DocumentDialog.svelte` | The window, once in each view that can bring something in |
| `Numbers.svelte`, `numbers.ts` | Numbers that stand in the names, *3. The sea*, left out where the writer says so |
| `TypeField.svelte`, `type-to-be.svelte.ts` | The type that a document is to have which is not made yet, seen on pages of it (`pages/choosing/`): here, where `type-of-file.svelte.ts` has them of the file, and in *New document* (`home/ProjectActionsHost.svelte`) |
| `Headings.svelte`, `levels.ts` | What each depth of headings in the file becomes in that type |
| `PdfMapDialog.svelte` | A PDF or an image of the library made a document |

What the core made of a file is written into the project by `project/model/import.ts`. The steps in
which a PDF is read are in `ocr/`, and the citations that were found in it in `found/`.

## What must be kept

- Nothing is left out unasked. The numbers are off until the writer checks the box.
- What could not be read is told, with the file it was in.
- The references that came along are put in the library only as the writer answers.

Tests beside the files. Scripts: `documents`, `from-a-file`, `whole-way`, `lists-brought-in`, `ocr`.
