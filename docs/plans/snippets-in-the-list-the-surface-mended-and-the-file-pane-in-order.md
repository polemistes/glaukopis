# Snippets in the list, the surface mended, and the file pane in order — the build plan

From the owner's words of 2026-12-01 (the section of that day in `docs/brief.md`: read it first). **Nothing is built.** Six stages, each leaving an application that works and each committed when it is verified:

1. The surface mended: nothing moves by itself, a card on a card is a stack, pictures drawn at the size of their cards.
2. The folders of Snippets in the list at the left, in place of the column of boxes.
3. Sorting, the same wherever there is a list.
4. The pane of a file in order, for every kind of file.
5. The kinds of files as rows over the folders, and no folder made by Glaukopis.
6. The window of a snippet with a name, and a part of the screen made an image snippet.

The order is proposed: the surface first, since it is at fault today. Stages 1 to 3 are Snippets' and stand on one another; 4 and 5 are the library's and touch nothing of 1 to 3, so they can be built beside them in a worktree; 6 is alone.

For whoever builds it: read `CLAUDE.md`, the brief's section, and the records each stage names. Each stage gets its record when it is built, by the next free number in `docs/adr/README.md` then (0159 was free when this was written). Where this plan and the code disagree about what stands in the code, the code is right and the plan is mended in the same commit. What the owner said is marked *the owner's word*; what was chosen in writing the plan is marked *Proposed*, and is not to be built before the owner has said yes to it where the list *Asked* at the end names it; what could not be settled without building is marked *To find in the stage*.

## What stands in the code today

Read on 2026-12-01.

- **Snippets is a tree of elements** in a document of a project's shape (record 0144): a box is an element directly under the top, a stack an element with elements under it, a snippet one with none. Its page (`src/lib/notebook/NotebookView.svelte`) stands beside the list at the left, where Snippets is the first row (`home/ProjectList.svelte`, the row `s:snippets`, record 0146); that row does not unfold. The page has a column of its own at its left (`notebook/BoxColumn.svelte`): *All snippets*, the boxes in their order with their stacks under them, and the tags. So the window shows two columns of names before anything of a snippet: the list, and the boxes.
- **A project's row in the list unfolds** into its elements, by hand only (`ProjectList.svelte`, `unfoldedByHand`; a project not shown is read from disk where it is unfolded, `home/closed.svelte.ts`).
- **The surface** (`src/lib/surface/`, records 0143 and 0147) shows what stands directly under an element: a card for one with nothing under it, a column for one with elements under it. What the writer has let go on the ground is *placed*, and its place is kept (`surface` of the element in view). What was never placed stands in **the row**: lines of eight, in the order of the tree. `laySurface` (`layout.ts`) puts the row **under the lowest placed card and from the leftmost placed card**, so every card placed lower, higher or further left than the others moves the whole row. A card let go within the row's area (a band of 32 pixels round it) is placed no more and takes a place in the row; one let go just outside it stays where it was let go. Nothing on the surface shows where the row's area is but a line while dragging.
- **A stack is made** by choosing cards and Ctrl+G, or from the menu; a card let go on another card makes nothing (record 0126, decision 5). A card let go on a column goes into it.
- **An association** is drawn from the gold dot at a card's foot, which shows on every card the pointer is over.
- **A picture on a card is the whole file**: `CardPieces.svelte` asks `Thumb` for the picture whole (`small={!wide}`), and `figures/pictures.svelte.ts` reads the file into memory and gives it to the page as it is. A scan of twelve million pixels is drawn 280 pixels wide.
- **The snippets of the page's list are sorted** newest first or by name (`notebook/list-rows.ts`, `page-view.svelte.ts`); the references by author, year, title, date added and date changed, either way; the files by name, reference, date added, size, kind, year, title and publisher, either way. The projects of the list stand as the writer arranged them, and no other way.
- **The pane of a file** (`src/lib/files/FilePane.svelte`): the head names the file by its reference where it has one; then the picture small, which pressed reads the file **in the place of the list** (`FilesView.svelte`, `reading`, `FileReader.svelte`); the folder with *Move…*; the references; of an image *What it shows, in words* and *Used in*, with what it was made from and its copies; the tools as buttons that wrap as they fit; *About the file* with the name in a field, *Kind*, *Size*, *Pixels*, *Pages*, *Added*, *Came from*; *Remove* at the foot. **The tools are written twice**: the buttons of the pane (`kindActions`) and the menu of a file in the list (`FilesView.svelte`), and they differ: the menu has *Make smaller…*, *Make a copy without…* and *Pages to Snippets…*, which the pane lacks; the pane has *Make searchable…*, *Import the text as a map…*, *Read the text…* and *Without its details*.
- **The text of a PDF** is read into a project by `ocr/PdfMapDialog.svelte` (the project chosen, the workbench of a reading); **the text of an image** by another window, `ocr/PictureTextDialog.svelte`, which shows it to be copied.
- **A file is opened in another program** by Tauri's opener with no program named (`attachment_open`, `src-tauri/src/commands/library.rs`): the system's choice. The opener takes a program to open with; nothing offers one.
- **The folder *Images*** is made by the core where an image arrives with no folder said (`Library::add_image`, `keep_image`, `take_in_image`, `images_folder`, `library/notebook.rs`, `migration.rs`), found **by its name in the language the interface has at that moment** (`tr!("core-library-images-folder")`). A writer who has used two languages has two: *Images* and *Bilder*. Any other file that arrives with no folder said lies at the top (`keep_file`). Files added from a folder of the disk keep its folders (`enter_taken`).
- **The window of a snippet** (`notebook/window/SnippetWindow.svelte`, record 0109) is one text and a row of tools; it hands over the text and its files (`NoteText`), no name. The inbox knows a name already (`item.title`, `notebook/inbox.ts`).
- **The plugin for Firefox** cuts a part of a page as a picture, and the same part again, each cut of one part into one stack (`extension/firefox/`, `notebook/series.ts`).

