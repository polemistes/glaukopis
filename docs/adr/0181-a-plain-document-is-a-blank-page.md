# 0181 — A plain document is a blank page

Date: 2026-12-10. Status: built the same day, on the owner's words of that day (the brief's section *a document and nothing on its page, the Inbox, and surfaces*). Stage 2 of `docs/plans/a-document-and-nothing-on-its-page.md`. Takes back 0155's title page at the head of a document where no element places it, and with it 0154's *Title printed* and *Name as a heading* of the document's own element; holds 0118's rule for the title page as for every other part.

## The owner's words

> When adding a new document, it will be of the type plain document. It has nothing, except the default font etc. that are needed to write plain text. You get a blank page. Nothing should enter the page or document before the user puts it there. We get a heading first when adding a new element. Before that we have plain text. This will work the same if you choose a sub-element as the where to start the typesetting.

Asked, they said that a plain page has no page number; that the name of a document stands only in the path and the list; that a title page is suggested by a type as the other parts are; and that nothing of how documents written before look is kept.

## Decision

1. **The plain document suggests no part.** Its contents are the text and where the notes go (`resources/templates/plain.json`, `Template::plain`). Its footer shows nothing: the core's own default, a number in the middle of the footer, stays, but the plain document says an empty footer, and so a plain page has no number. Every type that comes with the program and had a page number says it in its own look, the eleven based on the plain document that said nothing of their footer and the manuscript; what every other type comes to is exactly what it came to before (`templates/come-to.json` changed in the plain document's footer alone).
2. **No type places a title page.** A document of a tree is printed in the order of its tree and nothing else (`export::order`): the title page stands where an element of its kind does, and nowhere else, in every kind of file, as the table of contents and the bibliography already did. A document made elsewhere than of a tree, the sample pages of a type, is still printed in the order of its type's contents.
3. **What went with the title at the head goes**: whether the title is printed, in Look (*Title printed*) and of the element printed (`Document.title_printed`); and *Name as a heading* on the top of a document, which is under nothing. The name of the element the typesetting starts at is the title and never a heading, whatever it says of itself; *Name as a heading* of any other element, and *Names printed* of a level, stay.
4. **The title stays a detail of the document**: the element's name, or the title written in *Document properties*. It is what a title page prints, what a header or a footer prints where it is asked to, and what the files carry as their own: the PDF's properties, Word's and Writer's, the e-book's package, the head of a page of the web, the metadata at the head of Markdown. No kind of file sets a title block of its own where no title page stands.
5. **The text view begins with the text.** The name of the element in view is not drawn over its text, at the top of a document or in an element entered under it; the names of the elements under it are the headings. What was done from that name is done elsewhere:
   - it is **renamed in the path**: a press on the last crumb, where one is, makes the name editable in place; Enter keeps it, Escape or leaving the field leaves it as it was. The document's name is renamed as the list renames it, which is the same name. F2 in the text of the element in view, and *Rename* in its menu, do the same;
   - a **right-click on the last crumb** opens the menu of the element in view, as the text or the diagram of the side has it;
   - **going up** is the path's and Alt+Shift+Up's, which work with the cursor in the text;
   - **Shift+Tab** folds and unfolds everything under the element in view from any name or text where nothing else takes it.
6. **The diagram is not the page**: the box of the element in view stays there as it was.
7. **A type of its own for an element** holds where the typesetting starts at that element, or under it, and not higher up. The type of what is typeset is that of the element it starts at, as `Project.documentOf` reads it. The look of a stretch within it, an element under it that has a change of its own in Look (record 0059), is what the look comes to at the element the typesetting starts at, with the changes of the elements from there down to it laid over in order, its own last (`documents.formatWithin`, used by `looksWithin`): its own document type, and its reference style, are not read. Before, such a stretch was given the look of its own type (`formatFor` of the element), which went against the owner's rule; a chapter with a type of its own and no change of its own in Look already had the look of what was typeset. A test says both (`preview/documents.test.ts`).

## Why not otherwise

- *The title at the head, as 0155 had it*: it is text on the page that the writer did not put there, which is what the owner asked to be rid of.
- *An empty footer as the core's own default*: the bare look is what every look is said against; changing it would change what every saved look of a writer means. The plain document says it instead, and the types say what they had.
- *The name over the text, kept for renaming*: the owner said the name stands in the path and the list. The path is where one is, and is always there.

## Consequences

- A new document typeset is a blank page until something is written; its first element's name is its first heading.
- A document written before prints without the title it had at its head, until an element of the kind *Title page* is put in. Nothing is converted, and nothing written is lost.
- The row of the name of the element in view had a grip, a fold mark, the number of the outline, the number the heading prints, a kind's chip, the time of a timeline and the button that went up. They are gone with it: the element in view is not dragged within its own text and is never folded there; going up is the path's and Alt+Shift+Up's. Its open comments and those who share the document and are at it are marked beside the first line of its text.
- A chapter typeset from the top of a book, which has a type of its own and a change of its own in Look, now prints as the book with its change, where it printed in its own type's look.
- The text of the element in view is never closed when it is empty, as the text of an empty element under it is: with no name over it, it is all there is to press on an empty sheet. It is a line high, takes a press and the cursor, and a press on the empty page below it goes to it. Built first without this, an empty document shown again from the diagram was a blank sheet that took no press (`e2e/editors.mjs` found it).

## Choices made in building this, which the owner has not been asked about

- Leaving the field of the name in the path leaves the name as it was, as Escape does.
- Shift+Tab folds and unfolds everything from a text as well as from a name, wherever nothing else there takes it, as a list does.
- The comment mark and the marks of the others at the element in view stand beside the first line of its text.
- The plain document's footer keeps *not on the first page*: where the writer turns the numbers of the pages on, the first page has none, as before.
- The look of a title page in *Parts* is shown only where an element of its kind stands, as for the other parts.
- F2 in the text of the element in view, and *Rename* in its menu, write its name in the path; elsewhere F2 goes to the name of the element the cursor is in, as before.

## Checks

- The core: `export::tests::the_order_of_a_tree_is_the_documents`, `the_title_page_stands_where_its_element_does_and_is_set_in_its_frames` and `a_document_without_a_title_page_carries_its_title_and_prints_none`; `templates::chain::each_type_comes_to_what_it_came_to` with `come-to.json` changed in the plain document's footer alone. The tests of the export that leaned on the title page of the plain document's contents are given those contents as a type of their own (`with_title_page`).
- The interface: `project/model/document.test.ts`, `project/text/layout.test.ts`, `document/composition.test.ts`, `preview/documents.test.ts`.
- The scripts: `e2e/blank-page.mjs`, new, and those of the parts it changed, as the commit says.

## Addendum, 2026-12-10: Find in the text does not search the name of the element in view

Built with the rest, the search over the text view still searched the name of the element in view, which the text no longer shows: *Find* counted what stood in it (*2 of 7* where the text showed six), went to it without showing anything, and *Replace all* changed the name unseen. The text view now tells the search which element's name it does not show, and that name is not searched there (`search` of `search/searching.ts`, `nameless`); the edit box of an element, which shows its name, searches it as before. The test is `search/search.test.ts`, *leaves out the name of the element whose name is not shown*; `e2e/search.mjs` counts what the text shows.
