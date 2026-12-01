# Snippets in the list, sorting, and the file pane in order — the build plan

From the owner's words of 2026-12-01 (the section of that day in `docs/brief.md`: read it first). **Built on 2026-12-01, all but one step**: stages 1 to 4 (records 0159 to 0162) and stage 5's name in the window and one row of tools (record 0163). Not built: stage 5's part of the screen cut (step 2), which asks the owner first; what was found of it is under that stage. Five stages, each leaving an application that works and each committed when it is verified:

1. The folders of Snippets in the list at the left, in place of the column of boxes.
2. Sorting, the same wherever there is a list.
3. The pane of a file in order, for every type of file.
4. The types of files as rows over the folders, no folder made by Glaukopis, and the files of Snippets in the list.
5. The window of a snippet with a name and the one row of tools, and a part of the screen made an image snippet.

The order is proposed. Stages 1 and 2 are Snippets' and the list's; 3 and 4 are the library's and touch nothing of 1 and 2, so they can be built beside them in a worktree; 5 is alone.

**The surface is left out, on the owner's word** (2026-12-01: "Mending the surface needs some more thinking, so we leave that for later"). It is at fault today, and what was read of its faults stands in this file as it was first committed (`cb4f5564`).

For whoever builds it: read `CLAUDE.md`, the brief's section, and the records each stage names. Each stage gets its record when it is built, by the next free number in `docs/adr/README.md` then (0159 was free when this was written). Where this plan and the code disagree about what stands in the code, the code is right and the plan is mended in the same commit. What the owner said is marked *the owner's word*; what was chosen in writing the plan is marked *Proposed*; the owner's answers to what was asked are at the end, under *Answered*, and are written into the stages; what could not be settled without building is marked *To find in the stage*.

## What stands in the code today

Read on 2026-12-01.

- **Snippets is a tree of elements** in a document of a project's shape (record 0144): a box is an element directly under the top, a stack an element with elements under it, a snippet one with none. Its page (`src/lib/notebook/NotebookView.svelte`) stands beside the list at the left, where Snippets is the first row (`home/ProjectList.svelte`, the row `s:snippets`, record 0146); that row does not unfold. The page has a column of its own at its left (`notebook/BoxColumn.svelte`): *All snippets*, the boxes in their order with their stacks under them, and the tags. So the window shows two columns of names before anything of a snippet: the list, and the boxes.
- **A project's row in the list unfolds** into its elements, by hand only (`ProjectList.svelte`, `unfoldedByHand`; a project not shown is read from disk where it is unfolded, `home/closed.svelte.ts`).
- **The snippets of the page's list are sorted** newest first or by name (`notebook/list-rows.ts`, `page-view.svelte.ts`); the references by author, year, title, date added and date changed, either way; the files by name, reference, date added, size, kind, year, title and publisher, either way. The projects of the list stand in their folders, the folders first, each by name (`home/folders.ts`), and no other way: there is no order of the writer's own, and a project dragged is put into a folder, never in a place among others. (Mended in building stage 2: the plan first said they stood as the writer arranged them.)
- **The pane of a file** (`src/lib/files/FilePane.svelte`): the head names the file by its reference where it has one; then the picture small, which pressed reads the file **in the place of the list** (`FilesView.svelte`, `reading`, `FileReader.svelte`); the folder with *Move…*; the references; of an image *What it shows, in words* and *Used in*, with what it was made from and its copies; the tools as buttons that wrap as they fit; *About the file* with the name in a field, *Kind*, *Size*, *Pixels*, *Pages*, *Added*, *Came from*; *Remove* at the foot. **The tools are written twice**: the buttons of the pane (`kindActions`) and the menu of a file in the list (`FilesView.svelte`), and they differ: the menu has *Make smaller…*, *Make a copy without…* and *Pages to Snippets…*, which the pane lacks; the pane has *Make searchable…*, *Import the text as a map…*, *Read the text…* and *Without its details*.
- **The text of a PDF** is read into a project by `ocr/PdfMapDialog.svelte` (the project chosen, the workbench of a reading); **the text of an image** by another window, `ocr/PictureTextDialog.svelte`, which shows it to be copied.
- **A file is opened in another program** by Tauri's opener with no program named (`attachment_open`, `src-tauri/src/commands/library.rs`): the system's choice. The opener takes a program to open with; nothing offers one.
- **The folder *Images*** is made by the core where an image arrives with no folder said (`Library::add_image`, `keep_image`, `take_in_image`, `images_folder`, `library/notebook.rs`, `migration.rs`), found **by its name in the language the interface has at that moment** (`tr!("core-library-images-folder")`). A writer who has used two languages has two: *Images* and *Bilder*. Any other file that arrives with no folder said lies at the top (`keep_file`). Files added from a folder of the disk keep its folders (`enter_taken`).
- **The files of Snippets are in the library's store and in none of its lists** (record 0101, decision 6): a file's record says whether Snippets holds it alone (`Held::Only`) or beside the library (`Also`), and `listed()` leaves out those held alone (`crates/core/src/library/files.rs`). A file held alone leaves the store at the next start once no snippet holds it; it is made the library's as well when it is given a folder or a reference, or when its snippet goes into a project (`adopt`).
- **The window of a snippet** (`notebook/window/SnippetWindow.svelte`, record 0109) is one text and a row of tools; it hands over the text and its files (`NoteText`), no name. The inbox knows a name already (`item.title`, `notebook/inbox.ts`).
- **One editor, and its row of tools written three times.** Every place a text is written in is `editor/RichText.svelte`: the window of a snippet, the snippet beside the page's list, the phone's place for writing, each part of the text view. The row of tools over it is the window's own buttons in `SnippetWindow.svelte`, `phone/ToolRow.svelte` on the phone, and `editor/WritingTools.svelte` on the page of Snippets.
- **The plugin for Firefox** cuts a part of a page as a picture, and the same part again, each cut of one part into one stack (`extension/firefox/`, `notebook/series.ts`).

