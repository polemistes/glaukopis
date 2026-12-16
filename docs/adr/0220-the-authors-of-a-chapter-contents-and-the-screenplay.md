# 0220 — The authors of a chapter, contents and registers, the screenplay

Date: 2026-12-16. Status: built on the branch `typesetting`, as step 27e of `docs/plans/typesetting-anew/steps.md`. Supersedes point 3 of record 0211 where it says how the authors of a chapter are printed, and its consequences of a screenplay's breaks and of a poem without a title.

## Context

The owner's list of what is not right (`to-be-tried.md`, 2026-12-15) said of a chapter's authors: *The name should come wherever the document type puts it. If it does not put it, it is nowhere*, and *We should not print authors not asked for*. Before, the names stood under a chapter's name only where the writer had put a title block under the chapter, with the chapter's text in an element after it, and a chapter that said no authors printed those of the book. Of a contents the list asked that it list what the writer chooses, as titles and first lines; of the screenplay, *it should perhaps be followed?*, of its rules where a speech goes on over a page.

## Decision

1. **The authors of a chapter stand where the document type puts them**: under its name, over it, or nowhere. It is said of the part or the division the element is, beside the style of its name: `parts/<name>/authors`, `under`, `over` or `nowhere`, nowhere where nothing is said. Their line has a style of its own, `byline` where the part does not name another (`parts/<name>/byline`). It can be said otherwise for one document as any setting, as **Authors** among everything about a name on the pages.
2. **No element is put in for it**, and it makes no difference whether the chapter's text is written in the chapter or in elements under it. The line is the program's, as the lines of a title block are; what comes after it is set as after the name.
3. **Only what is written in the element's own *Document properties* counts.** The window sends of each element the authors its own properties say (`authors` of a section); those it shows in grey, which it takes from the book, are not sent. The same holds of a title block about an element: it prints the element's own contributors, none of the book's. An editor of the book who wrote a chapter is written as its author there.
4. **The types that put them**: the academic book and the types that stand on it, under the chapter's name, in italics as the title block under a chapter looked before; the magazine, under an article's name, in its byline style, before the standfirst. All others nowhere.
5. **A title block about the chapter under it prints them alone**: where the writer has put one, the line is not printed besides. The title and the authors of the document itself are printed where a title block is put, as before.
6. **An anonymized document has none** (`Document::for_readers` takes them out, as it takes out the contributors of a title block).
7. **Word, Writer, LaTeX and the web** have the line where the pages have it, in its style: the engine tells it of each element as it tells the number of a heading (`Told::authors`, `There::authors`).

8. **A contents lists what the writer chooses**, beside how deep it goes (`contents/upto`): **what it lists** (`contents/lists`: the names of the elements, their first words, or both, which is the name or the first words where there is none); **in which order** (`contents/order`: that of the document, or of the alphabet of its language, by ICU's collation of the language, punctuation and spaces passed over, so Norwegian has æ, ø and å last); and **which elements** (`contents/of`: all so deep, or those of one part or division, where `upto` then says nothing). First words are the first line of the first paragraph of verse, else as many whole words as fit one line of the entry, with no ellipsis; an epigraph is passed over, and an element without text is read in those under it.
9. **What is said within one contents holds for that alone**, as any setting said within an element: so a book of songs has one contents of titles and one of first lines, each an element with a name of its own. In the type *Poems* a poem without a title is listed by its first line (`lists: both`).
10. **In Word and Writer, where the program's own field cannot do what is chosen** (first words, the alphabet, one part or division), the contents is written out as it stands on the pages, each entry a link to its element with a field of its page, which Word and Writer fill by their own pages; LaTeX writes it with `\pageref`, the web and e-books as a list of links without pages.
11. **The screenplay follows the rules of its trade**, read in the Academy Nicholl Fellowships' format guide and others the type names: a speech that goes on over a page has *(MORE)* under it, and the name of who speaks with *(CONT'D)* over what goes on; dialogue and action are parted only where a sentence ends; a parenthetical is kept whole; a transition stays with what comes before it. In Bokmål *(MER)* and *(FORTS.)*, in Nynorsk *(MEIR)* and *(FORTS.)*.
12. **The engine is given it as what a style says**, not as something of screenplays: `partedAt` (`line` or `sentence`), `withBefore` (it stays on the page of the paragraph before), `breakUnder` and `breakOver` (words under the part before a break and over what goes on, where `{style}` is the text of the nearest paragraph of that style before it, and `@word` a word of the document's language), and `breakStyle`. They are put where a paragraph is parted between pages, or between two paragraphs that say the same words; the words are the program's, and words over that would take half a box or more are left out.

## Consequences

- A chapter's authors are not in the contents.
- A name that runs into its text, with authors under it, has the line before the paragraph it runs into in the other kinds of file.
- A full stop after an abbreviation, *Mr.*, is taken for the end of a sentence.
- No source was found for the Norwegian *(MER)*; one script writes *(FORTS.)*, others keep Final Draft's English.
- A *(CONT'D)* after action where the same person speaks again, and *CONTINUED* at a break between scenes, are not made.
- Word and Writer divide their pages themselves and print no words at a break.
- Every contents of *Poems* is written out in Word and Writer, since it lists first words where there is no name.
