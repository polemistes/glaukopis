# What is done to the files of the library

What touches files and references both, wherever it is asked for: the view of the files, a side that
shows one, the pane of a reference, the menu of an image.

| File | What it does |
| --- | --- |
| `doing.svelte.ts` | Taken in, exported, named, moved, removed, given to a reference or taken from it, with what a file is called by its reference. And what the windows of the files are asked for (`filesUi`) |
| `outward.ts`, `open-with.svelte.ts` | A file out of Glaukopis: opened in another program, copied, shown in its folder |
| `smaller.svelte.ts`, `copy-without.svelte.ts` | A PDF made smaller, and *Unclutter file…*, each with its window |
| `smaller-many.svelte.ts`, `copy-many.svelte.ts`, `many-pdfs.ts`, `many-made.ts` | The same for many |
| `FileChooser.svelte`, `order.ts` | Files chosen by name |

## What must be kept

- **Both stores are read again after a change**, so that the files and the references say the same.
- Removing a file is never refused, and what uses it is told first.
- What is made of a file is a new file beside it.
- What takes long says how far it has come at the foot of the window, and can be stopped
  (`dialogs.working` of `references/`).

Tests beside the files. Scripts: `files`, `files-outward`, `pdf-smaller`, `pdf-copy-without`,
`pdf-many`.
