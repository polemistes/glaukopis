# 0209 — Texts that are tied

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 21 of `docs/plans/typesetting-anew/steps.md` (of stage B of its plan). Supersedes nothing that is on `main`.

## Context

The owner had agreed to how texts are tied (the plan, *Texts that are tied*, and its sketches 26 to 28a): a tie says of a place in one text and a place in another that they stand on the same page, or on two pages that face each other; it is made by hand on the pages, at a word in each; nothing else ties two texts unless the writer says so; three ways of tying two texts all through can each be chosen, and each says first what it found; where a page ends can be said at a line. The text that is ahead waits, whichever it is.

Until now the engine tied the running text and one other by itself, in a fixed order: a text in a box that kept pace, or the other of two texts written side by side, in a box of its own; tied by their inline numbers, else paragraph by paragraph, else evenly.

## Decision

1. **A tie is two halves**, adjustments `on: 'tie'`, one in each of the two elements, which have the same `tie` and name each other's element (`with`); so each follows its word through every change as any adjustment does, and goes with its element. A half at a word ties that word; a half with no place keeps the two elements in step all through, by the ways it names (`numbers`, `paragraphs`, `evenly`). `pages: 'same'` brings the two to the same page and not only to two that face each other. The window makes, changes and lets go of both halves in one step of undo. A half whose other half is gone ties nothing and sleeps; where both elements are copied, each copy names the other.
2. **On the pages**: where a place on the pages that are seen together is tied to one that is not on them, and the text of that has a box there or stands there, the text that is ahead ends before its place on them, and they are made again, until no tie is broken that can be kept. A tie of one page held on two pages of them ends the text that is on the earlier page there. Where the other text has no box on those pages, as on a first page that faces none, the tie is let be, and nothing waits for it after them (`State::tied`).
3. **Two elements in step all through** are tied where both have the same inline number, the numbers taken in their order, and paragraph by paragraph, the first of each and so on, with the ties made by hand between them; of those, any that would go back in the other is left out. *Evenly* keeps the two, between those ties and their beginnings and ends, as far on as each other in letters, the one that is ahead by more than one and a half of its longest lines there ending before the place that answers to the other's. What each way finds is told before it is chosen.
4. **Where a page ends, said at a line** (`pageEnds`, an adjustment of the line, which holds wherever the line comes to stand), the page ends after it; in a box, the text goes on on another page and not in the next box of the same one.
5. **What kept pace by itself is gone**: the setting *Keeps pace with the text*, the box for the other of two texts written side by side, which now always stand in one box, and the tie of the running text to one other. Where that is wanted, the two are elements, each given to a box, and tied.
