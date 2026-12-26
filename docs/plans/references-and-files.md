# References and files as two places

A plan, written 2026-12-25 and settled with the owner 2026-12-26. **All seven steps are built, 2026-12-26, on the
branch `modular`.** What is left is that the owner tries it; then it goes into `main`. Its place among all that is to be
done is step 5 of `the-rest-of-the-program.md`. How it is now is said by the `README.md` of each part and by the guide,
and where they differ from this file, they hold.

It can be built from this file, the sketch and the code. Read first `CLAUDE.md`, the sketch, and the `README.md` of
`src/lib/frame/`, `sides/`, `home/`, `library/`, `files/view/`, `files/tools/` and `surfaces/`. Then in the code:
`src/lib/sides/sides.svelte.ts`, `src/lib/frame/ProjectView.svelte`, and the markup at the end of `src/App.svelte`.

**The sketch** is `references-and-files/sketch.html`. It opens in the browser, and shows how it is to look and work,
with wishes beside it to try it by. Where it differs from the program is said under *The sketch*. Where it differs
from this file, this file holds.

## What the owner has decided

2026-12-23:

- A store of **references** and a store of **files**, each shown on the screen like anything else, alone or in a side.
  The word *Library* goes.
- **A side can hold any view**, by one common rule. References and files come first.
- References and files are lists of their own in the pane at the left where the documents are, each apart and never
  mixed in one list. It is rarely necessary to have more than one tree open at a time. The side holds only what is in
  the collection or the folder that is chosen there.
- What works across the two stays: a PDF that is dropped becomes a reference with its file, files are named by their
  reference, and one is asked about the files when a reference is deleted.

2026-12-26:

1. References and files open **beside the text, at its left**.
2. A file opens **in the list's place**, not in a tab.
3. The document pane **keeps *All***.
4. *References* at the left shows **only the collections**, and *Files* only the types and the folders.
5. **Surfaces can stand in a side** too, in this same step.
6. **A file dragged onto a reference is given to it.**

What this file says beyond that has been worked out from it. The points in which another way was possible stand under
*Chosen in this plan*. The owner was told of them, and may say otherwise. A question that this file does not answer,
and that changes what the writer meets, is put to the owner and not settled in the code.

## How it stands today

- References and files take the whole window, by the addresses `#/library` and `#/files`, with the row *References |
  Files* over them. The text is gone while one looks something up. A surface takes the window too, but for the pane at
  the left (`#/surface/…`).
- The views of references and of files have three columns: the tree, the list, and what is said of the one selected.
  What they show is read from the address. The search and the filters are kept once for the whole window.
- A side holds a document, or the files of a document in tabs (`SideSpec` in `api/arrangement.ts`).
- The pane at the left has the documents, and is not there while references or files are shown.

## What it becomes

### The pane at the left has three lists

- **Documents | References | Files** stand under its head, and one of them is shown. Where the pane is narrow, the two
  that are not shown are icons with their names on hover.
- Under *References*: *All references*, then the collections. Under *Files*: *All files*, the types, then the folders.
  They are the trees of today, moved, with their menus, their **+**, their numbers and all that can be dragged to
  them.
- **Changing the list changes nothing else.** The sides stay as they are until something in the list is pressed.
- **What a side shows is marked** in its list, as a document is today.
- **Ctrl+1, Ctrl+2 and Ctrl+4** show the three lists, and the pane where it was hidden. The focus goes to the row that
  is marked, else to the first.
- The book in the row at the top goes, and so does the row *References | Files*.
- **Open**, **Open beside** and **Open in new window** stand in the menu of a collection, of a folder, of a type, and
  of *All references* and *All files*, as in that of a document.
- **The chevron of the path over a side** opens the same three lists, with that of the side's own kind shown first.
  What is chosen there opens in that side, whatever it holds. The menu of files beside the chevron stays as it is over
  a document and over tabs. Over references, files and surfaces it is not there.

### Where a thing opens

A side holds one of these. **Something one works in**: a document in any view, or a surface. **A list**: references,
or files. **Tabs**: the files of a document, as today.

