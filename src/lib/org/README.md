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
| `kinds.ts` | What is asked of the kinds of paragraph, and what the forms that Org has of its own are read as |
| `of-project.ts` | A project into that form, and a new project out of it |

## What must be kept

- **What is written is read back the same.** `of-project.test.ts` takes a project with all there is
  (`fixtures.ts`) there and back. Something new in a text or an element is put into the fixture
  first.
- All but `of-project.ts`, `past.ts` and `folder.ts` is pure, so that it can run in a worker: no
  words of the interface, no state.
- **Every kind is written in the same way**, as a block by its id, `#+BEGIN_speaker`, or by its name where it is one of the
  writer's own, `#+BEGIN_ships-log`. An id is written and read by its very letters. Where a block of that name is something
  else, or the document of the text does not have the kind, the id is said to be one, `#+BEGIN_id:row`. What a text has by itself is as Org has it: the ordinary paragraph is bare, points are
  Org's lists, and a break is its line of hyphens. A point or a break of a kind of the writer's own has the name of that on
  the settings line before it. No kind is written by a rule of its own: to Org a verse is no
  block of verse, code no block of source code, a draft note no comment, and a word with its gloss no point of a list. A
  quotation alone is one to Org as well, since its block has the name that Org has for that.
- **A line is written in one way in every kind**: one that the writer broke ends with `\\`, and what is said of it stands at
  its end in braces, as how far it is set in, `{> 2}`.
- **What is kept as written stands as it is**, a paragraph a line, by the setting of its kind in the document that the text
  is in.
- **The kinds of every document are known before any text is written or read** (`kindsOfElements` in `kinds.ts`). They are
  made of what the file says of its documents, the type that each holds and what it says otherwise, and of the writer's own
  kinds, by the rule that the project itself goes by (`project/model/document-kinds.ts`). So the writer and the reader have the
  same list, and a text is of the kind that it was, also where a design alone says the kind. A chapter that is typeset by itself is
  a document of its own. A name that no kind is called by, as in a file written by hand, makes a kind of the writer's own.
- A caption is a paragraph after an image or a formula and before a table, and `#+CAPTION:` before
  the thing in Org. It is written so where it would be read back as it was, else as a block of its
  kind.
- A numbering is called by its name as a word, everywhere in the file, and by its id where the file does not have it, as
  one of a document type. So the drawers of all the elements are read before any text is.
- A state of a moment before, as `past.ts` reads it, may be as an earlier version wrote it, and is read in the shape of this one.
- The readable copy is written after a save, seldom, and when the window is idle. It is never read
  back by itself.
- A file written by hand is read as Org has it, with the blocks and the lists that Org has of its own; which kind each is
  read as, the reader alone knows. Reading never throws.

Tests beside the files. Script: `org`.
