# Images, formulas and what points to them

What stands in a text and is no text: images, formulas, files, words that point to something, and
fields.

| File | What it does |
| --- | --- |
| `views.svelte.ts` | How these stand in an editor |
| `html.ts`, `hydrate.svelte.ts` | A text drawn without an editor, and what is put into it after |
| `numbering.svelte.ts` | The number and the name of each heading, figure, table, formula and count, and what fields say |
| `fields.ts`, `field-view.svelte.ts` | What a field is called and what it says, and the menu of a count, which it has also in the words of a design (`pages/fields/FieldsText.svelte`); how one stands in an editor, and its menu |
| `counted.ts` | The number of a count where one writes, in square brackets that are no text |
| `pointing.ts` | What a cross-reference says, and the ways in which it can point to something |
| `math.svelte.ts`, `FormulaPanel.svelte`, `breaking.ts` | Formulas |
| `FigurePanel.svelte`, `images.svelte.ts`, `row.ts` | Images, and several beside each other |
| `thing-menu.ts` | The menu of a right click on an image or an equation |
| `placing.ts`, `Placing.svelte`, `CaptionSwitch.svelte` | Where one stands, whether it has a caption, and the shorter one of that for a list |
| `TargetPicker.svelte` | What the words are to point to |
| `file-view.ts`, `HeldFile.svelte`, `held-files.ts` | A file in a text |
| `table-look.ts` | How a table looks |

## What must be kept

- **Nothing is counted in the window but notes and points.** Numbers are asked of the core, which is sent the outline of
  the document (`project/model/outline.ts`), and so is what a field says of the document or its element, and what the
  program prints in a half title, a title block and a contents. What
  was told last is shown meanwhile. What only the pages know is shown by what it is called. What boxes on the pages show is
  among it, but nothing refers to what is the same on many pages.
- Notes are added up here, so that a new one has its number at once: from where the core says that they are counted
  anew, and with the citations where the reference style makes a note of each (`numbersOf`, `project/model/note-numbers.ts`).
  The points of a list are counted by `project/model/points.ts`, in an editor and in the drawn text. What the pages do by the
  same rule is held alike by lists in `tests/` that the tests of both read.
- **The number of a count is shown as one for the time being**, *Figure [2]*, wherever the window shows what a field or a
  cross-reference says: by `showWords`, and in a menu by `inBrackets`. Where in the words it stands is told by `fieldShown` and
  `pointerShown`. What is copied and searched goes by `text` and `pointerText`, which have no brackets.
- A *Count* is known by how many stand before it in the text of its element, its notes among them, in the order of
  that. What any other field says is the same in all of the text of an element. The words that go with a field are put
  to what it says here (`fieldShown`), and are not asked for with it.
- An image, a table and an equation have no text and no number: these are in the caption beside it, which
  is a paragraph (`project/model/captions.ts`). What refers to one is told by the count in that. Of one that it is told
  has none (`Pointed.unnumbered`) the number alone is nothing, and is shown as what is gone; before the numbers are told it is not.
- Words in a text are pointed to by the mark they carry (`editor/base/targets.ts`), and shown by their page, or by the number that
  a numbering of the text gives the place (`numberings/`), which is counted here. The core is not asked about them.
- **All that shows a cross-reference shows it by `pointing.ts`**: the text, what is copied and what is searched.
- A cross-reference says the same in the text as on the pages. One document with something of every kind to refer to
  holds the two to each other: `cross-references.test.ts` writes it, and the core's test reads it
  (`tests/cross-references/`).
- An editor and the drawn text must look the same: what is changed in `views.svelte.ts` is changed
  in `html.ts`.
- A formula is HTML that the core made. It is cleaned before it is shown (`sanitise`), since a
  formula can come from others.
- The core breaks a formula, and shares the width of a row, by the same rules
  (`crates/document/src/breaks.rs`).

Tests beside the files. Scripts: `figures`, `numbers`, `pointers`, `placing`, `captions`,
`formula-breaks`.