1. **A thing opens in the side that has its kind already**, the one with the focus first, and that side stays where it
   stands. Documents and surfaces are one kind here; references, files and tabs are one each.
2. **Where no side has its kind, what one works in does not give way to a list or to tabs.** They take the other side,
   which is made where there is only one. Where two things one works in are shown, the one without the focus gives
   way.
3. **A list that comes beside something one works in stands at its left.** Tabs that come where there was one side
   stand at the right, as today. What takes the place of a list stands where the list stood.

For *Ovens* pressed under *References*:

| In the window | Then |
| --- | --- |
| Nothing | The references alone |
| The text | The references at the left, the text at the right |
| The text, and its tabs at the right | The references at the left, the text at the right. The tabs have given way |
| The files and the text | The references where the files stood, also where the writer has switched the sides |
| The files alone | The references alone |
| Two documents | The references at the left, the document that had the focus at the right |
| References already, wherever they stand | *Ovens* there, and nothing else is changed |

For a document pressed under *Documents*:

| In the window | Then |
| --- | --- |
| A document or a surface, alone or with something beside it | It takes that place. References and files beside it stay |
| References alone, and it was left with references beside it | It comes at their right. They stay as they now are |
| References alone, and it was left with something else beside it | It takes their place, and what stood beside it comes |
| References alone, and it was left alone or is new | It takes their place |

Files are as references in both tables.

- **The focus** goes to what was pressed.
- **A document comes back as it was left**, with what stood beside it, as it does today with its tabs. This now holds
  for references and for files too: which of them, and at which collection, folder or type. It does not hold for
  another document or a surface, as today.
- **Close** on the text leaves the references alone in the window, and the other way round.
- **Open beside** puts a thing in the side without the focus, whatever stands there, as today: it was asked for. A
  list that so comes beside something one works in stands at its left. So two collections can be seen side by side.
- **Split view** has, after what it has today: *References*, *Files* and *A surface* (with the surfaces under it).
  References and files come as they were last left. *Switch sides* and *One at a time* are as today.
- **Open in new window** shows it alone in the new window.
- **All that leads to a reference or a file today** (*Show* in a notice, *Show in the library* in the menu of a tab,
  the links in the details) leads there by the same rule.

### References or files in a side

- **The path** is *References › Bread › Ovens*, and *Files › Photographs › The mills*. Each part can be pressed. While
  a file is read, its name stands last.
- **The bar** has what it has today: the search, *Filter*, *Sort*, for files *View* and the button that goes through
  the files, and *New reference* or *Add files…* with the menu beside it. Where the side is narrow, that button is its
  icon alone.
- **What is said of the one selected** stands at the right where the side is 700 pixels wide or more, with a line that
  can be dragged, as today. Where it is narrower, it stands under the list, in the lower half, and only while
  something is selected. All that stands there today stays, also what is offered for several selected.
- **A file that is read** takes the place of the list where the side is narrower than 700 pixels, which beside a text
  it mostly is. The bar stays. Where it is wider, it takes the place of what is said of it, at the right, and the list
  stays: the next file pressed is read in its turn. This is how the files do it today, and the references now do the
  same.
- ***Back*, Escape and the path** lead back to the list, at the same place in it, with the focus there.
- **The tabs of a document stay as they are.** A file is put among them from its menu, as today: the document is chosen
  there, and nothing on the screen changes (`tabsItems` in `sides/show.ts`).
- **Each side has its own** place, selection, search, filter, order and look. A side that is made new begins as the
  last of its kind was left. The search stays when another collection is chosen in the side, as today. The window
  opens again with the sides it was closed with, but for what was searched for.
- **From one side to the other**: a reference dragged into the text is a citation there, and an image from the files
  is an image in the text. The same holds for an element in the diagram. Dragged to a collection or a folder at the
  left, they are put there.
- **The document pane** is of the document in the other side while a list has the focus, as it is while a file has it
  today.

### A file dragged onto a reference

- With the files in one side and the references in the other, a file is dragged onto **the row of a reference** or
  onto **what is said of it**, and belongs to it. A reference that it belonged to already keeps it too, as with
  *Assign to a reference…*.
- **Several at once** are asked about first, with the question that is asked when several files are dropped on a
  reference from the desktop (`library-pane-attach-many-…`).
