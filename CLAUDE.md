# Glaukopis, for whoever works on the code

Glaukopis is a desktop application for writing. A project is one tree of
elements, read as a diagram, as text and as the finished document, with a
library of references, files and pictures beside it, and a notebook, outside
all projects, where anything that turns up is collected as snippets. It is made with Tauri 2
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
library, files, notebook and a file in a side. Snippets (the route
`notebook`) stands with the projects: the first row of the list at the
left, its page beside the list (record 0146); the library's switch is
references and files (`files/LibrarySwitch.svelte`). One folder per part under
`src/lib/`:

| Folder | What it is |
| --- | --- |
| `api/` | The calls to Rust, one file per area, named as `src-tauri/src/commands/` names them. `contract.generated.ts` is written by a Rust test; never change it by hand. |
| `home/` | The list of projects, which is the one tree: rows, folders, keys (`list-keys.ts`), menus and actions (`ProjectList.svelte`, `project-actions.svelte.ts`), changes with undo (`changes.ts`), the start screen; Snippets' row in it with its folders, their stacks and their snippets (`SnippetsRows.svelte`, `snippets-rows.ts`, the row of a snippet or a stack `SnippetsThingRow.svelte`, records 0159 and 0176), of which only the rows in view are drawn (`rows-window.svelte.ts`) and the keys are given all from what is known (`keyRows`); several of them chosen as anywhere and dragged together, and the order they stand in, which a folder laid out on the surface follows (`rows-order.ts`, `looseIn`; the addendum of 2026-12-03 to record 0176); the projects of an earlier version converted at the first start, asked first, before the window shows or opens anything (`shaping.ts`, `ShapingFirst.svelte`, record 0177); what is dropped on the row of a document or of one of its elements, a whole document asked about first, by the one rule that a drag between documents moves and Ctrl copies (`into-document.ts`, record 0185); the Inbox, the folder that is always there and first, and the folder of it that receives (`inbox.ts`; the core keeps it, `INBOX` of `projects.rs`); elements dropped on a folder made documents of their own there (`into-folder.ts`); the surfaces, a third thing above the Inbox, each a row (`SurfacesRows.svelte`, `surfaces-rows.ts`), and those deleted brought back in the dialog of the deleted (`TrashDialog.svelte`, which is told what it is the trash of). |
| `project/` | A project open in the window: `ProjectView.svelte` with its sides (`sides.svelte.ts`, `SideView.svelte`), the path over them (`Path.svelte`, whose last crumb renames the element in view, which the text does not name over its text, and opens its menu; the text asks it through `path-rename.svelte.ts`, record 0181), the panes. `model/`: the Yjs document of a project, its elements, blocks, kinds, families, lines, import and migration; `model/whence.ts`, where things came from kept on this computer where it does not go to the others, which no change of one's own writes into the document (`Project.transact`, record 0148). `elsewhere.ts`: the documents other than the one written in, read or written and let go, and elements carried between two; `model/portable.ts`: the form in which elements are carried, with what the document knows of the files they show; `document-of.ts`: a document made of an element, whose top the element becomes. `diagram/`: the map drawn (layout, camera, keys). `text/`: the map as text, beginning with the text of the element in view, folding, outline. |
| `editor/` | The ProseMirror editor of a text: schema, commands, keys (`keys.ts`), kinds of paragraph and of words (`kinds.ts`), citations, numbers, brackets, clipboard. It asks what holds its text through `holder.ts` (record 0100): a project (`project/holder.ts`) or the notebook. |
| `byhand/` | A box of rich text (records 0111 to 0113; the plan `docs/plans/a-box-of-rich-text.md`): a stretch of a text in which the look is to be set by hand, the block `rich` of the editor's schema. `box.ts`: putting it in, leaving it, making it ordinary text; `view.ts` and `BoxHead.svelte`: the sheet and its head; `put.ts`: the asking in a shared project; what is set by hand in it (record 0113): `hand.ts` (a font, a size, a colour, a paragraph's measures, as they are kept: the one place they are read through), `commands.ts`, `rule.ts` (it lives only in a box), the tools in the head (`BoxHead.svelte`, `now.svelte.ts`), `sheet.ts` (the document's own look as the sheet draws it, and the headings of a sheet, which are paragraphs and no elements: record 0115, set for a document by `crates/core/src/document/headed.rs`; the sheet is moved by its name, `editor/dragged.ts`, record 0114); the colour behind words, a highlight, is no part of this: a mark of every text as bold is, set in every document (`editor/ground.ts`, record 0116); It is offered in every build from 0.2.14. Outside the editor a text is read as if there were no box, each block saying that it stands in one (`Boxed` in `project/model/text.ts`). `editor/form.ts` is the form of the texts, which a document says and no version opens beyond what it knows. |
| `look/` | The Look panel: how a document looks, in one place. The arrangement of a page, chosen and made one's own in the part Page (`ArrangementSection.svelte`, `arrangements.ts`, record 0153). |
| `document/` | What a document is: about this document, its template, composition, checklist. `documents/`: documents brought in from files. |
| `preview/` | The typesetting pane: pages, zoom, export, the CSL styles and their editor; *New style…* from a shape or another style (`NewStyleDialog.svelte`, `new-style.ts`); the styles a document holds, which it is typeset with (record 0183): which it uses, when a copy is taken and let go, and the one watcher of an open document (`held-styles.svelte.ts`, the copies in the document's map `styles`, `project/model/changing/styles.ts`; the request carries the copy by `styleAsked` of `documents.svelte.ts`). The document type a document holds, as it was when chosen (record 0184): the element whose type it is holds what the type came to, its look whole, beside what it says of its document (`project/model/changing/held-types.ts`, the element's value `heldType`); where it is held and what everything about a document reads of it, never the type as the computer has it (`holderOf`, `heldAt`, `typeFormatAt`, `typeAt`, `formatFor`, `templateUsed`, `choice` of `documents.svelte.ts`; `typeFormat` and `templateOf` are the computer's, for the type itself); when it is taken, by a choice, *Save to the type* and the watcher of an open document (`held-types.svelte.ts`). Both watchers follow `Project.documentsSaid`, which a text written does not raise. `print/`: printing through the system dialog, and the document of a side printed and exported with the pane closed. |
| `typesetting/` | The typesetting pane with its Look in a window of its own (record 0172): the page mounted by `src/main.ts` where the shell made the window so (`between.ts`, which also holds what the two windows tell each other), `TypesettingWindow.svelte`, and the opener that leaves the other window's view alone. The start of a page of its own, language and look, is `shell/page-start.ts`, shared with the window of a snippet. |
| `library/` | The reference library: pane, collections, filters, lookup, citing. `files/` (beside `library/`, not in it): the files of the library in their own view, and a PDF made smaller (`smaller.svelte.ts`, `SmallerDialog.svelte`, record 0134); the reference of one file found (`FindReferenceDialog.svelte`), the rows of a proposal it shares with the going-through (`ProposedWork.svelte`, `proposed.ts`) and the going-through's search by title (`searching.svelte.ts`), record 0156. |
| `viewer/` | A file (PDF or image) shown in a side: `FileSide.svelte`, its tabs and bookmarks, and To the notebook; and the image editor, `EditRow.svelte` with `CropFrame.svelte` (record 0071), what it knows and does in `image-editing.svelte.ts` and drawn by `ImageEditor.svelte`, which the side and Snippets' page share (record 0174), which edits the picture of any element too (`pictures/edit-image.svelte.ts`, records 0135 and 0147), splits a double page in two along a line (`SplitLine.svelte`, record 0136) and straightens a crooked scan (`StraightenControl.svelte` and the level lines of `StraightGuides.svelte`; the angle is in `editing.ts`, which is the one place the preview's transform and the core's order agree, and the colour of the corners a slight turn leaves bare is read from the canvas in `picture.ts`; record 0138). |
| `notebook/` | **What is taken in from outside, made documents in the Inbox** (`docs/plans/the-inbox-and-surfaces.md`, stages 4 and 5): `into-documents.ts` (`documentsOf`: the thing made as snippets and stacks in a tree kept nowhere, each thing at its top then a document in the folder that receives, through `project/document-of.ts`), `arriving.svelte.ts` (what comes through the inbox: the plugin, the window *Quick document*, the cut *Glaukopis image grab*, a phone), `converting.ts` and `ConvertingFirst.svelte` (what Snippets held converted into the Inbox at the first start, asked first, Snippets read from the disk and never written). In the code *the inbox* is what waits to be taken in; the folder is `INBOX`. What follows tells of Snippets, which is being taken out. Snippets, once the notebook (records 0101 to 0105, 0125 to 0127; the plans `docs/plans/the-notebook.md` and `docs/plans/snippets-and-stacks.md`, built to its seventh stage; the eighth is the other languages and the release). From record 0144 Snippets is a tree of elements in a document of a project's shape: `tree/snippets.svelte.ts` (`SnippetTree`: the records of snippets and stacks the page reads, made from the elements, and every change of the page a change of the tree; `Snippets`, either it or the notebook, for what a phone shares), `tree/open.svelte.ts` (the one tree of the window, made of the notebook once by `model/to-elements.ts`, after a round of the synchronization). `model/` is the notebook of before, which a phone still holds until stage 6 of `docs/plans/a-general-writing-program.md`: its Yjs document (snippets of one kind, text or image, stacks, sources, files, boxes, tags, links, starting texts, the settings of Snippets, files waiting for Files), read snippet by snippet; `stacks.ts`: the stacks, the rules by which every device reads them the same, and their changes; `names.ts`: names made of the time; `reshape.ts`: the rule that brings a note of the old shape to snippets, which can lose what is kept: read its head and record 0127 before touching it. `whence.svelte.ts`: what is known of how a snippet came (`aboutOf`); `collecting.ts`: a thing of several parts made snippets and a stack; `to-files.ts`: the files of old notes put in Files by a computer; `dragged.ts`: the one drag of snippets and stacks, and the drag of a folder; `between.ts`: what a drag between the trees does, moved from Snippets into a project, copied from a project into another tree, Ctrl the other (record 0146), through `carryCarried` of `project/elsewhere.ts`; elements dragged by their rows in the list at the left, of a project open or not (`ELEMENTS_OF`), and a whole project copied as one stack (record 0176). `pdf-pages.svelte.ts`, `pdf-pages.ts` and `PdfPagesDialog.svelte`: the pages of a PDF made a stack of image snippets (record 0135, the pictures made in the core's `pdf/pages.rs`). `open.svelte.ts`: the one notebook of the window. `holder.ts`: the notebook as what holds the texts of its snippets. `dividing.ts`: a snippet divided by Alt+Enter, as a paragraph of a project's text is made an element (record 0147). The tools of images are any element's, in `pictures/`. The page (`NotebookView.svelte`; its folders, the boxes of the code, stand in the list at the left, record 0159, and nowhere on its one surface, record 0175: a folder pressed there, through `page-view.svelte.ts`, makes what is not in it faint and moves nothing, and each card says its folder (`keptAs` of `page.svelte.ts`); nothing waits on it, it is filled from the list at the left (record 0176); what is chosen shown at the right of the page, a snippet or a stack, `right.svelte.ts`, through which the list asks the page to show, spread out and make; a stack there, `StackView.svelte`, as Stack, Text or Diagram, `StackAs.svelte`; a picture edited beside the surface, `PictureBeside.svelte`, record 0174; the hooks of the scripts, `page-hooks.ts`; `SnippetList` with its rows `list-rows.ts`, `SnippetEditor`, an image snippet `SnippetImage`, its *From* and *About* `SnippetFacts`, the section of the settings `SnippetsSettings`, `SourceDialog`, `FilterPopover` with the tags in it (`TagFilter`), the menu of what is selected `selected-menu.ts`, the surface of a box is the one surface, `surface/`), the list in the document pane (`SnippetsPanel`, `SnippetCard`), the ways into a text (`out.ts`), taking in (`taking.ts`, `inbox.ts` for the plugin, `from-file.ts`), `org.ts`, the import of other programs' notes (`importing.ts`, `ImportNotesDialog`, which say notes where they mean theirs). `window/`: a snippet written in a window of its own (record 0109): the page of `glaukopis --snippet` (`--note` still starts it), `SnippetWindow.svelte`, the text's editor with a holder of its own, mounted by `src/main.ts` in place of `App.svelte` where the window's label is `note`. In the interface's code the thing collected is a snippet (stage 1 of the plan); what is stored or sent keeps `note`: the document's map `notes`, the inbox's kind `note`, the window's label, the commands (`api/`), the route's `note`, the settings' keys. |
| `pictures/` | The tools of pictures, on the elements of any tree (record 0147; Snippets' first, records 0130, 0135 to 0139): `elements.ts`, what the tools see of elements (a picture, a group, what lies under, in the order of the tree); `items.ts`, the entries of the menu wherever they apply; `reading.svelte.ts` (the words read in pictures, kept in the project's `files`); `book.svelte.ts` (text made of pictures, and a PDF of a group, the core's `ocr/book.rs`); `edit-image.svelte.ts` and `edit-all.svelte.ts` (a picture edited, of Snippets beside the surface and of a project in a side, kept in its place, and the same edit for every picture of its group, in a child with Stop; what is put in place is one set of functions, record 0174); `splitting.ts` (a picture made two in its place, the second beside the first on a surface); `split-pages.ts`, `split-pages.svelte.ts` and `SplitPagesView.svelte` (the pictures of a group split together, the view over the page of Snippets or the project's view while it goes on; *Straighten each page*); `library.ts` (in a project the files they make put among the library's); `show.ts`; `plain.ts` (each picture given a copy without what it says of itself, where where things came from does not go to the others: record 0148). |
| `surface/` | The surface of an element (records 0143, 0147, 0173, 0175 and 0176): one for every tree, and one for all of Snippets, whose folders are never drawn and on which nothing waits (whoever shows it says whether what has no place waits on it, `waits`); nothing on it moves by itself, and where a thing lies and where it is kept are two things: the places are one map kept with the element in view, of anything under it at any depth, and a drop on the ground never changes the tree. `layout.ts` (what lies where, before anything is drawn: cards and stacks of a definite size, the pile of what is not placed under `PILE`, where each is kept (`keptIn`), Spread out, the order it is read in, `placeBeside`; a card that is a picture as high as its picture, `pictureCardSize`, by the proportions `shapes.svelte.ts` knows before anything is drawn), `geometry.ts` (what is under the pointer, the line between two lines of a stack), `dropping.ts` (what a drag will do and what it shows before it is let go, several brought from elsewhere in lines, and what is only laid out, as all that a folder of Snippets holds; the changes themselves are `project/model/changing/surface.ts`), `order.ts` (the surface as a project holds it), `SurfaceView.svelte` (whoever shows it gives its menu, what Enter and Delete do, what a press shows beside it, what it takes from elsewhere, and keeps its left edge where asked) with `choosing.ts`, `keys.ts`, `linking.svelte.ts` (associations) and `moving.svelte.ts` with `sizing.ts` (the pile moved, sizes by edges), `SurfaceCard.svelte` with `CardPieces.svelte`, `SurfaceStack.svelte` (a stack, and the pile, its lines by `FixedRows`, those that lie on the surface marked), what a line shows of a snippet or a stack, there and in the list at the left (`line.ts`, `LineShown.svelte`), `links.ts`. |
| `surfaces/` | Surfaces (`docs/plans/the-inbox-and-surfaces.md`, stage 2): a surface is a thing of its own, made and named, no view of a document; a document of a project's shape kept in `surfaces/<id>/` of the data folder, its top the surface, what lies on it copies standing under the top. `list.svelte.ts` (the surfaces there are, by name), `open.svelte.ts` (one open as a `Project`, no project of the list, let go a moment after nothing holds it: `surfaceProject`, `holdSurface`), `changes.ts` (made, renamed, deleted, with the list's undo), `SurfaceShown.svelte` (what the route `surface` shows). What is seen and done on one (record 0188): **what is seen is the surface's own tree**, where a card lies is `surface` of the top and its sizes are `card` and `expanded` of the element, and only what is in view inside a card is drawn. `SurfacePage.svelte` (the ground panned and zoomed, the drags, the menu, the keys), the cards `GroundCard.svelte` (on the ground, collapsed, or expanded and scrolling), `InnerCard.svelte` (inside another), `CardHead.svelte`, `CardText.svelte`, `CardPicture.svelte`; `cards.ts` (what lies where on the ground), `inside.ts` (an expanded card laid out inside as one flat list, windowed), `measured.svelte.ts` (heights measured together after drawing), `dropping.ts` (what a drag will do), `arranging.ts` (the changes, each a step of undo), `taking.ts` (onto a surface, always a copy), `leaving.ts` (off it: saved as a document, copied into one), `dragged.ts` (what is dragged off, which the rows of the list take), `menu.ts`, `keys.ts`. |
| `phone/` | The page of *Glaukopis snippets*, the app that collects (records 0121 to 0124 and 0145; the plans `docs/plans/an-app-for-android.md` and stage 6 of `docs/plans/a-general-writing-program.md`), mounted by `src/main.ts` where the window is labelled `phone`: `mount.ts`, `PhonePage.svelte`, the places and their own steps (`places.svelte.ts`, which answers Android's Back through Tauri's event; a place arrived at from outside leaves the app by Back): what was collected (`CollectedPlace`, read by `collected.svelte.ts`, with *Not sent* and *Delete*), a text written (`WritePlace`, as the window of a snippet writes one, with the row of tools `ToolRow`), the camera (`CameraPlace`), the settings (`SettingsPlace`); files sent in pieces and collected (`taking.ts`); what the Android part asks of the page (`asked.ts`: a new snippet from the icon, a thing shared); `hover.test.ts` holds every file it draws to showing nothing under a pointer where there is none. The app holds no Snippets: what it collects waits in its inbox and is sent through the inbox of the home (the core's `sync/collected.rs`). Scripts `e2e/phone-*.mjs` through `glaukopis --phone`, and `e2e/android/` on the emulator (not yet made anew for the app that collects). |
| `sync/` | Synchronization between the writer's computers (record 0120), of which the work is the core's (`crates/core/src/sync/`): what the window knows of it (`sync.svelte.ts`), the section in the settings (`SyncSettings.svelte`), and what is told when a project was written in on two computers apart (`apart.svelte.ts`, `ApartHost.svelte`, which asks the review to open from the moment kept through `review/asked.svelte.ts`). `settings.test.ts` holds every setting of the interface to be in one of the core's two lists: those that follow the writer, and those that stay on the computer. |
| `help/` | Help, not offered for now (the switch `HELP_OFFERED` in `help-ui.svelte.ts`, off on the owner's word of 2026-11-16; everything kept and tested): `docs/guide.md` in a window over the view (F1, the question mark in the row), read by a Markdown reader of its own (`markdown.ts`, a test holds it to the whole guide), in chapters and found in (`guide.ts`), opened at the part about where one is (`where.ts`). |
| `figures/`, `tables/`, `timeline/`, `comments/`, `review/`, `history/`, `sharing/`, `chat/`, `search/`, `found/`, `spelling/`, `ocr/`, `org/`, `mindmaps/`, `words/`, `languages/`, `settings/` | Figures and mathematics; tables; timelines; comments; reviewing changes; the full history (in a worker); working together; the chat of a shared project; search (in a worker); citations found in documents brought in; spelling; text read from scans; every project kept as Org; mind maps of other programs; the words of the interface as a project of their own; language packages; the settings window. |
| `shell/` | The places of the window in the row at its top (`RowStart`, `RowEnd`, `TopRow`), the keys of the window (`keys.svelte.ts`, the sheet, the palette), the test hooks (`testing.ts`), the page log, and what the page has of the window it is drawn in, said in the log beside what GTK has (`as-drawn.ts`, and `drawn` in the shell's `starting.rs`; the addendum of 2026-12-09 to record 0052). |
| `state/` | The router, the open projects, the library, the settings, closing, the window's place. |
| `ui/`, `util/`, `theme/`, `i18n/` | Widgets (buttons, dialogs, menus, popovers, toasts, drag; the emoji picker, `EmojiPicker.svelte`, its list made by `scripts/make-emoji-list.py`; the view that pans and zooms, `pan-zoom.svelte.ts` with `camera.ts`, which the diagram and the surface share; a list of rows of one height that draws only those in view, `FixedRows.svelte`); small helpers; own colours; the words (`t`). |

Tests are `*.test.ts` beside the code (vitest with jsdom). Reactive modules
are `*.svelte.ts`. The largest files are `look/LookPanel.svelte`,
`project/diagram/MapDiagram.svelte`, `project/text/MapText.svelte` and
`project/ProjectView.svelte`; when you change one, split along its seams
rather than add to it.

### The core, `crates/core/src`

No Tauri in it; everything that is data and not interface.

| Module | What it is |
| --- | --- |
| `projects.rs`, `surfaces.rs`, `projectfile.rs`, `readable.rs`, `history.rs`, `sharing.rs` | Projects on disk and what is known of them, their folders with the Inbox always among them (`INBOX`), and a project dated by the day its thing was collected (`date`); the surfaces, kept as projects are in a folder of their own (`surfaces.rs`, which tells `Area::Surfaces`); a project as one file; the readable Org copy; the history; sharing. |
| `library/`, `duplicates.rs`, `bib/`, `lookup/`, `styles.rs` | The library (entries, collections, attachments, files, figures, with the fold of a double page and an image split in two, `library/figures/fold.rs` and `split.rs`, record 0136, and many images looked into (their fold and their angle) or edited and split one after another in a child, `batch.rs`, records 0137 and 0139; an image turned by a slight angle, `rotate.rs`, and the angle found by the lines of text, `skew.rs`, record 0138; keys, schema, migration, export); duplicates; BibLaTeX read and written; lookup by DOI, Crossref, arXiv, PubMed, SRU/MARC and from text; CSL styles. |
| `import/` | What is brought in: `.bib` files, Zotero (`zotero/`), documents through Pandoc (`document/`), PDFs, tables; proposals of what was found, and a file searched for at the services by its own words, kept where the file bears it out (`searched.rs`, record 0156). |
| `document/`, `export/`, `formats/`, `templates/`, `written/` | A document as the interface hands it over, and the one tree made of it for every kind of file (`document/pandoc.rs` and its neighbours, in the shape of Pandoc's JSON); for the pages and the PDF the core writes that tree as Typst itself (`document/typst.rs`, the notes placed by `document/notes.rs`; record 0152), asking Pandoc only for the citations and the formulas (`export/asked.rs`), and the tests set every document the old way too (`export/both_ways.rs`); what Glaukopis makes deeper down than the parts, a section in its place that says what it is about (`Section::made`, worked out by `buildDocument` in the interface), placed and bounded by marks (`export/made.rs`), the citations under each such bibliography worked out by themselves, range by range, and kept (`export/ranged.rs`; record 0182); a page divided into frames (record 0153: the arrangement is `formats/arrangement.rs`, what a page holds and which frame takes it `document/pages.rs`, the pages of frames in the PDF `export/arranged.rs` and in the other kinds `export/frames.rs`; whether a name is printed `document/printed.rs`); preview and export, typeset by Typst or LaTeX or through Pandoc; how a document looks, every setting of its pages and text (`formats/`, `DocumentFormat`, and what is made of it for Typst, LaTeX, Word and Writer); the document types, one chain (`templates/`: what a document of a kind consists of, and in `look` how it looks otherwise than its base; what a type comes to is `Templates::comes_to`, `templates/chain.rs`, record 0149, which a document holds as it was when its type was chosen, record 0184; the writer's changes of the plain document are `plain.json` among their own types); the small forms of what is written (identifiers, locators, pages, roman numbers). |
| `pdf/` | What is done to a PDF as a file, not its pages read (records 0134 and 0135): `pages.rs`, its pages as pictures for a stack (a page that is one image covering it gives that image as it is, a JPEG byte for byte and a turned one by Exif, any other page drawn in colour by `ocr/drawing.rs`; the words and the page labels come with it; in a child, the task `pdf-pages`; `drawn.rs` tells what a page draws), `work.rs`, what a child's tasks share, `smaller.rs`, a PDF made smaller by its images (each decoded, made no denser than the largest size `drawn.rs` finds it drawn at, grey or black and white or JPEG again, left as it was where not smaller; in a child, the task `pdf-smaller`; the estimate on the largest images; the copy kept beside the PDF by `Library::keep_smaller_pdf`). |
| `ocr/`, `isolated.rs` | Tesseract in a child process (`child.rs`; a served child, `server.rs`), the pages cache, layers, searchable PDFs, rules, schemes of glyph names; child processes with time and memory limits (binary `glaukopis-isolated`), for anything that can crash or hang. |
| `found/`, `spelling/`, `languages.rs`, `i18n.rs` | Citations found in texts written elsewhere; spelling; language packages; the core's words (`tr!`). |
| `notebook.rs`, `notebook/`, `library/notebook.rs`, `import/notes/` | The notebook's document on disk, kept as a project's is, and the tree of Snippets made of it, kept the same way in `snippets/` of the data folder (record 0144); the inbox, which on the app that collects is what it collected, marked as it is sent (record 0145); what a file says of itself; the inbox the plugin's helper and the window of a note write into (`note_window.rs`: the note kept unsent, and sent), and what another app shares on a phone (`shared.rs`, record 0124), a file the phone's page sends in pieces (`pieces.rs`), the helper Firefox starts (the application itself in another role, `host.rs`), setting Firefox up, the readable Org copy; the files of notes in the library's store, out of its lists; the readers of other programs' notes. |
| `sync/` | The same on every computer of the writer (record 0120; the plan `docs/plans/the-same-on-every-device.md`): a writer's computers share a home on a server. `engine.rs`: the one thread that makes the rounds, one request at a time; `whole.rs`: a document from its bytes on disk, with no document made of it; `remote.rs`: the calls to the server, the exchange of one document among them; `kept.rs`: what this computer keeps of it (`sync/` of the data folder, and `sync.json` with each document); `home.rs`: the home document, maps of strings for what is no document on disk; `mirror.rs`: a store brought to be the same as its map three ways, with what both agreed on last; the stores themselves in `arrangement.rs` (folders, favourites), `facts.rs` (what the list shows of a project, how it is shared), `settings.rs` (the settings that follow the writer and those that stay, by name) and `shelves.rs` (the writer's own styles, formats, templates and words); `library.rs` and `files.rs`: the library as a document of its own, a reference field by field, and the files that follow their records, streamed (the library's doors for what comes from elsewhere are `library/elsewhere.rs`); `surfaces.rs`: the surfaces there are and those gone, maps of the home, their documents exchanged as the projects' are (the engine's `Shelf`, one round made for each); `wrote.rs`: the mark of a project the writer wrote in; `collected.rs`: the inbox of the home, through which the app that collects sends what it collected and a computer takes it in (record 0145). The engine and the server are tried together in `crates/server/tests/synchronization.rs` and `synchronized_library.rs`. |
| `net.rs`, `paths.rs`, `settings.rs`, `shelf.rs`, `sidefile.rs`, `notices.rs`, `error.rs` | One network client that says who asks, one request at a time; where data is kept; settings; things kept as JSON files; a store's own files; what the core tells the user; errors. |

`crates/pdf-text` is the vendored PDF text extraction with glyph names;
`crates/server` the collaboration server (rooms, registry, files, secrets; and the homes of writers' computers, `homes.rs` and `homes_api.rs`, whose documents are rooms too).

### The shell, `src-tauri/src`

The window and the commands, one file per area in `commands/`, each a thin
call into the core. `contract.rs` is the test that writes
`src/lib/api/contract.generated.ts`. The application is built in its roles,
a file each: `application.rs`, itself on a computer (`run`, its windows and
every command); `note_window.rs`, the window of a snippet alone (`glaukopis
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
engine told that the device takes nothing of its home (the core's `sync::Takes`; it sends what it collected, record 0145; the app is *Glaukopis snippets*, `org.glaukopis.snippets`),
the window labelled `phone`, showing the phone's own page (`src/lib/phone/`),
and only the commands that page calls (a test in `phone.rs` holds the list). The door (`door.rs`, record 0124) is what the part in Kotlin calls with no window, by JNI: a thing shared put into the inbox, a round of the synchronization that Android's WorkManager runs with the app closed; it keeps one opening of the data folder in a process, which the role takes over when it starts (`glaukopis --phone --round` is the round on a computer). `glaukopis --phone` is the same role on a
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
  `csl/shapes/` the three a new style begins from, not listed), formats,
  templates, Typst and Pandoc pieces, BibLaTeX, the owl (`brand/`, the owner's
  own drawing, under its own licence).
- `extension/firefox/`: the plugin for Firefox (record 0102): plain
  JavaScript, no build step, Mozilla's Readability as it is in `vendor/`.
  Its README says how it is tried unsigned and how it is signed.
- `e2e/`: scripts that drive the real application off-screen; `harness.mjs`
  is the client, `run.mjs` runs them. The first comment of each script says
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
  `settings/SettingsView.svelte`.
- **A call into Rust.** `src/lib/api/<area>.ts`, then
  `src-tauri/src/commands/<area>.rs`, then the core.
- **What is printed.** `crates/core/src/export/` (Typst in `typeset.rs`,
  LaTeX in `latex.rs`), `formats/`, `templates/`, `document/` (the Typst of
  the text is written by `document/typst.rs`, its opening by
  `formats/typst.rs`).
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
- **Names.** A function or a part is named for what it is or does, never for
  one use of it ("the tabs", not "sources").
- **Design.** Glaukopis is for anyone working with texts: find structure,
  never assign a meaning the program cannot know; the plain, conventional
  interface first; an action on a project must not require closing it first.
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

   **Which checks, when** (the owner's word, 2026-11-05):
   - *Every change*: steps 2 and 3 (step 3 where the Rust changed), and the
     scripts whose part the change touches, picked by the files changed: a
     new script for what is new, the script of each part whose look or
     behaviour changed (the path, the typesetting pane, Look …), and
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
   the whole editor down, and with it the session. The cap is half of the
   machine's memory, or `CAPPED_MEMORY=5G` before the command: read
   `MemAvailable` first and give less where little is free
   (`docs/two-computers.md` has what each computer bears).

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
- **Say the cost before a large build.** Before a build of several stages, any work given to agents, or anything likely to take more than about an hour, say in plain words roughly how much usage and time it will take, compared with an ordinary session, and offer a smaller way; build when the owner says so. While it runs, say when a part is done and what the rest will cost (2026-12-11, after one run spent the owner's whole quota).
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
