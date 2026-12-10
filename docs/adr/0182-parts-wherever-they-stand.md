# 0182 — Parts wherever they stand

Date: 2026-12-10. Status: the first half, *Look*, built the same day, on the owner's words of that day (the brief's section *a document and nothing on its page, the Inbox, and surfaces*). Stage 3 of `docs/plans/a-document-and-nothing-on-its-page.md`. Changes 0118 in part (its sixth decision: *Parts* in Look lists what the type suggests, each with *Add*, and *Another part…* the rest) and 0038 in part (the kinds of an element's menu, with *More…*). The second half, what Glaukopis makes wherever it stands, is added below as its own section.

## The owner's words

> Look shows the parts that are in the document. Parts are added from a list of their own, which no part leaves by being added. Any document can add any part, also those its type does not have, and take a part away by deleting its element. A document type suggests its parts and puts none in; the title page is suggested as the others are. A part can stand in several places of a document. The parts of a document stay when its type is changed.

## Look

### Context

*Parts* in Look listed what the document type suggests, in its usual order, each kind with an *Add* beside it and the elements of that kind standing directly under the element typeset; then the kinds the document had that the type did not name; then *Another part…* with the rest of the catalogue. A part that stood deeper, a bibliography under a chapter, was not there at all, and a kind of which a document prints one left the list of *Add* once it stood. The title page had its rows whether an element of its kind stood or not, until 0181. The kinds of an element's menu were those of the document, then the parts the type named or the document used, then *More…* with all of them.

### Decision

1. **Parts lists the parts that stand in what is typeset, and no other** (`ContentsSection.svelte`; `partsInDocument` in `document/stands.ts`). A kind is listed where an element of it, or of a kind of the document based on it, stands anywhere under the element typeset, printed and under nothing that is not printed. The kinds stand in the order their first element stands in the tree, each once, with its elements under it in the order of the tree; each goes to its element when pressed, and has *How it looks* under it. An element that stands under another than the element typeset says that element's name beside it, small, so that the bibliographies of two chapters are told apart. The later ones of a kind a document prints one of, among elements beside one another, say *Only the first is used*, as before. A document with no part lists none. The title page is a part as the others, with no rows of its own apart from an element.
2. **One list to add from: *Add a part***. It offers every part of the catalogue, those the document type suggests first, in the type's order, a line, then the others in the catalogue's order. Nothing leaves the list: a part the document has is offered again, also one it prints only one of. The one chosen is made an element of its kind, last under the element in view of Look, named as *Add* named it, in one step of undo; it is printed where it stands, and moved in the tree to where it is wanted. The *Add* beside each kind and *Another part…* are gone.
3. **The kinds an element can be made** are, after the kinds of the document, every part of the catalogue in one list, in the order of *Add a part*, whatever the type lists as its kinds; *More…* is gone. One function gives both lists their order (`partsMenu` in `project/parts.ts`).
4. **A document type of one's own being edited keeps its Parts**: there the list is what the type suggests, each with its × that takes it out of the type, and the button that puts a part into the type is ***Put into “{ name }”…***, as the × is *Take out of “{ name }”*. *Add a part* is there too, and adds an element to the document.
5. **The parts of a document stay when its type is changed**: they are elements, and Look lists them as before.
6. **The list is walked once, and not for a word typed.** It is walked from the tree, and walked again only when the shape of the tree, the kinds of the document, the kind of an element or whether an element is printed changes: the project counts the changes of the last two (`Project.elementKinds`), and the walk reads each element without following it. The names are read row by row. A document of thousands of elements is not walked on every keystroke.
7. **A clone is listed as the element it is**, where it is of a kind, and what it prints of its original is not walked into: the list is of what stands in the tree under the element typeset, and pressing a part goes to its element. A clone has nothing under it of its own, so the walk cannot go round.
8. `partsStanding`, the kinds directly under an element, stays what it was for the checklist and for a document type made from a document.

### Why not otherwise

- *Only the parts directly under the element typeset*: a bibliography under a chapter is a part of the document, and the owner said a part can stand in several places.
- *A part that stands taken off Add a part*: the owner said no part leaves the list by being added.
- *What a clone prints of its original listed too*: it stands elsewhere in the tree, and pressing it would go to an element outside what is typeset; and the walk would have to guard against going round.

### Consequences

- A new document, which is plain and suggests nothing (0181), shows under *Parts* only *Add a part*.
- What the checklist says of the order of the parts, and of a second of a kind beside the first, is as it was.
- The words `look-parts-add`, `look-parts-another` and `parts-more` are gone from every language; `look-parts-add-a-part` and `look-parts-put-into` are new, in English and Bokmål.

### Choices made in building this, which the owner has not been asked about

- The parts are listed by kind, each kind once with its elements under it, and not one row for each element.
- The menu of an element's kind is one list, without *More…*.
- The button that puts a part into a type being edited is *Put into “{ name }”…* (*Legg inn i «{ name }» …*), and no longer *Another part…*, so that it is not taken for *Add a part* beside it.
- A clone is listed as itself where it is of a kind, and nothing of its original is listed through it.

### Checks

- The interface: `document/stands.test.ts` (the walk: at any depth, a kind of the document, what is not printed, clones, only under the element asked for), `document/stands-followed.svelte.test.ts` (words typed and a name changed do not walk it again; the tree, a kind and what is printed do), `look/ContentsSection.test.ts`, `project/parts.test.ts`, `project/elements.test.ts`.
- The scripts: `e2e/parts-list.mjs`, new; `e2e/parts-in-order.mjs`, `templates.mjs`, `one-form.mjs` and `blank-page.mjs` through *Add a part*, with `addPart` of `e2e/harness.mjs`.
