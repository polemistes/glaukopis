# 0126 — Stacks: snippets gathered in order, in a box, on the surface, in the list and on the phone

Date: 2026-11-24. Status: stage 2 of the plan `docs/plans/snippets-and-stacks.md`, built from its section *Stage 2, in detail*, which is the specification; its choices beyond the owner's words, and those made in the building (below), are not yet confirmed by the owner. Builds on 0103 (the surface, boxes, tags) and 0125.

## Context

- The owner wants snippets gathered "before adding these to a map as an element of its own", one under another, with much of what an element has and nothing of a map (the brief, 2026-11-24). A snippet lies in one place.
- Several snippets could not be put on the surface at once; the owner asked for Ctrl and Shift "as normal".

## Decision

1. **A stack is kept in the document of Snippets** (`stacks`, by id: name, when made, box, place and width on the surface, folded, and where it lies in another stack with its order). A snippet in a stack says the stack and its order, has no place of its own on the surface, and keeps the stack's box, so that a version without stacks shows it loose in the right box. The form is not raised for it.
2. **Three rules of reading**, the same on every device: what lay in a stack that is gone lies loose; a ring of stacks made in two windows at once is broken at the stack of the smallest id; what lies in a stack is in the box of the stack at its top (`notebook/model/stacks.ts`).
3. **A stack's snippets are read before the stacks in it**, as an element's text stands before its sub-elements.
4. **Selecting is the same wherever snippets stand**: a press, Ctrl and a press, Shift and a press; several dragged from the edge of the surface are laid one under another, or go into a stack.
5. **On the surface a stack is a column**, folded where its head was folded and always where it holds more than 24 snippets, which are then never drawn card by card; dropped on a column, cards go in at the place pointed at; dropped on a loose card, nothing is made.
6. **In the list a stack is a row that opens where it stands**; with a search, tags or filters on, the list is flat and each snippet says the stack it is in.
7. **A stack opened alone** is a list that draws only the rows in view (`ui/FixedRows.svelte`, rows of one height, nothing measured), with a path to the box and the stacks it lies in. It is kept with the view on this computer.
8. **Keys**: *Stack* (*Lag bunke*) Ctrl+G, *Take apart* (*Løs opp*) Ctrl+Shift+G. Join stays for snippets alone.
9. **On the phone** a stack is a row in the list that opens to what it holds, Back leading out a step at a time; a snippet's menu has *Put in a stack* and, where it lies in one, *Take out of the stack*.
10. **The readable copy as Org** has a stack as a heading with what it holds under it.

## Chosen in the building, to be told

- *Rename* opens the stack alone with its name to be written; it is not renamed on its head.
- What is dropped into a column goes among the snippets where it is a snippet and among the stacks where it is a stack, since the snippets are read first.
- Dropping onto a stack's name under its box puts into it; the parts of the path of a stack opened alone take drops too (the box takes things out loose).
- A column is made wider by its edge, as a card is.
- Deleting a selection of snippets and stacks is one step, undone as one.
- On the phone a snippet already in the stack pressed in the sheet stays where it is.

## Who built what

The detailed design, the merges, the scripts' runs and their mends (the main thread, Opus); the model, its rules and the Org copy (Sonnet); the page (Opus); the phone (Sonnet). Each diff was read before it was merged.

## What was tried

- Beside the code: `pnpm check` clean over 1383 files; `pnpm test` 2640 in 285 files, among them 47 of the stacks' model (the rules, two documents changed apart and brought together, undo of every change, a stack of 1500).
- The running application: `notebook-stacks` 26 (Shift and Ctrl, Ctrl+G in the list and on the surface, three from the edge at once, a card between two of another column, reordering, taking apart, delete and undo, moving to a box); `notebook-stack-long` 14 (a thousand snippets: folded on the surface, drawn in 8 ms; opened alone in 13 ms; scrolled to its end in 8 ms, 19 rows drawn); `phone-notes` 57; `notebook` 41, `notebook-surface` 30, `notebook-boxes` 56, `notebook-finding` 37.
