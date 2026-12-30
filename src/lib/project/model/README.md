# What a project is

The shared document of a project (Yjs), its reactive reading, and every change that can be made to
it. A project is one tree of elements under its own element (`PROJECT`). Nearly all of the window
reads it.

| File | What it does |
| --- | --- |
| `project.svelte.ts` | `Project`: opened, read, changed, undone, saved, closed |
| `types.ts` | The records of a project as they are read |
| `changing/` | The changes, by what they change. `Project` has them all as its own |
| `tree.ts` | The tree, read from the flat table of elements |
| `schema.ts`, `form.ts` | What a text may hold, and the version of the file format of a document, its form |
| `text.ts`, `blocks.ts`, `families.ts`, `lines.ts`, `table-parts.ts` | A text read and written without an editor, what is asked of a kind, the lines of a paragraph, and the parts of a table |
| `for-others.ts` | What another program is told that a paragraph is, by the ids of a few kinds: for what is copied and for mind maps alone |
| `document-kinds.ts` | The kinds of paragraph and of words that the document of an element has (`kindsAt`), and which of them is its ordinary one (`ordinaryKindAt`); those by which its text is read on the pages of a document that it is a part of (`kindsOn`); and the same of a shared document alone (`kindsIn`), for the search and the history |
| `kinds-whole.ts` | All that the design of a document says of a kind, by which another design can have it as it is there: for a kind that stays where another type is chosen (`kindsKept`), and one that goes along with elements into another project (`kindsWith`, `kindsTaken`), and for one that only an element which is typeset by itself has, on the pages of the document that it is a part of (`kindsWithin`) |
| `laid.ts` | One design laid over another as the core lays them, and what differs between two, for what the window is to know at once |
| `design-paths.ts` | The paths of what a design says |
| `changing/kinds-moved.ts` | The kinds that go along with texts from one document of the project into another, where elements are moved or copied, or are typeset by themselves from then on or no more |
| `numberings.ts`, `numberings-reach.ts`, `numberings-read.ts` | How the numberings of a text count, which of them hold in an element, and what is kept of them, read |
| `numberings-turned.ts` | What to say of where a numbering is started and stopped, so that it is on or off for some paragraphs |
| `numberings-kept.ts` | How an element keeps its numberings, and which are turned off for it, in the shared document, and every writing of them there |
| `document.ts`, `composition.ts`, `parts.ts` | An element as a document for the core, what it requires, and the parts there are |
| `captions.ts` | Which paragraphs are the captions of what: those based on *Caption* right after an image or an equation, and those based on *Table caption* right before a table; and what of one is what it begins with, and what the writer's own words (`begunAs`) |
| `outline.ts` | As much of a text as its numbers go by, for asking the core for them |
| `labels.ts`, `note-numbers.ts`, `points.ts`, `kinds.ts`, `names.ts`, `picture-width.ts` | How what stands in a text is named, numbered and coloured |
| `time.ts`, `solve.ts`, `said-words.ts` | When an element is |
| `spots.ts`, `things-said.ts` | A place in a text as the pages know it, and what was said there |
| `in-lines.ts` | The numbers at places in a text, and the words that are made a target, each with where it stands |
| `naming.ts` | An element that was just made and the name it is given, as one step of undo |
| `undone.ts` | Where an undo or a redo changed something, told to whoever asks by `Project.onUndone`: the text, the diagram and the pages each go there while they have the focus |
| `renewed.ts` | The places that comments and adjustments are kept at, where an undo or the editor has written their text anew |
| `saving.svelte.ts`, `copying.ts` | Written to the disk, and the readable copy after |
| `sources.ts`, `files.ts`, `whence.ts` | Where a thing came from, and what is known of its files |
| `migrate.ts`, `import.ts`, `sheets.ts` | An earlier version's project brought into shape, and what was read from a file made elements |
| `earlier/` | What a document of an earlier version holds that this one does not read, made what this one has for it: `earlier/earlier.ts` says at its head what becomes what, and `earlier/shaping.ts` is the way in: what is stored of a project, and what is to be written for it to be in shape. `earlier/alone.ts` does the same for a text that stands in no document yet, as that of a note that waits in the Inbox. It is here for as long as there are such documents, uses only what is beside it, and can be taken out whole |
| `made-alike.ts` | What every copy of a document writes alike, so that it stands once where two did the same before they met |
| `fingerprint.ts` | A name and a text in few signs, by which a copy knows whether its original has changed |
| `people.ts`, `presence.svelte.ts`, `threads.ts`, `chat-read.ts` | Who wrote what, who is there, comments and chat |

