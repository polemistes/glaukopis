# Glaukopis, for whoever works on the code

> **This is the branch `typesetting`, not `main`.** On it the typesetting is made
> anew, a step a session: read `docs/plans/typesetting-anew/steps.md` and do the next
> step of its table. The branch is finished or thrown away whole (the owner,
> 2026-12-12), so the program need not work on the way, and the old is taken out
> when convenient. What is done is pushed to `origin/typesetting`, **never to
> `main`**, and nothing of it is merged there before the owner says so. Where this
> file speaks of pushing to `main`, read the branch. No package or release is made
> from here but the one the owner is to try. Something to be mended in the
> program as people have it is mended on `main`, in a worktree of its own; what the
> owner finds is mended here (2026-12-15: *I will not use the released Glaukopis again*).
> This paragraph goes when the branch is done.

Glaukopis is a desktop application for writing. A project is one tree of
elements, read as a diagram, as text and as the finished document, with a
library of references, files and pictures beside it, an Inbox, a folder of
the list where whatever comes from outside is made a document, and surfaces,
on which copies of documents are laid out as cards. It is made with Tauri 2
on the system's web view, a Rust core with no Tauri in it, Svelte 5 with
runes, TypeScript, ProseMirror for the text and Yjs for the project. Typst
is compiled into the core; Pandoc and Tesseract are used as installed
programs. GPL-3.0-or-later.

This file is the map. Read it, then the code of the part you change. The
records are history, not a map: read the one your work touches, not the rest.

## Where the words are

- `docs/brief.md`: the owner's own words, dated. The last sections are what is
  being built now. Where the brief and anything else disagree, the brief wins.
- `docs/adr/`: the decisions, one record each, numbered. `docs/adr/README.md`
  says which still hold and which were superseded; look there before reading
  a record. Every decision that changes what the program does or how it looks
  gets a record (or an addendum to one); a build of several stages gets a plan
  in `docs/plans/`.
- `docs/archive/`: an archive. **Never read it, list it or search in it
  unless the owner asks for it to be looked at** (2026-12-10).
- `docs/guide.md`: the user's guide. Every change the user can see is written
  into the guide in the same commit, in the guide's own plain voice.
- `docs/server.md`, `docs/language-packages.md`, `locales/README.md`,
  `locales/TRANSLATING.md`, `locales/GLOSSARY.md`: the server, the language
  packages, the words and their translation.
- `docs/two-computers.md`: Glaukopis is developed on two computers, which
  meet only through GitHub: what each is, what does not travel between
  them, and who makes what of a release. Read it before the first change of
  a session. `docs/agents.md` is for an agent given a part of the work.
- `README.md` is for GitHub. `PLAN.md` is from the first weeks and not kept up.

## The map

### The interface, `src/`

`App.svelte` composes the window: the list of projects at the left
(`lib/home/`), the view the route names (`lib/state/router.svelte.ts`: start,
project, library, files, search) with the row at its top (the places of the
window at both ends, `lib/shell/RowStart.svelte` and `RowEnd.svelte`, which
stand in the list's head and the project's top row, and in
`lib/shell/TopRow.svelte` over the other views), the settings window, and
the hosts of menus, dialogs, toasts and drags. The routes are start, project,
library, files, a surface and a file in a side. The surfaces and the Inbox
stand first in the list at the left (records 0187 and 0188); the library's
switch is references and files (`files/LibrarySwitch.svelte`). One folder per part under
`src/lib/`:

