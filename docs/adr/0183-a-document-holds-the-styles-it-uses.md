# 0183 — A document holds the styles it uses

Date: 2026-12-10. Status: asked for by the owner on 2026-12-10 (their words are in the brief, *a document and nothing on its page, the Inbox, and surfaces*); stage 4 of `docs/plans/a-document-and-nothing-on-its-page.md`.

## The owner's words

> It should also be allowed to edit details in the citation style, or create a new style from scratch or based on another style.

> Perhaps we should just make it easy to make one's own styles. They should of course be part of the document when used.

> Styles should always be carried in the document. A new version of Glaukopis may change the stock style. Then an older document should not take the new version of the style, should it?

> Only styles used come with the document. We should not have chicago as the default style, but a common but smaller one.

## Why

A document was typeset with the style of its id as the computer it was on had it. A new version of Glaukopis that changed a style that comes with it changed every document written before; a style of one's own changed for one document changed every other that used it; and a document shared, or carried in a file, to someone without the style fell back on another without a word. A style is a named thing that the writer makes their own; a document is set as it was when its style was chosen.

## What was decided

**A document holds the styles it uses, each as its CSL, in the document itself.**

- The styles it uses are the style its look comes to at the top, and at every element that says a document type or a look of its own. Each is held under its id, with its title and its text, in the document (the map `styles` of the Yjs document), so it goes wherever the document goes: to the writer's other computers, to those it is shared with, into the file of a document and back, and into the readable Org copy (a block `#+BEGIN_SRC xml :style <id>`), from which a document is made whole again.
- **The copy is taken when a style is chosen**: in the row *Reference style* of Look, in the browser of styles, by *Look as in…*, by a document type chosen, or by anything else that changes which style the look of an element comes to while the document is open. **And when the document cites and lacks the copy** of a style its look names: the first citation put in, one pasted, brought in with a file, arriving from another computer, or a document written with an earlier version opened. That is one watcher of an open document, not a hook in each way a citation can come. **A document that cites nothing and in which no style was chosen holds none.**
- **Choosing the style again takes it as it is now** on the computer. Nothing else replaces a copy: not a new version of the program, not a change of one's own style of the same id, not another computer's style of the id.
- When a style is chosen, the copies that no element's look names any longer are let go.
- **Typesetting and every export read the style the document holds**, never the one of the same name on the computer: the request for a document carries the text beside the id, and the core writes it into the work folder of the request for Pandoc. What is copied of a citation is written by the document's copy too. What is the library's own and of no document (references copied, the list of files) stays by id.
- A text held that is no style is set aside for Harvard, as a style that cannot be read is, and the remarks of the document say so. A style named that is neither held nor on the computer is Harvard too.
- **Look names the style as the document holds it.** Someone who does not have it on their computer sees it named, with *(kept in the document)*, and can typeset and change it; the checklist asks the held copy whether the style makes a bibliography.

**Changing a style stays as it is**: what is changed is saved as a style of one's own, with a name, and the document takes that one, and so its copy.

**New style…**, in the browser of styles and under the reference style in Look: a name, and what to begin from, which is a shape, *Author and date*, *Numbers* or *Notes*, or a style there is on the computer, found by the words of its name. It is saved as a style of one's own under the name, the document takes it, and it opens in the editor. A shape is the smallest working style of its kind, written for this (`resources/csl/shapes/`, not among the styles listed): a book, a chapter in an edited book, an article, a thesis and a web page, editors and translators where there is no author, *et al.*, a letter after the year where one author has two works of a year, and a locator.

**The plain document's style is Harvard (Cite Them Right)**, 11 KB, where Chicago's notes and bibliography is 243 KB. A citation in a plain document is *(Nagy 1979)*, not a note. Every type that comes with the program and came to Chicago's notes and bibliography by following the plain document names it itself, so that each comes to what it came to before. Where no style can be read, the core falls back on Harvard.

## Not otherwise

- **A copy is not taken of every style a document might use**, nor of the plain document's in a document that does not cite: only what is used goes with a document, as the owner said.
- **No hook in each way a citation arrives**: there are many (put in, pasted, dragged, a file brought in, another computer, an earlier version), and one watcher of the open document sees them all.
- **The computer's style is not compared with the copy**, to offer the newer: a document is set as it was until its style is chosen again.

## What is not kept

Nothing of the styles of documents written before is kept or converted: such a document takes its style as it is on the computer the first time it needs it. A document whose look named no style of its own, written with the plain document, now cites as Harvard does where it cited in Chicago's notes before.

## Choices made in building this, not confirmed by the owner

1. **The shapes' order is the conventional one** of each kind: author and date as Chicago's author-date has it; numbers in square brackets, the year after the publisher; notes in Chicago's way, a short form when a work is cited again, and no *ibid.*
2. **"Any style there is"** to begin from is every style on the computer, found by the words of its name as the browser of styles finds them; a style not on the computer is fetched in the browser first.
3. **The editor begins from the copy the document holds only where the computer lacks the style**; where the computer has it, it begins from the computer's, as before.
4. **Copies are let go only where a style is chosen** (Look, *Look as in…*, Reset, a document type chosen); the watcher only takes. A copy let go is not brought back by undo: undo of a choice takes the style again as the computer has it, where the document cites.
5. **A style is taken though the document cites nothing where the style its look comes to changes while it is open**, whatever changed it, so that a choice made in Document properties is held as one made in Look is.
6. **The same style chosen again in the list of Look** does not reach the program, which hears no change; choosing it in the browser of styles, or another and back, takes it anew.
7. **The copy taken by the watcher is written as the program's own change, not the writer's**: the writer's other computers are not told that the document was written in.
8. **The record of a copy is its id, its title and its CSL**, and nothing else.

The checks: `crates/core/src/styles.rs` (`the_style_a_document_holds`, `the_shapes_come_with_the_application_and_are_no_styles_of_the_list`), `crates/core/src/export/mod.rs` (`a_document_is_set_with_the_style_it_holds`, `the_shapes_set_the_usual_kinds_of_work`), `crates/core/src/templates/chain.rs` (`each_type_comes_to_what_it_came_to`, with only the plain document's style changed); `project/model/project.test.ts`, `preview/held-styles.svelte.test.ts`, `preview/new-style.test.ts`, `org/of-project.test.ts`, `home/project-file.test.ts`; `e2e/styles-held.mjs`.
