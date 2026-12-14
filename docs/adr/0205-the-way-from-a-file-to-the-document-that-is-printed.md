# 0205 — The way from a file to the document that is printed

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 17 of `docs/plans/typesetting-anew/steps.md` (of stage D of its plan). Supersedes in part 0012 (a file brought in among the documents became one tree under a document of the same name) and 0038 (the label of an element's part stood in the text alone, and was not pressed).

## Context

A Word file with a heading for everything took ten steps in four places to become a book, and nine names were typed again where the numbers of the chapters were written into them. The owner, 2026-12-13: nothing is to be guessed of what such a file is, and no list of guesses made for one kind of text; the way is to be made short instead, its steps few, easy to understand, easy to find and quick.

## Decision

1. **The type is chosen where a file is brought in**, in the same dialog, where a document of its own is made of it: the usual type until another is chosen. A file that goes into a document is a part of that, and is asked nothing.
2. **A document that is made of a file is that file.** Its title is the document's, and its headings stand right under it. An element of the same name stood between, from when a project was something else than a document, so that the document seen from its own row was one chapter with everything in it.
3. **Numbers written into names are left out**, *3. The sea* as *The sea*, where they are said and can be turned off, with how many there are and one shown as it was and as it will be. The core tells how much of a heading is a number and leaves the heading as it is (`import/document/numbered.rs`). **A number is a number where it counts**: up by one from heading to heading of one level, three of them or two that begin at the first; or *2.1* where it stands in *2*. What the word before it says is not asked, and no list of words is kept for any language. Where the same words follow every number it tells the names apart, and stays: *1 Samuel*, *2 Samuel*. A name that is nothing but its number goes only where the type chosen has a division that may be without a name. Where nothing is said to the writer, as in the text of a picture made elements, nothing is left out.
4. **Where the type is chosen it says what the document has of it**: how many of each division it comes to, by the rules of the type as the pages have them, and the type's own parts, each there or with **Add**, which puts it where the type has it. It says what is so, and advises nothing. What stands right under the document counts, as in the checklist.
5. **What an element is is said where it is**, *Chapter*, *Part*, *Abstract*, in its row in the list and the outline, over its name in the text and on its box in the diagram, also where it is so by its place alone, then fainter. Pressed, it is the menu **Part**, for all that are chosen. It is shown while the pages of the document or its properties are open, and not otherwise. Which division an element is the core tells, with the numbers (`Numbers.divisions`): the window works out nothing.
6. **The number of an element is in its menu**, beside *Name as a heading*. It is the same adjustment as *Only here* on the pages, so that what is said at the one place is seen and let go at the other. *With a number* gives a number also where the document numbers none, and under something that has none: then its own alone.

## What follows

- The case it is measured by takes six steps (`e2e/whole-way.mjs`): the file brought in with its type; a title block and a table of contents added; three elements made parts at once; one made the abstract; the contents that came written deleted; the number taken from three names. Nothing is named anew.
- *Part One: The shore* keeps its *Part One*, since a number that is spelled out is known only by a list of words for each language: on the pages it is *Part I. Part One: The shore* until the writer changes the name.
- *Day 1: Oslo*, *Day 2: Bergen* count as chapters do, and lose their days unless the check is taken off. That is why an example of each way is shown.
- Words in the text that point to a number, *see chapter 3*, are text, and do not follow.
- Several elements are chosen at a time in the diagram alone; the list and the outline have one.
