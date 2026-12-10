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

## What Glaukopis makes, wherever it stands

Built the same day, on the owner's words: *Some books have a bibliography for each chapter. It should show the bibliography pertaining to the element it stands under, of course.* Changes 0118 in part (its rule that what is made below the direct children of the element typeset is the element's it stands under, left out when the book is printed and printed when the chapter is), and holds 0152 (Pandoc is asked for the citations, tree to tree).

### Context

A document was handed to the core with its parts beside its text: the direct children of the element typeset that are of a kind of the catalogue, each a branch of its own, with `order` saying where each stands among the runs of the text. An element of a kind Glaukopis makes (a title page, a half title, the keywords, a table of contents, a list of figures or of tables, a bibliography) deeper down was passed over by `walkDocument`: a bibliography under a chapter was printed when the chapter was typeset, and not in the book. The citations of a document went through Pandoc's citeproc once, for the whole of it.

### Decision

1. **What is made is printed where it stands, always, and is about the element directly over it.** Among the direct children of the element typeset it is a part, about the whole document, as before. Deeper down, within the text or within a part, it is a **section in its place** that says what it is about (`made` of `ExportSection`, `document::Made` in the core): the sections of everything printed of the element directly over it, in the list it stands in, from one up to another, that element's own section and all under it; and that element's details, its title (the title of its *Document properties*, else its name), subtitle, contributors, date and keywords, as `Project.documentOf` has them there. Where the element over it is the top of the list, the document itself or a part, it is about the whole list, and the details are the document's. A clone prints its original's branch: what is made under the original is about it as it stands there, from the clone's section, which prints the name, with the original's details. The section's heading is the element's name, printed over what is made, nothing where it has none, and its text follows what is made. `buildDocument` works the ranges out after the walk (`project/model/document.ts`); the lean document of the preview and its mark carry them, and the kind of every section, which they did not carry before.
2. **What each is about**: a table of contents lists the headings in its range, a list of figures or of tables those in its range, a bibliography the works cited in its range; a title page, a half title and the keywords print the details. The range begins after the heading of the element over it, so that a chapter's contents do not list the chapter's own name. The name over a table of contents or a list is unnumbered and in no table of contents, as the title of a list is not; the name over a bibliography is unnumbered and in the contents, as the bibliography's of the document is. What *Names printed* says of a level does not hide it, as it does not hide the name over a part Glaukopis makes among the direct children.
3. **How the core places it** (`export/made.rs`): as a document is prepared, each such section is given a number, and the sections where what it is about begins and ends are marked with it (`Section::bounds`, never sent). The converter writes a mark there, after the heading of the first and after the text of the last, and in the section's place what is made of it here, which is written for the kind of file before the sections are (`made::render`). After the citations are worked out, the marks are made what the kind of file reads (`made::finish`).
4. **A bibliography under an element has the citations under that element worked out by themselves** (`export/ranged.rs`): their numbers, their *ibid.* and the letters after a year begin anew there. A citation belongs to the nearest bibliography over it. A bibliography higher up lists everything cited under its element, also what stands under an element with a bibliography of its own; the citations there keep the form their own bibliography gave them. Citations with no bibliography over them are worked out together as before, and no bibliography is printed for them. The ranges nest as the elements do, and are worked out innermost first, each by a run of Pandoc's citeproc of its own, tree to tree, over its blocks alone, four at once where they lie side by side; then its citations are made the words or the notes they came to, which say what they cite, and its list and every entry in it are named by its number, so that the run around it neither works them out again nor fills its list, and a work listed twice has two places (`ref-N-key`). The run around is told of the works cited within (`nocite`). The run of the whole document comes last: for the pages before the tree is written (`ahead` in `export/mod.rs`, and nothing is then left for the old way of `both_ways.rs` to ask), and for every other kind of file in Pandoc's own conversion. A document with no bibliography below the top makes exactly the runs it made before.
5. **What each run gave is kept by what it was given**: the blocks of its range, the style, the works and the language, by a hash of them, two thousand runs at most, as the formulas are kept (`asked.rs`). A document set again after a change in one chapter asks citeproc for that chapter and the ranges around it, and for nothing else.

### What each kind of file does

