# 0221 — Less memory, and two things that follow what is moved

Date: 2026-12-16. Status: built on the branch `typesetting`, as step 27f of `docs/plans/typesetting-anew/steps.md`.

## Context

The owner's list of what is not right (`to-be-tried.md`, 2026-12-15) said of the memory the pages take: *500Mb sounds acceptable
for a long book, but it would be great if it could be reduced*. The child that makes the pages held some 520 MB for a book of
some five hundred pages while they were shown, and ten minutes after. Two things did not follow what was moved: a profile of a
printing press that a printer sent, which a document carries as it carries a font, was not said by the library to be used, and did
not go with an element copied into another document; and what was adjusted on the pages of a table was lost where the table was
dragged elsewhere in the text, or cut and pasted.

## Decision

1. **What the pages hold was measured before anything was done** (`pages/memory_tests.rs`, on the trial's history of 588
   pages, run alone where the trial's text is there). Of the 369 MB that the heap held, 326 were the letters measured: their
   glyphs 139, where they are in the text 87, the sums that lines are chosen by 61, the places a line may end 25. The pages
   themselves were 5 MB and the document read 7. And the process held 594 MB, since what the threads that measure the letters let
   go of stayed with it.
2. **A glyph is kept in 24 bytes** (`KeptGlyph` of `letters.rs`), where Typst's took 56 and its lift 8 more: what drawing it
   needs, in single precision. Typst's is made of it when a line is drawn. The width of a cluster, by which lines are chosen, is
   kept as it was, so no line ends elsewhere.
3. **The lists of a measured text are no larger than they are** once it is made: they had room to grow.
4. **No memory is given back to the system by hand.** In the test, the process held 150 MB more than its heap, which glibc's
   `malloc_trim` gave back; in the child of the running application it gave back 3 MB, after a book was made and when the child
   had been asked nothing for a second alike, so it was taken out again.
5. So the heap holds 232 MB of the book of 588 pages, where it held 369; and **the child of the running application holds some
   410 MB for the book of 491 pages of `e2e/pages.mjs long`, where it held 520**, of which 320 are its own where they were 440.
   Following a change, drawing and mapping the pages take as long as before. What is left of the letters is mostly their clusters
   and their sums, which would take another form of each and gain some 25 MB of the larger book; that was not done.
6. **A profile of a press is a file the documents that carry it use**, as a font is: the project says the hashes of those it
   carries when it is saved (`profiles` of what the list knows of it, carried to the writer's other computers with the rest), and
   the library says of the file *A press profile in …*, does not count it among the files that wait for a reference, and says
   before it is removed which documents are exported for it.
7. **A profile goes with what is copied**, as fonts do: elements copied into another document, whose own export is for a press
   by a profile the first carries (`print.press.own`, the only place one is named), bring it, and the other document then carries
   it. Not part of undo, as fonts are not.
8. **What was said on the pages of a table, an image or a formula goes with it where it is moved** (`project/things-moved.ts`,
   `project/model/things-said.ts`): dragged elsewhere in its text, put beside another or by itself again, cut and pasted in the same
   text, into another element or into another document; with undo and redo. The editor's binding makes a new thing in the shared
   document for each of these, and what was kept at the old one no longer found it. A thing is followed by its id: where a change
   of the editor takes one out of its text or puts one in, what is said within it is read before the document is told of the
   change, and said of the thing it has come to be after. A thing that was cut is remembered by the window, at most 64, and what is
   said of it goes with it where it is pasted. Of a table, what is said of its columns, rows and cells goes by their names
   (`column-2:width`) and is marked anew in the table it comes to be. A change that moves no thing, as a letter typed, reads
   nothing.
9. **A copy takes nothing of what was said on the pages of the first**, as a copied image never has: it is a thing of its own, with
   what it says in the text itself (its width, where it stands, its label). Where a cut is undone and then pasted, what is pasted is
   a copy. Of two things that come to have one id, the one that was there before keeps it.

## Consequences

- A thing dragged from one text into another, as from one element in a side to another, is a copy, as ProseMirror makes it: the
  first stays, and what was said of it stays there.
- A thing cut in a window that was then closed is pasted with nothing said of it.
- Joining elements, *Delete, keep the text* and a part put before a text move the text of an element into another, and not what was
  said on the pages within it, which is lost with the element (found by reading, not mended: it is no part of the step).
- What the rest of the child's own memory is, beside what the test counts of the book, was not found: neither the allocator's slack
  nor Typst's memory of what it was asked, which is let go after each making.
