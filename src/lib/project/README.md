# What is done with elements

The menus, the drags, the pickers and the dialogs of the elements of a document, wherever they are
shown: in the diagram, the text, the outline and the list. And the two lists of the document pane,
of references and images.

| File | What it does |
| --- | --- |
| `elements.ts` | The menu of an element, and what it does. The largest file here, and where a new action goes |
| `clipboard.svelte.ts`, `drops.ts` | Elements copied and pasted, and what is dropped from the desktop, or a document from the list of files: the element that lights up under it (`elementUnder`) is the one that takes it |
| `copied-out.ts` | What elements that are copied give to other programs: their names and their texts. Made after the key has been answered, a little at a time |
| `ElementPicker.svelte`, `picker.svelte.ts` | Another element chosen |
| `ElementBox.svelte`, `ElementTooltip.svelte`, `PartWord.svelte`, `OnlyInBoxes.svelte` | A text in a box over the diagram, the tooltip, what the element is, and that it is *Only in boxes* |
| `KindDialog.svelte`, `PassageKindDialog.svelte`, `OwnPartDialog.svelte` | Labels, kinds of paragraph, and parts of the writer's own |
| `ReferencePanel.svelte`, `PicturePanel.svelte`, `pane-adding.svelte.ts` | The lists of the pane |
| `compare.ts`, `copies.svelte.ts`, `CopyDialog.svelte` | A copy beside its original |
| `shared-pictures.ts` | Pictures and fonts sent to the server of a shared document |

What a project *is* lies in `project/model/`, far below.

## What must be kept

- An action stands in `elements.ts` once, and every view shows it from there.
- Each action is one step of undo, however many elements it touches.
- What is copied remembers where it came from. What is moved keeps what it remembered.

## Tests

Beside the files. Scripts: `element-tools`, `copies`, `kinds`, `kinds-of-passage`, `insert-part`,
`delete-keeping`, `pane-adding`, `picture-panel`, `status`, `element-from`.