## Stage 1 — the surface mended

*The owner's word*: "Snippets are flickering when I move one around, and sometimes several snippets disappear. There seems to be different ways of connecting them with lines or in rows, but it is not possible to understand how it works. We used to have stacks, but now things seem just chaotic."

What is known, and how:

- **Cards that vanish: the row moves.** Read in the code, not yet seen in the application. A card dragged out of the row and let go further down is placed there, and the row is laid out anew under it, out of the view; a placed card moved lower takes the row with it. This is the first thing to show in a script.
- **Flicker: probably the pictures.** Not confirmed. Every picture on a card is the whole file, decoded at its full size; a box of scans holds more decoded pixels than the web view keeps, and what it drops it draws empty until it has read it again. *To find in the stage*: show it first (a box of twenty or more large pictures, one card dragged, the page's frames looked at), and only then mend it. If it is something else, the mending below is still right for memory, but is not the mending of the flicker.

What is built, *Proposed*:

1. **A script that shows both faults**, before anything is changed: `e2e/surface-moving.mjs`, on a box of large pictures and texts, some placed and some not.
2. **A card draws a picture made for its width**: the core gives a picture no wider than a card can be made (as it gives a thumbnail, `fileSmall`), kept beside the thumbnail; the whole file is read only where a picture is looked at or edited.
3. **A card stays where it is until the writer moves it.** The row is no place to drop into: it is only where what has no place yet is first shown. With the writer's first move on a surface, every card that stood in the row is placed where it stood, in the same step of undo, so that nothing else moves. What arrives later is shown under everything there is, and is placed with the next move in the same way. `laySurface` keeps laying out what has no place; `moveOnSurface` loses its target `row`, and the area of the row with it.
4. **Arrange**, in the menu of the ground and of what is chosen: *By name*, *Newest first*, *Oldest first*, *As they stand* (the order the surface is read in). It lays what is chosen, or all that stands loose, in lines; one step of undo. This is what the row did without being asked, done when asked.
5. **A card let go on a card makes a stack of the two**, the card under the pointer lit before it is let go; let go beside it, nothing is made, as today. Ctrl+G and the menu stay. Changes decision 5 of record 0126.
6. **The dot of an association shows on a card that is chosen**, not on every card the pointer passes.

What is tried: the script of step 1 passing; `surface/layout.test.ts` and `project/model/surface.test.ts` for the places kept and Arrange; `e2e/surface.mjs`, `notebook-surface.mjs`, `notebook-stacks.mjs` changed for the row.

## Stage 2 — the folders of Snippets in the list

*The owner's word*: "I am wondering if the snippets pane with the boxes should not now become just folders under snippets in the project pane. […] The folders can work just the same as the boxes do now anyway, right. And we get more space on the surface."

*Proposed*:

1. **The row of Snippets unfolds**, as a project's does and by hand as a project's does: under it the folders, which are the boxes, in their order, and under each its stacks. Unfolded from the start in a data folder that has never said otherwise. The tree is opened for it as the page opens it (`tree/open.svelte.ts`).
2. **A press on Snippets shows all snippets**; on a folder, that folder; on a stack, the stack alone. The row shown is marked. The column of boxes (`BoxColumn.svelte`) goes, and the page is the list or the surface, with the snippet beside it.
3. **What the column did, in the list**: a new folder from the menu of Snippets' row and a + on it; a folder named in place, by F2 or two presses; reordered by dragging; deleted from its menu or by Delete, asked first where it holds something; the folder that receives marked with the tray, and made that one from its menu; snippets and stacks dragged onto a folder or a stack go into it; elements dragged from a project onto a folder are copied into that folder (onto Snippets' own row into the folder that receives, as today). The keys are the list's (`home/list-keys.ts`).
4. **The tags move into the filter** of the page (`FilterPopover.svelte`): each with how many snippets have it, pressed on and off, renamed and removed from its menu there.
5. **The word is *folder*, in Bokmål *mappe***, wherever the interface said *box*; *Unsorted* stays the name of the first. The document, the settings and the code keep what they have (`box`, `receiving`), as `note` was kept.

