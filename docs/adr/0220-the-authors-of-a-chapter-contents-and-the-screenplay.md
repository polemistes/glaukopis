# 0220 — The authors of a chapter, contents and registers, the screenplay

Date: 2026-12-16. Status: built on the branch `typesetting`, as step 27e of `docs/plans/typesetting-anew/steps.md`. Supersedes point 3 of record 0211 where it says how the authors of a chapter are printed.

## Context

The owner's list of what is not right (`to-be-tried.md`, 2026-12-15) said of a chapter's authors: *The name should come wherever the document type puts it. If it does not put it, it is nowhere*, and *We should not print authors not asked for*. Before, the names stood under a chapter's name only where the writer had put a title block under the chapter, with the chapter's text in an element after it, and a chapter that said no authors printed those of the book.

## Decision

1. **The authors of a chapter stand where the document type puts them**: under its name, over it, or nowhere. It is said of the part or the division the element is, beside the style of its name: `parts/<name>/authors`, `under`, `over` or `nowhere`, nowhere where nothing is said. Their line has a style of its own, `byline` where the part does not name another (`parts/<name>/byline`). It can be said otherwise for one document as any setting, as **Authors** among everything about a name on the pages.
2. **No element is put in for it**, and it makes no difference whether the chapter's text is written in the chapter or in elements under it. The line is the program's, as the lines of a title block are; what comes after it is set as after the name.
3. **Only what is written in the element's own *Document properties* counts.** The window sends of each element the authors its own properties say (`authors` of a section); those it shows in grey, which it takes from the book, are not sent. The same holds of a title block about an element: it prints the element's own contributors, none of the book's. An editor of the book who wrote a chapter is written as its author there.
4. **The types that put them**: the academic book and the types that stand on it, under the chapter's name, in italics as the title block under a chapter looked before; the magazine, under an article's name, in its byline style, before the standfirst. All others nowhere.
5. **A title block about the chapter under it prints them alone**: where the writer has put one, the line is not printed besides. The title and the authors of the document itself are printed where a title block is put, as before.
6. **An anonymized document has none** (`Document::for_readers` takes them out, as it takes out the contributors of a title block).
7. **Word, Writer, LaTeX and the web** have the line where the pages have it, in its style: the engine tells it of each element as it tells the number of a heading (`Told::authors`, `There::authors`).

## Consequences

- A chapter's authors are not in the contents.
- A name that runs into its text, with authors under it, has the line before the paragraph it runs into in the other kinds of file.
