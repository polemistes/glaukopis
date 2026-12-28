# A project as Org

The Org form of a project, written and read. It is the readable copy in the folder of every document
(`folder.ts`), the file of *Open an Org file*, and how the history and a review show a text then and
now (`past.ts`, `diff.ts`, `OrgDiff.svelte`).

| File | What it does |
| --- | --- |
| `types.ts` | The form between the project and the file |
| `write.ts`, `read.ts` | The file written and read |
| `numberings.ts` | The numberings of a text: the drawer of an element, and what is said of them in the text, by their names |
| `properties.ts`, `blocks.ts`, `inline.ts`, `cite.ts`, `grid.ts`, `escape.ts` | Properties of elements, blocks, words, citations, tables, and text that looks like a sign |
| `of-project.ts` | A project into that form, and a new project out of it |

## What must be kept

- **What is written is read back the same.** `of-project.test.ts` takes a project with all there is
  (`fixtures.ts`) there and back. Something new in a text or an element is put into the fixture
  first.
- All but `of-project.ts`, `past.ts` and `folder.ts` is pure, so that it can run in a worker: no
  words of the interface, no state.
- A caption is a paragraph after an image or a formula and before a table, and `#+CAPTION:` before
  the thing in Org. It is written so where it would be read back as it was, else as a block of its
  kind.
- A numbering is called by its name as a word, everywhere in the file, and by its id where the file does not have it, as
  one of a document type. So the drawers of all the elements are read before any text is.
- A state of a moment before, as `past.ts` reads it, may be as an earlier version wrote it, and is read in the shape of this one.
- The readable copy is written after a save, seldom, and when the window is idle. It is never read
  back by itself.
- A file written by hand is read as Org has it. Reading never throws.

Tests beside the files. Script: `org`.
