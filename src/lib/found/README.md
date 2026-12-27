# Citations that were found

A text written elsewhere has its citations as plain words, *(Nagy 1979, 45)*. Where it is brought
in, they are found by the core and marked, and gone through one at a time in the document pane.

| File | What it does |
| --- | --- |
| `gather.ts` | What there is to go through, read from the project |
| `going.svelte.ts`, `FoundPanel.svelte`, `FoundWork.svelte`, `works.ts` | Going through them |
| `change.ts` | One made a citation, or left as text |
| `looks.ts` | How a citation looks that is made of text |
| `atonce.ts` | Those that Zotero made, of works the library has for certain, made at once as a file is brought in |
| `reveal.ts` | One shown where it stands |

The panel is opened by `sides/found.svelte.ts`.

## What must be kept

- Nothing is made a citation where there is doubt: the writer answers.
- The project says what is left. The panel keeps only what the writer has chosen and not yet done.
- What the writer goes to in the panel is selected in the text. What becomes another because the text is
  written in is not (`written` in `going.svelte.ts`): the next key would write over it.
- A change is written into the one paragraph it is in, so that what others write meanwhile is not
  touched.

Tests beside the files. Scripts: `found`, `found-window`.
