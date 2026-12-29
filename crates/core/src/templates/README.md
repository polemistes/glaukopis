# Document types

What a document of a kind consists of: its parts and their order, the kinds of element and of
paragraph it puts in hand, its design, its reference style, and what it requires. Those that
come with Glaukopis are in `resources/templates/`, the writer's own in `types/` of the data
folder.

- `mod.rs`: `Template`, and `Templates`, which finds, lays together, saves and deletes them.
- `file.rs`: a type of the writer's own as one file, to give to others and to take in.

The catalogue of the parts is in `crates/document/src/parts.rs`, and is let through as `kinds`.

The shell uses all of it, and the export reads the order of the parts from the template.

## What must be kept

- A type that comes with Glaukopis says only what is other than the type it is based on, one
  chain down to `plain`. What its design comes to is `design_of`, laid together here before the
  page engine sees it. But its file says all of its kinds of paragraph and of words, also those that the type it is based on
  has: `scripts/kinds-into-types.py` writes them there, with how each looks. The plain design says nothing of any kind.
- **What a type brings of kinds is told by itself** (`Templates::kinds`): what each is, and as much of the design as it
  looks by. So the window can give a kind of any type to a document of another without asking for sixty designs.
- **A type that something is sent in by has the pages of the manuscript**, and the choices of that, which are of those
  pages; all else is as the type it is based on has it. So is what captions begin with, and that the names of authors
  stand by the name of a chapter, though these are said in the design (`kept_of_base`): they are of what is written.
- A type of the writer's own holds its design whole, as the document had it that it was saved
  of. Nothing is laid under it but the plain design.
- **What a type says of the document and is said otherwise there is put in its design**
  (`design_of`): that its lines are numbered, what its notes are called, which kinds of paragraph
  are in hand and their keys. *Else* a document cannot say it otherwise, nor an option of a choice.
- **What its boxes show are elements that it brings** (`ElementOfType`), which its design names by the
  ids that it gives them. A document that is given the type is given them, by the window
  (`src/lib/document/boxes.ts`); `get` has them with those of what the type is based on.
- A document holds its design as it was when its type was chosen. A type changed later changes
  no document.
- A type from someone else is read and found good before anything of it is kept, and no name in
  its file is ever a path.

## Tests

`cargo test -p glaukopis-core --lib templates::`. That the types which come with Glaukopis can
be read, and that their designs hold, is tried there too.