## What must be kept

- **The names of nodes, marks and maps are what is stored.** They are not changed.
- **There is no list of kinds in the program, and nothing goes by the name of one.** A kind is what a document says of it.
  Whether it is printed and whether it is kept as written is asked of `families.ts`, **always with the kinds of the document that
  the text is in**: a kind that is asked about without them is as the ordinary one. Each has what
  the one that it is based on has, but for what is said of itself. How the
  paragraphs of a kind stand together no kind says. The points of lists and the captions are no kinds of a document but belong to what a text is, and are
  asked for by what they are (`pointOf`, `captionSide`). Which kind a paragraph is where nothing is said is asked too, of the
  kinds of its document (`ordinaryIn`), since a design can say another than *Text*; and so is whether one without words prints a sign, as a break does (`hasSign`), which the look of its kind says.
- **A paragraph of a kind that its document does not have** is taken as the ordinary one (`kindHere`), and keeps what it was called:
  it is that again when the document gets the kind.
- **The kinds of a text are those of its document**, and are asked by project and element (`kindsAt` in `document-kinds.ts`): the kinds that the design of
  the document says a name of, by what its type gave it and what the document says otherwise, and after them the writer's own,
  which the project keeps for all its documents (`passageKinds`). Of one that both have, the design's holds. The document of an
  element is that of the nearest typeset one at or over it, also where a box or the pages of another show its text: the words,
  the notes and the rest that is counted once for an element are counted by that one. A text is read again where its document
  comes to have other kinds for draft notes or for what prints a sign, and no other text is.
- **On the pages of a document a text is read by the kinds of that document first** (`kindsOn`), and a kind that this has not is as
  the text's own document has it, or else the nearest of those between the two. So a chapter that is typeset by itself keeps in the
  whole what only it has, and a kind that both have is as the whole has it. Where a box shows such a chapter its own kinds are all
  there are. What asks how a text counts or stands on pages goes by this, and what the document itself has is `kindsAt`.
- **The list of the kinds of a document is one object for as long as nothing that it is made of is another**, since whoever
  counts and draws goes by that. It is looked at anew when the documents say something (`documentsSaid`), and made anew where the
  type that is held, what is said otherwise of the kinds, or the writer's own have changed. Where no design says a kind it is
  `passageKinds` itself. It goes by what the shared document holds, and not by the records, which are being made while it is asked,
  and asks nothing of the part `document`, which lies over this one.
- **A new block, mark or attribute raises `FORM`.** Else an earlier version takes it out of the
  document for everyone. The number stands in the core as well (`FORM` in `projects.rs`), and a test holds the two
  alike. So does every other change of what a document is stored as. **Every document says its form** (`migrate.ts`): one that says
  a lower one, or none, is of a version before 0.4.0, and is converted or not opened. What came with a form is named in `form.ts` (`SINCE_MARKS`, `SINCE_NODES`).
- **A document that holds something of an earlier form that this schema has not** is not opened, and nothing is written in it
  (`holdsOldShape`): the editor would take it out for everyone. `earlier/` brings it forward, for the pass over the projects at
  the first start (`home/shaping.ts`) and for one that is opened later (`projects/projects.svelte.ts`), and gives nothing where a
  word would be lost.
- **A project is not closed over what is not on the disk**: `close` fails then, and the project stays open
  with all it holds. `close(true)` is for one that nothing of the writer's was written in, or where the
  writer was told already.
