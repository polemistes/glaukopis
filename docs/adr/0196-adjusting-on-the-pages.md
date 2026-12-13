# 0196 — Adjusting what stands on the pages

Date: 2026-12-13. Status: built the same day on the branch `typesetting`, as step 10 of `docs/plans/typesetting-anew/steps.md`. The owner's words are in `words-and-findings.md` beside it: everything can be asked to be bigger or smaller, and everything can be fixed; what was asked of a line is remembered, and holds only where its context is the same; no kind of division is built in (*Of chapters*).

## Context

What stands on the pages can be taken (0195), and the bar at it said how it was. It is to be changed there. And the engine went by how deep an element stands wherever it did not go by the part it is, which does not say what a division is: an introduction beside parts that have chapters is as the chapters are, and not as the parts.

## Decision

### Asked, or fixed

1. **− and + ask, and what is written, dragged or pinned is fixed.** What was *asked* is so much more than it would be if nothing were said there: so it follows what it is laid over, and quotations that were asked to be larger are larger than they would be also when all the text is made larger later. What is *fixed* is so much, whatever else is said. The same two for every length, of letters, pages, boxes and images.
2. **A line is asked to be looser or tighter, and the writer is not asked how.** Its paragraph is divided again so that the spaces of that line are further from where they were; where the words cannot be divided so without becoming worse the other way, the letters of the line give a little, at most 2.4 hundredths of their size. Of 178 tight or open lines tried in columns of many widths all came out as asked, and none beside them twice as open as it should. A line that is not justified has its spaces made wider themselves. Fixed, a line keeps its words.
3. **What was asked of a line or of the space between two words holds in its surroundings**: the words, the font and the size, and of a line how wide its room is. Where those are others it sleeps, and wakes where they come again. Nothing else that is asked sleeps.
4. **Let go** takes away what was said at the place shown.

### Where it holds

5. **Only here; in each element it stands in, the nearest first, by its own name; everywhere like this.** Of a page, its margins and its boxes: *Only this page*, *In The tides*, and *All pages*, or *Every page like this* where its design says so itself. Never *this chapter*: a play has its acts, and a poster only the first and the last.
6. **What was just said goes along** when another place is chosen, as one step of undo; what was said before something was taken stays where it was said. What stands first in the menu is where something is said already; else a line, a word, a space and an image are adjusted only here, and the rest everywhere.
7. **In an element means in it and in all under it.** It has the design of what is about it with its own changes on that, and where those are of its pages, pages of its own. For its pages it is offered only where it is said to begin a page.
8. **What is said of one page goes with the first letter that stood on it**, and so with its text when that comes to another page. Where the letter has no room left on the page that is made so, the next page has the letter and nothing is said of it.
9. **Everywhere like this is a change of the design, at the place where the design says it**, which the core tells: of a text in a box what the box says of its letters, of a margin the design of pages that says it.
10. **Another document type lets go of the changes of the design**, since they were changes of the old; undo brings them back. What was said in an element and at one place stays. **The writer is told first what goes**, by the names the bar has for it (*Heading: Size, Number*), and may leave the type as it is (the owner's word, 2026-12-13).

### Divisions

11. **The design says what the document is divided into**, from the outermost in, by the names of the parts an element can be: `"divisions": [{"name": "part", "said": true}, {"name": "chapter", "through": true}, "section"]`. Which one an element is follows from what it stands in; what the writer says of it wins; one that is `said` is taken only where the writer says so; one that goes `through` is counted on through what it stands in.
12. **Any element is numbered as the type says** (the owner's word, 2026-12-13), whether it has a name or not and whether that is printed: the number then stands alone. An element without a name is a division by where it stands where the type says that of the division (`nameless`). One that has no number where others like it have is not counted, so that they go on without a gap; nor has what stands in it a number that asks for its.
13. **The number is changed in the bar**, at a heading, and at an element taken by the path, which is there though nothing of its name is printed: none, or one of some forms, each shown by an example, with the document's own word among them (*Act I*). It holds where any adjustment does.
14. **All that goes by depth can go by division**, and the division wins: the pages, the style of a name and of a text, whether a name is printed, where notes are counted anew, the names and numbers at the head of a page, what stands right after a name, and numbers: so chapters go on counting through the parts and have a section 3.2 and a figure 3.1.
15. **An element without a name is called by its division** in the bar.

## What is not here

- A form of a number that is none of those offered, written by the writer: the design can say any, and the bar offers some.
- The three dots, with everything about one thing; the list of what was adjusted on a page, with what sleeps; warnings where what is fixed no longer fits; *Keep the pages*; drawing boxes and moving them: stages 5 to 7 of the plan.
- What the document types call their divisions: step 12. Until then a design says none, and all goes by depth.
- A note that the reference style makes of a citation, and words in the margin, cannot be adjusted alone: they have the place of the paragraph they belong to.
- A box that stands beside its line, of which there is one for each thing in it, is adjusted on all pages or in an element, not on one page.

## Why not otherwise

- *A value that was asked for kept as a plain number*: then it would stay as it was when the text it was to differ from is changed, and there would be no difference between asking and fixing for anything but a line.
- *A line made looser by its spaces alone*: there is nowhere for the room to come from but the letters, which is seen when it is much.
- *What is said of one page kept by its number*: a page more before it, and another page would have it.
- *A fixed list, here, chapter, all*: a play has more, and a poster has none.
