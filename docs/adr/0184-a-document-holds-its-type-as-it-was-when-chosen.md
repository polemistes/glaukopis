# 0184 — A document holds its type as it was when it was chosen

Date: 2026-12-10. Status: asked for by the owner on 2026-12-10 (their words are in the brief, *a document and nothing on its page, the Inbox, and surfaces*); stage 5 of `docs/plans/a-document-and-nothing-on-its-page.md`. Changes 0149 (a change of a type, and of the plain document, reached every document of it) and 0038 (a project kept copies of the writer's own types), in part.

## The owner's words

Asked whether a document should keep its document type as it was when it was chosen, the owner answered:

> If it is possible.

and of what it costs, that *Save to the type* no longer changes the other documents that have the type, the plan's choice was accepted.

## Why

A document was set with its type as the computer it was on had it at that moment. A new version of Glaukopis that changed a type that comes with it changed every document written before; *Save to the type*, from one document, changed every other document of the type; a change of the plain document reached every document that did not say otherwise; and a document shared, or carried in a file, to someone without a type of the writer's own was set from copies of the types laid down their chain over what that computer's plain document came to. A document is set as it was when its type was chosen, as it is with its reference style (0183).

## What was decided

**A document holds what its type came to when it was chosen**, kept with the element whose type it is.

- What is held is the type as it was, its id and name, the parts it suggests, the kinds and kinds of paragraph it puts in hand, the keys of the kinds, what it requires and what is made of it, and what it came to, its look whole (what the core's `Templates::comes_to` gave), the reference style among it. It is the element's own value `heldType` in the document, beside what the element says of its document and not in it, so that a title or a date written does not write it anew (`project/model/changing/held-types.ts`). It goes wherever the element goes: copied or moved within a document or into another, to the writer's other computers, to those the document is shared with, into the file of a document, into the readable Org copy (a block `#+BEGIN_SRC json :type` under the element's headline).
- **Where it is held.** The type of what is typeset from an element is held by the nearest element at or over it that says a type, or else by the top, which holds the type a new document was given (`holderOf`, `heldAt` in `preview/documents.svelte.ts`). An element that says a type and holds another, or none, is read as lacking it.
- **Taken** as the computer has the type then:
  - **when a type is chosen**, in the chooser or by *Save as document type…*, in the step of undo of the choice; **choosing the type the element has already takes it as it is now**. At the top of a document the type chosen is said as well as held. An element under the top that chooses the type it follows takes it anew where it is held, the element over it or the top, and goes on following;
  - **where it is lacking**, by one watcher of an open document (`preview/held-types.svelte.ts`, `holdTypes`): a new document, whose top then holds the plain document, or the writer's usual type, as it was when the document was made; a document written before; an element that says a type and holds none, as one arriving from another computer. This is the program's change and no step of undo, and the writer's other computers are not told that the document was written in. Where the computer lacks the type, another element of the document that holds it gives it; where none does, the document is read as the plain document until a computer that has the type gives it.
- **Read** by everything about a document: Look, the typesetting and every export, printing, the checklist, the keys of the kinds, the kinds offered in an element's menu, *Add a part* and Look's *Parts*, the reference style a document's look comes to, the search through everything. The type as the computer has it is read only where the type itself is meant: the chooser's list, *Look as in…*, a type being edited and saved, a type taken to be held.
- **Nothing reaches it afterwards.** Not a new version's types, not the writer's change of a type or of the plain document, not the usual type changed in the settings.
  - ***Save to the type*** changes the type on the computer as before; the document it was pressed in then holds the type as it is now and its changes are taken off, so that it looks as it did, in one step of undo. No other document changes. A plain document putting its changes into the writer's plain document does the same.
  - **A type of one's own edited in Look** is written as it is changed, through *Save to the type*, so the document it is edited through holds it as it is saved, and shows the type. Its name, its kinds and its parts changed in Look are saved to the type as the computer has it, and the document holds it anew. Other documents of the type do not change.
  - **A type deleted** is kept by the documents that hold it, and they are set as before. The question before deleting says so.
- **The top of Look** counts what the document sets otherwise than the type it holds: the changes are written against what it holds.
- **Someone who does not have the type** sees it named in the chooser among their own, *Kept in the document: not among your own document types on this computer.*, chosen, and in Look as *Gentium book (kept in the document)*; the document is typeset the same. It can be chosen for another element of the document.

**The copies of types a project kept** (the map `templates` of the document, `keepType`, `keepTemplate`, `templateCopy`, the laying of copies down their chain, the Org copy's `:template` blocks) are gone: what is held takes their place, and nothing else needed them.

**The watcher of the styles held (0183) is mended with it.** It read every element's record within its effect, and so ran, walking every element, on every keystroke. Both watchers now follow a count of the document's that rises only when what an element says of its document, or the type it holds, changes, when elements come or go, and when the shape of the tree changes (`Project.documentsSaid`), and read the elements without following them; the style watcher follows besides when a type the computer has is worked out (`documents.workedOut`). A test holds a text written to running neither.

## Not otherwise

- **Not what a type has otherwise than its base**, nor a document's look against the core's bare look: a new version can change either.
- **Not in what the element says of its document**, the record `document`: a title, a date, a look changed would write the kilobyte or two of the type anew each time.
- **No copy kept of every type the document might use**: only the types elements say, and the top's.

## What is not kept

Nothing is converted. A document written before holds no type, and is given the plain document, or its type, as the version that opens it has it, the first time it is opened by it. The copies of the writer's own types a project kept are no longer read: where a computer does not have such a type, a document written before that says it is set as the plain document until a computer that has the type opens it. Nothing written is lost.

## Choices made in building this, not confirmed by the owner

1. **The top says the type it holds once one is chosen for it**; a new document's top says none and holds the usual type.
2. **An element under the top that chooses the type it follows** takes that type anew where it is held, and goes on following, rather than being given a type of its own.
3. **What is held of the type keeps what it said of its look otherwise than its base**, which is only told of (whether it names a reference style of its own); the document is set with the look whole.
4. ***Save as document type…*** from a document that holds its type otherwise than the computer has it, or a type the computer does not have, makes the new type of what the document shows otherwise than the type it is based on as the computer has it, the plain document where the computer lacks the type, so that the document looks the same after.
5. ***Reset*** of the writer's changes of the plain document, in the chooser, has the document it is pressed in hold the plain document as it then is, as *Save to the type* does.
6. **The words of the question before deleting a type** say *Documents that have it keep it as it is.* (*Dokumenter som har den, beholder den som den er.*); the other languages fall back on English until translated.

## Checks

`project/model/project.test.ts` (*the document type an element holds*: kept with the element and the same object while it is the same, not written anew by a title, a text or a date; told by its id; no step of undo where it fills in, undone with a choice; copied with the element and to another copy of the document; read from what was saved); `preview/held-types.svelte.test.ts` (a new document given the plain document and the writer's change of it not reaching it; a type changed on the computer leaving the look as it was, chosen again followed, the count of changes at the top of Look the same; *Save to the type* changing the type and that document and not another; the plain document likewise; a type deleted kept, named and set as before; an element's own type read where the typesetting starts there, and back to following; elements copied into another document keeping what they hold; the two watchers not run by a text written); `preview/documents.test.ts`, `document/composition.test.ts`, `look/ContentsSection.test.ts`, `project/elements.test.ts`, `home/project-file.test.ts` (a file of a document written and read back holds its type), `org/` (the Org copy with the type an element holds); `e2e/types-held.mjs`.