What is not changed: a folder is still an element directly under the top, and what stands directly in Snippets is folders alone. A stack keeps its name and what it does.

What is tried: a new script for the folders in the list; `notebook-boxes.mjs` made anew for it; `snippets-into-map.mjs`, `window-row.mjs` and `languages.mjs`.

## Stage 3 — sorting

*The owner's word*: "It should be possible with sorting option of at least snippets, but perhaps also projects, references and files too. Sort alphabetically, by newest or oldest?"

References and files are sorted already, each by more than was asked. *Proposed*:

1. **Snippets**: *Oldest first* beside *Newest first* and *By name*, in the page's list; on a surface the same three are *Arrange* (stage 1).
2. **Projects**: a button at the head of the list: *As arranged*, *By name*, *Last changed*. Within each folder, folders first. Dragging to reorder is for *As arranged* alone; under another order a drag moves into a folder and no more. A setting that stays on the computer.
3. The four menus say the same thing the same way: what it is sorted by, and which way.

## Stage 4 — the pane of a file in order

*The owner's word*, for images and "the same changes for pdfs": the order *file name, thumbnail, Description, the tools, Used in, References, File details*; *Description* for *What it shows, in words*, its heading as the others; *View* or *Show* for *Read*; the file shown on the side of the details, not of the list; *Read the text* the same as a PDF's *Import the text as a map…*, working the same way; *Remove*, *Move* and *Rename* among the tools, and rename by two presses on the name at the top; no line saying the folder; *File details* for *About the file*, with *File type*, *File size*, *Resolution*, and no name; the tools "lined up or put into a menu or at least presented more orderly than now"; a program chosen to open a file in.

*Proposed*:

1. **One list of tools**, made by one function for a file of each kind (as `pictures/items.ts` does for elements), shown in the pane and as the menu of the file in the list, the same and in the same order. In the pane it is two columns of rows of one width, an icon and the words, in four groups with a line between: *looking* (View, Open in another program, Open with…, Show in the file manager), *out of the library* (Add to a project's tabs…, Copy, Print…, Export…), *what its kind allows* (a PDF: Make searchable…, Import the text as a map…, Make smaller…, Make a copy without…, Pages to Snippets…; an image: Import the text as a map…, Without its details; a document: Bring in as elements…), *the file itself* (Rename, Name by the reference, Move…, Remove).
2. **The order of the pane**: the file's name, large, renamed by two presses or F2; the picture small; *Description*; the tools; *Used in*; *References*, with *Find its reference…* and *Assign to a reference…*; *File details*: *File type*, *File size*, *Resolution*, *Pages*, *Added*, *Came from*, *Made from*, *Copies made from it*, a word and what it is on each line. The head no longer names the file by its reference: the reference stands under *References*.
3. **Description is every file's**, not an image's alone; of an image it is still what a document says of the figure for those who do not see it. *Asked*.
4. **View shows the file on the side of the details**: in the place of the pane, with a way back to the details at its head; the list stays, and another file pressed in it is shown in its turn, so that a folder is looked through file by file. The side is made as wide as it was last made while a file was shown, which is kept apart from the width of the details. The picture small in the pane does the same. *To find in the stage*: whether `FileReader` stands there as it is.
5. **The text of an image is imported as a PDF's is**: one window for both (`PdfMapDialog`), an image read as a PDF of one page, with the choice of project and the workbench. `PictureTextDialog` stays for a picture looked at in a project.
6. **Open with…** asks for a program by the system's own window where it has one (Linux: the portal's chooser; Windows: its *Open with*), else by choosing the program as a file (macOS: an application). The program chosen is remembered for that kind of file, on this computer, and *Open in another program* names it from then on (*Open in GIMP*); *Open with…* chooses another, and the system's own again. *To find in the stage*: the portal's chooser on Hyprland.
7. *Used in* of a PDF: the projects that have it in their tabs. *To find in the stage*: whether that is known without opening every project; where it is not, a PDF has no *Used in*.

