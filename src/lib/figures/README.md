# Images, formulas and what points to them

What stands in a text and is no text: images, formulas, files, and words that point to something.

| File | What it does |
| --- | --- |
| `views.svelte.ts` | How these stand in an editor |
| `html.ts`, `hydrate.svelte.ts` | A text drawn without an editor, and what is put into it after |
| `numbering.svelte.ts` | The number and the name of each heading, figure, table and formula |
| `math.svelte.ts`, `FormulaPanel.svelte`, `breaking.ts` | Formulas |
| `FigurePanel.svelte`, `images.svelte.ts`, `row.ts` | Images, and several beside each other |
| `placing.ts`, `Placing.svelte`, `labels.ts`, `LabelChoice.svelte` | Where one stands, and its label |
| `TargetPicker.svelte` | What the words are to point to |
| `file-view.ts`, `HeldFile.svelte`, `held-files.ts` | A file in a text |
| `table-look.ts` | How a table looks |

## What must be kept

- **Nothing is counted in the window.** Numbers are asked of the core, which is sent the outline of
  the document. What was told last is shown meanwhile.
- An editor and the drawn text must look the same: what is changed in `views.svelte.ts` is changed
  in `html.ts`.
- A formula is HTML that the core made. It is cleaned before it is shown (`sanitise`), since a
  formula can come from others.
- The core breaks a formula, and shares the width of a row, by the same rules
  (`crates/document/src/breaks.rs`).

Tests beside the files. Scripts: `figures`, `numbers`, `pointers`, `placing`, `labels`,
`formula-breaks`.
