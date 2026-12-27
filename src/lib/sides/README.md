# What the window shows

The state of the window's sides and panes, under every view, so that a view can ask for something to
be shown without knowing the frame that shows it.

| File | What it does |
| --- | --- |
| `sides.svelte.ts` | **The sides**: which there are, what each shows, which has the focus, and the one rule for where a thing opens |
| `panes.svelte.ts`, `list.svelte.ts` | The document pane, the panel beside the pages, and the pane at the left with its three lists |
| `lists.ts` | What a view of the references, and one of the files, shows from the start, and the address of it |
| `sources.svelte.ts`, `sources.ts` | The files in tabs beside each project |
| `show.ts`, `ShowFileButton.svelte` | A file shown in a side |
| `opening.ts` | *Open* and *Open in a new window*, for the menu of anything that can be shown |
| `layout.ts` | What a project keeps of how it was looked at, read and written |
| `viewing.svelte.ts` | What the three lists are told of what is shown |
| `about-document.svelte.ts`, `found.svelte.ts`, `looks.ts` | *Document properties*, the citations that were found, and the look of a kind, asked for from anywhere |
| `onto-surface.ts` | *Copy to surface*, for the menus of a document and of an element |
| `drafts.svelte.ts`, `unsent.ts` | What is written in a field and not yet sent |

## Where a thing opens

A side holds what one works in, a project (`map`) or a surface (`surface`), which are one kind; the
files of a project in tabs (`tabs`); or a list: `references` or `files`. A thing opens in the side
that has its kind already, the one with the focus first. Where no side has, what one works in never
gives way to a list or to tabs: they take the other side, which is made
where there is one alone. A list that comes beside it stands at its left, and what takes the
place of a list stands where the list stood. What is chosen over a side (`openIn`, `listIn`, `surfaceIn`) opens in
that side, and what is opened beside, in the one without the focus. The tables are in the tests.

- **At the left is `mirrored`**, never another order in `sides`: a side that is moved in the page
  loses its place and its focus.
- **The address is that of the active side.** What asks for the project in view, also while a list
  has the focus, asks `sides.map`, or from under this part `router.inView`.
- What is typed in a search changes nothing of what is kept (`toKeep`).

## What must be kept

- Nothing is "the project of the view". Ask for the active side, or for a side by its key.
- What is kept from an earlier start is read with care: what is not as it should be is passed over,
  never thrown at.
- There is one place for each question. A view that lacks a way to ask for something gets one here.

Tests beside the files. Scripts: `lists-beside`, `as-left`, `path`, `source-tabs`.
