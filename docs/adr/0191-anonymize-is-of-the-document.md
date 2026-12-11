# 0191 — Anonymize is of the document

Date: 2026-12-11. Status: built the same day, whole, by `docs/plans/anonymize-and-document-properties.md`, on the owner's words of that day (the last section of the brief under it). Supersedes in part 0055, 0131 and 0154, in which the look of the title said whether a document is anonymous, and the last point of *What follows* in 0190.

## Context

Whether a document names its contributors was a row of the look of its title, *Anonymize the title block*, and did far more than the row said: it took the names out of the header and out of what every file says of itself. Being of the look, it came with document types: choosing one of fourteen took the writer's name out of their document without a word. Set for the title block's element alone, as a chip pressed on the pages sets a change, it left the names in the header and in the files. And the last was one case of a fault: much of what Look offers of a part did nothing set for one element, since the core asked the look of the document.

## Decision

1. **What is set of a part for one element holds there.** What a section or a part is where it stands, its own look or that of the nearest element over it that has one, is settled once before anything is written (`document/there.rs`: `There`, the look and what it makes of the part), and everything that writes asks it there: whether the part has a page of its own, what the title block shows, the labels of the abstract and the keywords. The look of an element is entered before what is made of it also where its part has no page of its own. In Word and Writer one stretch still cannot be set in other type than the rest, as before; what a page holds and what is shown hold in every kind of file.
2. ***Edit look* opens with the changes holding for all that is typeset**, as before. The reason 0190 gives, that set for one element they would do nothing, is gone; what is left is that this is what *Parts* in Look does, and that the line *These changes hold for* offers the element.
3. **Anonymize is a setting of the document**, in Document properties under *Details*, kept with the other details and inherited down the tree as the contributors are. Of what is typeset, what holds for the element it starts at holds for the whole: the same setting on an element under it says nothing there.
4. **The contributors are taken out of the document once, before anything is made of it** (`Document::for_readers`, at the three doors of `export/mod.rs`): its own and those of the chapters whose title blocks would name them. Nothing written after asks whether it may name anybody, and so nothing can forget to. Only the images ask the setting, to go in without what they say of themselves.
5. **No look and no type turns it on.** `title.anonymous` is gone from the look, from the types that come with Glaukopis and from Look. What a type *asks for* stays (`requirements.anonymous`): the checklist says it where the setting is off, and where to turn it on.
6. **A name that stands in the text is said, and nothing is changed.** Under the box, as soon as it is checked, and in the checklist of a document that is anonymized: the elements in which a contributor is named, and the header and the footer where the writer's own words name one, each to be pressed (`document/names-in-text.ts`). A name is found whole in its two orders, with capitals or without, and the last name alone where it has a capital; whole words only, letters with and without accents alike. Citations and the bibliography are passed over, the contributors' own works too. Nothing is said when a document is exported or printed.
7. **Document properties has a button** at the end of the row over the text, before Typesetting, for what is typeset of the side, and **an entry in the menu of a document in the list**, after *Rename*, for the document whole, which is opened where it is not open.

## What was written before

A document whose own changes of its look said that it was anonymous has the setting in its place, on the element that said it; one that said it was not has the change taken away (`anonymityOut` in `project/model/migrate.ts`). **A document that was anonymous only because its type made it so is no longer anonymous**, and the checklist says that the type asks for it. A type of the writer's own, and the type a document holds, may still say the old thing: it is passed over where it is read and where looks are compared.

## Why not otherwise

- *The setting left in the look, and made to hold wholly wherever it is set*: a type would still bring it, and whether somebody is named is no matter of how a document looks.
- *Each place that names somebody asking the setting*, as eight did: the ninth would not have.
- *The names taken out of the text too*: the program cannot know which words are to go, or what should stand in their place.

## What follows

- A name with an ending is another word: *Berges*, the Norwegian genitive, is not found as *Berge*. Whole words were asked for, so that *Bergen* is not taken for *Berge*.
- The title and the subtitle written in Document properties are looked through as they stand in the window; pressing the name of the document itself goes to it in the text.

## Where it is tried

`export/there_tests.rs` (one dedication on a page of its own and another not, a chapter's title block without its authors, in each kind of file) and `export/anonymous_tests.rs` (every kind of file of a document with an author, an editor, a translator, a chapter by another, the names in the header and the footer and a photograph that says who took it: none of the names in any of them); `names-in-text.test.ts`, `checklist.test.ts`, `migrate.test.ts`; the scripts `insert-part`, `anonymize`, `without-details` and `document-properties`.