## Stage 1 — the folders of Snippets in the list

*Built on 2026-12-01: record 0159.*

*The owner's word*: "I am wondering if the snippets pane with the boxes should not now become just folders under snippets in the project pane. […] The folders can work just the same as the boxes do now anyway, right. And we get more space on the surface."

*Proposed*:

1. **The row of Snippets unfolds**, as a project's does and by hand as a project's does: under it the folders, which are the boxes, in their order, and under each its stacks. Unfolded from the start in a data folder that has never said otherwise. The tree is opened for it as the page opens it (`tree/open.svelte.ts`).
2. **A press on Snippets shows all snippets**; on a folder, that folder; on a stack, the stack alone. The row shown is marked. The column of boxes (`BoxColumn.svelte`) goes, and the page is the list or the surface, with the snippet beside it.
3. **What the column did, in the list**: a new folder from the menu of Snippets' row and a + on it; a folder named in place, by F2 or two presses; reordered by dragging; deleted from its menu or by Delete, asked first where it holds something; the folder that receives marked with the tray, and made that one from its menu; snippets and stacks dragged onto a folder or a stack go into it; elements dragged from a project onto a folder are copied into that folder (onto Snippets' own row into the folder that receives, as today). The keys are the list's (`home/list-keys.ts`).
4. **The tags move into the filter** of the page (`FilterPopover.svelte`): each with how many snippets have it, pressed on and off, renamed and removed from its menu there.
5. **The word is *folder*, in Bokmål *mappe***, wherever the interface said *box*; *Unsorted* stays the name of the first. The document, the settings and the code keep what they have (`box`, `receiving`), as `note` was kept.

What is not changed: a folder is still an element directly under the top, and what stands directly in Snippets is folders alone. A stack keeps its name and what it does.

What is tried: a new script for the folders in the list; `notebook-boxes.mjs` made anew for it; `snippets-into-map.mjs`, `window-row.mjs` and `languages.mjs`.

