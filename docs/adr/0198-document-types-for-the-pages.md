# 0198 — Document types for the pages

Date: 2026-12-13. Status: built the same day on the branch `typesetting`, as part of step 12 of `docs/plans/typesetting-anew/steps.md`. The owner's words are in `words-and-findings.md` beside it: a writer chooses a document type and is done; a type is made with the same means as the writer has; no kind of division is built in, and a type that has chapters is built around them; any element is numbered as the type says.

## Context

The pages were made by one plain design for every document. A document type could hold a design (0194), and said none. To be tried, the pages need types that a real project can be opened with: a novel, a textbook and an article.

## Decision

### What a type says

1. **A type says what its design has otherwise than the type it is based on**, name by name, as it says its look (0149), with the plain design under all. A document still holds the whole, as it was when the type was chosen (0184).
2. **What is sent somewhere has nothing of the pages of what it is based on.** The types of journals, publishers and style guides have the parts of the article or the book, and not their pages: an article is printed in two columns, and the manuscript that a journal asks for is not. They have the plain pages until they are given theirs.
3. **Sizes follow the text.** A quotation, a note, a heading is said to be so large as a part of the text, its line spacing too (`scale`, `lineScale`), and only the text has a size in points. So a writer who asks for a larger text has asked for all of it. What is fixed afterwards is fixed, and no part of anything.
4. **Only fonts that come with Glaukopis everywhere** are named by a type.

### Divisions

5. **A novel has parts and chapters, a textbook parts, chapters and sections, an article sections.** Which elements are parts the writer says, as only some books have them; the rest follows from the tree.
6. **The type names a division by one word in every language, and the document has its own word for it**: *Kapittel* in a Norwegian document, in numbers (*Del I*), in the bar, and in the menus. A part of the writer's own by that word is the division.
7. **The menu *Part* offers what the type divides a document into.** Chosen, it is a part of the document's own, as any the writer makes: no second kind of part beside those.
8. **A part of the writer's own is a name and a colour**, and the element is the division it would be without it, as it is printed as an ordinary section; but where the design says something of that part, or a box carries it, it is a part of another kind, as a preface is. (Otherwise than in 0196, where any part was.)
9. **What has no name to print may have a style of its own**, `-nameless`: a chapter of a novel has its name, or else its number. The chapters with names are counted too, so the fourth is 4.
10. **A number may stand on a line of its own** over the name (`signOver`): *Part I* over *The Senses*.

### Another type chosen

11. **The writer is also told what will do nothing**: what was adjusted in an element of something that the new type does not have, as the name of a chapter in an article. It is kept, and holds again under a type that has it.
12. **A type held from before there were designs is given its design**, and nothing else of it is changed: a document that was a novel is shown on the pages of a novel.

## What is not here

- The types for everything else, their own requirements read over, and choosing a type by one's own text set in it: stage 8 of the plan. Until then all other types have the plain pages.
- What is printed and exported: still made the old way, by the look of the type (stage 10).
- A part that begins the pages of a book by numbers of their own (i, ii, iii) and the text at 1: a design can say it of an element, and not yet of *the first chapter*.
- The word before a number stands before it in every language, where Japanese and Chinese have the number within it.

## Why not otherwise

- *The design of a type whole in its file*: every change of the plain design would have to be made in each.
- *Divisions as parts that come with the program*, beside the abstract and the appendix: those are in front, at the back or on the cover, and every export knows them; a chapter is ordinary text, and is told from a section by where it stands.
- *The name of the division in the language of the document in the type*: there would be a type for each language.
