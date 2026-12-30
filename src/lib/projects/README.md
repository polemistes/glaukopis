# The projects there are

| File | What it does |
| --- | --- |
| `projects.svelte.ts` | The list, the folders and the favourites, and how one is opened (`openProject`) |
| `surfaces.svelte.ts` | The surfaces, which are kept as projects are and are in no list of them |
| `elsewhere.ts` | A project other than the one that is written in: which are open here, one opened to be written in and let go, elements carried between two |
| `portable.ts` | Elements in the form in which they go from one project to another |
| `way-back.ts` | What a move took out of a project, given back to it under the same ids whatever became of its own undo |
| `elements-of.ts` | What elements are dragged as |
| `undo-said.ts` | What was just done, said in a message with *Undo*, which goes once that is not the last step any more |

## What must be kept

- **A project that is open is never opened a second time from the disk.** `elsewhere.ts` gives the
  one that is open. One at a time opens a project (`projects.turn`): whoever else would waits, and has the one
  that a side has opened meanwhile.
- What is written into a project that may not be open here goes by `writeElsewhere`, which sees that it is on the
  disk before it says that it is done.
- A project may be deleted in another window while it is open here. The list is read again, and may be older than one
  that was just made: whether one is there no more is asked of the disk (`projects.gone`).
- One that is shown no longer is closed only when it is on the disk (`mayGo`).
- A project of a later form of the texts is not opened (`project/model/form.ts`).
- One that an earlier version wrote is brought into shape on the disk before it is opened, as at the first start and with nothing
  asked: one that came since, by the synchronization or shared, and a copy that is made of an earlier version. How it stood is kept among its
  earlier versions first. A phone keeps no versions, and does not open such a document: it waits for a computer.
- What goes from one project to another goes by `portable.ts`, with its pictures, kinds, parts and
  works. Something new that an element can have is taken into it, or is lost on the way.
- **A kind goes along with the texts that are of it**, with all that the design of their document says of it, but where that
  document comes along itself. What it comes to says it itself, unless that has a kind by that id already: a kind stays
  as each document has it. One of the writer's own that is called the same there is that one, and is renamed
  wherever a design names it (`kindsRenamed`).
- The comments on elements go along where these are moved (`Making.moved`), and not where they are copied.
- Moved from one to another is one step of undo in both, and the elements are always in one of the two at least:
  given back where they came from also where that was written in, closed or opened anew since (`Move`).

Tests beside the files. Scripts: `projects`, `into-document`, `breaks-and-projects`, `copies`.
