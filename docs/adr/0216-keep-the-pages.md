# 0216 — Keep the pages

Date: 2026-12-15. Status: built on the branch `typesetting`, as step 27 of `docs/plans/typesetting-anew/steps.md` (stage F of its plan). Supersedes nothing that is on `main`.

## Context

A writer who has the pages of a document as they are to be, and then changes a word, has every page after the change come out otherwise. The owner asked (the brief and `words-and-findings.md`, *Changes after the typesetting is finished*) that the pages be kept only where the writer has turned that on, and then held to as they were at that moment as far as the text does not look worse; that a change stop as early as it can; and that what is done be said. The trial of 2026-12-12 measured that setting a paragraph or two after a change very slightly closer or wider (*taken up*) brings most changes back within a page or two. Sketches 12 and 13 show it, and the plan has a paragraph set a line shorter or longer asked for by hand as anything else is, and a division that ends with two lines on a page of their own mended where a paragraph before it can give.

## Decision

1. **A paragraph can be asked for so many lines more than it would have, or fewer** (`moreLines`, under *Keep together* in everything about it). Of the ways its lines can be chosen, the one that costs least of that many lines is taken, its letters given up to about one part in a hundred of their size more or less room beside what its spaces give; where any of its lines then comes to have spaces further from their best than they may be, and further than in any of the lines it would have, it is as it would be. What is asked holds for the whole paragraph, where it begins.
2. **Keep the pages** is a switch at the end of the bar of the pages, off until it is turned on. Turned on, where each page that has text begins is remembered by its first letter, with the number the page had: an adjustment of its own kind in the element of that letter, which follows the letter through every change as any adjustment does, goes with the document to the writer's other computers and to those it is shared with, and is never carried when elements are copied, also within the document. Turned off, all of them are let go. Each is one step of undo.
3. **While the pages are kept, a page is to end where the page of the number after it began then.** Where it does not, it is made again with paragraphs on it given a line, fewer where it ends too early and more where it ends too late: those that begin on it in the running text and are justified, from its foot up, the last of which may go on to the next page; at most eight. A paragraph's line is kept where the paragraph came to it and the page did not end past where it is to, though the end may stay where it was until another gives too, as lines that may not stand alone have it. Where the page then ends where it is to, so it is; otherwise it is as it would be, and the pages after it move, each trying in its turn. A page is said to have moved that does not begin where the page of its number began.
4. **What was done is said** in *Since the pages were kept* beside the pages: each paragraph given a line, by its page, closer or wider, leading to it when it is pressed and shaded on its page; and the pages that moved, or that none did.
5. **A division that would end with a line or two on a page of their own** before what begins a page, or at the end of the document, has the page before made again so, to hold them, whether the pages are kept or not. It is said in the same list where the pages are kept.
6. Pages that are made shorter to end at one height with the page that faces them, and the pages of a document with ties, are as they are.

## Consequences

- In the test of the trial's measuring, a sentence put in at forty places in a book of some fifty pages changes, where the pages are kept, at most one page in half of the times, three in nine of ten and 18 at the most; where they are not, two, 24 and 44. No page moved in 29 of the 40.
- In books of many widths and heights, four of seven divisions that would have ended with a line or two alone are mended; for the other three nothing on the page before could give.
- What was written is not told, only what was given: the list says that a paragraph was set closer, and not that a sentence was added before it.
- A page with nothing but notes is not mended.
- A page that begins in what the program makes, as a contents, has no place to be kept by, and is not held.
- The setting of a line more or fewer is given its words in English and Bokmål; the other languages are translated in a round.

## Addendum, 2026-12-16: where a document comes to have ties, or has none any more

Where pages end is not kept, nor is a division's end mended, while a document has texts tied to each other (`kept` of `keeping.rs`). So whether it has any holds for every page at once: where the first tie is made, or the last let go, every page is made again when the book follows the change. Found by the long dice of step 27b, which had failed on it in every run since this step was pushed: a page made before the last tie was let go stayed as it was, while made anew it was given a line fewer so that its division would not end with a line alone.
