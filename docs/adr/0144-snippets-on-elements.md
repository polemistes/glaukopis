# 0144 — Snippets on elements

Date: 2026-11-29. Status: built the same day; the owner decided that a snippet is an element as a stack is, and that the conversion may be tried on a copy of the owner's Snippets; the rest is proposed and not yet confirmed. Stage 5 of `docs/plans/a-general-writing-program.md`. Tried on a read-only copy of the owner's own Snippets, on the owner's leave.

## Context

- The owner, 2026-11-29: a snippet is an element, as a stack is (decision 6 of the plan); any element remembers where it came from (record 0142); the surface is a view of any element (record 0143).
- Snippets was a document of its own shape (`notebook/model/notebook.svelte.ts`), with stacks kept apart from snippets and rules by which every device read them the same (`model/stacks.ts`).
- Nothing written before has to be kept, except where it would be lost: what is in Snippets is the writer's material.

## Decision

1. **Snippets is a tree of elements**, in a document of the shape of a project's, opened by the project's own code (`Project`) and in no list. Its top is Snippets; **a box** is an element directly under the top, the first box (`first`) first; **a stack** is an element with elements under it; **a snippet** is one with none. A text snippet is an element whose text is words; **an image snippet** is one whose text is one figure, its picture.
2. **What a snippet had, every element may have** (stage 5, step 1): when it was collected (`made`), its tags, whether it has been looked at (`seen`), its first reading (`first`), the size of its card (`card`), beside its sources and what is known of it (record 0142).
3. **Kept in a folder of its own**, `snippets/` of the data folder, as the notebook was; the notebook's own folder is left as it was, the folder from before. The core has the commands of the tree beside the notebook's (`snippets_load`, `snippets_append`, `snippets_save_state`, `snippets_say_held`, `snippets_readable_write`), and the readable copy is written into the tree's folder.
4. **Made of the notebook once** (`model/to-elements.ts`, `tree/open.svelte.ts`): where there is no tree, the notebook is read as it is on disk (notes of the old shape brought to the shape of snippets as it is read, nothing written back) and written as the tree, each box, stack and snippet the element of its own id, so that two computers that make it make the same elements. Where the computer is in a home, a round of the synchronization since the application started is waited for first, so that the tree another computer sent is taken and the notebook made of is the latest; the page says *Waiting for your other computers* and offers *Open without waiting*.
5. **In the home the tree is a document of another name**, `snippets/the`; a computer exchanges the notebook (`notebook/the`) only while it has no tree. A version that knows only the notebook never reads or writes the tree. A phone exchanges the notebook alone, until the app that collects takes its place (stage 6). The files the tree's snippets hold are held in the store as the notebook's were, both lists counted by the sweep and the synchronization.
6. **The page reads the tree** through `SnippetTree` (`notebook/tree/snippets.svelte.ts`): the records of snippets and stacks the page read before, made from the elements and from where each stands, and every change of the page a change of the tree (a snippet put in a stack is moved under it; a stack taken apart goes, what was under it kept in its place; a box deleted gives what it holds to the first). The records are made anew for the elements a change touched, and for all where the tree itself changed, each given to the page only where it says otherwise. The modules a phone shares with the computer take either (`Snippets`).
7. **A stack whose last element is taken out is a snippet**, with an empty text and the stack's name.
8. **What arrives is made elements** of the tree: the inbox, files added or dropped, the pages of a PDF, the cuts of one area of a page (their series kept on the elements), each in the box that receives, not looked at.
9. **Where a snippet went is no longer kept** (proposal 9 of the plan): the filter *Used*, the mark of what was used in a project in the document pane, and the list of where it went are gone. A copy says where it came from (record 0142).
10. **The search through everything reads the tree**, and the notebook where no tree was made yet.

## Chosen in the building, to be told

- **The notebook's folder is the folder from before**, untouched, rather than a copy of it under `before-elements/` as the plan said: the tree has a folder of its own, so nothing of the notebook's needs to be copied.
- **A snippet's kind is read from its text**: one figure alone is an image snippet. Something written into an image snippet makes it a text with a picture in it.
- **The box that receives is a setting of Snippets** (`receiving`), and undone with the rest; the conversion carries it, and the files Snippets holds with what was read in them, which the first conversion left out.
- **A new image snippet's figure has the snippet's id**, as one made of the notebook has.
- **The surface of a box is still the notebook's surface**, reading and changing the tree. It and the surface of an element (record 0143) become one in stage 8, where what it has beyond the other (the strip, the widths of cards, files dropped, links drawn by dragging) is offered on any element.
- **What the plan said goes in this stage and stays for now**: the notebook's model, its rules of reading and `model/reshape.ts`, which a phone still uses until stage 6; `into-map.ts`, which puts snippets into a project until stage 7 makes the drags between the trees; the holder of the texts of snippets (`holder.ts`), now taking either, since a picture pasted into a snippet is made an image snippet beside it and not a picture of the library.

## What becomes of what is there

- The notebook is made a tree on each computer when Snippets is first opened in this version; nothing of it is lost (tried on made-up notebooks of every shape the notebook's tests know, and on a read-only copy of the owner's: 42 snippets, a stack and six boxes became 49 elements). The notebook's folder stays as it was.
- What a snippet said of where it went is not carried.
- A phone of this version still shows the notebook, which a computer no longer sends to once it has a tree: what is collected on a phone does not reach a computer until stage 6, which is given out with this one.

## What was tried

- `notebook/tree/snippets.test.ts`: a converted notebook read as the notebook read itself, record by record; snippets, stacks and their making in one change; stacks made, taken apart, put into and taken out of; boxes moved and deleted; tags; join; images shown anew; a stack emptied.
- `notebook/model/to-elements.test.ts`; the tests of the page, moved onto the tree (`*.test.ts` of `notebook/`); `search/notebook.test.ts`, a tree searched.
- `crates/server/tests/synchronization.rs`: the tree exchanged between two computers with the real server, and the notebook left once a computer has a tree.
- On a read-only copy of the owner's Snippets (2026-11-29, on the owner's leave): every record of the 42 snippets and the stack the same in the tree as in the notebook, the six boxes, the box that receives, the tags, 49 sources and 65 files with them; the page in the application, on a folder of the copy alone, showing them all, the notebook's folder unchanged, the tree not made again when opened again, no errors. The copy was deleted after.
- Every script of Snippets on the tree: `notebook`, `notebook-boxes`, `-stacks`, `-surface`, `-plugin`, `-import`, `-out`, `-finding`, `-from-file`, `-kinds`, `-search`, `-stack-long`, `snippets-into-map`, `snippets-book`, `pdf-to-stack`, `snippet-image-edit`, `split-image`, `split-pages`, `straighten`.
