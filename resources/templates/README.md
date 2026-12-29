# The templates that come with the application

A document type says what a document of its kind consists of: the parts in
their order, the kinds of elements and of passages it puts in hand, what it
requires, and the files it makes (ADR 0038); and how it looks otherwise than
the type it is based on. One JSON file each, named by its id; the fields are
those of `src/lib/api/templates.ts`. The types that a writer makes are not
here: each holds its design whole (`src/lib/document/own-types.ts`).

What a type says of the document and not of how it looks stands under names
of its own, and is as its base has it where it says nothing: `style`, the
reference style, where the document says no other; `called`, what it calls the `bibliography` and the
`notes`; and in `requirements`, beside the lengths, `withNotes`, that the words of the notes are
counted in the limit of `words`, as the `note` beside it says of the journal.

`design` is how it looks: the pages that Glaukopis makes itself, and every other
kind of file
(`crates/core/src/pages/`, in the form of its `Design`; what can be said is
told under *What can be said in a design* in the README there): what the type has otherwise than its
base, name by name, with the plain design (`pages/plain.json`) under all. A
null lets go of a box, or of what a style is based on says. The core lays them
together (`Templates::design_of`). The novel, non-fiction, the academic book,
the textbook, poems, the play, the screenplay, the paper, the thesis, the report,
the letter, the article, the manuscript, the presentation, the poster, the
leaflet, the book cover, the picture book and the magazine have one, and what is
based on them has theirs; the news article and the blog post have the plain
design. A folded sheet says its panels and a cover its spine (`panels`, `fold`,
the design's `spine`); the poster and the leaflet are written by
`scripts/templates/` where each size of paper and each fold has numbers of its own. What is sent to a journal, a publisher or a teacher has nothing of the
design of the type it is based on, but that of the manuscript: an article is
printed in two columns, and the manuscript that a journal asks for is not. Only what captions begin with, and where the
authors of a chapter stand, it has from its base (`captions`, and `authors` in `parts`), but for the numbers of chapters, which a
manuscript has none of. What there is to choose of such a type is the
manuscript's too, unless it says choices of its own. The text says its size in points,
and every other style its own as a part of that (`scale`, `lineScale`), as the plain design does, so that names,
quotations, notes and captions follow where the writer makes the text larger; what is in a box of its own, as the
title of a poster, says its size in points. The look of an entry in a contents is said by its level
(`contents-chapter`) where a part is to look otherwise: a book may have no parts, and its chapters stand first then.
The fonts that are named come with
Glaukopis (`resources/fonts/README.md`): Libertinus Serif and Sans, DejaVu Sans
Mono for code, Liberation Serif for the manuscript, as wide letter for letter as
Times New Roman, and Courier Prime for the screenplay. `crates/pages/src/types_tests.rs` and its neighbours `types_books_tests.rs`,
`types_stage_tests.rs`, `types_handed_tests.rs`, `types_pictures_tests.rs`,
`types_sheets_tests.rs` and `types_covers_tests.rs` make whole documents with
each, in English and Norwegian, to be looked at.

`choices` are the few choices a type names for itself, offered where it is
chosen: each an `id` and `options`, each option an `id` and a piece of design
laid over the type's, as `design` is (`Templates::design_with`); the first
option is what the type has. No two choices of a type say anything at the same place, else one that is chosen
undoes the other: where a header is to stand otherwise with the number of the page at the top, that is said of the
style `running`, since the choice of the header says the whole box of that. Their words are `type-choice-<choice>` and
`type-choice-<choice>-<option>` in `locales/<tag>/type.ftl`. Those that a writer
makes have a `name` of their own, and an option says also what the design is
`without` where it is taken, as a box that another option has: a document holds
every choice so that all its options say the same (`src/lib/document/choices.ts`).

`plain.json` is the root: the text and the notes, and no other part, no
kinds but the ordinary one, no requirements, the document output with every target, and in its
`design` the number of the page taken away: a plain page has none (record
0181). The parts a type lists are suggested: none is printed where no element
of its kind stands, the title page as the others. Every other type names the
one it is based on in `basedOn`, and what a file leaves out is as its base has
it, except `design`, which is never filled in; the core fills the chain in on
reading. The files here are written whole all the same, so that each can be
read on its own.

**The kinds of paragraph and of words that a type brings** stand in its `design`: `kinds/<id>`, with
what the kind is called (`name`, a sign for a word of the window: `@editor-verse`), what it is based on (`basedOn`), that it
stands in the menu of words (`wordsMenu`), and where it is not printed (`printed`) or is kept as written
(`asWritten`); and `ordinary`, which of them is the ordinary one. A file says all the kinds that its type has, also those that
the type it is based on has. **How a kind looks stands with it**, in the `styles` of the type, whole: the plain design says
nothing of any kind. A type that is based on another that brings the kind has the look from there. The points of lists and the
captions are no kinds of a type, but what every text has. Which kinds
each type brings, and how each looks where a type says nothing otherwise, are tables in `scripts/kinds-into-types.py`, which
writes them into the files, and takes out what is said of the look of a kind that the type does not bring:

    python3 scripts/kinds-into-types.py

`passageKinds` are those of them that stand in the menu of paragraphs, and `kindKeys` says which kind
Ctrl+Alt with a digit gives, by the digit, "1" to "9"; Ctrl+Alt+0 is text in every template, said or not
(ADR 0066). A document has both in the design that it is given (`keys`, and
`kinds/<id>/menu`), where they can be said otherwise, and a type of the writer's own says them
in its design alone. A digit has the same kind in most types, and gives none where the type has not that kind: 1
Quotation, 2 Verse, 3 List, 4 Numbered list, 5 Code, 6 Epigraph and
7 Attribution; 8 Headword and 9 Gloss in a book, and 8 Break in fiction. A
play gives 1 Speaker, 2 Stage direction, 3 Verse, 5 List
and 6 Numbered list; a screenplay 1 Scene heading, 2 Action, 3 Character,
4 Dialogue, 5 Parenthetical and 6 Transition.

The files of the journals, the publishers and the style guides say no kinds in a design, and their `passageKinds` and
`kindKeys` are not gone through while they are not offered: a document of one has the kinds of the manuscript, whose pages it has.

The generic ones are written by hand: `paper`, `article`, `book`, `textbook`, `thesis`,
`report`, `novel`, `novel-manuscript`, `short-story`, `story-collection`,
`play`, `screenplay`, `poems`, `news-article`, `blog-post`, `letter` and
`manuscript` (one column, lines far apart, wide margins, as manuscripts are sent; the short story and
the manuscript of a novel are based on it).
`paper` stands with the articles. The chooser ("What are you writing?")
shows the plain document alone at its top, as what every document begins
as, then the generic ones by their groups; the journals, the publishers and
the style guides are its second step, narrowed to those based on the type
chosen, and found by its search whatever is chosen. **Those three groups are not offered for
now**, in the chooser or anywhere else (the owner, 2026-12-29; the switch is `publicationTypes` in
`src/lib/document/publication-types.svelte.ts`): the files are read and checked as the others are,
and a document that has such a type keeps it. No file here has a
description: under the name of each the chooser lists what it brings, its
parts, its pages and its limits, the pages as its design has them (ADR
0117); what is said in words of one, where its name does not say what it
is, is a message of the interface, `template-described-<id>`.

The types of the journals, the publishers and the style guides are written
by hand like the others, and say what is asked for otherwise than in the type
they are based on (`article`, `book` or `paper`). What was read of how their
pages are to look is told in the `notes` of their `source`, and is in no type
until it is given a design. Where the research notes in `docs/research/` say
what else a journal wants, the type says it.

    node scripts/check-templates.mjs

checks every file here: that it reads, that it uses only the fields there
are, only the generated parts and the kinds of element of the catalogue, that a type which is offered brings all the kinds that it has in its menus and by its keys, each with
a name, and its ordinary one, that its design is an object, that its base exists,
that every element which its boxes contain is brought by it or by its base,
and that the reference style it names exists. The core's tests
(`crates/core/src/templates/mod.rs`) hold every design to be one that can be
read, and every type to name a reference style of the index.