| Folder | What it is |
| --- | --- |
| `api/` | The calls to Rust, one file per area, named as `src-tauri/src/commands/` names them. `contract.generated.ts` is written by a Rust test; never change it by hand. |
| `home/` | The list of documents, which is the one tree: its rows worked out from what is known (folders, documents, favourites, and the elements unfolded under documents), each with where it begins (`list-rows.ts`), and only those the list's scroll shows drawn (`rows-in-view.svelte.ts`, record 0186); keys (`list-keys.ts`), menus and actions (`ProjectList.svelte`, `project-actions.svelte.ts`), changes with undo (`changes.ts`), the start screen; the projects of an earlier version converted at the first start, asked first, before the window shows or opens anything (`shaping.ts`, `ShapingFirst.svelte`, record 0177); what is dropped on the row of a document or of one of its elements, a whole document asked about first, by the one rule that a drag between documents moves and Ctrl copies (`into-document.ts`, record 0185), and elements dragged by their rows (`elements-of.ts`); the Inbox, the folder that is always there and first, and the folder of it that receives (`inbox.ts`; the core keeps it, `INBOX` of `projects.rs`); elements dropped on a folder made documents of their own there (`into-folder.ts`); files added to a folder or dropped on it or on the list, and a paste while a row has the focus, made documents (`taking-in.ts`, record 0187); the surfaces, a third thing above the Inbox, each a row (`SurfacesRows.svelte`, `surfaces-rows.ts`), and those deleted brought back in the dialog of the deleted (`TrashDialog.svelte`, which is told what it is the trash of); thousands of small documents made for the script that measures them (`many.ts`). |
| `project/` | A project open in the window: `ProjectView.svelte` with its sides (`sides.svelte.ts`, `SideView.svelte`), the path over them (`Path.svelte`, whose last crumb renames the element in view, which the text does not name over its text, and opens its menu; the text asks it through `path-rename.svelte.ts`, record 0181), the panes. `model/`: the Yjs document of a project, its elements, blocks, kinds, families, lines, import and migration; `model/whence.ts`, where things came from kept on this computer where it does not go to the others, which no change of one's own writes into the document (`Project.transact`, record 0148). `model/changing/texts.ts`: the text of an element moved whole to another's end with the comments on its words, which joining, *Delete, keep the text* and a part put before a text are made of. `elsewhere.ts`: the documents other than the one written in, read or written and let go, and elements carried between two; `model/portable.ts`: the form in which elements are carried, with what the document knows of the files they show; `document-of.ts`: a document made of an element, whose top the element becomes. What an element is set as, a level or an other part by its id (`as`, `Project.setAs`; record 0223), and the menus *Set as* and *Label* (`elements.ts`); the levels and other parts of its document, by what they are called (`levels.ts`); the parts that come with Glaukopis (`parts.ts`), one put in from *Insert* or the menu of the top (`adding-parts.ts`), and a part of the writer's own (`OwnPartDialog.svelte`, `own-part.svelte.ts`). `diagram/`: the map drawn (layout, camera, keys). `text/`: the map as text, beginning with the text of the element in view, folding, outline. |
| `editor/` | The ProseMirror editor of a text: schema, commands, keys (`keys.ts`), kinds of paragraph and of words (`kinds.ts`), citations, numbers, brackets, clipboard; the fonts there are to choose among, in three groups by whose they are (`fonts.svelte.ts`), and those the web view does not know shown in their own letters (`letters.ts`). It asks what holds its text through `holder.ts` (record 0100): a project (`project/holder.ts`) or the notebook. |
| `document/` | What a document is: Document properties (`AboutDocumentWindow.svelte`, asked for through `about-document.svelte.ts`; Anonymize is a setting of it, `anonymous` of `DocumentSettings`, record 0191; the reference style another, `style`, record 0193), its type (`DocumentType.svelte`), what it requires (`Requirements.svelte`, `composition.ts`) and the checklist; where an anonymized document's own text names its contributors (`names-in-text.ts`, said under the box and in the checklist). `documents.svelte.ts`: the reference styles and document types as the interface holds them, and what a document reads of the type it holds (record 0184): the element whose type it is holds it with the design of its pages, beside what it says of its document (`project/model/changing/held-types.ts`, the element's value `heldType`); where it is held and what everything about a document reads of it, never the type as the computer has it (`holderOf`, `heldAt`, `typeAt`, `templateUsed`, `choice`; `templateOf` is the computer's, for the type itself); when it is taken, by a choice and by the watcher of an open document (`held-types.svelte.ts`); what each element is, as the core tells it, said where the element is while the pages or the properties are open (`what-they-are.svelte.ts`, the word `project/PartWord.svelte`, which opens *Set as*); under the type in use, *Levels and parts…*, which opens the panel of levels beside the pages (record 0223); where the parts of a document stand, for the checklist and for a part added where its type has it (`stands.ts`); what was adjusted, or set as, that does nothing under another type (`idle.ts`, record 0198); and a type of one's own saved with the levels and the other parts it is to have (`own-types.ts`, `OwnTypeSaving.svelte`). How a document looks in every kind of file is its design (`designs.ts`), which the pages and the exports are asked for with; what a text shows of it, how its tables and figures stand, its numbered lines, how each kind is set (italic, bold, capitals, colour, record 0222), is told by the core (`shownAt`, `api/design.ts`), and so are the numbers of headings, figures, tables and formulas, for which the outline of the document is sent (`figures/numbering.svelte.ts`, record 0203): nothing is counted in the window. The fonts a document carries (record 0204): what asks the core with them reads `fonts.ts`, when one is taken in and let go, and asked of where its maker does not let it be handed on, is `carrying-fonts.ts` (the server a shared document goes through, whose most a large font is told against, `project/shared-through.ts`), and where they are named `project/model/changing/fonts.ts`. The pictures that its design holds of its own are found where they are said (`project/model/changing/design-pictures.ts`), and are pictures of the project as those in the texts are (`usedPictures`). `documents/`: documents brought in from files: the dialog, where a document of its own is given its type (`type.ts`, `TypeField.svelte`) and the numbers written into names, *3. The sea*, and before captions, *Figure 1:*, are left out by one check, off until it is checked (`numbers.ts`, `Numbers.svelte`; how much of a name is a number, and when, is the core's `import/document/numbered.rs`, and what a caption begins with `captions.rs`). |
| `pages/` | The pages of a document in a side, the view *Pages* beside Diagram and Text (record 0194): `PagesView.svelte` and its tools in the side's bar (`PagesTools.svelte`); where pages stand and how a place is kept (`laid.ts`); the pages as the window has them, sent for when something in the document has changed and asked for by their stamps (`pages.svelte.ts`, the calls `api/pages.ts`); a page drawn on its canvas from what the core wrote (`painted.ts`, or as an image where it has more on it than that knows, `drawn.ts`); what is under a point, from the box inwards to the word (`under.ts`); what is taken of a page by clicking it (record 0195): what can be, what a click takes and the path to it (`ways.ts`), held while the pages change (`taking.svelte.ts`), marked out (`Marked.svelte`), and the bar at it (`TakenBar.svelte`, placed by `bar-place.ts`), with what it says (`told.ts`); what can be adjusted there and where it can hold (record 0196: `adjusting.ts`; asked, fixed and let go in `adjusting.svelte.ts`), and the edges it is dragged by (`dragging.ts`, `Edges.svelte`); what a document changes of its design in words, told before another type is chosen (`changes-told.ts`); everything that can be said of what is taken (record 0200, `docs/plans/typesetting-anew/everything.md`), opened by the three dots at the bar: `everything/`, the panel `Everything.svelte` with a `Row.svelte` for each setting, every setting once in `settings.ts` and which thing has which in `groups.ts`, held by its test to all that the engine can do (`pagesKnown` of the contract); and `fields/`, the fields that settings are said in, a colour, a font, tabs, which know nothing of the pages; where words lead that are pressed (`leading.ts`, record 0197); and from the pages to the text and back: what one view asks of the other (`going.svelte.ts`), a place on the pages found in an editor (`places.ts`) and in the shared text (`project/model/spots.ts`), and a column, a row or a cell of a table by a mark in that (`project/model/table-parts.ts`, kept by `tables/same-cells.ts`, record 0206). The levels and other parts of a document, every line of each, in the panel *Levels* beside the pages (`levels/`: `Levels.svelte`, `Lines.svelte`, what is read and written of the design in `lines.ts`, asked for from Document properties by `asked.svelte.ts`; record 0223); page numbers said at the number of a page and from an element (`numbers/`: `numbers.ts`, `PageNumbersBar.svelte`, `PageNumbersPopover.svelte`); the number of a name dragged off it into a box of its own, and back (`moving/apart.ts`); the boxes that wait for an image or an element, dashed and printing nothing (`boxes/Waiting.svelte`), and a box taken away from one page or all (`boxes/back.ts`). `window/`: the pages in a window of their own, the page of the window labelled `pages-<the window it belongs to>` (`PagesWindow.svelte`, `mount.ts`, the project opened by `opener.ts` as nothing the writer opened): what the two windows say to each other (`between.ts`), the side it follows (`apart.svelte.ts`) and what it asks of the window it belongs to (`asked.svelte.ts`). What a document says of its pages is `project/model/changing/designs.ts`, and the design they are asked for with `document/designs.ts`. |
| `styles/` | The reference styles: the tab where a document's is chosen (`ReferenceStyle.svelte`), the search for more (`StyleBrowser.svelte`), the editor (`StyleEditor.svelte`, `csl.ts`), *New style…* from a shape or another style (`NewStyleDialog.svelte`, `new-style.ts`); the styles a document holds, which it is cited with (record 0183): which it uses, when a copy is taken and let go, and the one watcher of an open document (`held-styles.svelte.ts`, the copies in the document's map `styles`, `project/model/changing/styles.ts`; the request carries the copy by `styleAsked` of `document/documents.svelte.ts`). This watcher and that of the types follow `Project.documentsSaid`, which a text written does not raise. |
| `print/` | The document of a side printed through the system's dialog and exported (`document.ts`; `ExportDocument.svelte`, `ExportDialog.svelte`): printed, and written as a PDF, from pages made out of sight by the same request as those that are shown (`pages/request.ts`, record 0201). |
| `library/` | The reference library: pane, collections, filters, lookup, citing. `files/` (beside `library/`, not in it): the files of the library in their own view, and a PDF made smaller (`smaller.svelte.ts`, `SmallerDialog.svelte`, record 0134); the reference of one file found (`FindReferenceDialog.svelte`), the rows of a proposal it shares with the going-through (`ProposedWork.svelte`, `proposed.ts`) and the going-through's search by title (`searching.svelte.ts`), record 0156. |
| `viewer/` | A file (PDF or image) shown in a side: `FileSide.svelte`, its tabs and bookmarks, and To the Inbox (`to-notebook.svelte.ts`); and the image editor, `EditRow.svelte` with `CropFrame.svelte` (record 0071), what it knows and does in `image-editing.svelte.ts` and drawn by `ImageEditor.svelte`, which edits the picture of any element too (`pictures/edit-image.svelte.ts`, records 0135 and 0147), splits a double page in two along a line (`SplitLine.svelte`, record 0136) and straightens a crooked scan (`StraightenControl.svelte` and the level lines of `StraightGuides.svelte`; the angle is in `editing.ts`, which is the one place the preview's transform and the core's order agree, and the colour of the corners a slight turn leaves bare is read from the canvas in `picture.ts`; record 0138). |
| `notebook/` | **What is taken in from outside, made documents in the Inbox** (record 0187; `docs/plans/the-inbox-and-surfaces.md`). Snippets is gone from the interface of a computer; its code here is what the ways in and the conversion still use. `into-documents.ts` (`documentsOf`: the thing made as snippets and stacks in a tree kept nowhere, `tree/snippets.svelte.ts`, each thing at its top then a document in the folder that receives, through `project/document-of.ts`; what that tree alone holds of the files it shows put among the library's, `to-library.ts`), `arriving.svelte.ts` (what comes through the inbox: the plugin, the window *Quick document*, the cut *Glaukopis image grab*, a phone), `from-file.ts` (from a file read, To the Inbox), `pdf-pages.svelte.ts`, `pdf-pages.ts` and `PdfPagesDialog.svelte` (the pages of a PDF made a document, the pictures made in the core's `pdf/pages.rs`), `importing.ts` and `ImportNotesDialog.svelte` (other programs' notes, each a document in a folder of their own in the Inbox), `FirefoxSettings.svelte` (in the settings' section Inbox, `settings/InboxSettings.svelte`), `converting.ts` and `ConvertingFirst.svelte` (what Snippets held converted into the Inbox at the first start, asked first, Snippets read from the disk and never written). In the code *the inbox* is what waits to be taken in; the folder is `INBOX`. `model/` is the notebook of before, which the conversion reads and a phone still holds: its Yjs document, `stacks.ts`, `names.ts` (names made of the time), `reshape.ts` (read its head and record 0127 before touching it), `to-elements.ts` (the tree made of it). `whence.svelte.ts`: what is known of how a thing came (`aboutOf`); `collecting.ts`: a thing of several parts made snippets and a stack before it is a document. `window/`: the window *Quick document* (record 0109): the page of `glaukopis --snippet` (`--note` still starts it), `SnippetWindow.svelte`, mounted by `src/main.ts` in place of `App.svelte` where the window's label is `note`. What is stored or sent keeps `note`: the inbox's kind `note`, the window's label, the commands (`api/`), the settings' keys. |
| `pictures/` | The tools of pictures, on the elements of any document (records 0147, 0130, 0135 to 0139): `elements.ts`, what the tools see of elements (a picture, a group, what lies under, in the order of the tree); `items.ts`, the entries of the menu wherever they apply; `reading.svelte.ts` (the words read in pictures, kept in the project's `files`); `book.svelte.ts` (text made of pictures, and a PDF of a group, the core's `ocr/book.rs`); `edit-image.svelte.ts` and `edit-all.svelte.ts` (a picture edited in a side, kept in its place, and the same edit for every picture of its group, in a child with Stop; what is put in place is one set of functions, record 0174); `splitting.ts` (a picture made two in its place); `split-pages.ts`, `split-pages.svelte.ts` and `SplitPagesView.svelte` (the pictures of a group split together, the view over the project's view while it goes on; *Straighten each page*); `library.ts` (the files they make put among the library's); `show.ts`; `plain.ts` (each picture given a copy without what it says of itself, where where things came from does not go to the others: record 0148). |
| `surfaces/` | Surfaces (`docs/plans/the-inbox-and-surfaces.md`, stage 2): a surface is a thing of its own, made and named, no view of a document; a document of a project's shape kept in `surfaces/<id>/` of the data folder, its top the surface, what lies on it copies standing under the top. `list.svelte.ts` (the surfaces there are, by name), `open.svelte.ts` (one open as a `Project`, no project of the list, let go a moment after nothing holds it: `surfaceProject`, `holdSurface`), `changes.ts` (made, renamed, deleted, with the list's undo), `SurfaceShown.svelte` (what the route `surface` shows). What is seen and done on one (record 0188): **what is seen is the surface's own tree**, where a card lies is `surface` of the top and its sizes are `card` and `expanded` of the element, and only what is in view inside a card is drawn. `SurfacePage.svelte` (the ground panned and zoomed, the drags, the menu, the keys), the cards `GroundCard.svelte` (on the ground, collapsed, or expanded and scrolling), `InnerCard.svelte` (inside another), `CardHead.svelte`, `CardText.svelte`, `CardPicture.svelte`; `cards.ts` (what lies where on the ground), `inside.ts` (an expanded card laid out inside as one flat list, windowed), `measured.svelte.ts` (heights measured together after drawing), `dropping.ts` (what a drag will do), `arranging.ts` (the changes, each a step of undo), `taking.ts` (onto a surface, always a copy), `leaving.ts` (off it: saved as a document, copied into one), `dragged.ts` (what is dragged off, which the rows of the list take), `menu.ts`, `keys.ts`; `layout.ts`, `geometry.ts`, `sizing.ts` and `shapes.svelte.ts` (what the cards of pictures share: a card as high as its picture, by the proportions known before anything is drawn). The surface as a view of an element is gone; the places once kept with elements of documents are left and read by nothing. |
| `phone/` | The page of *Glaukopis snippets*, the app that collects and holds the Inbox (records 0121 to 0124, 0145 and 0189; the plan `docs/plans/the-inbox-on-the-phone.md`; the plans `docs/plans/an-app-for-android.md` and stage 6 of `docs/plans/a-general-writing-program.md`), mounted by `src/main.ts` where the window is labelled `phone`: `mount.ts`, `PhonePage.svelte`, the places and their own steps (`places.svelte.ts`, which answers Android's Back through Tauri's event; a place arrived at from outside leaves the app by Back): the Inbox, the first place (`InboxPlace`, read by `inbox.svelte.ts`: folders, documents, the folder that receives, what is not yet on the server coloured by `sync_unsent`), chosen by a long press (`press.ts`, `choosing.ts`) and moved (`MoveSheet`), named (`naming.svelte.ts`, `NameHost`), a document opened (`DocumentPlace`: its pictures in a grid, `pictures.ts`, or its text edited), a text written (`WritePlace`, as the window of a snippet writes one, with the row of tools `ToolRow`), the camera (`CameraPlace`, its column along the phone's bottom edge when turned, `turned.ts`, the camera let go while the page is hidden), the settings (`SettingsPlace`); files sent in pieces and collected (`taking.ts`); what the Android part asks of the page (`asked.ts`: a new snippet from the icon, a thing shared); `hover.test.ts` holds every file it draws to showing nothing under a pointer where there is none. What is collected goes into the phone's own inbox, a queue on the phone alone, and is made documents in the folder that receives by the computer's `documentsOf` (`making.ts`). Scripts `e2e/phone-*.mjs` through `glaukopis --phone` (`phone-inbox.mjs` with a server and a computer), and `e2e/android/` on the emulator (not yet made anew for the app that collects). |
| `sync/` | Synchronization between the writer's computers (record 0120), of which the work is the core's (`crates/core/src/sync/`): what the window knows of it (`sync.svelte.ts`), the section in the settings (`SyncSettings.svelte`), and what is told when a project was written in on two computers apart (`apart.svelte.ts`, `ApartHost.svelte`, which asks the review to open from the moment kept through `review/asked.svelte.ts`). `settings.test.ts` holds every setting of the interface to be in one of the core's two lists: those that follow the writer, and those that stay on the computer. |
| `help/` | Help, not offered for now (the switch `HELP_OFFERED` in `help-ui.svelte.ts`, off on the owner's word of 2026-11-16; everything kept and tested): `docs/guide.md` in a window over the view (F1, the question mark in the row), read by a Markdown reader of its own (`markdown.ts`, a test holds it to the whole guide), in chapters and found in (`guide.ts`), opened at the part about where one is (`where.ts`). |
| `figures/`, `tables/`, `timeline/`, `comments/`, `review/`, `history/`, `sharing/`, `chat/`, `search/`, `found/`, `spelling/`, `ocr/`, `org/`, `mindmaps/`, `words/`, `languages/`, `settings/` | Figures and mathematics; tables; timelines; comments; reviewing changes; the full history (in a worker); working together; the chat of a shared project; search (in a worker); citations found in documents brought in; spelling; text read from scans; every project kept as Org; mind maps of other programs; the words of the interface as a project of their own; language packages; the settings window. |
| `shell/` | The places of the window in the row at its top (`RowStart`, `RowEnd`, `TopRow`), the keys of the window (`keys.svelte.ts`, the sheet, the palette), the test hooks (`testing.ts`), the page log, and what the page has of the window it is drawn in, said in the log beside what GTK has (`as-drawn.ts`, and `drawn` in the shell's `starting.rs`; the addendum of 2026-12-09 to record 0052). |
| `state/` | The router, the open projects, the library, the settings, closing, the window's place. |
| `ui/`, `util/`, `theme/`, `i18n/` | Widgets (buttons, dialogs, menus, popovers, toasts, drag; the emoji picker, `EmojiPicker.svelte`, its list made by `scripts/make-emoji-list.py`; the view that pans and zooms, `pan-zoom.svelte.ts` with `camera.ts`, which the diagram and the surface share; a list of rows of one height that draws only those in view, `FixedRows.svelte`); small helpers; own colours; the words (`t`). |

Tests are `*.test.ts` beside the code (vitest with jsdom). Reactive modules
are `*.svelte.ts`. The largest files are
`project/diagram/MapDiagram.svelte`, `project/text/MapText.svelte`,
`project/ProjectView.svelte` and `home/ProjectList.svelte`; when you change one, split along its seams
rather than add to it.

### The core, `crates/core/src`

No Tauri in it; everything that is data and not interface.

| Module | What it is |
| --- | --- |
| `projects.rs`, `surfaces.rs`, `projectfile.rs`, `readable.rs`, `history.rs`, `sharing.rs` | Projects on disk and what is known of them, their folders with the Inbox always among them (`INBOX`), and a project dated by the day its thing was collected (`date`); the surfaces, kept as projects are in a folder of their own (`surfaces.rs`, which tells `Area::Surfaces`); a project as one file; the readable Org copy; the history; sharing. |
| `library/`, `duplicates.rs`, `bib/`, `lookup/`, `styles.rs` | The library (entries, collections, attachments, files, figures, with the fold of a double page and an image split in two, `library/figures/fold.rs` and `split.rs`, record 0136, and many images looked into (their fold and their angle) or edited and split one after another in a child, `batch.rs`, records 0137 and 0139; an image turned by a slight angle, `rotate.rs`, and the angle found by the lines of text, `skew.rs`, record 0138; a font that a document carries taken in and kept, `library/fonts.rs`, record 0204; keys, schema, migration, export); duplicates; BibLaTeX read and written; lookup by DOI, Crossref, arXiv, PubMed, SRU/MARC and from text; CSL styles. |
| `import/` | What is brought in: `.bib` files, Zotero (`zotero/`), documents through Pandoc (`document/`), PDFs, tables; proposals of what was found, and a file searched for at the services by its own words, kept where the file bears it out (`searched.rs`, record 0156). |
| `document/`, `export/`, `templates/`, `written/` | A document as the interface hands it over, and the one tree made of it for every kind of file (`document/pandoc.rs` and its neighbours, in the shape of Pandoc's JSON); **how such a file looks is `export/form/`, which reads the design of the document once for them all** (`Form`; record 0202), with what the engine of the pages tells of each element, its style, its number and where it begins a page (`told`, `pages/reading.rs`; the window is told the same, `form/window.rs`, record 0203), and Word is written by `export/word/`, Writer by `export/writer/`, the web and e-books by `export/web.rs`, LaTeX by `export/latex.rs`; what is asked of Pandoc alone, the citations and the formulas, is `export/asked.rs`, which the pages use too; what Glaukopis makes deeper down than the parts, a section in its place that says what it is about (`Section::made`, worked out by `buildDocument` in the interface), placed and bounded by marks (`export/made.rs`), the citations under each such bibliography worked out by themselves, range by range, and kept (`export/ranged.rs`; record 0182); an anonymized document has its contributors taken out at the doors of `export/mod.rs`, `Document::for_readers`, record 0191); the export to every kind of file but a PDF, which is the pages (`pages/`, record 0201); the catalogue of the kinds of paragraph and of words (`document/kinds.rs`); the document types, one chain (`templates/`: what a document of a kind consists of and requires, and in `design` how its pages are made otherwise than its base; what that comes to is `Templates::design_of`, record 0198, which a document holds as it was when its type was chosen, record 0184); the small forms of what is written (identifiers, locators, pages, roman numbers). |
| `pages/` | The typesetting made anew, on the branch `typesetting`: Glaukopis' own pages, with Typst asked for letters (`docs/plans/typesetting-anew/steps.md`, *How the parts fit together*, says what each file is; everything that can be said of a thing, and the list of all settings, is told by `everything.rs`, record 0200; what is said of one place alone is `adjusting.rs`, within an element `within.rs`, record 0196; what an element is, the level as deep as it stands or what it is set as, `order.rs`, its numbers by level `counting.rs`, and the numbers of pages where they are said `numbered.rs`, record 0223; tables `table.rs`, what the program makes `made.rs`, notes at the end `ends.rs`, and what is known only when all pages are made `leads.rs`, record 0197; the fonts, those of Glaukopis before those the document carries and the computer's, and what stands in for one that is not there, `fonts.rs`, record 0204; a text through any boxes, also one that names an element, `filling.rs` with `carried.rs` and `rows.rs`, and text made smaller until it fits its box `fitted.rs`, and the pictures that a design holds of its own, `held.rs`, record 0206); made and kept for the window by a child (`served.rs`, `told.rs`, `map.rs`; what it shares with the child that sets for printing is `children.rs`); a PDF for a printing press, with nothing in it but its inks, by its profile (`pdf/press.rs`, the profiles that come with Glaukopis in `resources/press/`, record 0213). |
| `pdf/` | What is done to a PDF as a file, not its pages read (records 0134 and 0135): `pages.rs`, its pages as pictures for a stack (a page that is one image covering it gives that image as it is, a JPEG byte for byte and a turned one by Exif, any other page drawn in colour by `ocr/drawing.rs`; the words and the page labels come with it; in a child, the task `pdf-pages`; `drawn.rs` tells what a page draws), `work.rs`, what a child's tasks share, `smaller.rs`, a PDF made smaller by its images (each decoded, made no denser than the largest size `drawn.rs` finds it drawn at, grey or black and white or JPEG again, left as it was where not smaller; in a child, the task `pdf-smaller`; the estimate on the largest images; the copy kept beside the PDF by `Library::keep_smaller_pdf`). |
| `ocr/`, `isolated.rs` | Tesseract in a child process (`child.rs`; a served child, `server.rs`), the pages cache, layers, searchable PDFs, rules, schemes of glyph names; child processes with time and memory limits (binary `glaukopis-isolated`), for anything that can crash or hang. |
| `found/`, `spelling/`, `languages.rs`, `i18n.rs` | Citations found in texts written elsewhere; spelling; language packages; the core's words (`tr!`). |
| `notebook.rs`, `notebook/`, `library/notebook.rs`, `import/notes/` | The notebook's document on disk, kept as a project's is, and the tree of Snippets made of it, kept the same way in `snippets/` of the data folder (record 0144); the inbox, which on the app that collects is a queue its page makes documents of (record 0189); a thing of the inbox made a document by the core as the page makes it (`into_document.rs`), for what is shared on a phone with no page running; what a file says of itself; the inbox the plugin's helper and the window of a note write into (`note_window.rs`: the note kept unsent, and sent), and what another app shares on a phone (`shared.rs`, record 0124), a file the phone's page sends in pieces (`pieces.rs`), the helper Firefox starts (the application itself in another role, `host.rs`), setting Firefox up, the readable Org copy; the files of notes in the library's store, out of its lists; the readers of other programs' notes. |
| `sync/` | The same on every computer of the writer (record 0120; the plan `docs/plans/the-same-on-every-device.md`): a writer's computers share a home on a server. `engine.rs`: the one thread that makes the rounds, one request at a time; `whole.rs`: a document from its bytes on disk, with no document made of it; `remote.rs`: the calls to the server, the exchange of one document among them; `kept.rs`: what this computer keeps of it (`sync/` of the data folder, and `sync.json` with each document); `home.rs`: the home document, maps of strings for what is no document on disk; `mirror.rs`: a store brought to be the same as its map three ways, with what both agreed on last; the stores themselves in `arrangement.rs` (folders, favourites), `facts.rs` (what the list shows of a project, how it is shared), `settings.rs` (the settings that follow the writer and those that stay, by name) and `shelves.rs` (the writer's own reference styles and words); `library.rs` and `files.rs`: the library as a document of its own, a reference field by field, and the files that follow their records, streamed (the library's doors for what comes from elsewhere are `library/elsewhere.rs`); `surfaces.rs`: the surfaces there are and those gone, maps of the home, their documents exchanged as the projects' are (the engine's `Shelf`, one round made for each); `wrote.rs`: the mark of a project the writer wrote in; `collected.rs`: the inbox of the home, through which a phone of the earlier version sent what it collected and a computer still takes it in (record 0145); `inbox.rs`: the stores narrowed to the Inbox, for the phone's round (`inbox_round`), which exchanges the Inbox's folders, documents, the folder that receives and the files they show, as a computer does (record 0189). The engine and the server are tried together in `crates/server/tests/synchronization.rs` and `synchronized_library.rs`. |
| `net.rs`, `paths.rs`, `settings.rs`, `sidefile.rs`, `notices.rs`, `error.rs` | One network client that says who asks, one request at a time; where data is kept; settings; a store's own files; what the core tells the user; errors. |

`crates/pdf-text` is the vendored PDF text extraction with glyph names;
`crates/krilla` the library that writes PDFs, changed for print (its README lists what);
`crates/server` the collaboration server (rooms, registry, files, secrets; and the homes of writers' computers, `homes.rs` and `homes_api.rs`, whose documents are rooms too).

### The shell, `src-tauri/src`

The window and the commands, one file per area in `commands/`, each a thin
call into the core. `contract.rs` is the test that writes
`src/lib/api/contract.generated.ts`. The application is built in its roles,
a file each: `application.rs`, itself on a computer (`run`, its windows and
every command); `note_window.rs`, the window Quick document alone (`glaukopis
--snippet`, and `--note` as before, with the few commands of `commands/notewindow.rs`); `phone.rs`, the
phone (below); and `starting.rs`, what every role starts with (the data
folder opened and claimed, the language, what is told to the windows, what
is said where starting fails, the compositor of WebKitGTK on Linux).
`lib.rs` holds only the modules and what `main.rs` and Android call; the
roles without a window, the Firefox helper and the reading of a PDF, are
taken in `main.rs`. A command that can wait long or be called many times at once runs on
`spawn_blocking` (see `commands/viewer.rs`), never as a plain synchronous
`#[tauri::command(async)]`: the runtime's workers are few.
`commands/sync.rs` makes the engine that keeps this computer the same as the
writer's others (the core's `sync`), started with the windows: it is told of
every change written (`touched`), and what another computer wrote goes to the
windows as a change of another window does.

**On a phone** (record 0121; the plan `docs/plans/an-app-for-android.md`) the
same sources are a second package, `src-phone`, whose library is
`src-tauri/src/lib.rs`: built for Android alone, empty where it is built for
anything else, so that a build for a computer makes nothing for it. Its role
is `src-tauri/src/phone.rs`: its folder opened as the application's, the
engine told that the device takes the Inbox of its home (the core's `sync::Takes::Inbox`, record 0189; the app is *Glaukopis snippets*, `org.glaukopis.snippets`), what an earlier version sent taken out of its inbox before the window is made (`clear_sent_before`),
the window labelled `phone`, showing the phone's own page (`src/lib/phone/`),
and only the commands that page calls (a test in `phone.rs` holds the list). The door (`door.rs`, record 0124) is what the part in Kotlin calls with no window, by JNI: a thing shared made a document by the core (`notebook/into_document.rs`, held to the page's `documentsOf` by the cases of `tests/made-documents/`), or put into the inbox for the page where the role runs, a round of the synchronization that Android's WorkManager runs with the app closed; it keeps one opening of the data folder in a process, which the role takes over when it starts (`glaukopis --phone --round` is the round on a computer). `glaukopis --phone` is the same role on a
computer, for trying it, never in the application's own data folder;
`e2e/phone-role.mjs` tries it with a server. What is a computer's alone
stands behind `cfg(desktop)`. On Android a body of bytes arrives as JSON, and `with_head` (`commands/projects.rs`) takes both forms. The launcher starts `StartActivity`,
which looks at the web view before anything of Glaukopis loads (its words
are Android's string resources), and then `MainActivity`, the page. Share,
the menu over selected words and *New snippet* on the icon start it too: it
reads what was handed over and puts it through the door (`Door.kt`,
`Sharing.kt`) before the page; `Round.kt` is the round of WorkManager. Its dependencies are those of
`src-tauri/Cargo.toml` without what is a computer's: keep them the same. The
Android project, `src-phone/gen/android`, is kept in git: the manifest, the
activity that keeps the page clear of the system's bars and the keyboard, the
icon. Source `packaging/android/env.sh` for a build (Rust's own toolchain in
`~/.rustup`, the SDK, the NDK), and run Tauri's tool from `src-phone` by its
place, `../node_modules/.bin/tauri android build …`, never through pnpm,
which starts it where it takes `src-tauri` for the application.

### The rest

- `locales/<tag>/<part>.ftl`: every word the user sees, in Fluent; English is
  the source, Bokmål written with it; `core-<part>.ftl` for the core's words.
- `resources/`: what comes with the application: CSL styles (and in
  `csl/shapes/` the three a new style begins from, not listed),
  templates, Typst and Pandoc pieces, BibLaTeX, the fonts that documents are set in
  (`fonts/`, whose README says where each is from; record 0204), the owl (`brand/`, the owner's
  own drawing, under its own licence).
- `extension/firefox/`: the plugin for Firefox (record 0102): plain
  JavaScript, no build step, Mozilla's Readability as it is in `vendor/`.
  Its README says how it is tried unsigned and how it is signed.
- `e2e/`: scripts that drive the real application off-screen; `harness.mjs`
  is the client, `run.mjs` runs them, `on-pages.mjs` is what those of the pages share. The first comment of each script says
  what it covers.
- `e2e/android/`: the app on an emulator without a window (`emulator.sh`, a
  new Android and the oldest the app runs on, each a capped unit on a port
  of its own; never beside another capped unit): `device.mjs` reaches the
  system by `adb` and the page by the web view's door for debugging,
  `gboard.mjs` types on the real keyboard key by key. A script names its
  device (`ANDROID_SERIAL`), and never reaches a phone that is plugged in.
- `scripts/`: checks of the locales and templates, the language packages, the
  Norwegian dictionaries, the CSL update; `stands-to-github.sh`, which says
  how the tree stands to GitHub, and which `.claude/settings.json` has Claude
  Code run as a session begins.
- `capped.sh`: a heavy command run as a unit of its own under a cap on its
  memory (*Checking*, step 5).
- `packaging/`: `android/` (what a build for Android needs of the machine,
  `env.sh`; the owl set for a launcher, `make-icon.py`; `out/`, not in git,
  for an app built to be tried), `arch/` (PKGBUILD, and `release/` for the tagged one; `pandoc/`, Pandoc as a package for Arch Linux ARM, which has none: record 0179),
  `macos/` (Tesseract built from its sources for the oldest macOS, for the installers),
  `linux/` (the desktop file, the commands `glaukopis-snippet`, `glaukopis-note`, `glaukopis-cut` and
  `glaukopis-cut-again`, the desktop template of the deb and the rpm, and the file that
  tells Firefox of the helper, which the packages put in the system's
  place), `windows/` (the shortcuts of the Start menu with their keys, for the NSIS installer and the
  MSI), `server/`, `web/`, `release-x.y.z/` (the website folder of a
  release, uploaded by the owner by hand), `languages/`, `firefox/` (the
  plugin as Mozilla signed it, which goes with the packages; its README says
  how a new version of it is signed).
- `.github/workflows/`: `tests.yml` on every push; `installers.yml` on a `v*`
  tag (Windows, macOS on Apple silicon and Intel, deb, rpm, server packages).

## Finding a thing

- **A word the user sees.** Grep the English text in `locales/en/` to get the
  message's name; grep the name in `src/lib` (or `crates/` for `core-` names)
  to get the code. The file's name is the part.
- **A key.** `shell/keys.svelte.ts` for the window, `home/list-keys.ts` for
  the list, `project/diagram/keys.ts` and `project/text/` for the tree,
  `editor/keys.ts` for the text. Ctrl+Alt+digits are the kinds.
- **A setting.** `state/settings.svelte.ts`, shown in
  `settings/SettingsView.svelte`. A line of a level: `pages/levels/lines.ts`. One of the pages: `pages/everything/settings.ts`,
  named in `locales/en/adjust.ftl`; what it does is in `crates/core/src/pages/`
  (`Look` in `settings.rs`, boxes and pages in `sheet.rs`, pictures in `figure.rs`,
  tables in `table.rs`).
- **A call into Rust.** `src/lib/api/<area>.ts`, then
  `src-tauri/src/commands/<area>.rs`, then the core.
- **What is printed, and the PDF.** The pages: `crates/core/src/pages/`, drawn by
  `drawing.rs` and written by `pdf.rs`. Other kinds of file:
  `crates/core/src/export/` (LaTeX in `latex.rs`; how they look, `form/`), `templates/`,
  `document/`.
- **The script that covers a part.** `grep -l` the button's English words in
  `e2e/*.mjs`, or read the first comment lines.

## How the code is written

- **Nothing written before has to be kept yet** (the owner's standing word,
  2026-11-28; first said 2026-11-19; made more exact 2026-12-10). Glaukopis
  is being tried, by a few people: build as if no project, note, library or
  setting had been written with an earlier version. No compatibility shim,
  no design bent to spare old data, and no feature held back or switched
  off for people on older versions. How what was written before looks, and
  its styles, need not be kept. **Where a new version cannot read what an
  earlier one wrote, it is converted with as little lost as possible, and
  what could be lost is said to the owner first**, in the reply and the
  record, so the owner can decide; old data that merely looks or behaves
  differently need not be mentioned.

- **Words.** Every word the user sees is a Fluent message in English and
  Bokmål, written together; `t('part-name')` in the interface (reactive: in
  markup or `$derived`, not once at the top of a script), `tr!("core-…")` in
  the core. Names begin with the file's part; `common.ftl` is used, not added
  to. The other languages are translated in rounds, not with each change.
  Few words, no hints in menus, nothing explained that should be obvious.
  **A thing is called by its name, not described** (the owner, 2026-12-18:
  *Such descriptions may seem helpful, but they are patronizing and unclear at
  the same time*): *Caption*, not "What is said of the image"; *Zoom in*, not
  "Larger pages"; the conventional word of word processors and of printing
  where there is one (*Bleed*, *Spot colour*, *Metadata*). A tooltip that only
  repeats its button is not made.
- **Names.** A function or a part is named for what it is or does, never for
  one use of it ("the tabs", not "sources").
- **Design.** Glaukopis is for anyone working with texts: find structure,
  never assign a meaning the program cannot know; the plain, conventional
  interface first; an action on a project must not require closing it first.
- **The writer decides, not the program** (the owner, 2026-12-16, of the typesetting:
  *it is not about what it is possible to do, but about how the engine takes control
  out of the user's hand instead of giving easy to use tools to do things*). A default
  is good where it is seen and changed at the thing. Not good is a rule that recognises
  a word or a meaning, that comes out otherwise when something else is changed, that
  changes or leaves out what the writer wrote, or that has no way out. A word the writer
  typed is never made another language's. **No rule is made for one document type**: what
  one can do, all can, through the window. And a remark of the owner's is no
  specification: ask first how a person would say the thing, in one place.
- **Icons** come from Lucide (`@lucide/svelte`). Nothing is drawn by hand; the
  owl is the owner's artwork, only cropped and scaled.
- **Dialogs the harness cannot drive** (file pickers, printing) get a test
  hook through `shell/testing.ts` (`window.__glaukopis…`), never a stub.
- **WebKitGTK.** Identical `innerHTML` strings come back with the nodes of the
  last rendering, marks and all: strip foreign marks before marking. Paste goes
  through GTK; Skia composition is off on Linux (records 0048, 0049). Never
  `display: contents` on what there may be thousands of: WebKit goes through
  all of them for each one under which something moves.
- **Many of a thing.** What is drawn once for each element of a project is
  measured together after it is drawn, never as each is put on the page
  (`project/diagram/measuring.ts`): a size told in the middle makes what
  the next one reads stale, and it is worked out anew for each.
  `e2e/huge-shared.mjs` measures a project of thousands of elements.
- **Rust.** The core knows nothing of Tauri; commands are thin; what can
  crash or hang runs in a child with limits; `clippy` is clean.
- **Never** read or write `~/.local/share/glaukopis` (the owner's real data)
  or `~/.local/share/org.glaukopis.Glaukopis` (the older application), nor
  the owner's `~/.mozilla`: what sets Firefox up is given a folder of its
  own in tests and scripts (`GLAUKOPIS_FIREFOX_HOSTS_DIR`). Tests
  make directories of their own. Never fetch the first attempt's repository.
  Nothing connects to any service the application does not already use, and
  no personal detail is sent anywhere.
- **Ligatures are letters** in OCR output: ſ is s, ff fi ſt ch ck come out as
  letters; ß æ Æ œ Œ & stay themselves.

## Checking, in this order

1. **Edit first, format after.** `cargo fmt --all`; `pnpm format` (Prettier
   over `src/` only; never over `e2e/`, which is not Prettier-formatted).
   Exact-string edits break after a reflow.
2. **The interface.** `pnpm check` (svelte-check) and `pnpm test` (vitest);
   about half a minute each. The tests check that every message name used
   is in both languages with the same variables.
3. **The core.** `cargo test --workspace` (a minute or two) and
   `cargo clippy --workspace --all-targets -- -D warnings`. The contract test
   rewrites `contract.generated.ts`: commit it with the change.
4. **The running application, off-screen.** `pnpm e2e:build` (Vite, then
   `cargo build -p glaukopis --features custom-protocol`), then
   `timeout 300 node e2e/<name>.mjs > <log> 2>&1`, or `pnpm e2e <word>` for
   every script whose name contains the word. Xvfb and WebKitWebDriver;
   screenshots land in `e2e/output/`: look at them. A script takes two to
   three minutes; run those of the part you changed, not all. A hang means a
   loop in the page: kill by PID only, never `pkill -f`. Never drive the
   owner's own screen or keyboard. `e2e/languages.mjs` finds English left in
   the Norwegian interface. The harness runs WebKitGTK without the graphics
   card, so what depends on how a real window is drawn is not seen: a script
   that must see it asks for the card as `e2e/long-text-with-the-card.mjs`
   does (record 0178).

   **Which checks, when** (the owner's word, 2026-11-05; on the branch
   `typesetting` the whole of the tests and the long dice of the pages are
   left to GitHub in a step, as `docs/plans/typesetting-anew/steps.md` says
   under *How much is checked in a step*, the owner's word of 2026-12-15):
   - *Every change*: steps 2 and 3 (step 3 where the Rust changed), and the
     scripts whose part the change touches, picked by the files changed: a
     new script for what is new, the script of each part whose look or
     behaviour changed (the path, Document properties …), and
     `languages` where words were added. Not the scripts of parts the change
     does not reach.
   - *Before a release, or a package the owner is to rely on*: every script
     (`pnpm e2e`), as a capped unit (step 5).
   - *Never in the way*: a package the owner asks for to try is built at
     once; it does not wait for scripts. Two capped units at once compete for
     memory and slow both: run one after the other.
5. **Heavy builds** (makepkg, a release build, a full e2e run) run as a capped
   systemd unit of their own: `./capped.sh <name> <command>` (output in
   `run-<name>.log`). An out-of-memory kill inside the editor's scope takes
   the whole editor down, and with it the session. **The cap is what the
   command needs, never less because little is free**: then wait, or run
   fewer at once (the owner, 2026-12-16, after days of builds stopped at
   caps too small for them, each taken for a failure of the code). Building
   the core's tests takes some 6 to 8 GB with one compiler, in its last step,
   whatever the jobs (7.7 GB for the tests of `pages::`, `export::` and
   `document::` together), so a cap of 8 GB leaves it no room:
   `CAPPED_MEMORY=12G` with one or two compilers (`CARGO_BUILD_JOBS`), never
   three (the owner, again the same day: *Make sure the compilers have enough
   memory*, after compilers froze or stopped at caps too tight). On the first
   computer some 15 to 16 GB is free with nothing else running, and a unit
   begins only where its cap and 2 GB more are free: a cap of 16 GB never
   begins there, and one of 12 GB runs alone. The window's program built for
   the scripts takes 7 GB with two compilers. The log says the most a command took and
   whether it was stopped at its cap (`memory at most …`, `stopped at its
   cap …`): a cap is given by that, and a run stopped there is no fault of
   the code. The script waits by itself, saying so, until the memory that is
   free covers its cap and 2 GB more, counting a unit begun in the last five
   minutes at its whole cap; caps are not added up, since a unit rarely takes
   its cap (the owner, 2026-12-16: *Just make sure it stops*, and then, that
   builds were not to wait with memory free). Let it wait; never lower a cap
   to get in sooner (`docs/two-computers.md` has what each computer bears). A unit that waits on memory is stopped by the script
   with the reason in its log: run it again when more is free, or with fewer
   jobs, never leave one to crawl. Nothing large goes
   into `/tmp` or a scratchpad, which are held in memory: a copy of a
   program goes into `target/copies/`.

CI (`tests.yml`) runs `pnpm build`, `cargo fmt --check`, clippy with
`-D warnings`, `cargo test --workspace --locked`, `prettier --check src`,
`pnpm check` and `pnpm test`.

## Committing

- Commit verified work without asking, and push it to `main` when the checks
  pass (the owner's word for both computers, 2026-12-09): what stays on one
  computer does not exist for the other. Tag, make a release, or start the
  Installers workflow only when asked.
- A session is told as it begins how its tree stands to GitHub
  (`scripts/stands-to-github.sh`). Where `origin/main` has moved, take it
  before anything is changed, and put your commits on top of it by rebase,
  never by a merge or by force: the other computer may have pushed. End by
  saying what is not pushed, and why (`docs/two-computers.md`).
- A commit message is full sentences in plain words, saying what changed and
  why, for someone reading the log a year on: the first line a sentence
  (often long), no prefix, no ticket. It ends with
  `Co-Authored-By: <the model that did the work> <noreply@anthropic.com>`.
- A change carries with it: the guide, the Fluent files in `en` and `nb`, the
  tests, a record or an addendum where a decision was made, and
  `contract.generated.ts` where the contract changed.
- **Agents in worktrees** read `docs/agents.md`, commit every step
  on their branch, and keep a progress note at the worktree root. A merged
  worktree is removed (`git worktree remove`): each holds its own `target/`,
  tens of gigabytes.

## With the owner

What the owner has said about the work itself, on either computer. A
standing word of this kind is written here in the commit of the work it was
said about: what a session only remembers, the other computer never learns.

- **English is the working language**, also where a message comes in
  Norwegian (2026-11-30).
- **Say what a decision was, in plain words.** In a reply to the owner never
  a record's number, a stage's number or a name out of the code that was
  not explained (2026-10-12).
- **A plan before a build.** Where the owner asks for comments, a plan or
  answers, give those, with every question of theirs answered, and build
  when they say so: answers to your own questions are no go-ahead
  (2026-12-01).
- **What the owner did not ask for is asked, not built.** In a plan it
  stands among the questions, never as *Proposed* (2026-12-01).
- **Only what comes of a conversation is written down.** A suggestion not
  gone further with is no decision, and gets no line in the brief, a plan
  or a record (2026-11-30). A plan says what is to be built as it stood
  when the conversation ended: nothing of what was said on the way and made
  irrelevant by what came after, and nothing of what is not being built;
  whoever builds from it has not heard the conversation, and reads every
  line as something to do (2026-12-10).
- **GitHub is asked seldom** (2026-12-16, after sessions side by side were refused
  by GitHub for asking too often): a run is waited for with `gh run watch
  --interval 60`, never at its default of every three seconds, or looked at with
  `gh run list` every few minutes; nothing asks GitHub in a loop. What another
  session pushed from a worktree of this repository is seen in `origin/<branch>`
  here without a fetch.
- **Usage need not be saved any more** (2026-12-13: *You do not need to think
  of saving tokens anymore*, with as many agents as are of use): no estimate
  is asked for before a large build. Be efficient, and say while it runs when
  a part is done. (Before, from 2026-12-11, the cost was to be said first,
  after one run spent the owner's whole quota by running everything on the
  costliest model: agents are still given theirs by name, as below.)
- **A package is made only when the owner needs one to test something, or asks
  for one** (2026-12-14): not at the end of every step or build.
- **Effort in proportion.** A judgement that was asked for stays small. A
  large build whose design is settled and whose parts are separable goes
  to agents, the main thread designing, reviewing and running the
  application (2026-10-01, 2026-11-13). An agent that writes code runs on
  Opus or the most capable model, never on Sonnet or a smaller one
  (2026-12-10).
- **The address to write to, anywhere public, is
  `develop@robertemilberge.no`.** No other address of the owner's goes into
  anything that is published (2026-10-05).
- **No fees as things are now**: nothing is planned around a paid store, a
  membership or a bought certificate (2026-11-15). Nothing closed beyond
  what a platform forces, and no browser engine brought along.

## Releases, only when asked

The version in `Cargo.toml`, `Cargo.lock`, `package.json`,
`src-tauri/tauri.conf.json`, `src-phone/tauri.conf.json` (the app for Android, whose file `glaukopis-x.y.z.apk` is signed with the release key in `~/.android/`), `packaging/arch/PKGBUILD`,
`packaging/arch/release/PKGBUILD` and `packaging/web/packages/version.txt`
(which tells the installations of Windows and macOS that it is out); a `v*` tag starts the Installers workflow;
the Arch package is built from `packaging/arch` in a capped unit; the website
folder `packaging/release-x.y.z/` gets the files, checksums and notes, and the
owner uploads it. Language packages come from
`scripts/make-language-packages.py` into `packaging/languages/out`, uploaded
by the owner too.

A release on GitHub is a release, not a pre-release, named *Glaukopis
x.y.z* and nothing more: never "a version to test", and no paragraph about
testing in its notes. The only
warning that a version is for testing is the one at the top of the page of
packages (the owner's word, 2026-11-13, in the brief).
