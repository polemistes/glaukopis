# 0142 — What an element remembers

Date: 2026-11-29. Status: built the same day; the owner decided that any element remembers where it came from, the rest is proposed and not yet confirmed. Stage 3 of `docs/plans/a-general-writing-program.md`. Changes 0033 (a copy in another project holds nothing of the project it came from) in part.

## Context

- The owner, 2026-11-29: "Any element remembers where it came from." A snippet and a stack are to be elements (stage 5), and a snippet already remembers its sources and what is known of how it came (records 0101, 0127).
- An element of a project remembered nothing of the kind; a copy carried to another project held nothing of the project it came from (record 0033).

## Decision

1. **One model of where a thing came from**, for elements and snippets alike (`project/model/sources.ts`): the sorts of source (a page of the web, a reference with a place in it, a file, words of the writer's), the reading of them, and what is known of how a thing came (the way, the device, the writer's name, of a photograph its camera and size). Snippets reads them from there, as before.
2. **Every element can have them**: its sources, each kept once in a map `sources` of the project's document and named by the element, in order; and what is known, a record on the element (`changing/sources.ts`).
3. **A new sort of source: an element**, of another project: the project and the element, by their ids, with the names they had, and when the copy was made. It is written whenever elements are carried into another project (pasted, sent by *Copy to* or *Move to*, dragged to a project beside), each element of what is carried with its own; the copy keeps the sources its original had, and what was known of it.
4. **Written where it stands, an element says nothing.** A copy within a project keeps its original's sources. **Joined**, an element keeps the sources of both, and what is known of the other where it knew nothing itself; **divided**, the part made an element has the sources of the whole.
5. **Shown, never printed**: *Where it came from…* in the menu of an element that has anything to say, in the diagram and the text, opens a window with *From* and *About* as a snippet has them.
6. **In the Org copy**: the drawer of each element has `SOURCES` and `ABOUT`, as JSON, and a project read from Org has them back, each source once.

## Chosen in the building, to be told

- A source of the sort *element* is no filter of Snippets of its own: a snippet cannot have one yet, and where it does it is counted with *Other*.
- The window shows and does not edit; sources are added by hand to snippets, and to elements when Snippets is on elements (stage 5).
- What is lost: nothing. Projects made before have no sources and say nothing.

## What was tried

- `project/model/sources.test.ts` (kept and read, each source once; nothing of an element written where it stands; undo; carried to another project with the source that says where from, also for the elements under it, and what is known; made again in the project it came from, nothing more; copied within the project; joined and divided); `org/of-project.test.ts` (the drawer written and read back, a source named by two elements one source); Snippets' tests unchanged.
- `e2e/element-from.mjs`: an element written where it stands has nothing of it in its menu; copied in one project and pasted in another, *Where it came from…* names the project, the element and when.
