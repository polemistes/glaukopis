# What the window shows

The state of the window's sides and panes, under every view, so that a view can ask for something to
be shown without knowing the frame that shows it.

| File | What it does |
| --- | --- |
| `sides.svelte.ts` | **The sides**: which there are, what each shows, which has the focus |
| `panes.svelte.ts`, `list.svelte.ts` | The document pane, the panel beside the pages, and the pane at the left with its three lists |
| `lists.ts` | What a view of the references, and one of the files, shows from the start, and the address of it |
| `sources.svelte.ts`, `sources.ts` | The files in tabs beside each project |
| `show.ts`, `ShowFileButton.svelte` | A file shown in a side |
| `opening.ts` | *Open* and *Open in a new window*, for the menu of anything that can be shown |
| `layout.ts` | What a project keeps of how it was looked at, read and written |
| `viewing.svelte.ts` | What the three lists are told of what is shown |
| `about-document.svelte.ts`, `found.svelte.ts`, `looks.ts` | *Document properties*, the citations that were found, and the look of a kind, asked for from anywhere |
| `drafts.svelte.ts`, `unsent.ts` | What is written in a field and not yet sent |

## What must be kept

- Nothing is "the project of the view". Ask for the active side, or for a side by its key.
- What is kept from an earlier start is read with care: what is not as it should be is passed over,
  never thrown at.
- There is one place for each question. A view that lacks a way to ask for something gets one here.

Tests beside the files. Scripts: `as-left`, `path`, `source-tabs`.