The words in English and Bokmål; the guide's part on files; `FilePane.test.ts`; `e2e/files.mjs`, `file-reference.mjs`, `languages.mjs`.

## Stage 5 — the kinds of files over the folders

*The owner's word*: "for images, I now have a folder called Bilder and one called Images. Perhaps we should mandate a distinction between file types, so all images are shown in the Images folder, called whatever Images is in the ui's language? And the same for pdfs, and perhaps a other for everything else, or should other file types get the same treatment? Please advice me on this."

The advice, *Proposed* and *Asked*: all images are shown in one place named in the language of the interface, as the owner asks, **but that place is no folder**. A folder says what a file is about or where it came from, and is the writer's; a kind says what the file is. Made to share one tree, either the PDFs lose the folders they came with, which the owner finds helpful, or an image can never lie with the PDFs it belongs to.

1. **Rows of kinds under *All files***: *Images*, *PDFs*, *Documents*, *Other files*, each with how many, in the interface's language, not to be renamed, moved or deleted. Each shows every file of its kind, wherever it lies, the folder said in the list. They are the filter by kind there is today, brought out; the filter keeps it for a kind within one folder.
2. **Glaukopis makes no folder.** An image that arrives with no folder said lies at the top, as every other file does, and is found under *Images*. `images_folder` and the message `core-library-images-folder` go.
3. **The folders *Images* and *Bilder* a writer has are theirs from then on**: ordinary folders, moved into one another or emptied by hand. Nothing is moved for them: Glaukopis cannot know that a folder of that name was not made by the writer.

## Stage 6 — the window of a snippet, and a part of the screen

*The owner's word*: "Now that all snippets are elements (projects even?), should it not be possible to write a title into the standalone snippet window? Perhaps even a full text view window should be provided? There should also be a standalone image snippet program, that works like the image snippets in the firefox plugin."

1. **A name in the window of a snippet**: a field over the text, empty from the start, Enter going to the text; handed over as the inbox's `title` and made the snippet's name, or the stack's where the text holds pictures. Without one the snippet is named by its time, as today.
2. **A part of the screen as an image snippet**, *Proposed*: `glaukopis --cut` (the command `glaukopis-cut` in the packages): the screen is shown still, a rectangle is marked with the pointer, Esc gives it up; the picture goes to the inbox as the plugin's does. `glaukopis --cut-again` cuts the same part again without marking, each cut of one part into one stack, for the pages of a book turned in any viewer. No key is taken by Glaukopis: the writer gives the commands keys in their own system, and the guide says how. **Asks first, twice**: it needs a way to read the screen, which is a new dependency or a program of the system's, and on Wayland the system decides whether and how (the portal). The stage begins by trying it on Hyprland, on X11, and in the workflows' Windows and macOS, and what is found is put to the owner before anything is built.
3. **No window of the text view**, *Proposed* and *Asked*. A snippet is an element, not a project: Snippets as a whole is the one document. The window is for what is written in a moment and sent; a text in parts needs a tree to keep them in, and a second place to write a tree outside the application is a second editor to keep right. What it would give is nearer at hand another way: the views of any element (the text, the diagram) on a folder or a stack of Snippets, in the application, which is a stage of its own if it is wanted.

## Asked

To the owner, 2026-12-01; not answered yet.

1. Stage 1: a card stays where it is until moved, the row no place to drop into, and *Arrange* in its stead?
2. Stage 1: a card let go on a card makes a stack?
3. Stage 5: the kinds as rows and no folder made by Glaukopis, rather than every file held in the folder of its kind?
4. Stage 4: *Description* for every kind of file, or for images alone?
5. Stage 6: the window of the text view left out for now?
6. Stage 6: the cutting of a part of the screen tried, with what it needs put to the owner before it is built?
7. Stage 2: *folder* and *mappe* for a box, and *Unsorted* kept as the folder that receives?
