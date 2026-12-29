# The document as text

The element in view and all under it, one text under another, each written in its place.
`MapText.svelte` is the view, `TextSection.svelte` one element of it, and `Outline.svelte` with
`outline.ts` the outline beside it.

| File | What it does |
| --- | --- |
| `MadeHere.svelte` | What the program prints in a half title, a title block or a contents, in grey: the core tells it with the numbers (`made` in `figures/numbering.svelte.ts`) |
| `layout.ts` | Which elements are shown, how deep, and where one that is dragged may go |
| `heading.ts`, `holds.ts` | A paragraph made an element, what one is made of where the cursor is, and why it cannot be |
| `beside.ts` | Where a press beside the lines of a text puts the cursor |
| `place.ts` | The place kept when the text becomes wider or narrower, and one that is held while what is around it is laid out |

Several elements are selected in the outline as in the diagram, with its menu and keys
(`project/elements.ts`). The two selections are each their own: the outline marks the element in
view for the text alone, and lists elements that are folded away in the diagram.

The menu of one name in the outline is that of the view beside, which hands it over (`menuBeside` of the text and of the
diagram); beside the timeline and the pages the outline makes it itself.

What is folded is in `opened/folding.svelte.ts`, since it is kept with the project however many
sides show it.

## What must be kept

- **Only the elements that were written in last have an editor.** The others are drawn as HTML
  (`figures/html.ts`, `figures/hydrate.svelte.ts`), with the numbers along them (`numberings/drawn.svelte.ts`) and
  the names of the kinds in the margin (`editor/kinds-named.ts`), and where numberings are started and stopped
  (`editor/numbering-turns.ts`), and must look the same.
- The menu of a text that was only drawn is asked for as its editor is made and has nothing in it: which line was
  pressed is told by what was drawn (`takePressed`).
- **The names of the kinds stand in the room that the left margin has**, `--names-room` of `TextSection.svelte`: the text does
  not move for them, and a name that is longer is cut. Where what holds a text says no such room, as the box of an element and the
  window of a snippet, none is seen.
- What another part marks in the text (a search, a review, spelling, comments) is marked both in an
  editor and in the drawn text.
- What is pressed stays under the pointer, and the cursor comes to its letter: also as the drawn text
  becomes an editor (`keepHigh`), and as an empty text over it is closed again (`still`).
- WebKit gives the same HTML back with the marks of the last time on it: marks are taken off before
  new ones are put.
- The keys are the same as in the diagram.
- What scrolls the text has the focus as it is shown and after Escape, without a cursor; F6 and Enter put the cursor
  in (`enter`).

## Tests

Beside the files. Scripts: `text-structure`, `folding`, `outline`, `text-width`, `passing`,
`empty-texts`, `pressing`, `paragraph-element`, `tree-keys`, `large`, `long-text-with-the-card`.
