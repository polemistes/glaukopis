# 0195 — Clicking on the pages

Date: 2026-12-12. Status: built the same day on the branch `typesetting`, as step 9 of `docs/plans/typesetting-anew/steps.md`. The owner's words are in `words-and-findings.md` beside it: everything on the page is to be adjustable, easily reached and out of the way; yes to the small bar; the first click takes the paragraph, the next goes further in (`plan.md`, last).

## Context

The pages are read in the window (0194), and a map tells what stands where on each. Before anything can be adjusted (step 10), it must be possible to say what is meant: a margin, a box, a paragraph, a line, a word, the space between two.

## Decision

1. **Nothing stands on the pages until something is clicked.** What a click would take is outlined under the pointer, lightly.
2. **The first click takes the thing** under the pointer: a paragraph, a heading, a note, an image, what is said of one, a formula. **Each further click goes one step in**: the line, then the word, or the space where the pointer is between two. A click on something else goes as far in as the two have in common, and one step more: with a line taken, another line of the same paragraph is taken by one click, and another paragraph as a paragraph. A box is taken by a click where nothing stands in it, a margin by one in the empty edge of the page, at the corners that at the side.
3. **A small bar stands at what is taken**, with the path to it from the page inwards, and under that **the few things most asked of it, as they are**: font, size and line spacing of a text; font and size of a word; whether the spaces of a line are tight, normal or open; the width of a space or a margin; the size of a box, an image or a page; what a box has in it. Adjusting comes into this bar, in the place of what is now only said.
4. **The path leads out again.** Within a page it begins at the page; where the page itself is taken, it goes on outwards to the element whose pages these are and to the document, where what is asked of the whole is to be found.
5. **An element is called by its own name, and nothing is called a chapter.** A document is divided as it is divided (*Divisions* in `steps.md`).
6. **The bar is never on the pointer**: over what is taken, or under it where there is no room, and of what is high by the place that was clicked. It goes with the pages as they are scrolled.
7. **A double click goes to the text**, as before, and then nothing is left taken. Of two clicks that follow at once the second takes nothing.
8. **What is taken is known by the letters it came from**, not by its place on the page. So it is the same when the pages are made anew, and found again on another page or another line; where its own text was changed, it is let go of. A word that is now divided, or a space that a line now ends at, gives way to its line.
9. **Escape lets go**, and so does a click beside the pages.
10. **How a text or a word is set is asked of the core** when it is taken (`pages_look`), all of it and by the names that a design says it with, since adjusting and *everything about one thing* need the same.

## What is not here

- Nothing is changed yet, and the bar has no three dots: steps 10, and stage 5 of the plan.
- The space between two letters, as in the poster among the sketches: the map tells of words.
- The name of a page's design, since the names that designs have in their files are no words for a writer.
- What is taken cannot be reached with the keys alone; the steps of the path can.

## Why not otherwise

- *The smallest thing first, and outwards from there*: the owner chose the paragraph first.
- *Every click one step in, wherever it is*: with a word taken, a click on another paragraph would take a word there, and one could not take a paragraph without letting go first.
- *The box as the first step*: most pages have one, and it is seldom what is meant; the path has it.
