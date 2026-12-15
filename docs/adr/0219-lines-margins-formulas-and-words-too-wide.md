# 0219 — Lines, margins, formulas and words too wide

Date: 2026-12-16. Status: built on the branch `typesetting`, as step 27d of `docs/plans/typesetting-anew/steps.md`. Supersedes nothing that is on `main`.

## Context

The owner went through the list of what is not right on 2026-12-15 (`to-be-tried.md`). Of what the engine does with lines: *I am not sure why it is necessary with a new page when the top or foot margin changes. Also, why would the top and foot margin ever change mid page?*; *Should it not be possible to say for a text how many lines are allowed to stand alone on a page? Then the engine will try to make it so, and warn when it is not possible without making something else wrong*; *Should not the user be able to say where a formula can break in two?*; and *Should not a text stay inside its cell?*

## Decision

1. **Margins said within an element begin no page.** Its left and right margins hold for its own text where it stands, from where that begins on a page to where it ends: each line, picture, table and note at the foot of its text is set in a room as much narrower or wider at each side as its margins are other than the page's, a column having its share of that. The inner is at the left of a page at the right and at the right of one at the left, so a paragraph that goes on over the spine has it at the other side there. Its top and foot hold for the pages that begin in it, with what is said of one page alone over them. Heads, numbers and every other box stand as the page has them. What else is said of pages within an element, their size, their boxes, their columns, their ground, which pages are used, still gives it pages of its own, as before.
2. A margin taken on the pages can be said in any element that the text of the page begins in; all else of a page, as before, in one that begins it. The margins the window is told of a page are those of the element its text begins in, so that what is dragged is where that text stands.

## Consequences

- What is said within an element is in the key of each of its things, so that a page is made again when only the margins said there change.
- An element's margins narrow the notes that its text calls; notes at the end of the element, which stand in no text of it, are as the page has them.
- A page that the text of the element does not begin on has the top and foot of the page, also where most of it is that element's text.
