# The pane at the left, and the start screen

The pane at the left has three lists, by their names (`ListNames.svelte`), and shows one: the
documents, the collections of the references (`library/CollectionTree.svelte`) and the folders of the
files (`files/view/FolderTree.svelte`). Choosing a list changes nothing else of the window. What the
sides show is marked in each, as `sides/viewing.svelte.ts` tells it. The same three lists stand under
the chevron over a side (`ListsMenu.svelte`), where they only choose.

The list of documents is the one tree of all there is: the Inbox first, then folders and documents,
the favourites, the elements unfolded under a document, and the surfaces. Beside the pane the start
screen, shown while nothing is open.

| File | What it does |
| --- | --- |
| `ProjectsPane.svelte`, `ProjectList.svelte` | The pane, and the list of documents with its menus, keys (`list-keys.ts`) and drags |
| `folders.ts`, `list-rows.ts`, `rows-in-view.svelte.ts` | The rows: which there are, where each begins, and which are in view |
| `SurfacesRows.svelte`, `surfaces-rows.ts` | The rows of the surfaces |
| `project-actions.svelte.ts`, `ProjectActionsHost.svelte` | What is done with a document from its menu, and the dialogs of it |
| `into-document.ts`, `into-folder.ts`, `taking-in.ts` | What is dropped on a document, on a folder, and what comes from outside |
| `project-file.ts`, `org-file.ts`, `mindmap-file.ts` | A document as one file, as Org, and as a mind map |
| `shaping.ts`, `ShapingFirst.svelte` | What an earlier version wrote, brought into the shape of this one at the first start, asked first; what is written for that is told by `project/model/earlier/shaping.ts` |
| `StartView.svelte`, `TrashDialog.svelte`, `HistoryDialog.svelte` | The start screen, what was deleted, earlier versions |

What the list remembers while the program runs is in `sides/list.svelte.ts`, and what is done to
folders and documents, each with its way back, in `projects/changes/`, since others need both.

## What must be kept

- **Only the rows in view are drawn.** There may be thousands. Where a row begins is worked out from
  what is known, and never read from what is drawn.
- **One rule for a drag between documents**: it moves, and Ctrl copies. A whole document is asked
  about first.
- Every change can be undone from the list, and says so. So can what is done to an element of an open document in its row, of which nothing
  is said (`projects/changes/in-document.ts`).
- The row that has the focus keeps it as it is moved, and one that goes gives it to the row that came in its place: Ctrl+Z is the list's
  only while the focus is there.
- Nothing is shown or opened before what an earlier version wrote is brought into shape, and what the writer's other computers
  have sent is fetched before that. What cannot be is named, to be tried again or left as it was. Until it is over no other window is
  made where the program is started again (`firstConverts`). A project file of an earlier
  version is brought into shape in memory as it is read, and the project is made of that; one that cannot be is refused, before
  its works are looked at. **Nothing of a file is taken into the library before it is known that a project is made of it**:
  its images and its works come in when what is asked about the works is answered.

## Tests

Beside the files. Scripts: `list`, `window-row`, `projects`, `favourites`, `inbox`, `inbox-taking`,
`new-document`, `into-document`, `surfaces-list`, `many-documents` (which measures thousands), `projects-shaped`,
`earlier-versions`, `housekeeping`, `org`, `mindmaps`.
