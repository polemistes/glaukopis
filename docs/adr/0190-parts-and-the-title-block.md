# 0190 — Parts and the title block

Date: 2026-12-11. Status: built the same day, whole, on the owner's words of that day (the brief's section *parts, the title block, and the look of a part*) and by `docs/plans/parts-and-the-title-block.md`. Changes in part what 0038, 0118, 0154, 0181 and 0182 say of the name *Title page*, of the word *kind* for what an element is, and of where the page of a part ends.

## Context

A part on a page of its own was broken off wrongly. The break was written straight after what Glaukopis makes of the part, so that the element's own text went to the next page; and where the element had no text, what followed stood on the part's page. What an element is in the document was called its *kind* in its menu and its dialogs and a *part* in Look, while paragraphs and words have kinds too. A *title page* had a page of its own only where its look said so. A part could be added in Look and nowhere in the text, and from the name of a part in the text there was no way to how it looks.

## Decision

1. **The page of a part holds what is made of it, then its own text, and what follows begins on the next page**, whether the element has text or not, and the same in every kind of file. Where such a page begins and where it ends are written as two marks in the document's tree (`own_page_begins` and `own_page_ends` in `document/pandoc.rs`), in one place for every kind of part, and settled when the whole document is made (`settle_pages`): two that meet are one break, and none is written at the head of the document or at its end. The e-book and the web page have the element in a division that the style sheet breaks at.
2. **A part on a page of its own that prints nothing is an empty page**, so that a page can be left empty by will.
3. **Whether a part has a page of its own is asked of every part the same way** (`PartInfo::own_page`), also of what Glaukopis makes: the contents, the lists, the bibliography and the keywords stand on a page of their own where their look says so, which the setting offered before and did nothing for. That the text of a dedication stands some way down its page is a thing of its own (`look.own_page`), and is not so for what Glaukopis makes.
4. **How the title is set holds also where it is set for the title block's element alone**, since the rules of that element's look are in force before what is made of it is written.
5. **The part is called *Title block*** (*Tittelblokk*) in every word the writer sees. Its id stays `title-page` in the code, the types and the documents.
6. **Every type of a book has the title block on a page of its own**: *Academic book* says it, and the publishers' books, which are based on it, follow. Two of those that said it themselves no longer do. *Thesis* and the types of articles are as they were.
7. **What an element is in the document is its *part***, in every word the writer sees. *Kind* is left to paragraphs and words. The code keeps its names, and so do the attributes *Kind*, *Time* and *Left out* written into the mind maps of other programs, which are read by those names.
8. **Insert has *Part***: the parts the type suggests under the type's name and in its order, a line, every other that comes with Glaukopis, a line, the document's own in their colours. The lists are those of *Add a part* (`partsOffered`), and an element is made and named by the same code (`look/adding-parts.ts`). Nothing marks a part the document has. The new element stands after the one written in; from the text of the document's top, first under it. One step of undo.
9. ***Edit look*** stands beside the name of the part over an element's title in the text where the pointer is over the name, and in the element's menu after *Part*, where the element has one. It asks Look for the part as a chip pressed on the pages does (`look/part-look.ts`), the part at the top with its rows; but the changes hold for all that is typeset, as under *Parts* in Look, and not for the element alone, which the line *These changes hold for* offers (`LookRequest.of`). Whether a part has a page of its own, and whether the title block is anonymized, are the document's, and set for one element they would do nothing, or leave the names where nobody looks. The title block is asked for as a part, so that *On a page of its own* is among its rows; the bibliography by its own name, with its own rows. A part of one's own is looked for as what it is in the document. One that is nothing in particular there has no rows in Look, and Look opens at *Parts*.
10. **The pane turns to the side the element is in** where it showed another side that does not hold the element; and where it stands in a window of its own, Look is asked there (`LOOK` in `typesetting/between.ts`), which the ways into Look from the text did not do before.

## Why not otherwise

