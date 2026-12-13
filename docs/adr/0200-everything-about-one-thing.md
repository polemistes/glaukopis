# 0200 — Everything about one thing

Date: 2026-12-13. Status: built the same day on the branch `typesetting`, as stage 5 of `docs/plans/typesetting-anew/plan.md`, after the owner had tried the pages (*It looks good. Build the next step*). How it was divided and what each setting means is in `everything.md` beside the plan. The owner's words it rests on are in `words-and-findings.md`: everything on the page is adjustable; any adjustment is easy to reach, simple and intuitive, and out of the way when it is not needed; the words people know.

## Context

The bar at what is taken has the few things most asked of it. The engine can do far more, and what it could not be asked for there could not be said at all. The owner had seen the sketches of a panel for it (7, 7a and 7b): *It looks good, I think*, with the settings that it lacked added.

## Decision

### The panel

1. **The three dots at the bar open everything about what is taken, and nothing else**, at the right of the pages and in place of the bar; over the pages where there is not room for both. It is opened by the writer and stays until it is closed, of whatever is taken next. There is still no panel of settings for a document: with nothing taken it is of the document, as one more thing.
2. **What is used most is open; the rest is in groups that are closed and say what they are set to.** A group that was opened stays so for the next thing that has it. A group in which something was said has a mark.
3. **What many things have in common is made once** (`everything/settings.ts`), and which thing has what is a list (`everything/groups.ts`). Every setting is said as the bar says it, asked or fixed, at the same places, one step of undo each.
4. **One place is chosen for all of it, beside its name.** A setting that cannot be said there holds at the nearest place where it can, further out first, and its row says where. Nothing is left out or greyed for being of another place.
5. **A setting is found by the beginnings of words**, in its name, in the name of its group, or in other names that the trade has for it, which are words of the locale as all others (`.also`) and never shown. After those of what is taken come those of what it stands in, out to the document: pressed, that is taken and the setting shown.
6. **The arrow that lets go stands at the name of a setting**, not at its field, so that − and + do not move under the pointer when something is said.

### What can be said

7. **All that the engine can do is there, and a test holds that it is.** The core lists every setting with what it can be (`everything::known`), the contract carries the list to the interface, and a setting that is in no group fails the test, but for a few with the reason written beside them.
8. **What is told of a thing is everything about it**, also what nobody said, with the path at which the design says each, and whether it was said by the name of a colour or a font (`pages_look`).
9. **Of the pages there are two places where there was one**: the pages that are made as this one, and all pages. What an opening has otherwise than the others could before only be changed where the design said it. What these pages say themselves is not offered for all, since it would do nothing.
10. **Of a table, a cell, its row and its column are places**, said of the table (`row-2:ground`).
11. **What is of all notes, and the colours and fonts, is of the whole document or of nothing.** Within an element it would do nothing, and is not offered there.
12. **What is said on the page of an image or a table holds over what the text says of it**, its width and its side.
13. **Which pages an element has may be said of it alone** (`uses/#id`), and what is not said so is as of all like it. Before, what was said of one took the place of all the rest.
14. **Settings were added to the engine** where the lists of `what-can-be-adjusted.md` had what it could not do: a heading run into its text, notes that run on after one another, words that are not divided or parted, room over a line, what part of an image is shown and in which colours it is printed, a table or an image on its side, cells, figures lined up by their point, grounds that go from one colour to another, the room inside at each side by itself, columns of other widths than each other.

## What is not here

- Drawing boxes and moving them, what a box carries but for its own words, and new designs of pages (stage 6); the list of what was adjusted and the warnings (stage 7); special inks and the fitting of text to its box (stage 9).
- An image of one ink is not printed in that ink where the ink is a mixture of the press's own: it is red, green and blue (stage 9).
- A formula is broken nowhere. Where a line ends within a formula is Typst's, and it has no way to be asked.
- A shape of the writer's own for a box is shown and not drawn.

## Why not otherwise

- *The settings in a window over the pages*: what is adjusted could not be seen.
- *Each setting with a place of its own*: the panel would ask the same question on every row.
- *Leaving out what cannot be said at the chosen place*: the writer who looks for where notes stand, with *Only here* chosen, would find nothing, and not know why.
- *A list kept by hand of what the engine can do*: it would be wrong after the next change.