## Stage 2 — sorting

*Built on 2026-12-01: record 0160.*

*The owner's word*: "It should be possible with sorting option of at least snippets, but perhaps also projects, references and files too. Sort alphabetically, by newest or oldest?"

References and files are sorted already, each by more than was asked. *Proposed*:

1. **Snippets**: the page's list is sorted *Newest first* or *By name* today (by name is by the alphabet, in the order of the interface's language; a snippet with no name of its own is named by its time, so those stand by their time among the others); *Oldest first* is added.
2. **Projects**: a button at the head of the list: *By name*, as they stand today, and *By date changed* (*Last changed*), either way. Within each folder, folders first, by name. There is no *As arranged*: the projects never had an order of the writer's own (see *What stands in the code today*), and a drag moves into a folder and no more, as it does today. A setting that stays on the computer.
3. The four menus say the same thing the same way: what it is sorted by, and which way.

## Stage 3 — the pane of a file in order

*Built 2026-12-01: record 0161, which says what was found where this stage left it to be found (the system's chooser does not say what was chosen, so a program is named where it was chosen as a file; `FileReader` stands on the side as it is; *Used in* from the tabs each project kept).*

*The owner's word*, for images and "the same changes for pdfs": the order *file name, thumbnail, Description, the tools, Used in, References, File details*; *Description* for *What it shows, in words*, its heading as the others; *View* or *Show* for *Read*; the file shown on the side of the details, not of the list; *Read the text* the same as a PDF's *Import the text as a map…*, working the same way; *Remove*, *Move* and *Rename* among the tools, and rename by two presses on the name at the top; no line saying the folder; *File details* for *About the file*, with *File type*, *File size*, *Resolution*, and no name; the tools "lined up or put into a menu or at least presented more orderly than now"; a program chosen to open a file in.

*Proposed*:

1. **One list of tools**, made by one function for a file of each type (as `pictures/items.ts` does for elements), shown in the pane and as the menu of the file in the list, the same and in the same order. In the pane it is two columns of rows of one width, an icon and the words, in four groups with a line between: *looking* (View, Open in another program, Open with…, Show in the file manager), *out of the library* (Add to a project's tabs…, Copy, Print…, Export…), *what its type allows* (a PDF: Make searchable…, Import the text as a map…, Make smaller…, Make a copy without…, Pages to Snippets…; an image: Import the text as a map…, Without its details; a document: Bring in as elements…), *the file itself* (Rename, Name by the reference, Move…, Remove).
2. **The order of the pane**: the file's name, large, renamed by two presses or F2; the picture small; of an image *Description*; the tools; *Used in*; *References*, with *Find its reference…* and *Assign to a reference…*; *File details*: *File type*, *File size*, *Resolution*, *Pages*, *Added*, *Came from*, *Made from*, *Copies made from it*, a word and what it is on each line. The head no longer names the file by its reference: the reference stands under *References*.
3. **Description is an image's alone** (*the owner's word*, 2026-12-01: "Only images. It is for people who cannot see the image"): the field there is today under its new name, its heading as the other headings of the pane. No other file has one.
4. **View shows the file on the side of the details**: in the place of the pane, with a way back to the details at its head; the list stays, and another file pressed in it is shown in its turn, so that a folder is looked through file by file. The side is made as wide as it was last made while a file was shown, which is kept apart from the width of the details. The picture small in the pane does the same. *To find in the stage*: whether `FileReader` stands there as it is.
5. **The text of an image is imported as a PDF's is**: one window for both (`PdfMapDialog`), an image read as a PDF of one page, with the choice of project and the workbench. `PictureTextDialog` stays for a picture looked at in a project.
6. **Open with…** asks for a program by the system's own window where it has one (Linux: the portal's chooser; Windows: its *Open with*), else by choosing the program as a file (macOS: an application). The program chosen is remembered for that type of file, on this computer, and *Open in another program* names it from then on (*Open in GIMP*); *Open with…* chooses another, and the system's own again. *To find in the stage*: the portal's chooser on Hyprland.
7. *Used in* of a PDF: the projects that have it in their tabs. *To find in the stage*: whether that is known without opening every project; where it is not, a PDF has no *Used in*.

