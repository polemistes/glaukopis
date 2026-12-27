# The projects that are open

`open-projects.svelte.ts` holds each project that a side shows, opened once however many show it,
with what is kept of how it was looked at: cameras, what is folded (`folding.svelte.ts`), where it
was left, what is written and not sent. A side takes a project (`acquire`) and gives it back
(`release`). The last to give it back lets it go: saved, out of touch, closed. Where it cannot be
written it stays open, for a side that takes it again, until it can (`mayGo`).

`side-api.svelte.ts` is what can be asked of a side that is shown: go to an element, turn to another
view, search. A view that wants something of a side asks here, by the side's key.

`read-again.ts` is what a window reads anew when another window or another computer wrote something.

## What must be kept

- Never open a project from the disk that is open here. `projects/elsewhere.ts` asks which are.
- How a project is opened and closed is handed in (`Opener`), so that it can be tested without the
  program.
- What is written and not sent is kept with the view, and another window may have the same project open: each says
  what it wrote itself (`OpenProject.written`), and the core leaves the rest as it is kept (`save_view`).
- `SideApi` names what is asked, and never a component. A new question is added there and answered
  in `frame/SideView.svelte`.
- A new store that every window holds is entered in `read-again.ts`, by the area that the core tells
  (`api/changes.ts`).

Tests beside the files. Scripts: `as-left`, `windows`, `instances`.