- The shared document keeps marks of words alone. What stands among them and has marks too, as a field, a citation or a formula, says them itself (`marks`).
- Every change is made in `Project.transact` with an origin (`origins.ts`), which says how it is
  saved and undone. One action is one step of undo, and so are the making of an element and its name:
  whoever makes one and puts the cursor in its name says so (`Project.naming.begin`) in the place of ending the step.
- Two may change the same at once. What is read must come out alike in every copy, and nothing is
  written to mend what is read (`tree.ts`).
- **Each numbering of an element is kept by itself**, as two values of the element: what is said of it, under `numbering:` and
  its id, and its order among the others, a key that sorts, under `numberingOrder:` and its id. So two who each add one have both,
  and what is changed of one takes nothing from another. Of two with the same order, the ids tell which is first. One without an
  order is taken away, whatever another changed in it at the same moment; what they said is there when that is undone. Each that
  is turned off for an element is said by itself too, under `numberingOff:` and its id. Where numberings are started and stopped at one
  paragraph, and what is said at one line, are each one value of the text: of two who change the same at once, the last holds.
- An element is known by its id, a place in a text by Yjs's relative positions, and never by a
  number of letters. What an undo brings back has other numbers in the shared document, and so has the rest of a
  paragraph that is divided or gets a note put into it: the places kept in the document are written again then (`renewed.ts`).
- The core reads the same text by the same rules (`crates/document/`): kinds, parts, lines and spots
  each have a test that holds the two alike.
- No note stands within a note. One that came there is read, written and counted as its words in brackets, here, by the search and
  among the citations that were found (`notesInBrackets` in `text.ts`), and is in the document as it was until its text is written anew.
- **Whether an element is printed, and where, is asked of `standing.ts`** and nowhere else: by the outline, the text and its count, the
  diagram, the checklist, the numbers, the names of an anonymized document and what is handed over. `NodeRecord.excluded`
  (*Not printed*) and `onlyInBoxes` alone are what is said of the element itself: one of the two, or neither. What boxes show is worked out from what is said of the pages (`Project.inBoxes`), and whoever
  changes that calls `boxesChange` first.
- What boxes on the pages show stands in the text where it was written, and the pages take it out of that. What is in no text, being
  *Only in boxes* or under such, is handed over beside it (`boxed` in `document.ts`), and only what some box names (`changing/in-boxes.ts`).
- An image behind a page or a box is found where it is said, and is used by the project as one in a text is
  (`changing/grounds.ts`).
- Of what is copied, everything that is pointed to by an id has one of its own, and what points from inside the copy to
  something that was copied with it points to the copy: within a project by `changing/copied.ts`, to another by
  `projects/portable.ts`. Within a project it is made of the id in the original, so that it is the same when the copy
  takes the text of that again.
- **A text that is moved keeps its numberings.** One that is joined to another, or parted from the element it stood in, has the
  numberings that it had, and gives none to any other text (`changing/numberings-moved.ts`). Under an element that a numbering
  does not reach, what is said of that stays in the text and says nothing. Where an element is divided, a numbering that belongs
  to one over it counts on through both parts, and no number changes; one that belongs to the element itself is given to the new
  part as a numbering of its own, which counts from its beginning there. A stretch goes on from the one part into the other by itself.
  Where the text is divided within a paragraph or a line, the first line of the new part says by hand that what was divided is a part
  of the one before (`goOnInRest`), and once the parts are joined again, what of that says nothing is said no more (`settleJoined`).
  Where a text is joined to another, a numbering of the element that goes is started where that text begins and stopped after it.
  Whether a numbering is on where a text begins is told by the texts before it (`asItBegins`).
- What is put last under an element goes before those that are *Only in boxes* and stand last there (`atEnd`).
- Nothing here knows the interface but for words (`i18n`), and nothing knows an editor.

## Tests

Beside the files, all of them quick. Scripts: nearly all. For what is stored: `later-form`,
`projects-shaped`, `instances`, `synchronization`.
