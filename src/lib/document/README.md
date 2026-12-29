# What a document is

A document is an element that is typeset, with pages of its own: the top always is, and any other
that says a document type (`isTypeset`), which *Typeset from here* turns on and off. An element that is
not is in the document of the nearest typeset one over it (`typesetAt`), and a view that shows it shows
that: its pages, its properties, what its texts have of it, what is printed and exported. The type
says the parts of a document, its design and what it requires. This part has the types and styles
there are, and what a document reads of the one it holds.

| File | What it does |
| --- | --- |
| `documents.svelte.ts` | What is typeset (`isTypeset`, `typesetAt`), the types and styles of the computer, and what is asked of a document: `holderOf`, `typeAt`, `templateUsed`, `documentRequest` |
| `held-types.svelte.ts` | *Typeset from here* turned on and off (`typesetFrom`), and when a document takes a type, and holds it |
| `boxes.ts` | *Boxes*, in which what the boxes on the pages show stands: what a type brings, made there and let go again, and new texts |
| `designs.ts`, `design-paths.ts` | The design with all that the writer says otherwise, and where that is said (`designSaidIn`, `sayDesignIn`); paths in it |
| `choices.ts`, `held-choices.ts` | *Choices*: what an option says of a design and which one a design has, as plain functions; and those that a document holds with its type, made, called something, changed and chosen |
| `words.ts` | Words in the language of the document, said with an @ (`@figure`) |
| `laid.ts` | One design laid over another as the core lays them, and what differs between two, for what the window is to know at once |
| `captions.ts` | What captions begin with, as the design says it (`captions/figure`, `captions/table`, `captions/equation`), words with fields and the kind of words they are of: for what is put in, for a paragraph that is given the kind of a caption by hand, for *Add captions*, which numbers those that are there too, for *Update captions*, which has all that are there begin so, and where another type is chosen |
| `kinds-said.ts` | What a document says of a kind of paragraph besides how it looks: what one begins with (`kinds/<id>/begins`; not of a caption), in which of the two menus it stands (`kinds/<id>/menu`, `kinds/<id>/wordsMenu`) and which stand there in what order (`kindsInMenu`), and which kind Ctrl+Alt with a digit gives (`keys/<digit>`) |
| `kinds-whole.ts` | All that the design of a document says of a kind, by which another design can have it as it is there: for a kind that stays where another type is chosen (`kindsKept`), and one that goes along with elements into another project (`kindsWith`, `kindsTaken`), and for one that only an element which is typeset by itself has, on the pages of the document that it is a part of (`kindsWithin`) |
| `kinds-of-types.ts`, `imported.ts` | The kinds that the document types bring: one of another type brought into a document (`bringKind`), those that come with what is read in or pasted (`bringKindsOf`, `bringPasted`), and all of them for a text in no document |
| `levels.ts`, `stands.ts`, `adding-parts.ts` | Levels and parts, where they stand, and one added |
| `own-types.ts`, `type-file.ts`, `type-carries.ts` | Types of the writer's own, with the numberings of the topmost element that are ticked; also as a file |
| `publication-types.svelte.ts` | Which groups of types are made for one journal, one publisher or one style guide; and the switch that says whether they are offered, which they are not for now (the owner, 2026-12-29). What lists types to choose from asks `isOffered` |
| `carrying-fonts.ts`, `fonts.ts`, `profiles.ts` | The fonts and the profiles of presses that a document carries |
| `fonts-said.ts` | Where a document says its fonts: another chosen for a script wherever one is said that lacks letters of it |
| `idle.ts`, `brings.ts`, `templates.ts`, `papers.ts` | What does nothing under another type, what a type brings, and names |

Its window is `document/window/`.

## What must be kept

- **A document holds its type as it was when it was chosen.** Nothing reaches it afterwards. Ask
  `heldAt` and `typeAt`, never the type as the computer has it.
- **All options of a choice say the same paths** as a document holds them (`wholeChoices`), with those that are not
  there with an option among them (`without`). *Else* something of the option before is left when another is chosen.
- What an element does not say comes from the nearest over it that does.
- **The core is handed the kinds that the document has** (`kindsAt` in `project/model/document-kinds.ts`), each with what is said of it;
  and with the design of an element in it that has a type of its own the kinds of that, where they are others (`designAt`): a box
  shows it set by the one and read by the others. Of the kinds that the document has not it is handed those of such an element,
  with how they look, for its text in the document itself (`kindsWithin`): that is worked out for each making of the pages, and is
  kept nowhere. A file is written by the kinds of the document alone.
  A type of the writer's own carries the writer's own kinds alone beside its design (`ownKinds`), for the project that is given it
  to have among its own: its design says those that it has, and what is said of the others.
- **What comes into a document from outside is given its kinds** (`kinds-of-types.ts`), since a paragraph of a kind that the
  document has not is set as ordinary text: whoever makes elements of a file, a mind map or a note has `bringKindsOf` do it, in
  the same step of undo, once the document has its type. *Else* a quotation that was read in is no quotation.
- **A kind that the type chosen has not stays in the document as it was**, one of the writer's own too: the document says it
  itself from then on, a style whole as the old type gave it and over that what the writer adjusted. All of a kind that the
  type has is as the type has it, and its key as every key is the type's. A document that is saved as a type of the
  writer's own needs nothing of this: the design of that type has all of its kinds.
- **What an element says of its own pages is apart from what holds within it** on the pages of what is
  typeset over it. A chapter has the first when it is seen by itself, and the second in the book. Whoever
  reads or writes either says whose pages it is on (`designSaidIn`, `sayDesignIn`). *Else* what is said of
  one shows in the other.
- **What a type calls the elements that it brings is kept with each** (`given`), and the boxes of its design
  name them so. So a type is held as it is, and never rewritten, but for its choices, and the option of one that
  is laid into its design. Of an element that has a type of its own they
  are its own, and not those of what is typeset over it.
- **What the writer has written in goes nowhere**: an element that a type brought goes with it only where it is
  as the type made it.
- An element that is no longer typeset keeps its type and what was said of its pages, and says no type.
  So ask `isTypeset`, and not whether it holds one.
- No rule is made for one type. What one can do, all can.
- A font is let go late rather than early: it may be wanted back.

Tests beside the files. Scripts: `templates`, `type-of-ones-own`, `type-as-a-file`, `what-it-has`,
`levels`, `fonts-carried`, `profiles-carried`, `insert-part`, `parts-in-order`, `parts-wherever`.
