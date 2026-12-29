# Document properties

The window in which an element says what it is as a document: title, people, language, type, the numberings
of its text (`numberings/NumberingList.svelte`), reference style, limits. `AboutDocumentWindow.svelte` is the window, opened by
`sides/about-document.svelte.ts`, which also says what it is called (`aboutTitle`): *Properties* where it is
of an element in the document, so that nobody takes it for the whole.

| File | What it does |
| --- | --- |
| `DocumentType.svelte`, `own-type-menu.ts` | The type, and the way to its pages and levels. A type in use that is not offered (`document/publication-types.svelte.ts`) stands alone, over all that are |
| `OwnTypeSaving.svelte`, `OwnTypeNaming.svelte` | A type of the writer's own, saved with its levels, its parts and its numberings |
| `Requirements.svelte`, `checklist.ts` | What the type asks for, or the document otherwise, and what the document lacks of it |
| `names-in-text.ts` | Where an anonymized document names its people all the same |
| `what-they-are.svelte.ts` | What each element is (*Chapter*, *Abstract*), said where it stands while the pages or this window are open |

## What must be kept

- One window for each element: an article within a collection has its own, and an element of a book its
  language and its contributors. A side opens it for what is typeset there, the menu of an element for that
  element. A type chosen for one that was not typeset has it be so; which type is in use, its levels, and
  what is saved as a type are of the document it is in.
- What an element does not say, it takes from the nearest over it that does.
- *Details* alone is kept as the window is saved. The type, the numberings, the style, the language and what is required hold as they are
  chosen, each a step of undo of its own: what is to hold at once is a section of its own, and never a row among the details.
- What was written under *Details* is let go of by *Cancel*, the cross and Escape alone. Whatever else closes the
  window keeps it (`save`), a press beside it too.
- What `names-in-text.ts` goes through is all that `buildDocument` hands over (`project/model/document.ts`), and the
  words that the design prints. *Else* the writer is told that nobody is named where a header does it. What comes
  to be printed besides is put in there too.
- The checklist informs. Nothing is refused for it.
- What an element is, is told by the core and never worked out here.

## Tests

Beside the files. Scripts: `document-properties`, `templates`, `anonymize`, `type-of-ones-own`,
`what-it-is`, `choosing-a-type`.