- A notice says it, the one there is when files are added from the reference (`files-added-to`).

### Surfaces in a side

- A surface opens by the rule above. Beside a text, its bar and its ground stand in the side as they stand in the
  window today.
- A surface is shown in one side at a time. *Open beside* on one that is shown already goes to it.
- A surface that is deleted closes its side, and not the window.
- What can be dragged to and from a surface is as today.

### The word *Library*

It goes from all that the writer reads, in English and in Bokmål, in the window, the core and the guide. **Say
*references* or *files*, whichever is meant.** Where both are, say both.

| Today | Then |
| --- | --- |
| *Library* on the book, the row *References \| Files* | gone |
| *This is already in your library.* | *You already have this reference.* |
| *This reference is not in your library.* | *You do not have this reference.* |
| *Your library is empty* | *No references yet* |
| *The file is no longer in the library.* | *The file is no longer among your files.* |
| *Show in the library*, on a tab | *Show in Files* |
| *Files of the library* | *Files* |
| *Search the library* | *Search* |
| *Export the library…*, *A map of the library…* | *Export all references…*, *A map of all references…* |
| *Remove “…” from the library?*, *The file is deleted from the library’s store.* | *Remove “…”?*, *The file is deleted.* |
| *Documents, the library and your settings will be synchronized…* | *Documents, references, files and your settings will be synchronized…* |

- **It stays where it names something else**: a library that lends books (`field-library`, `core-lookup-sikt` and the
  thanks to it, `credits-lookup-about`), and a library of Zotero (`library-zotero-…`, `core-import-zotero-…`).
- The names of messages, of files in the code, of the address `#/library` and of what is on the disk are not read by
  the writer, and stay.

## Chosen in this plan

The owner has been told of these, and may say otherwise.

- **The house** goes to the start screen, and from the start screen back to what was in view. Today it leads from the
  library back to the document, and does nothing while a document is shown. With the library gone it would never do
  anything. What was in view is kept as it was.
- **The two buttons at the head of the pane**, *New* and *More*, are of the documents, and are there while *Documents*
  is shown. The other two lists have their own **+**, as today.
- **Which list is shown is not kept.** A window opens with the list of what its active side shows.
- **References and files stay when another document is opened** beside them. The tabs go with their document, as
  today.
- **A document that is pressed while the tabs have the focus** takes the place of the document, by the first rule.
  Today it takes that of the tabs.

## The sketch

What in it is not to be built:

- A press on a citation shows the reference there. In the program it opens the citation, as today.
- *Filter*, *Sort*, *New reference*, *Add files…*, the **+** of the tabs and what is grey do nothing in it. They are
  as today.
- A file is there added to the tabs of the document in view. In the program the document is chosen, as today.
- The works, the files and the looks of the rows are made up. The rows, and what is said of the one selected, look as
  they do in the program.

## What must not change

- What can be done with a reference and with a file, and what is said of each. Only where they stand is new, and what
  is said above.
- The lists are as quick as today with thousands of references: only the rows in view are drawn.
- What is on the disk, and what is synchronized.
- The text does not give way without being asked to.
- The hundreds of small things the owner has tuned by hand. **A commit either moves code or changes what the program
  does, never both.**

## How it is built

Seven steps, in this order. The program is whole after each, and each is one commit or several, pushed. The words in
`en` and `nb`, the guide and the `README.md` of the part go in the same commit as the change. What is no longer used
is taken out in the step that ends its use.

### Step 1. The two views are handed what they show

Moves only. The writer sees no difference.

1. **One object for each view** has all that it shows: the place, the selection, the search, the filters, the order,
   for files also the look and the columns, and how far it is scrolled. Today these are `libraryUi`
   (`library/view.svelte.ts`), the last part of `filesUi` (`files/tools/doing.svelte.ts`), the variables at the top of
   `FilesView.svelte`, and the address. `LibraryView.svelte` and `FilesView.svelte` are handed theirs, and no longer
   read `router`. `App.svelte` makes one of each and ties it to the address as now.
