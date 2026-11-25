# 0128 — Snippets into a map: among elements an element, in a text text

Date: 2026-11-25. Status: stage 4 of the plan `docs/plans/snippets-and-stacks.md`, built from its section *Stage 4, in detail*, which is the specification; its choices beyond the owner's words are not yet confirmed by the owner. Changes 0101 (pieces of a note dropped on an element go to the end of its text) and builds on 0033 (elements in a portable form), 0126 and 0127.

## Context

- The owner: "it should be seamless to add a text snippet anywhere in a map as an element. Perhaps also an image snippet, which will result in an element with the snippet's name containing just the image"; and of the stack, that it is "added to a map as an element of its own" (the brief, 2026-11-24).

## Decision

1. **One rule: dropped among elements it is an element; dropped in a text it is text.** In the tree of the text view a snippet or a stack dropped stands where an element dragged there would (before, after, under); on the diagram, on an element under it, between two in that place, on the ground under the element in view there. Into a text being written, a snippet is its content at the point, and a stack its snippets one after another.
2. **What it becomes**: a snippet an element with its name and its text, an image snippet an element with one figure, its file put in the library with its origin; a stack an element with its name, its snippets' texts one after another, and an element for each stack in it, the same way down. Links among what is dragged become links among the elements. No kind, and nothing of *About*.
3. **It goes through the form another project can take** (`project/model/portable.ts`, which gains a place before a sibling): what a map takes from Snippets is what it takes from another map. One step of undo.
4. **One kind of drag**, `snippets`, carries snippets and stacks whole, in the order they stand, from every place they are shown; the pieces of a snippet are no longer dragged apart.
5. **It says where it went**: on every snippet and stack read in, the project and the element, shown on the snippet and under a stack opened alone.
6. **The list in the document pane** shows the boxes to choose among, and in a box its stacks, which open where they stand, and its snippets, in rows drawn only where they are in view; a search makes it flat.

## Chosen in the building, to be told

- A snippet that lies in a stack dragged in says it went to the stack's element.
- In a text, a stack gives its own snippets first, then those of the stacks in it, the same way down.
- The pane's search looks in the box chosen.

## Who built what

The detailed design, the merge and the record (the main thread, Opus); the building and the runs of its scripts (Opus). The diff was read before it was merged.

## What was tried

- Beside the code: `pnpm check` clean over 1405 files; `pnpm test` 2825 in 296 files, among them the reading into elements (a text, an image, a stack of stacks, links within, nothing of *About*) and the place before a sibling.
- The running application: `snippets-into-map` 28 (a text snippet, an image snippet and a stack of stacks into the tree and onto the diagram, each one step of undo; a stack into a text being written; where it went), `notebook-out` 25, `notebook-kinds` 33, `maps` 81, `tree-keys` 44, `ordering` 21, `notebook-stacks` 26, `notebook-surface` 30, `notebook-boxes` 56, `notebook` 38, `notebook-stack-long` 14, `languages` 17.