| | Contents | Lists of figures and tables | Bibliography | Title page, half title, keywords |
| --- | --- | --- | --- | --- |
| The pages, PDF, Typst | An outline of the headings between the marks | An outline of the figures or the tables between the marks | Its own, citations begun anew | The element's details |
| LaTeX, and its PDF | The partial contents of `titletoc` (`\startcontents`, `\printcontents`) | Its partial lists (`\startlist`, `\printlist`); LaTeX's tables and figures carry no caption of LaTeX, so these lists are empty, as the document's own are | Its own, citations begun anew (citeproc) | The element's details |
| LaTeX for BibLaTeX | As above | As above | One with no bibliography under it: a section of BibLaTeX (`refsection`), its citations begun anew. One with bibliographies under it: what is cited under it, by a category of its own, numbered as the whole document, and the remarks say so. The bibliography Pandoc prints at the end is told of what the sections cite, where the document has a bibliography of its own | The element's details |
| Word | A field `TOC \b` bounded by a bookmark around the range, filled by Word as the document is opened | Fields of the captions' styles, bounded the same | Its own, citations begun anew | The element's details |
| Writer | A list of links to the headings, written out, without page numbers | A list of links to the captions, written out | Its own, citations begun anew | The element's details |
| Web page, e-book | A list of links to the headings | A list of links to the captions | Its own, citations begun anew | The element's details |
| Markdown | A list of links to the headings | A list of links to the captions | Not made: the citations are kept as written, for the program that sets them, and the remarks say so | The element's details |

Where the marks of a bibliography stand within a page of frames, not at the top of the document, its citations cannot be worked out by themselves: they are worked out with the rest, its list is empty, and the remarks say so.

### Measured

A book of thirty chapters, each of ten paragraphs that cite two of forty works, typeset for the pages (`export/made_tests.rs`, `thirty_chapters_measured`, a debug build on the owner's computer): with one bibliography for the book, 17 pages, 0.81 s the first time and 0.62 s after a change in one chapter; with a bibliography for each chapter, 38 pages, 2.43 s the first time and 0.64 s after a change in one chapter, which asks citeproc for that chapter alone.

### Why not otherwise

- *What is made printed only when its element is typeset*, as before: the owner said a bibliography under a chapter is the chapter's, in the book as well.
- *One run of citeproc for the whole document, with the lists filtered after*: the numbers, the *ibid.* and the letters after a year would run through the book, which is what a bibliography for each chapter is meant not to do.
- *The whole document's list, where a kind of file cannot make an element's*: it would print what was not asked for; the remarks say what is not made instead.

### Consequences

- A bibliography, a table of contents or a title page under a chapter now prints in the book, where before it printed only when the chapter was typeset.
- The preview carries the kind of every section, so an element of a kind of the catalogue deeper down is set by its kind's look in the preview as it already was in every export.
- The checklist says that works are cited and no bibliography stands where a citation has no bibliography over it anywhere, and no longer only where none stands directly under the element typeset.

### Choices made in building this, which the owner has not been asked about

- The range of a table of contents or a list begins after the heading of the element over it.
- The name over a table of contents or a list is in no table of contents; the bibliography's name is.
- The details under a part are the document's, as the brief has it for a part.
- Writer, the web, the e-book and Markdown have an element's contents and lists written out as lists of links; Writer could have its own index limited to a chapter, which knows only chapters of the first level.
- Word's lists of figures and of tables go by the styles the captions have, *Figure Caption* and *Table Caption*.
- Four runs of citeproc at once.

### Checks

- The interface: `project/model/document.test.ts` (the ranges, the details, under a part, through a clone, the lean document and its mark), `document/checklist.test.ts`, the numbers of the views (`figures/`).
- The core: `export/made.rs` (the numbers, the marks, the lists written out), `export/ranged.rs` (a range made out of reach, its names), and `export/made_tests.rs`: the contents and the tables of a chapter in the pages; a title page's details; numbers begun anew in each chapter (IEEE); notes begun anew in each chapter, with a bibliography of the book listing all (Chicago's notes); every kind of file, with the PDF of LaTeX; a range not asked for again, and asked for with the range around it after a change.
- The scripts: `e2e/parts-wherever.mjs`, new.