2. **The trees are parted from the lists.** `CollectionTree.svelte` and `FolderTree.svelte` stand beside the views in
   `App.svelte`, and no longer in them, with the line between as it is. They become doors of their parts in
   `src/parts.json`. *New folder* in the menu of the bar begins one in the tree (`tree?.begin`): that is now asked for
   from above.
3. **The windows that belong to the files stand once**: `GoThroughDialog`, `FindReferenceDialog` and `ExportDialog` in
   a host in `App.svelte`, beside `ReferenceHost`. `DocumentHost` stands there too, and no longer in four views.
4. **What looks through the whole window looks in itself**: `document.querySelector` for the list, in both views, when
   a file has been read.
5. **`FileSide`, kind `file`, is renamed `TabsSide`, kind `tabs`.** It is the tabs of a document. Under its present
   name it would be mixed up with the side that has the files.

*Done when* `pnpm check`, `pnpm test` and the scripts `library`, `files`, `file-reference`, `sorting`, `file-view` and
`source-tabs` pass, with nothing changed in the scripts but the name of the kind, which the last two read.

### Step 2. The three lists at the left

References and files still take all the room beside the pane.

1. `ProjectsPane.svelte` has the three names and shows one list. Which one is in `sides/list.svelte.ts`. The pane
   stands beside the references and the files as well, in `App.svelte`.
2. The trees go into it, and their column goes out of the views. `librarySideWidth` goes, in the settings, in
   `references/columns.svelte.ts` and in `crates/core/src/sync/settings.rs`.
3. `LibrarySwitch.svelte`, the book in `RowStart.svelte` and `router.lastLibrary` go. The button of the list is never
   grey.
4. The three keys, and *Search everything* (`App.svelte`), which goes to the list of documents wherever one is.
5. *Open in new window* in the menus of the trees.

*Done when* the scripts `library`, `files`, `file-reference`, `sorting`, `list`, `window-row`, `documents` and `keys`
pass. They use the switch, the book or the trees, and are changed with this.

### Step 3. Little room

Before a side can hold them, they must do with the width of one.

1. What is said of the one selected, and a file that is read, as under *References or files in a side*, for both views
   alike. In the references a file is today read in the place of the list however wide it is.
2. **By the width of the view and not of the window**: `@container` in place of `@media (max-width: 760px)`, in both.
3. The bar on one line at 360 pixels. What has no room goes first from the words on the button.

*Done when* both can be used in a window 700 pixels wide with the pane shown, seen on screenshots, and `library` and
`files` pass.

### Step 4. A side can hold them

The large one. Begin with the rule and its tests, without anything drawn.

1. **The kinds.** `SideSpec` gets `ReferencesSide` and `FilesSide`, each with `project: null` and the object of step
   1, but for the scroll. The shapes of filter and order go down into `api/arrangement.ts`, since `api` lies under the
   views. `readSide` reads them with care: a collection that is gone is *All references*. The search is not kept.
2. **The rule** in `sides.svelte.ts`, as the two tables have it, with a test for each line of them in
   `sides.svelte.test.ts`.
3. **At the left** means `mirrored`, never another order in `sides`: the sides are drawn in the order of the list, and
   one that is moved in the page loses its place and its focus. A list at index 1 stands at the left where `mirrored`
   is true. *Switch sides* does the same already.
4. **What stood beside**: `Beside` in `sides/layout.ts` gets the two kinds with their place. `besideOnArrival` and the
   two effects *a project comes back as it was shown* in `ProjectView.svelte` follow the second table.
5. **Drawn** in `ProjectView.svelte`, with a path of their own in `frame/`. In `App.svelte` the part that draws the two
   views goes: all but the start screen, and until step 5 a surface, is `ProjectView`. `sides.arrange` takes the
   addresses `#/library` and `#/files`, and the two effects between the address and the active side do too. So all that
   calls `router.go` with them goes on working. A window made for them (`madeAfterTheFirst`) has them alone. The house
   is changed here.
6. **The chevron, Split view, *Open beside***. `viewing` tells the lists at the left what the sides show, so that the
   rows are marked.
7. **The keys.** The keys of references and of files hold while their side has the focus (`when`), as `find` does. In
   `TOGETHER` (`shell/keys.svelte.ts`) their places are now in force with `project`. Only **Ctrl+F** is in both.