The words in English and Bokmål; the guide's part on files; `FilePane.test.ts`; `e2e/files.mjs`, `file-reference.mjs`, `languages.mjs`.

## Stage 4 — the types of files over the folders, and the files of Snippets

*Built 2026-12-01: record 0162, which says what was found where this stage left it to be found (*Remove* refused for a file Snippets holds alone; such files left out of the count of files of no reference).*

*The owner's word*: "for images, I now have a folder called Bilder and one called Images. Perhaps we should mandate a distinction between file types, so all images are shown in the Images folder, called whatever Images is in the ui's language? And the same for pdfs, and perhaps a other for everything else, or should other file types get the same treatment? Please advice me on this."

The advice, to which the owner said yes (2026-12-01: "Yes, file types as rows"): all images are shown in one place named in the language of the interface, as the owner asks, **but that place is no folder**. A folder says what a file is about or where it came from, and is the writer's; a type says what the file is. Made to share one tree, either the PDFs lose the folders they came with, which the owner finds helpful, or an image can never lie with the PDFs it belongs to.

1. **Rows of types under *All files***: *Images*, *PDFs*, *Documents*, *Other files*, each with how many, in the interface's language, not to be renamed, moved or deleted. Each shows every file of its type, wherever it lies, the folder said in the list. They are the filter by kind there is today, brought out; the filter keeps it for a kind within one folder.
2. **Glaukopis makes no folder.** An image that arrives with no folder said lies at the top, as every other file does, and is found under *Images*. `images_folder` and the message `core-library-images-folder` go.
3. **The folders *Images* and *Bilder* a writer has are theirs from then on**: ordinary folders, moved into one another or emptied by hand. Nothing is moved for them: Glaukopis cannot know that a folder of that name was not made by the writer.
4. **An image put into a text** (pasted, dropped, chosen, or of a document brought in) lies at the top, in no folder, and is seen under *Images* and *All files*, with the project under *Used in*. The writer moves it to a folder where they want it in one.
5. **The files of Snippets are shown in the list** (*the owner's word*, 2026-12-01: "I also think the images of snippets should be shown in the file list"): `listed()` no longer leaves out what Snippets holds alone; such a file lies at the top, in no folder, and says *Snippets* under *Used in*. *Proposed*, and the owner said yes: **it still leaves with its last snippet**, as today, unless the writer has made it the library's (a folder, a reference, a use in a project), since the pages of one PDF made a stack are hundreds of images that nobody chose one by one; and **the list can be told to leave out, or to show alone, what Snippets holds**, in the filter. *To find in the stage*: what *Remove* does to a file a snippet holds (today the library lets go of it and the snippet keeps it, which in a list that shows it would look like nothing happened: it is refused with where it is used, or the snippet's picture is asked about); and whether the count of files that belong to no reference leaves out what Snippets holds.

6. **A file and a snippet have a *type*, never a *kind*** (*the owner's word*, 2026-12-01: "We should not use 'kind' for file type or for snippet type, since 'kind' stands for three different things already […] Using type for files and snippets will not be confused with document type, since in these cases it is obvious what we are referring to"). In English and Bokmål alike the word is *Type* (*the owner's word*: "File type is filtype in bokmål, so it should be Type, for both snippets and files"), where Bokmål says *Slag* of a file today: `files-kind` (*File type*, *Filtype*), `files-filter-kind` and `files-filter-all`, `files-sort-kind`, `files-preview-none`, `files-empty-text`, `core-library-no-small`; `notebook-filter-kind`; `phone-kind`. *Proposed*, by the same reasoning: `library-filter-kind`, the filter of the references, which is by publication type and says so elsewhere already. What a copy of a PDF is made without (`files-without-kind-…`) says no kind in its words and stays. `locales/GLOSSARY.md` says under **kind** that it is an element's, a paragraph's and a run of words' and nothing else's, and gets **type** for a file, a snippet and a reference; the other languages follow in their round. The names of the messages and the code keep `kind`.

## Stage 5 — the window of a snippet, and a part of the screen

*The owner's word*: "Now that all snippets are elements (projects even?), should it not be possible to write a title into the standalone snippet window? Perhaps even a full text view window should be provided? There should also be a standalone image snippet program, that works like the image snippets in the firefox plugin."

1. **A name in the window of a snippet**: a field over the text, empty from the start, Enter going to the text; handed over as the inbox's `title` and made the snippet's name, or the stack's where the text holds pictures. Without one the snippet is named by its time, as today. **Built** on 2026-12-01 (record 0163); the phone's place for writing could carry a name the same way, and does not, unasked.
1a. **One row of tools** (*the owner's word*, 2026-12-01: "Yes, add it"): the window of a snippet, the snippet beside the page's list and the phone's place for writing show the same row, one component, which is told what it stands in (how much room, a finger or a pointer, what the place adds at its ends: *Add a file…* and *To Snippets* in the window). *Found in the stage*: `WritingTools.svelte` is that component once it is told what it stands in (`narrow`, `finger`, `alone` for a place that writes no settings, `end`, and whether *Insert* offers a picture), and *Insert* offers what the holder says its text holds; as it was, it assumed the application around it and a pointer. **Built** on 2026-12-01 (record 0163).
2. **A part of the screen as an image snippet**, to be tried (the owner's yes, 2026-12-01): `glaukopis --cut` (the command `glaukopis-cut` in the packages): the screen is shown still, a rectangle is marked with the pointer, Esc gives it up; the picture goes to the inbox as the plugin's does. `glaukopis --cut-again` cuts the same part again without marking, each cut of one part into one stack, for the pages of a book turned in any viewer. No key is taken by Glaukopis: the writer gives the commands keys in their own system, and the guide says how. **Asks first, twice**: it needs a way to read the screen, which is a new dependency or a program of the system's, and on Wayland the system decides whether and how (the portal). The stage begins by trying it on Hyprland, on X11, and in the workflows' Windows and macOS, and what is found is put to the owner before anything is built.

   *Found on 2026-12-01, without reading the screen*: the owner's session is Hyprland on Wayland; `grim` (a picture of the screen or a part of it) and `slurp` (a rectangle marked with the pointer) are installed, the plain way to cut a part on Hyprland, and Glaukopis would call them as programs of the system's; the portal of Hyprland is not installed, KDE's portal offers a picture of the screen, and `portals.conf` names Hyprland's first; nothing in `Cargo.lock` reads the screen. Not tried on X11, Windows or macOS.
3. **No window of the text view**, *Proposed*. The owner asked whether making the window a text view would spare keeping two kinds of window right, was told that it would add to what is kept (there is one editor already; the text view needs a project and most of the application behind it), and asked for the one row of tools. A snippet is an element, not a project: Snippets as a whole is the one document. The window is for what is written in a moment and sent; a text in parts needs a tree to keep them in, and a second place to write a tree outside the application is a second editor to keep right. What it would give is nearer at hand another way: the views of any element (the text, the diagram) on a folder or a stack of Snippets, in the application, which is a stage of its own if it is wanted.

## Answered

By the owner, 2026-12-01, to what the plan asked; written into the stages above.

1. The types of files as rows, and no folder made by Glaukopis: **yes**, and *type*, never *kind*, for a file and for a snippet (stage 4, step 6).
2. A file of Snippets shown in the list still leaves with its last snippet, unless it was made the library's: **yes**.
3. *Description*: **images only**: "It is for people who cannot see the image."
4. The cutting of a part of the screen tried, with what it needs put to the owner before it is built: **yes**.
5. *Folder* and *mappe* for a box, and *Unsorted* the folder that receives: **yes**, "unless another snippet folder is chosen to receive", as a box is chosen today.
