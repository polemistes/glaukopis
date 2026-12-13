# 0197 — The rest of a document on the pages

Date: 2026-12-13. Status: built the same day on the branch `typesetting`, as step 11 of `docs/plans/typesetting-anew/steps.md`.

## Context

The pages that Glaukopis makes itself had the text, its notes at the foot, pictures and formulas. What still stood nowhere on them: tables, what the program makes of a document (a contents, the lists of figures and of tables, a title page, a bibliography), notes at the end, and the numbers of pages in the text. And nothing on them led anywhere when it was pressed.

## Decision

### Numbers that are known only when the pages are made

1. **A number of a page in the text has no part in how the pages are made.** The lines are chosen with noughts in its stead, as many as a number of the document is likely to have, told by how long it is; when all pages are made the number is put there as the line is drawn, and the spaces of the line, or the dots before it, take up the difference. So a document that is changed has no page made again for its numbers, and comes to the same whichever way it came there. A page whose reference has come to say another number is seen to be another, and nothing else is.
2. **Words can point by the page** (*see page 47*), to a figure, a table, an equation or an element. On the pages it is the number alone, as that page prints it. The text has no pages, and says *page of Figure 2*. In the other kinds of file, until they are made anew (stage 10), it is what the thing is called.
3. **What is printed nowhere has a question mark** for its page, and the writer is told once.

### What the program makes

4. **It is paragraphs like any other**, each in a style of the design: so it goes through columns and boxes, is adjusted everywhere and in an element, and is clicked as all else. It is no text of the writer's, and nothing is said of one entry alone.
5. **What an entry of a contents says is an example in its style**: `{number} {name}` and, after a tab, `{page}`. So a contents may have its numbers first, or no dots, with nothing made for it. An entry has the style of its division, or of its depth.
6. **The design says how deep a contents goes**, by a depth or a division. It has what stands under the element that it stands under, with a name that is printed or a number; the bibliography is in it, and the lists are not.
7. **Each bibliography has the works that are cited where it is**, and the citations there their own numbers, as settled in 0182. A citation leads to its work.

### Tables

8. **A table stands as a picture does**: whole, with what is said of it, beside the text where the writer asked for that, and put off to the next page where it has no room, while the text goes on.
9. **Only a table that no page has room for is divided**: after a row, with its head again over what goes on; and within a row where that is high, where a line of one of its cells ends. That a row is not divided is worth so many empty lines, as all rules of pages are.
10. **Its columns are as wide as what is in them needs.** Those that need less than an even share have what they need, and the long ones share the rest. The writer can say how wide the table is, and how wide a column.
11. **Its lines, the grounds of its rows and the room in its cells are said in the style `table`**, its letters in those of its cells. The plain design has a line at the top, under the head and at the foot.

### The rest

12. **Notes at the end** stand where the design says, of the document or of each of its divisions, before what closes it and calls none of them, as a bibliography. Where they were counted anew in each division, its name stands over its own. Those that the writer set against what the others have are counted by themselves, with letters.
13. **A formula that is wider than its column is made smaller** until it and its number have room. It is not broken: where one may be, the writer knows.
14. **A picture or a table over all columns waits** where it would leave a hole under one of the columns over it.
15. **What comes after an element that has pages of its own, and is not under it, begins a page** of those it stands on. It stood on the last page of that element, in its margins and under its name. So where the margins are adjusted within one section, that begins a page (0196), and so does the next.
16. **What leads somewhere does when it is pressed**, in the PDF and on the pages: cross-references, entries, citations, the signs of notes and back, addresses. On the pages by Ctrl and a click, as a click takes it; and the bar of what is taken offers it.

## What is not here

- What can be adjusted of a table beyond its width and its columns, and of a cell but its letters: the three dots, stage 5. The engine can draw lines between rows and columns and at the sides, grounds for the head and for every other row, and place what is in a cell at its middle or its foot.
- A column lined up by the decimal point; a table turned on its side; what is said of it again, *continued*, where it goes on.
- Notes at the end are said by a design, and no document type says it yet; the writer can set a single note there, as before.
- The word *Notes* is not in the contents.
- The bookmarks of the PDF, and that it can be read aloud: stage 9.

## Why not otherwise

- *The pages made once more with the right numbers*: it may never come to rest, and then what comes out depends on what was there before.
- *A contents set by Typst as before*: it could not go through the boxes of a page, nor be clicked or adjusted.
- *Every table divided where the page ends*: most have room on one page, and are read as one thing.
- *A table put off however high it is*: one that no page holds would never stand.
