# 0211 — The types of books and of what is handed in

Date: 2026-12-15. Status: built on the branch `typesetting`, as step 23 of `docs/plans/typesetting-anew/steps.md` (of stage D of its plan). Supersedes nothing that is on `main`.

## Context

The plan (*The fonts and the types*) names the general types, one for each kind of thing whose pages are built otherwise, and asks that each be made on the pages by looking, with the means a writer has. Step 23 makes those of books and of what is handed in or sent: *Non-fiction*, *Academic book*, *Poems*, *Play*, *Screenplay*, *Paper*, *Thesis*, *Report* and *Letter*. It also asks that front matter be numbered by itself in the engine, and that the types that stand on another be given their parts.

## Decision

1. **Each type has pages of its own and its few choices**, made by looking at a whole document of its kind in English and Norwegian. Each says only what its pages have otherwise than the plain design. *Non-fiction* is a new type, in the group of books. The collection of stories stands on the novel, and has the novel's pages and choices. The short story and the novel's manuscript stand on the manuscript, and the news article and the blog post on the plain document, as before. The presentation waits for step 24.
2. **Front matter numbered by itself.** A document says how the pages before its own text are numbered: `"uses": {"all": {"front": "i"}}`, shown as *Pages before the text* beside *Page numbers*. The text begins with the first element that is no part of the catalogue, a preface or a contents, nor stands in one. A chapter that is one by its kind is of the text. The text begins at 1, in the form of the document's other pages, on a right-hand page where pages face each other. A page left empty before it is the last of the front. Where nothing stands before the text, nothing is numbered by itself. The academic book, non-fiction, the textbook and the thesis say so. Word, Writer and LaTeX number their pages the same.
3. **A title page about an element is none of the document's.** One that says it is about an element, as one under a chapter that names who wrote it, has neither the pages nor the boxes of the document's title page. Where the element's name is printed over it, it leaves out its title. Its lines take what a design says of them for what they stand after (`title-page-authors-after-heading-chapter`), as other paragraphs do. So the academic book has chapters by other hands, their names in italics under the chapter's name.
4. **The lines of a title page have the sign their style says**, as the keywords have: a screenplay's *Written by* over the names.
5. **The notes at the end of a document are in its contents** where they stand, under the name over them. They have the pages the design gives a part named `notes`, so a book can open them as it opens a chapter.
6. **A null in what a design says of pages lets go of an element's pages of its own.** So an option can let poems run on after one another. A null keeps the meaning it has elsewhere, of a box and of a style.
7. **A letter has a part for whom it goes to**, *Recipient*, in the catalogue, one in a document. It is printed where the window of an envelope shows it. The words of a box can say the document's date and place, and the affiliation and e-mail of its first author.
8. **A word of the map of a page never reaches over a thing printed in a word of its own**, as a full stop that a style of notes puts before the sign of a note would.

## Consequences

- A chapter by another hand has its text in an element after its title block. Where its text is written in the chapter itself, the names stand after that text. Where a byline stands then waits for the owner's word.
- A screenplay does not write *(MORE)* and *(CONT'D)* where a speech goes on over a page.
- In Writer the contents gives the numbers of the pages before the text in ordinary figures, *5* where the page says *v*.
- A poem with no title is not in the contents, where a book of poems lists it by its first line. A stanza that ends at the foot of a page cannot be told from one that goes on.
- The words of a box cannot leave out what stands between two fields where one is empty: `{author}, {affiliation}` ends in a comma where there is no affiliation.
- An entry of a contents cannot name the authors of a chapter, as edited volumes do.
- The types of publishers that stand on the academic book have its choices, as the journals have the article's; their pages stay those of the manuscript.
