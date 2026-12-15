# 0210 — Choosing a type, and a type of one's own

Date: 2026-12-15. Status: built on the branch `typesetting`, as step 22 of `docs/plans/typesetting-anew/steps.md` (of stage D of its plan). Supersedes nothing that is on `main`.

## Context

The plan (*What remains* D, and sketch 1, which the owner agreed to) asks that a type be chosen by seeing the writer's own text set in each, with the few choices a type names for itself beside it; that what a document has made of its type can be saved by a name as a type of the writer's own, with its fonts and the pictures of its design; that such a type can be given to others as a file and taken in, and is the same on all the writer's computers; and that the styles a type has for paragraphs are offered for the text of a box.

## Decision

1. **Choosing on the pages.** *See them on the pages*, at the top of *Document type*, and *Document types* in the menu of the size of the pages, show every type as one page of the document's own text: the first page, of the first twelve, that holds the running text (not the title page, not what the program made). The type taken is made first; the others one at a time after. At the right stand the type's choices; *Use this* gives it to the document, by the same way as choosing it in the list, with its changes told first.
2. **A type names its choices** (`choices` of its file): each a few options, each option a piece of design laid over the type's. The novel, the textbook, the article and the manuscript have some (the page, the font, where chapters begin, the page numbers, the title at the top of pages); the first option of each is the type as it is. Which option a design has is the one of those it holds whole that says the most (`Templates::chosen_in`); where it holds none, *As it is* is shown and nothing is laid over. A type based on another has that one's choices.
3. **A type of one's own** is kept whole, one file each, in `types/` of the data folder, listed first under *Your own*, never written over one that comes with Glaukopis. Its design is read as it stands, laid over the plain pages alone, and inherits nothing from the type it was made from, so that what was left out when it was saved does not come back. *Save as a type of your own…* saves what the document has: its parts and requirements, its reference style, its pages with what was changed of them for the whole document, the writer's own kinds of paragraph and of words, and the fonts it carries; what was said of one page, one place or one element, and pages laid by hand, stay the document's. The document then has the new type, its pages as they were. The menu of such a type has *Rename…*, *Save as a file…* and *Delete*, which is asked first; a document that has a type that is deleted or renamed keeps it as it was.
4. **A type as a file**, ending `.glaukopis-type`, holds the type whole with the fonts it carries, the pictures its design holds, and its reference style where that is one of the writer's own. A type based on another of the writer's own is written with both laid together, based on the nearest that comes with Glaukopis. *Take in a type…* reads all of it and keeps nothing unless all is good; a type already there is not taken twice, and one of the same id that is another is kept beside it under a new id. Only a type of one's own can be written.
5. **On the writer's computers**, their own types are a map of the home, `types`, kept the same as the reference styles are; the windows are told when one comes. The fonts a document or a type carries are library files and go with the library.
6. **A box's text can have a style of the type.** The core tells, with what a design shows, which of its styles a paragraph can be set in: all but those of words (bold, a link, a mark of a note…) and the signs drawn before a paragraph (`Design::text_styles`). The window lists them after the kinds of paragraph, under *Of the type*, named as the pages name them.

## Consequences

- A document whose type is chosen on the pages is not set again when its text changes while the types are shown.
- The title at the top of pages is not seen on the page that stands for a type where that is the first page of a chapter.
- A style of a type with no name in the words of the pages is shown by its name in the type's file.
- A reference style that comes alone from another computer does not tell the windows; one that comes with a type does.
- A font taken in from the computer keeps where it was on that computer in its library record, which goes with the library to the writer's other computers.
