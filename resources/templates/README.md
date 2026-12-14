# The templates that come with the application

A document type says what a document of its kind consists of: the parts in
their order, the kinds of elements and of passages it puts in hand, what it
requires, and the files it makes (ADR 0038); and how it looks otherwise than
the type it is based on (record 0149). One JSON file each, named by its id;
the fields are those of `src/lib/api/templates.ts`.

What a type says of the document and not of how it looks stands under names
of its own, and is as its base has it where it says nothing: `style`, the
reference style, where the document says no other; `lineNumbers`, that every line
of the pages has its number; `called`, what it calls the `bibliography` and the
`notes`; and in `requirements`, beside the lengths, `quoteWords` and `quoteLines`:
from how many words or lines a quotation stands by itself, of which the writer
is reminded.

`look` is the old form of how it looks, path by path (`DocumentFormat`), which
the window still reads of a few things (the checklist, the tables and the
figures in the text), and no file that is made. It goes with the next step of
`docs/plans/typesetting-anew/steps.md`: write nothing new in it. The types are
these alone: the writer makes none of their own.

`design` is how it looks: the pages that Glaukopis makes itself, and every other
kind of file
(`crates/core/src/pages/`, in the form of its `Design`; what each name says is
told under *The design of a document* in
`docs/plans/typesetting-anew/steps.md`): what the type has otherwise than its
base, name by name, with the plain design (`pages/plain.json`) under all. A
null lets go of a box, or of what a style is based on says. The core lays them
together (`Templates::design_of`). The novel, the textbook, the article and the
manuscript have one; the others have the plain design until they are given
theirs. What is sent to a journal, a publisher or a teacher has nothing of the
design of the type it is based on, but that of the manuscript: an article is
printed in two columns, and the manuscript that a journal asks for is not. Sizes that are to follow the text are said as a part of its
size (`scale`, `lineScale`), and only the text's own in points. The fonts that are named are those that are to
come with Glaukopis: Libertinus Serif, DejaVu Sans Mono for code, and for the
manuscript Liberation Serif, as wide letter for letter as Times New Roman. `pages/types_tests.rs` makes whole documents with each, to be looked at.

`plain.json` is the root: the text and the notes, and no other part, no
kinds, no requirements, the document output with every target, and in
`look` everything that differs from the bare settings of the core
(`DocumentFormat::default()`), among it a footer that shows nothing: a
plain page has no number (record 0181). The parts a type lists are suggested: none is
printed where no element of its kind stands, the title page as the others.
Every other type names the one it is
based on in `basedOn`, and what a file leaves out is as its base has it,
except `look` and `design`, which are never filled in; the core fills the chain in on
reading. The files here are written whole all the same, so that each can be
read on its own.

`kindKeys` says which kind of paragraph Ctrl+Alt with a digit gives, by the
digit, "1" to "9"; Ctrl+Alt+0 is text in every template, said or not
(ADR 0066). The plain document and those with no kinds of their own give 1
Quotation, 2 Verse, 3 List, 4 Numbered list, 5 Code, 6 Epigraph and
7 Attribution; a book adds 8 Headword and 9 Gloss, fiction 8 Break; a
play gives 1 Speaker, 2 Stage direction, 3 Verse, 4 Quotation, 5 List
and 6 Numbered list; a screenplay 1 Scene heading, 2 Action, 3 Character,
4 Dialogue, 5 Parenthetical and 6 Transition. The templates of the journals,
the publishers and the style guides take those of the template they are
based on.

The generic ones are written by hand: `paper`, `article`, `book`, `textbook`, `thesis`,
`report`, `novel`, `novel-manuscript`, `short-story`, `story-collection`,
`play`, `screenplay`, `poems`, `news-article`, `blog-post`, `letter` and
`manuscript` (one column, lines far apart, wide margins, as manuscripts are sent; the short story and
the manuscript of a novel are based on it).
`paper` stands with the articles. The chooser ("What are you writing?")
shows the plain document alone at its top, as what every document begins
as, then the generic ones by their groups; the journals, the publishers and
the style guides are its second step, narrowed to those based on the type
chosen, and found by its search whatever is chosen. No file here has a
description: under the name of each the chooser lists what it brings, its
parts, its pages and its limits, worked out from what it comes to (ADR
0117); what is said in words of one, where its name does not say what it
is, is a message of the interface, `template-described-<id>`.

The types of the journals, the publishers and the style guides were made
from looks of their own, kept apart until record 0149, and are written by
hand now like the others: their `look` holds what the journal asks for,
otherwise than the type they are based on (`article`, `book` or `paper`).
Where the research notes in `docs/research/` say what a journal wants, the
type says it.

    node scripts/check-templates.mjs

checks every file here: that it reads, that it uses only the fields there
are, only the generated parts and the kinds of the catalogue, only the kinds
of passage of ADR 0029, that its base exists, and that the reference style
its look names exists. The core's tests hold every path of a look to be a
setting there is, and every type to come to what it came to before the
chain (`crates/core/src/templates/chain.rs`).