8. **Images from the files** are taken by a text and by the diagram. They are dragged as `library-files`
   (`FILES_DRAGGED`), which of the views of a document only the pages take today; `RichText`, `MapText` and
   `MapDiagram` take `pictures`. Of several, those that are images. A PDF is not taken.
9. `goThrough` and `findReference` (`files/tools/doing.svelte.ts`) open their window where one is, and no longer go to
   the files first.

*Done when* the wishes of the sketch can be fulfilled in the program, but for that of the surface, a new script
`lists-beside` goes through both tables, and these pass: `as-left`, `path`, `window-row`, `windows`, `source-tabs`,
`sources`, `file-view`, `keys`, `library`, `files`, `files-outward`, `picture-panel`, `drafts`, `settings`,
`dragging`, `help`.

### Step 5. Surfaces in a side

1. `SurfaceSide`, kind `surface`, by the rule a thing one works in. `SurfaceShown.svelte` is drawn in the side, and no
   longer in `App.svelte`. The address `#/surface/…` is taken as the two others were in step 4.
2. Where a surface is deleted, its side is closed: `SurfaceShown.svelte` and `surfaces/changes.ts` go to the start
   screen today. The side is closed before the surface is, as now.
3. `SurfacesRows.svelte` marks what the sides show, and not what the address says.
4. The keys: `surface-undo` and `surface-redo` have the keys of `undo` and `redo`, which act only while a document has
   the focus.

*Done when* `surface-cards`, `surface-pictures`, `surfaces-list` and `lists-beside` pass, the last with a surface
beside a text.

### Step 6. A file dragged onto a reference

`ReferenceList.svelte` (`references/shown/`) and `ReferencePane.svelte` take `library-files`. The pane has what is to
be done already (`addFiles`). The list in the document pane is the same component, and does not take them there: the
view says whether it does.

*Done when* it is in the script `file-reference`.

### Step 7. The word *Library*

1. The words, by the table: 113 messages in each language say it, with those that stay. Search `locales/en/` for
   *librar* and `locales/nb/` for *bibliotek*, among many that only have it in their name.
2. The guide: some 120 lines, and the headings *The library* and *The files of the library*, which become *References*
   and *Files*. `help/where.ts` names both headings, and a test holds it to them.
3. `CLAUDE.md`, and the `README.md` files that speak of *the library's place*.

*Done when* what the two searches still find is what is said to stay, and `languages` passes.

## Easily missed

Found in the code while this was written.

- **`!isMap(side)` means tabs in several places** in `sides.svelte.ts` and `ProjectView.svelte`. With more kinds each
  must say which it means.
- **What asks the address for the document in view**: `routeAt` (`project/elements.ts`), `routeProjectId`
  (`projects/elsewhere.ts`), `showFile` (`sides/show.ts`) and `pages/window/asked.svelte.ts`. While a list has the
  focus, the address is that of the list, though a document stands beside it. Ask `sides` where that is meant.
- **`arrangement` is written to the settings as it changes.** A search that is typed must not make it change.
- **`help/where.ts`** says where Help opens by the address and the side. Help is turned off, and is to stay so. The
  test of it runs.
- **The window's title** is that of the document in view, also while the references have the focus. With references
  alone it is *Glaukopis*.
- **The document pane closes** where no side shows a document (`ProjectView.svelte`). That stays.
- **30 scripts of `e2e/` go to `#/library` or `#/files`.** The address still leads there, so most need no change.
  Those that do are named in the steps.
- **What one has kept is not converted.** An arrangement of an earlier version that cannot be read is passed over.

## Checking and committing

As `CLAUDE.md` says: while working, only the test of what is changed; at the end of a step `pnpm check`, `pnpm test`
and the scripts named. Steps 1 to 6 touch no Rust but one line in step 2; in step 7 the words of the core. GitHub runs
the whole at each push: look once at how it went before the next step.

*The whole is done when* all seven steps are, every script that is named passes, and the owner has tried it. Then it
goes into `main`, `the-rest-of-the-program.md` says so, and `CLAUDE.md` names what comes next.