- *The break written in the show rule of Typst and in the preamble of LaTeX*: the rule sees what is made and not the text after it, and each kind of file would have its own answer to where two such pages meet.
- *The part named *Title page* where its look gives it a page, and *Title block* elsewhere*: one thing with two names.
- *A list of parts of its own for Insert*: it would come to differ from the list in Look.
- *The changes of Edit look set on the element, as the chip sets them*: built so first, and the script of it showed that *On a page of its own* then did nothing.
- *Rows of a look for a part that is nothing in particular in the document*: it is printed as an ordinary section, and the core has no look to keep for it.

## What follows

- A document holds its type as it was when the type was chosen (0184): the books made before have the title block as they had it until their type is chosen again.
- Where the title has a page of its own in an article (the professional papers of APA 7), the abstract, the keywords and the text now begin on the page after it. Before, the abstract and the keywords stood on the title's page, and the text began a new one.
- A chip pressed on the pages still sets the changes on the element it stands in. *On a page of its own* does nothing set so, and *Anonymize the title block* leaves the names out of the title but not out of what the file says of itself. It was so before. Not changed here; asked of the owner.

## Where it is tried

The tests of the core typeset and count the pages (`a_part_on_a_page_of_its_own_…` in `export/mod.rs`); `every_type_of_a_book_has_the_title_block_on_a_page_of_its_own` in `templates/chain.rs`; `adding-parts.test.ts` and `part-look.test.ts` in `src/lib/look/`; `e2e/insert-part.mjs`, and the window of its own in `e2e/typesetting-window.mjs`.

## Addendum, 2026-12-12: a part put before the document's own text, and an element deleted with its text kept

On the owner's words of that day (the brief's section of 2026-12-12): a title block added to a plain document did nothing, and an element could not be deleted without its text.

**What was wrong.** The text of the top of a document stands before every element under it. *First under the top* (decision 8) was therefore after the whole text: in a plain document of some pages the title block was made at the end, out of sight, and nothing could be moved before the text. And *Part* in the menu of the top, which a right-click in a plain document's text opens, made the top itself the part, which is printed nowhere and shown nowhere.

1. **A part that belongs in front** (the group `front` of the catalogue, or a part of one's own based on one) **stands before the text of the element it is put under.** That text is made an element without a name, first under it, which prints no heading (`Project.textToElement`); the part stands before it. So from *Insert* in the text of the top, wherever the cursor is, and from *Add a part* where the element typeset has a text. Every other part is placed as before. One step of undo.
2. **The text goes to the element put in**, the cursor at the end of its name; where it stands outside what is in view, the side goes to where it is.
3. ***Part* in the menu of the top puts a part in**, the list and the placing those of *Insert*. A part the top has from before it was a document of its own can be taken away there.
4. ***Delete, keep the text*** in an element's menu: its text goes to the end of what stands right before its name in the document, which is the last element under the one before it at its level, or that one; with none before it, the element over it. The name goes. With sub-elements too, *Delete, keep the text and the sub-elements*, those one level up as before; *Delete and promote sub-elements*, which lost the element's own text, is left to an element without one. It is not offered where what is before is a clone, which has no text of its own.
5. **Backspace in the empty name of an element with a text and nothing under it** does the same, the cursor where the two texts meet.
6. **The comments on the passages of a text that is moved stay on their words** (`model/changing/texts.ts`), by the places of the words in the text; those on the element itself go with it. *Join to the element above*, which lost every comment of the one joined, is made of the same function and keeps them all.

Why not otherwise:

- *The text made the title block's own*: it would be the title block's text in every kind of file (the style *Title Page Text* in Word), on the title's page where the block has a page of its own, and no other part could be put between the two.
- *The title block printed before the text of the top though it stands after it*: the document is printed in the order of its tree (0181).
- *The text put at the end of the one before at the level, before what is under that one*: the text would move in the document.

Tried in `model/texts.test.ts`, `look/adding-parts.test.ts`, `elements.test.ts`, `e2e/delete-keeping.mjs` and `e2e/blank-page.mjs`.
