# 0203 — The old form of a document's look is gone, and a text is told its numbers by what makes the pages

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 15 of `docs/plans/typesetting-anew/steps.md` (the second half of stage C of its plan). Supersedes what 0029, 0038, 0040, 0041, 0042, 0058, 0076, 0078, 0079, 0119, 0133, 0140, 0149, 0153 and 0184 say of a look that a type comes to, and of how the window numbers things by it.

## Context

Since 0202 no file was made of the old form, `DocumentFormat`, and every type still said it, in `look`. The window read it: for the numbers of headings, figures, tables and formulas, which it counted by a copy of the old rule; for where a figure stands and which lines a table has; for the numbers beside verse; for the checklist's long quotations; and for what the chooser says of a type. So a chapter that the pages call *Chapter 3* was 2.3 in the list, or had no number there.

## Decision

1. **Nothing has the old form any more.** `crates/core/src/formats/`, `look` in the types' files, the chain that laid looks over each other, and what a document held of it are out, with nothing in their place. What others used of it stands where it belongs: the catalogue of the kinds of paragraph and of words with the document.
2. **The window counts nothing.** It sends the outline of a document, which elements it has and whether each has a name, and how many figures, tables and formulas stand in each, with the design; and is told what each is called, by the same function that numbers them on the pages (`pages/reading.rs`, `told`; `export/form/window.rs`). No text is sent, so a word written changes nothing that is asked. It asks at once when something is changed, and at most every 150 ms while one goes on changing; what was told last is shown meanwhile.
3. **The number alone stands before a name** in the list of the outline, the text and the diagram, 3 for *Chapter 3*; words that point to it say it as the pages do, *Chapter 3*.
4. **What else a text shows of the design is told by the core too**, once for each design (`Shown`): where figures, tables and formulas stand and whether the text goes round them, the lines of tables, on which side what is said of them stands, how lines are numbered, how far Tab goes, about how many letters a line has, and the pages as a list tells of them. The text is no preview: of a table's lines it shows all, none or the usual.
5. **What a type says of the document is read of the type itself**: its reference style, whether lines are numbered, what it calls the bibliography, from how long a quotation stands by itself.
6. **The search through all documents has no numbers of chapters or pages to tell.** A document that is not open is not read by what makes the pages: there a figure or a table that says itself that it has a number is counted from the beginning of the document, and words that point to another say *Figure*, as before.
7. **A plain document numbers neither images nor tables, but one that says itself that it has a number has it** (0133, 0140). Its design said that of images alone, and took the words *Figure 1* away from one that was to have them.

## What is lost

- The types without a design of their own, all but the novel, the textbook, the journal article and the manuscript, say in the chooser what their pages are: plain ones. The presentation had the shape of a screen in the old form alone, and the journals of America their paper, US Letter. The last commit that has what each type said is in `docs/plans/typesetting-anew/progress.md`.
- The look that a writer gives a kind of paragraph of their own is seen where it is written, and on no page yet, as it has been since the pages were made anew.
