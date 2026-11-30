# A general writing program — the build plan

From the owner's words of 2026-11-29 (the last section of `docs/brief.md`: read it first, every quotation and what each settles). Glaukopis began as a program for academic texts and is a general writing program now. This plan takes out what hangs on from the first idea and makes the program of one piece, in five parts: Look made simple; elements everywhere, with Snippets as elements and the surface as a view of any map; a document made from one chain of document types and one form for how text looks; a page of boxes, with the presentation as its first use; and every screen, ending with Glaukopis for Android. Nothing is built. The next free record is 0140. Each stage is given its detailed part here (the files, the words, the checks) when it is begun, after the code it touches has been read, and its record when it is built, as `docs/plans/snippets-and-stacks.md` was built.

For whoever builds it: read `CLAUDE.md`; then the brief's sections of 2026-11-22 (*one name, one form, and nothing on the page that was not put there*), 2026-11-24 and 2026-11-25 (snippets and stacks, the presentation), 2026-11-28 and 2026-11-29; then the records each stage names. Build the stages in their order, one at a time; each leaves an application that works. Commit every step. Where this plan and the code disagree about what stands in the code, the code is right and the plan is mended in the same commit. What stands under *Proposed, and not confirmed* is built as proposed and told to the owner when the stage is told, except in a stage marked **asks first**, which begins by putting its questions to the owner (they are gathered in *For the owner*) and waits for the answer. Each stage ends with the checks of `CLAUDE.md`, the guide, the words in English and Bokmål, a record, and a short list for the owner of what was built and what to try. Never the owner's data; a trial on a copy of it is asked for each time. A stage may be given to agents in worktrees as `.claude/briefs/common.md` says, once its detailed part is written; the design and the reading of what they made stay with the session that builds the plan.

## What it is

1. **Look made simple, at once.** Look shows what the document has and nothing of what it has not; a new document is set on a plain page and not as a manuscript for a journal; tables are numbered where the writer asks, as pictures are.
2. **Elements everywhere.** Every element remembers where it came from. A snippet and a stack are elements, in a tree that belongs to no project yet. The surface is a fourth view of any element, beside the diagram, the text and the timeline, so that a part of a project is sorted in place and Snippets is where separate things of many kinds are put together into elements and documents. The app that collects on a phone, *Glaukopis snippets*, only collects and sends.
3. **What a document is made from.** A document type is the only named thing. Each type says what it has otherwise than the type it is based on, as a document says what it has otherwise than its type and an element otherwise than its document. Every kind of thing printed has the same few settings. Look shows the thing pointed at.
4. **The page.** The core writes the document for Typst itself. A page has an arrangement of boxes; the ordinary page is the arrangement of one box that runs on. The presentation is a document type among the others.
5. **Every screen.** The interface works by finger and on a narrow screen. Last of all, *Glaukopis* for Android: the application itself, almost whole, on a tablet and a phone.

## Decided by the owner

On 2026-11-29, unless another day is said.

1. **Glaukopis is a general purpose writing program.** It is to be a great program for academic texts, and is not built around them.
2. **Content and presentation stay apart**: text with markup, styled by what the document is.
3. **Where the document types and Look cannot hold a new kind of document they are refined.** No second system is made beside them.
4. **How a document is made to look is to be much simpler and more flexible.**
5. **A page can be an arrangement of boxes**, chosen from a set that comes with the program (a headline with three boxes under it, or two, or one, or six in two rows), "not so different from the different layouts you can choose from in Powerpoint or Libreoffice Presenter"; **one's own arrangements are to be easy to make**; and of what a box cannot hold there is a choice between not shown and made smaller to fit.
6. **A snippet is an element, as a stack is.** (It takes the place of "a snippet is still no element, to some degree", 2026-11-24.)
7. **Any element remembers where it came from.**
8. **What the surface is for**: an overview of things collected over time, moved around to get a feeling of them, then ordered into their places; also of a tree already made; and of loose things and things of projects together, from which a new stack or element is made.
9. **On a surface, what is loose is moved and what has a place in another project is copied** ("This sounds good"). (It takes the place of "the snippets and stacks stay, and say where they went", record 0128.)
10. **A part of a project is sorted on a surface in place, on the elements themselves** ("Great!").
11. **When a project is shared or exported, the program asks whether the source information follows.**
12. **All of this is built**, in the most sensible order, which is the assistant's to make.
13. **Two apps for Android**: *Glaukopis*, "the almost full app", and *Glaukopis snippets*, "which only collects and sends", with a choice of holding what it has collected or not. Both are in this plan, and **the full app is the very last part of it**.
14. **A device of Android makes PDF and nothing else** (proposed as a question, "What if a phone/tablet can only export pdf?", and taken as the plan's), so that Pandoc is not needed there.
15. **Tesseract on Android as the owner's app *oikonomos* has it**; that project may be read and is never touched.
16. **The plan is written so that an Opus session can build it.**

Decided earlier, and kept:

17. **A presentation is no special kind of document**, is made into every kind of document a type can be made into, is shown in any PDF reader, and has no words for the speaker for now (2026-11-24).
18. **An element begins its page whether it has a name or not**, and one with neither name nor text makes none; **each element on a new page is a setting in Look** that any type can have (2026-11-25).
19. **What a page cannot hold is a setting**, and it is told where the pages are set (2026-11-25). With decision 5 its choices are three: runs on, is not shown, is made smaller to fit.
20. **Pictures are numbered in the specifically academic document types only**, a thesis among them (2026-11-28).
21. **Every name of an element is printed as a heading** (2026-10-24), and **nothing is on a page that the writer did not put there** (2026-11-22).
22. **A box of Snippets keeps its name**, and one box receives what is made outside (2026-11-24, record 0110).
23. **A thing shared on a phone is kept silently**; photographs are taken many in a row with a count in view; a text that is done leads back (2026-11-24).
24. **Nothing written before has to be kept yet**; only what a new version would lose, fail to open or damage is told (`CLAUDE.md`). What this plan would lose is in *What becomes of what is there*.

## Proposed, and not confirmed

The assistant's, told to the owner on 2026-11-29 and not objected to unless said; each is the owner's to change.

*Look made simple*

1. **Look shows a part only where the document has what it sets**, with *Show everything* at its foot, and the field that finds a setting finds the hidden ones too.
2. **The plain page is the look *For reading*** (Libertinus Serif, which comes with Typst and is on every computer, 11.5 point, close spacing), renamed and made what a new document has; the owner looks at a page and says what to change.
3. **Tables follow pictures**: numbered where Look says so, on in the academic types, and each table a choice of three.

*Elements everywhere*

4. **What an element remembers** is what a snippet remembers today (its sources, how it came, when, on what device, by whom), and of a copy the project and the element it was copied from.
5. **The place on a surface is the surface's**, kept apart from the element's place on the diagram.
6. **A surface belongs to an element** and shows what is under it: an element with nothing under it as a card, one with elements under it as a column, as a stack is drawn today; at first in a row in the order of the tree. No element is shown in two places.
7. **The document of Snippets takes the shape of a project's document** and is opened by the same code, out of the list of projects.
8. **A box of Snippets is an element directly under its top**, a stack an element with elements under it, a snippet one with none.
9. **The filter *used* and the saying of where a snippet went leave**: what lies in Snippets is what has not been placed yet, and a copy says where it came from.
10. **Tags and *looked at* are given to elements.**
11. **Snippets stands with the projects in the list at the left**, and leaves the switch over the library.
12. **Whether the source information follows is one question, all or nothing**, and *does not follow* stands unless the other is chosen; for a shared project the answer is a standing choice of the project; where it does not follow, what the elements remember is kept on the writer's own devices and not in the document, and the pictures go without what they say of themselves.
13. ***Glaukopis snippets* sends through an inbox of the home**: a map of the home document and the files beside it, taken in by the writer's computers as what the plugin hands over is. It holds no document of Snippets. Nothing new on the server.
14. **The present app's place** (`org.glaukopis.app`, named *Glaukopis*) is kept for the full app; *Glaukopis snippets* is a new app (`org.glaukopis.snippets`), built from `src-phone`.

*What a document is made from*

15. **A look is no longer chosen by itself**, nor a reference style: the reference style is a setting of Look among the others, and *Look as in…* takes another type's settings into the document as its own changes.
16. **The plain document is the writer's to change**: what is changed of it holds for every type that does not say otherwise, and takes the place of *Default look* and *Default citation style*.
17. **One form** is the record a kind of paragraph has today, with a font and a colour added, used for every kind of thing printed.
18. **Look's top shows the thing pointed at**, on the pages or in the text, with its few settings; the parts as they are today stand under it.

*The page*

19. **Citations by Pandoc's citeproc** (decided by the owner on 2026-11-29 after stage 2, "for now at least"): the core's own writer for Typst takes the citations and the bibliography from it, in the order of the document; on Android Pandoc as WebAssembly, measured in stage 19.
20. **An arrangement is a tree of splits**: a box split across or down into shares, each box saying what it holds and what happens when that is too much. Placing freely is left out.
21. **What an element holds goes into the boxes in order**: the pieces of its own text, divided by the break that is a column break today, then the elements under it; where there are more things than boxes, the last box takes the rest.
22. **In an arrangement the name is printed where a box holds the heading**, and not where none does.
23. **Two texts side by side and a row of figures stay what they are in the text**, since that they stand together is content; they are set by the machinery of boxes. (On 2026-11-29 the assistant said they would become arrangements: corrected here.) Columns, the header, the footer, the title page and a picture that fills its page become arrangements.
24. **The word for a box of a page** is open: Snippets has boxes. The plan says *box*; the words of the interface are settled when stage 14 is begun.

*Every screen*

25. **One interface that fits itself to the screen**, and no page of the phone's own: by finger everywhere, and on a narrow screen the panes one at a time. What needs width is offered where there is width.
26. **Glaukopis for Android takes of its home what is opened on it**: the list of projects, the references without their files, Snippets, and each project and file when it is opened.
27. **The full app is one app for a tablet and a phone.**

## What stands in the code today

Read on 2026-11-29; each to be read again by whoever builds on it.

*Look, the document types and the looks*

- **Two catalogues.** A document type is a file of `resources/templates/` (52; `crates/core/src/templates/mod.rs`, `Template`): its parts, the kinds it offers, their keys, what it requires, what it is made into, the type it is based on, the name of a look (`layout`), a reference style, and since record 0133 a few settings laid over the look (`look`). A look is a file of `resources/formats/` (43; `crates/core/src/formats/mod.rs`, `DocumentFormat`): everything about the pages, whole, about a hundred settings. 36 of the 43 are journals, publishers and style guides, and the templates of those are made from them by `scripts/templates-from-formats.mjs`. The first line of `formats/mod.rs` reads "how a manuscript is to look".
- **How a page is resolved** (`src/lib/preview/documents.svelte.ts`, `choice`, `#laid`): the look chosen on the element or one over it (`DocumentSettings.format`), else the look the type names, else the writer's default look, else `manuscript`; over it what the type sets; over that the changes of each element from the project down (`LookChanges`, `src/lib/look/changes.ts`). The reference style: chosen on the element, else the type's, else the look's, else the default.
- **A type of the writer's own is two files** (`src/lib/look/to-type.ts`, `saveToType`): a template, and a look that is a whole copy of every setting as it was when saved.
- **What a new document is**: the plain document, in the look `manuscript` (Times New Roman 12 point, double spacing) with Chicago's notes and bibliography, unless *Settings › New documents* says otherwise (`defaultTemplate`, `defaultFormat`, `defaultStyle`). The look `reading` (*For reading*: Libertinus Serif 11.5, spacing 1.25, justified, "Not for submission") is the other general one.
- **Look** (`src/lib/look/LookPanel.svelte`, 2291 lines, the largest file of the interface; `rows.svelte.ts` for its rows, with `when` for a row shown conditionally): ten parts, all shown for every document: page, type, paragraphs, headings, line numbers, notes and citations, figures and tables, front page, parts, document type. The row of the reference style among the first rows is shown only where the document cites. Chips on the pages lead into the parts (record 0056).
- **How a piece of text looks is said in several records of their own**: a level of heading (`HeadingLevel`: size, bold, italic, alignment, letters, space, where it begins, numbering), a kind of paragraph or of words (`formats/kinds.rs`, `Look`: the fullest), the title (`TitleBlock`), captions (`Figures`, `Tables`), notes (`Notes`), a part (`templates/kinds.rs`, `PartLook`), and what is set by hand in rich text (`src/lib/byhand/hand.ts`). One font for the document (`Font`): no heading, title or caption has a font or a colour of its own.
- **Every type has requirements** (`Requirements`: words, words of the abstract, keywords, anonymous), shown under *Parts* in Look, and a checklist in *Document properties* (`src/lib/document/checklist.ts`).
- **Tables are numbered unless each is told otherwise**: `tabular` in `src/lib/editor/schema.ts` has `numbered` true by default, and `Tables` has no setting for it. Pictures have `figures.numbered` and a choice of three on each (record 0133).
- `.claude/briefs/common.md` still calls Glaukopis "a desktop application for scholarly work" and Typst an installed program.

*The pages*

- **The preview and the PDF go through Pandoc** (`crates/core/src/export/mod.rs`, `preview_ready`, `preview_made`, `arguments`): the core writes the document as Pandoc's JSON (`document/pandoc.rs`, from its own `Document`, `Block`, `Inline`, `Section`), Pandoc writes it as Typst with the citations done by its citeproc and the filters of `resources/pandoc/`, the core puts the opening before it (`formats/typst.rs`), and Typst, compiled in, sets it (`export/typeset.rs`) in a child that keeps the document (`export/served.rs`), or in the core's own process where no child can be started. Pandoc also reads the documents brought in (`import/document/`).
- **What stands side by side**: the columns of a page (`Page`: 1 to 4, equal, with a gap; a column break is the block `pagebreak` with `what: 'column'`); two texts side by side (`parallel`, two sides of paragraphs); a row of figures, tables and equations (`row`); a figure with the text flowing round it (`flow`); the header and the footer, each of three places that hold lists of items (`RunningHead`, `Item`).
- **An element's own changes to the page hold for its stretch** and begin a new page (record 0059); Look says *These changes hold for*.
- **A level of heading begins in the text, on a new page or on a right-hand page**, and the page is begun with the heading, so an element without a name begins none (`document/pandoc.rs`).
- **The remarks of typesetting are words** (`Preview.warnings`); where each element begins on the pages is known (`Preview.places`).
- `docs/plans/a-presentation-with-the-looks-there-are.md` holds what was decided of the presentation, and proposals that this plan takes the place of (stage 16).

*Elements and Snippets*

- **An element** is a map in the project's document under `nodes` (`src/lib/project/model/changing/elements.ts`): its parent and order, its place on the diagram relative to its parent (`pos`), folded, left out, kind, status, time, what it says as a document, and two texts, `title` and `body`. The project (`model/project.svelte.ts`) is one class over one document; more than a hundred files of the interface take a `Project`. A copy within a project remembers its original (`origin`).
- **Snippets** is one document outside all projects, kept on disk as a project's is (`crates/core/src/notebook.rs`), with a model of its own (`src/lib/notebook/model/notebook.svelte.ts`): snippets under `notes` (each a map with a `body` as an element has, its sources, what is known of it, tags, box, place on the surface), stacks under `stacks` (`model/stacks.ts`, with three rules of reading), boxes, sources, links, starting texts. The texts are the same texts, written in the same editor through a holder (`src/lib/editor/holder.ts`, record 0100).
- **Into a map** (`src/lib/notebook/into-map.ts`): a stack is poured into one run of text; where one snippet ended, the names of the snippets in it and what is known of each are not kept. Elements are carried between projects in a form of their own (`project/model/portable.ts`).
- **The surface** (`src/lib/notebook/surface/`): the cards of a box where they were put, a stack as a column (`StackColumn.svelte`, laid out by `columns.ts`: its head, its snippets, then the stacks in it set in; more than 24 folded), what is not yet placed in a strip at the edge. It shares the view that pans and zooms with the diagram (`src/lib/ui/pan-zoom.svelte.ts`).
- **What arrives**: an inbox on disk (`crates/core/src/notebook/inbox.rs`: a thing written whole into `notebook/inbox/<id>/` with its files), written by the helper Firefox starts, by the window of a snippet, and on a phone by the door; the page takes each in (`src/lib/notebook/inbox.ts`, `taking.ts`, `collecting.ts`). On a phone with no page running the core writes snippets straight into the document (`notebook/keeping.rs`).
- **Sharing and export**: the pictures of a shared project go to the others as they are (`src/lib/project/shared-pictures.ts`), and a project file holds them as they are (`crates/core/src/projectfile.rs`). What a picture says of itself is taken out only for an anonymized document (`export/mod.rs`) and by *Without its details* (`library/figures/details.rs`, `without_details`). A project's document is made with Yjs's collection of what is deleted on; the full history is a document of its own on the computer (`src/lib/history/engine.ts`).

*Synchronization and Android*

- **A home** (record 0120): `Takes` is `Everything` or `Notes` (`crates/core/src/sync/kept.rs`). The home document is a small Yjs document of maps of strings (`sync/home.rs`), with `HOME_FORM`; a version that does not know the form of a home leaves it alone. The files follow their records in the library's document, and a computer takes off the server a file no record names (`sync/files.rs`); `remote.rs` sends and fetches a file by its hash.
- **The app** (records 0121 to 0124): `src-phone` is a package over the shell's sources, built for Android alone, application id `org.glaukopis.app`, named *Glaukopis*, 22 MB; its role is `src-tauri/src/phone.rs`, its page `src/lib/phone/` (about ten thousand lines), its Android part `StartActivity`, `Sharing.kt`, `Door.kt`, `Round.kt`. It holds the document of Snippets and shows it.
- **Reading text**: Tesseract is a program run in a child (`crates/core/src/ocr/child.rs`), which gives back its TSV; where no program is set for the child the same work is done in the core's own process. PDFs are drawn by hayro, a library in Rust.
- **oikonomos** (read on 2026-11-29, nothing touched): Tesseract comes as the library Tesseract4Android (4.8.0, from JitPack, the group `com.github.adaptech-cz.Tesseract4Android`), used in the app's own process through `TessBaseAPI` behind a lock, since the engine is dear to start and bears no use by two at once; the language models are plain files in a folder `tessdata` under the app's own files, two of them in the app and the others fetched on first use and checked against a pinned SHA-256.
- **Mouse and finger**, counted on 2026-11-29 of 248 Svelte files: 22 files listen to the mouse alone, 18 open a menu by the right button, 27 act on a double click, 7 use the browser's own dragging, 99 have a style for a pointer over them. The view that pans and zooms knows the wheel and dragging, and no zoom by two fingers.

## The design, part by part

### Look that shows what a document has

- **A part of Look is shown where the document has what it sets**: line numbers where lines are numbered; notes where there are notes; the bibliography where an element of that kind stands; the reference style where the document cites (as today); figures where there are pictures, tables where there are tables, equations where there are equations; the front page where a title page stands; the requirements where the type sets any or the document has changed one; the warning about long quotations where the type has it on. Page, type, paragraphs and headings are always there, and *Parts*, which is how parts are added. What the document has is read from what the project already knows of each element (`uses`, `set`, `notes`, `cited`, the parts standing: `src/lib/document/stands.ts`) in one small function that is tested by itself.
- ***Show everything***, at the foot of Look, shows every part, so that a look is set up before the thing is there; it is on while a document type is edited. The field at the top finds a setting whether its part is shown or not, and shows it.
- **A plain page for a new document.** The look *For reading* becomes the plain look: its name and its description (which says "Not for submission") are written anew, and it is what `defaultFormat` is where the settings say nothing. *Manuscript* stays among the looks, for who sends one.
- **Tables as pictures** (record 0133, its sixth point): `tables.numbered` in the look, off where nothing says otherwise, on in the 36 looks of journals, publishers and style guides and in a thesis; a table's own number a choice of three, *As the document says*, *Numbered*, *Not numbered*; where a table has no number it has no label, words that point to it say its caption, and it is not in the list of tables. Equations are numbered one by one already.
- `.claude/briefs/common.md` is brought up to date.

### What an element remembers

- **Two things on every element**, as a snippet has them today (`src/lib/notebook/model/types.ts`, `Source`, `About`): its **sources**, in order (a page of the web with its address, title and when it was read; a file and a place in it; a reference and a place in it; words of the writer's), kept in a map `sources` of the document and named by the element; and **what is known of it** (the way it came, when, the device, the writer's name, of a photograph its camera and size). The types move to a place both trees use.
- **A new sort of source: an element**, the project and the element a copy was made from, with their names as they were and when. It is written whenever elements are carried from one tree to another (`portable.ts`), and the copy keeps the sources its original had.
- **Written where it stands, an element says little**: nothing is made up for it. What the history knows of who wrote is the history's.
- **Joined, an element keeps the sources of all it was made of**; divided, both halves keep them.
- **Shown** as *From* and *About* are shown for a snippet (`SnippetFacts.svelte`, `whence.svelte.ts`), from the menu of an element, in the diagram, the text and the surface. Never printed.
- **In the Org copy** as the notebook's copy writes them today (`crates/core/src/notebook/readable.rs`).

### The surface

- **A fourth view of the element in view**, beside the diagram, the text and the timeline, in the bar of a side and by a key; the path says where one is, and an element is entered as in the other views.
- **What it shows**: each element directly under the one in view. One with nothing under it is a **card**: its name, and the beginning of its text or its picture. One with elements under it is a **column**: its head with its name and how many it holds, then what is under it in the order of the tree, cards, and columns set in. Folded where long, and opened alone, as a stack is today.
- **Where a card lies is the surface's**: kept with the element whose surface it is, by the ids of what lies on it, apart from the element's place on the diagram. What has not been placed stands in a row in the order of the tree: a chapter of five sections opens as five columns side by side.
- **What moving does**, each a change of the tree itself, in the one undo: within a column the order; to another column, under that element; out onto the open surface, directly under the element in view; a column by its head, the whole branch. Ctrl+G makes a new element over what is selected, Ctrl+Shift+G takes one apart, as stacks are made and taken apart today. Where a card lies on the open surface changes no order (as on the diagram, record 0083); the order changes in a column, in the row of what is not yet placed, and by Alt with the arrows.
- **Drawn as the surface of Snippets is drawn**: the code of `src/lib/notebook/surface/` is made to draw elements and moves to a place of its own; cards are measured together after they are drawn (`project/diagram/measuring.ts`), and a long column is its head alone.
- **Associations** are drawn from card to card, as the links of Snippets are.

### Snippets on elements

- **One tree of elements that belongs to no project**, in a document of the shape of a project's, opened by the project's own code and never in the list of projects. Its top is Snippets itself. **A box** is an element directly under the top, and the box that receives is one of them; **a stack** is an element with elements under it; **a snippet** is an element with none: a text snippet an element with its text, an image snippet an element whose text is its picture. A name is given as today, the time where the writer gives none (`model/names.ts`).
- **What arrives is made elements**: the things of the inbox (`inbox.ts`, `taking.ts`, `collecting.ts`), a file dropped, the pages of a PDF, each with its sources and what is known of it, in the box that receives, not looked at. Several things of one arrival are an element with elements under it.
- **Tags and *looked at*** are facts of an element. They are shown and filtered where Snippets is shown; in a project they are shown on a card.
- **The page of Snippets** is the surface and the list on that tree, with the column of boxes and tags, the filters, and a text written where it is shown, as today. What it finds by (what an element holds, when, where from, looked at) is read from elements. The filter *used* goes (proposal 9).
- **The files** of what lies in Snippets stay held by Snippets in the library's store and out of its lists (`crates/core/src/library/notebook.rs`), and become files of the library when an element goes into a project, as today.
- **What goes**: the model of the notebook with its stacks and its rules of reading, the reshaping of old notes (`model/reshape.ts`), the reading into a map (`into-map.ts`), the saying of where a snippet went, the notebook's own holder of texts, the core's writing into the document with no page running (`notebook/keeping.rs`), and the phone's pages that show snippets.
- **In the home** it is a document of its own, under a new name, so that a device of an earlier version never takes it for the notebook; the form is raised.

### Between the trees

- **Dragged within a tree an element is moved**, as today. **From Snippets into a project it is moved**: it has found its place. **From a project into another tree it is copied**, and the copy remembers the project; Ctrl does the other of the two (record 0146). Dropped in a text, a card is put there as text, as a snippet is today (`out.ts`).
- **The document pane** lists the tree of Snippets, to drag from, where it lists boxes, stacks and snippets today.
- **Where Snippets stands** (proposal 11, asked first): a row of its own at the top of the list at the left, over the projects, its page opened beside the list where a project stands (built so in stage 7: not in a side, record 0146); the switch over the library is then References and Files.

### Snippets' tools on any element

Join and Divide, *Read the text* and *Make text of it*, *Make a PDF*, *Split the pages…*, *Edit* with *Keep for all*, *Pages to Snippets…* and *Without its details* are offered on elements of any tree where they apply: on an element whose text is a picture what an image snippet has, on an element with such elements under it what a stack has. Divide and *Make the selection an element* (record 0108) are read together and made one.

### The source information when a project goes to others

- **Asked once for an export** (`projectfile.rs` and the dialog of Export): *Include where things came from*, not ticked. Where it is not, the file is written without the sources and what is known of the elements, and its pictures without what they say of themselves.
- **A standing choice for a shared project**, asked when the sharing begins, shown and changed where the sharing is set, and held for whatever enters the project afterwards. Where it does not follow, the sources and what is known of each element are taken out of the document and kept with the project on this computer (as what is written and not yet sent is, record 0094), shown to the writer as before; the pictures of the project are swapped for copies without what they say of themselves, the originals staying in the library. Changing the choice later does not take back what the others have received, and the dialog says so.
- **Held by a test of the bytes sent**: an update made after the taking out holds no address, device or name that was taken out. The undo of the taking out is cleared for the same reason.

### Glaukopis snippets

- **An app that collects and sends**, and nothing else: Share from another app, the menu over selected words, *New snippet* on the icon, the camera that counts, a text written with *Done*, a picture or a file. The Android part of the present app is this already.
- **It holds no document of Snippets.** A thing collected is written into the inbox on the phone as today, and sent to **the inbox of the home**: its files by their hashes, and its `item.json` as a value of a new map `inbox` of the home document, which the phone holds as every device does. A computer of the home, at its round, fetches the files of each entry, writes the thing into its own inbox on disk, where the page takes it in as it takes what the plugin hands over, and takes the entry away. An entry names its files, and a file an entry names is not taken off the server. The form of the home document is raised, so that a computer of an earlier version leaves the home alone. A thing taken in on two computers at once is made the same element twice, by ids made from the thing's.
- ***Keep what was collected on this phone***, a setting: on, the things collected are listed with a mark on those not yet sent, and deleted by hand; off, a thing leaves the phone when it is sent. On at first.
- **What a device takes** gains *nothing*, which is what this app joins its home as; *the notes* goes with the old app. The settings of Snippets (what names begin with, the box that receives, photographs made smaller, JPEG or PNG) are read from the home as today.
- **Sent with the app closed**, by the round of WorkManager, as today.
- **Built from `src-phone`**, with the application id `org.glaukopis.snippets` and the name *Glaukopis snippets* (*Glaukopis snutter*); the id `org.glaukopis.app` is left for the full app. The same key signs both.

### One chain of document types

- **One catalogue.** A document type has its name, its group, the type it is based on, where its requirements were found, and **what it has otherwise than its base**, path by path as a document's changes are kept. The plain document says everything. What a type comes to is its base's with its own laid over, down the chain; what the core hands to everything that makes a document is the same `DocumentFormat` as today, so nothing that makes a document changes in this stage.
- **The files are made from those there are**, by a script that writes for each type the difference between what it comes to today (its look with what it sets over it) and what its base comes to. **A test written first**, against the present code, keeps what each of the 52 types comes to today; the new chain must come to the same, field for field. The looks that are no type's (the two general ones) become types.
- **The reference style is a setting** among the others (`style` among the changes); an element no longer chooses a look or a style by itself (`DocumentSettings.format`, `style`).
- ***Look as in…***, in Look's part *Document type*, takes what another type comes to into the document as its own changes, in one step of undo.
- **The plain document is the writer's to change** (proposal 16): *Edit* on it in the chooser edits the writer's own changes of it, kept with the writer's own types and following them to their other devices; every type that does not say otherwise follows; *Reset* brings it back. *Settings › New documents* has *Default document type* alone.
- **A type of the writer's own** is its base and what it has otherwise: *Save to* moves a document's changes into it, and it follows its base in everything it did not change. A project keeps a copy of the type it uses with the writer's own types it is based on, so that those it is shared with have the whole chain.
- **What Look says**: where a setting is from is the name of a type, or *Changed in this document*, or *Changed in “The book”*; *your default* and *Look taken from* are gone.

### One form for how text looks

- **The record of a kind of paragraph** (`formats/kinds.rs`, `Look`) gets a font and a colour and is what says how each of these looks: the text, each level of heading, the title and what stands with it, captions, notes, the bibliography, what stands in the header and the footer, a part. What a thing has besides (a heading's numbering and where it begins, what a figure is called) stays its own.
- **One form in Look** for it, in place of the rows each part has of its own; a row that says nothing shows what its base comes to, as a kind's rows do today.
- **Every kind of document follows what it can**: the PDF all of it; Word and Writer through their styles; LaTeX all but the font, as today; Look says what a kind of document does not follow.
- Built thing by thing, headings first, each with its tests in every kind of document.

### Look by the thing pointed at

- **At the top of Look stands what is pointed at**: a chip pressed on the pages, or where the cursor is in the text: a paragraph of a kind, a heading of a level, a picture, a table, a note, the page. Under its name the one form, with *For all of this kind in the document*, or for the element where the changes hold for one (record 0059).
- **Under it** the page, and then everything, in the parts there are, behind their chips.

### The core writes Typst

- **The document is written as Typst by the core**, from its own `Document`, in a writer beside `document/pandoc.rs`; the opening of `formats/typst.rs` stays. What Pandoc's writer, its template and the filters `notes.lua` and `inline-notes.lua` do on the way to Typst is done by the core.
- **Checked by setting the same documents both ways** while both ways are there: for the documents of the export tests and of the scripts, the pages by Pandoc and the pages by the core have the same number, the same words on each page and the same places of the elements. When they agree, Pandoc leaves the way to the pages; it stays for Word, Writer, LaTeX, the web page, the e-book and Markdown, and for documents brought in.
- **The citations** as the owner decides after stage 2 (proposal 19).
- The preview and the PDF then ask for no program, on any computer.

### Arrangements

- **An arrangement is boxes on a page**, kept as a tree of splits: a box is split across or down into parts by shares. It belongs to a document type, as everything in Look does, and a document or an element sets another.
- **A box says what it holds**: the heading (the name of the element); the next thing of what the element holds; one of what the header and the footer can hold today (the page number, the title, the author, the editor, the translator, the chapter, the date, words of one's own); a picture that is always there. And **what happens when that is too much**: it *runs on*, the box growing and the page going on to the next; it *is not shown* below the box; or it is *made smaller to fit*, down to a smallest size, and then as *not shown*. Each time something did not fit it is told where the pages are set, naming the element; the remarks of typesetting get the element they are about.
- **Text can run from a box into the next**: that is columns. Where it does not, each box takes one thing.
- **What an element holds, in order** (proposal 21): its name; the pieces of its own text, divided by the break that is a column break today, which is shown as *Next box* where the page has boxes; then each element under it, with all under that. The last box takes what is left.
- **The ordinary page** is the arrangement of one box that runs on, and a document that says nothing is set exactly as today.
- **The page settings kept from the earlier plan** (decisions 17 to 19): sizes of a page shaped as a screen, 16:9 and 4:3; *Each element on a new page*, an element beginning its page whether it has a name or not; where what a box holds stands in its height, top, middle or foot; a picture never higher than its room.
- **One's own** (decision 5): in Look's part of the page, the page drawn small. Press a box: *Split across*, *Split down*, *Join*; drag a divide; a menu for what the box holds and for what happens when it is too much; a name. It is a change of the document as any, and goes into a type by *Save to*.
- **Those that come with the plain document**: the text alone; two and three columns; a heading over one, over two side by side, over three, over six in two rows; a picture beside words; a picture over the whole page.
- **Chosen** for the document in Look, and for one element from its menu and in Look where *These changes hold for* names it.
- **In each kind of document**: the PDF follows all of it. Word and Writer set boxes as tables without lines and run on. LaTeX sets boxes side by side and runs on. The web page lays them out as a grid; the e-book and Markdown have one thing after another. Look says what is not followed.

### What was made several times

- **Columns** are arrangements whose text runs from box to box; the rows *Columns* and *Gap between columns* in Look give way to the arrangement.
- **The header and the footer** are shown and set as boxes of the page that stand on every page, with their left and right pages and their first page; each kind of document makes them by its own header and footer as today.
- **The title page** is an arrangement of an element of the kind *Title page*, its boxes holding the title, the subtitle, the contributors, the date; *Front page* leaves Look, and *Anonymize* stays as the setting that leaves the contributors out everywhere.
- **Two texts side by side and a row of figures** stay blocks of the text and are set by the same machinery (proposal 23).

### The presentation

- **A document type *Presentation***, based on the plain document: a page shaped as a screen, large type without serifs, each element on a new page, the heading at the top, and the arrangements above to choose from for a page. Pictures and tables without numbers, as in every type that is not academic.
- **From Snippets**: an element with elements under it, dragged into a project of this type, is its pages; what lies under a page fills its boxes.
- `docs/plans/a-presentation-with-the-looks-there-are.md` is closed by this stage: what it decided is kept (decisions 17 to 19), and what it proposed of columns chosen on an element, their widths and a picture as a setting of a figure is replaced by arrangements.

### By finger, and the narrow screen

- **By finger**: the pointer in place of the mouse in the files that listen to the mouse alone; a long press where the right button opens a menu; a way that is seen for everything a double click does and for everything that has only a key; nothing shown only under a pointer where there is none (the test `src/lib/phone/hover.test.ts`, widened to the whole interface); dragging by the pointer where the browser's own dragging is used; zoom by two fingers in the view that pans and zooms, which the diagram, the surface, the pages and a file shown share; the row of tools over the keyboard for a text (`src/lib/phone/ToolRow.svelte`).
- **The narrow screen**: under a width the window shows one pane at a time, the list, a side, the document pane, the pages with Look, with the way between them in the row at the top and by Back; windows over the view (the settings, *Document properties*) fill the screen. Split view and the workbench of a reading are offered where there is width.
- **A rule from here on**, written into `CLAUDE.md`: what is built works by finger and at a phone's width.

### Glaukopis for Android

- **The application itself, in its own role on Android**, as a package of its own over the shell's sources, with the application id `org.glaukopis.app` and the name *Glaukopis*: one window, and what is a computer's alone left out (more than one window, the helper of Firefox, printing, pasting through GTK).
- **It makes PDF and nothing else** (decision 14), by the core's own writer; documents written elsewhere are not brought in there.
- **No child processes**: the pages are set and a PDF is read in the app's own process, as the core already does where no child can be started, each piece of work with its stop.
- **Reading text** by Tesseract4Android, in the app's process behind a lock, as oikonomos has it; the languages are Glaukopis's own language packages, fetched as on a computer and kept in the data folder as a folder `tessdata`. The Android part hands the core what Tesseract read in the form the core reads today.
- **What it takes of its home** (proposal 26): the list of projects, the references without their files, Snippets, and a project with its pictures, or a file of the library, when it is opened there.
- **Fonts**: those that come with Typst are in the app; a font a document asks for that is not there is shown in the nearest one, as on a computer.
- **A tablet and a phone are one app**; both apps can be installed side by side.

## The order, and why

1. **What is felt at once comes first** (stage 1), and **what is not known is measured early** (stage 2), so that its answer is there long before it is needed.
2. **Elements before the page**: a presentation made of stacks needs stacks that are elements, and built the other way round, the pouring of a stack into a text would have been made finer only to be thrown away.
3. **The app that collects comes with Snippets on elements** (stages 5 and 6 are given out together): the present app stops when the document it holds changes its shape.
4. **The chain before the form, and both before arrangements**: an arrangement belongs to a type and its boxes are set by the one form.
5. **The core's own writer before arrangements**: the core must say what stands where on a page, which Pandoc's writer does not let it.
6. **The screens last, and the full app last of all** (decision 13): it is built from everything before it.

Parts two (stages 3 to 9) and three (stages 10 to 12) do not touch the same code, and can be built side by side in worktrees.

## The stages

Each ends as said at the top. *Read first* names where to begin; the detailed part of a stage is written from what is found there.

### Part one — at once

**Stage 1 — Look shows what the document has; a plain page; tables by choice.** As designed above. Read first: `src/lib/look/LookPanel.svelte` and `rows.svelte.ts`, `src/lib/document/stands.ts`, record 0133 and what it changed, `resources/formats/reading.json`, `resources/templates/README.md`. `LookPanel.svelte` is split along its parts as it is touched. Checked by: tests of the function that says what a document has; tests of tables as record 0133's of pictures, in every kind of document; `scripts/check-templates.mjs`; `e2e/look.mjs`, and a new script: a new project shows the few parts, a table put in brings its part, *Show everything* shows all. Record 0140. Told: tables made before stay as each said; a table that said nothing is no longer numbered in a document that is not academic. *Built on 2026-11-29* (record 0140): as designed, with Look's search now also finding the rows of figures and tables, and a part once shown kept while Look is on the document; `LookPanel.svelte` was not split, what decides the parts went into `look/has.ts` and `look/shown.svelte.ts` beside it.

**Stage 2 — measured: citations by Typst's engine against Pandoc's.** Nothing of the application is changed. For the reference styles that come with Glaukopis and a set of citations that covers what the texts can say (a place in a work, words before and after, several works in one, a work cited again, in the text and in notes, the two places beside punctuation of record 0030, the bibliography), the same document is set twice: by Pandoc's citeproc as today, and by Typst's own `cite` and `bibliography` with the same style files. What differs is listed by kind. Read first: `crates/core/src/export/mod.rs` (`prepare`, `arguments`), `document/bibliography.rs`, `document/pandoc.rs` where citations are written, record 0090. Ends with a record of what was measured and a question to the owner (proposal 19): Typst's engine everywhere for the PDF; or Pandoc's for the citations where Pandoc is installed and Typst's on Android. *Measured on 2026-11-29* (record 0141), by the owner's measure of the same day that the style is followed correctly: Typst's engine does not follow the styles in things every writer who cites meets, and Pandoc's does. The question put is now Pandoc's citeproc for the citations, the core's writer taking them from it, with Pandoc as WebAssembly to be measured on Android in stage 19; or Typst's engine mended upstream.

### Part two — elements everywhere

**Stage 3 — what an element remembers.** As designed. Read first: `src/lib/notebook/model/types.ts`, `whence.svelte.ts`, `SnippetFacts.svelte`, `SourceDialog.svelte`; `src/lib/project/model/types.ts`, `changing/elements.ts`, `portable.ts`; the Org form (`src/lib/org/`, `crates/core/src/readable.rs`). Checked by: tests of the model (kept, read, carried to another project with the source that says where from, joined and divided), of the Org form there and back, and a script that copies an element between two projects and reads *From*. Record. *Built on 2026-11-29* (record 0142): as designed; the window shows and does not edit, and an element of a project gets its sources by hand when Snippets is on elements (stage 5).

**Stage 4 — the surface, a view of an element.** As designed; Snippets goes on as it is, with its own surface, until stage 5. Read first: `src/lib/notebook/surface/` whole, `StackView.svelte`, `dragged.ts`; `src/lib/project/sides.svelte.ts`, `SideView.svelte`, `diagram/keys.ts`, `diagram/measuring.ts`; records 0083, 0103, 0126. Checked by: tests of the laying out and of each move as a change of the tree; `e2e/huge-shared.mjs` with the surface open, for a project of thousands of elements; a new script on a small book (opened as columns, a card moved between two chapters and found there in the outline, undone). Record. *Built on 2026-11-29* (record 0143): as designed, its key Ctrl+Shift+U; cards of a fixed width.

**Stage 5 — Snippets on elements. Asks first** (a trial of the conversion on a copy of the owner's Snippets, as was allowed once on 2026-11-24). As designed. The conversion of what is there is part of the stage: every snippet, stack and box becomes the element of its id, by a rule that gives the same on every device, the folder kept from before. Read first: `src/lib/notebook/` whole, beginning with `model/notebook.svelte.ts`, `model/stacks.ts` and `NotebookView.svelte`; `crates/core/src/notebook.rs` and `notebook/`; `library/notebook.rs`; `sync/engine.rs` where the notebook is exchanged; records 0101 to 0105, 0110, 0125 to 0131, 0135 to 0139. The scripts of Snippets (`e2e/notebook-*.mjs`, `e2e/snippets-*.mjs`, `e2e/pdf-to-stack.mjs`, `e2e/snippet-image-edit.mjs`) are kept passing, each changed only where what it reads changed. Given out together with stage 6. Record.

*The detailed part of stage 5*, written on 2026-11-29 from what was read then (`src/lib/notebook/` is some 22 000 lines; `model/notebook.svelte.ts` 1711, `NotebookView.svelte` 1243, `surface/Surface.svelte` 984, `out.ts` 833, `model/stacks.ts` 728, `inbox.ts` 658). Each step is committed, and leaves Snippets working:

1. **The tree of Snippets as a project's document.** A `Project` made of the notebook's folder, opened by the code that opens the notebook today (`open.svelte.ts`, the core's `notebook.rs`), in no list; its top is Snippets, a box an element under it, a stack an element with elements under it, a snippet one with none. What a snippet has that an element has not becomes a fact of every element, kept as the sources were in stage 3: when it was collected (`made`), its tags, whether it has been looked at (`seen`), its first reading (`first`), and of a card its width and height on the surface. An image snippet is an element whose text is one figure. The names made of the time (`model/names.ts`) name a new element where nothing else does.
2. **The conversion**, a pure function from the notebook's document to the tree's, tested by itself on every shape the notebook's tests know (`model/*.test.ts`) and, on the owner's word, on a copy of the owner's Snippets: every snippet, stack and box the element of its own id, so that two devices make the same; links, sources, what is known, tags, looked at, places on the surface (a box's surface is the surface of its element). As the reshaping of old notes does (record 0127): the folder kept as it was (`before-elements/`), the conversion made only after a round of synchronization has reached the server, and in the home the tree is a document of a new name, the form raised, so that a device of an earlier version leaves it alone.
3. **The page on the tree**: the column of boxes and tags, the list, the filters, a snippet written where it is shown, a stack opened alone, all reading elements; the surface of a box is the surface of stage 4, with what the notebook's surface has beyond it (the strip, the widths of cards, files dropped, links drawn by dragging). The filter *used* and *Went* go (proposal 9).
4. **What arrives is made elements**: the inbox, a file dropped, the pages of a PDF (`inbox.ts`, `taking.ts`, `collecting.ts`, `from-file.ts`, `pdf-pages.ts`), in the box that receives, not looked at; the core's writing with no page running (`notebook/keeping.rs`) goes with the phone's pages, which stage 6 replaces.
5. **What goes**: the notebook's model and its stacks with their rules of reading, `model/reshape.ts`, `into-map.ts`, `holder.ts` (a snippet's text held as an element's is), the notebook's surface; the document pane lists the tree (stage 7 makes the drags between the trees).

The scripts of Snippets are kept passing, each changed only where what it reads changed.

*Built on 2026-11-29* (record 0144): all five steps. Where the building differs from the steps above: the tree has a folder of its own (`snippets/`) and the notebook's folder is left as it was, the folder from before, rather than copied to `before-elements/`; the page reads the tree through `SnippetTree` (`src/lib/notebook/tree/`), which gives the records it read before, so its parts were changed only where what they read changed; the surface of a box is still the notebook's own surface, reading and changing the tree, and becomes the surface of an element in stage 8; the notebook's model, its rules of reading and `model/reshape.ts` stay while a phone uses them, and go with the phone's pages in stage 6; `into-map.ts` stays until stage 7 makes the drags between the trees; the holder of the texts of snippets stays, taking either, for a picture pasted into a snippet is made an image snippet beside it. Tried on made-up notebooks, with the real server, and by every script of Snippets; and the page tried in the application on a read-only copy of the owner's Snippets, every record as before.

**Stage 6 — Glaukopis snippets.** As designed. Read first: `src-tauri/src/phone.rs`, `door.rs`; `src-phone/` and its Android project; `src/lib/phone/`; `crates/core/src/sync/home.rs`, `files.rs`, `kept.rs`, `engine.rs`, `remote.rs`; `crates/core/src/notebook/inbox.rs`, `shared.rs`; `crates/server/tests/synchronization.rs`; `docs/plans/an-app-for-android.md` and records 0121 to 0124. Should the home document or the server not allow the inbox as designed, the stage stops and tells the owner what would be needed. Checked by: tests of the engine against the real server (a thing sent by a device that takes nothing is taken in by a computer, once; its file is not taken off the server before; two computers at once); `e2e/phone-*.mjs` made anew for the collector through `glaukopis --phone`; the emulators of `e2e/android/`. Told: the app installed today says that an update is needed; *Glaukopis snippets* is installed in its place, and the old one removed once it has made a round.

*The detailed part of stage 6*, written on 2026-11-29 from what was read then. Each step is committed and leaves the application working:

1. **The inbox of the home, in the core.** `Takes` is `Everything` (a computer) or `Nothing` (the app that collects); `Notes` goes. The home document gains the map `inbox`: the thing's id, and as its value the thing (`item.json`, a `Collected`) with each file of its folder by its place there (`image`, `image-<n>`, `files/<hash>`) and the SHA-256 of what it holds. Its form is raised to 2, by whichever device of this version meets it first. A device that takes nothing reads the home document and writes into `inbox` alone: at its round each thing of its own inbox not yet entered is written in and the document sent, then each file sent by its hash, and when all are, the thing is marked sent in its folder (`sent`), or taken away where the setting says not to keep it. A computer, after the home document, takes each entry whose files the server holds: it fetches them into a thing of its own inbox under the same id, takes the entry out, and takes the files off the server where no record of the library names them and no other entry does. An entry whose files are not all there yet waits. Nothing else is done by a device that takes nothing: no notebook, no library, no file of the library. Tried against the real server (`crates/server/tests/`): a thing sent by a device that takes nothing is taken in by a computer, once; its file is not taken off the server before; two computers at once; a computer of the earlier form stops.
2. **What a thing becomes, by ids made from its own** (`src/lib/notebook/inbox.ts`): the snippet or the stack a thing becomes is the element of the thing's id, its parts that id with their number, so that a thing taken in on two computers is the same elements twice.
3. **The phone's role holds no Snippets.** `src-tauri/src/phone.rs` takes nothing; the door (`door.rs`) writes what is shared into the inbox and asks for a round; `notebook/keeping.rs` goes. Its commands: what it collected (listed, deleted), the text written as the window of a snippet writes it (`note_window_*`), a picture or a file taken in as a thing of its own, the synchronization, the settings, the languages.
4. **The page that collects** (`src/lib/phone/`): what was collected, the newest first, with a mark on what is not yet sent and *Delete*; *New snippet* (a text, sent with *Done*), *Photograph* (the camera that counts), *Picture or file*; the settings: the home, *Keep what was collected on this phone* (on at first), photographs made smaller, the language. The pages that showed the notebook go, and the scripts `e2e/phone-*.mjs` are made anew.
5. **The app is *Glaukopis snippets*** (*Glaukopis snutter*), application id `org.glaukopis.snippets`, built from `src-phone`, signed with the same key; tried on the emulators of `e2e/android/`.

*Built on 2026-11-29* (record 0145): all five steps. Where the building differs: a computer takes the files of a thing off the server once it has taken it in; the app is told apart by its application id alone, the code keeping its namespace; what another app shares is made smaller on the computer, what the app's own camera and picker take, on the phone. The scripts of `e2e/android/` are not yet made anew; the app was tried on the emulator by hand.

**Stage 7 — between the trees, and where Snippets stands. Asks first** (proposal 11). As designed. Read first: `src/lib/notebook/dragged.ts`, `out.ts`; `src/lib/project/drops.ts`, `model/portable.ts`; `src/lib/home/`; `src/lib/files/LibrarySwitch.svelte`; record 0128. Checked by: tests of each drag by where it comes from and goes to; `e2e/snippets-into-map.mjs` made anew. Record.

*Asked and answered on 2026-11-29*: "Let snippets stand with the projects."

*The detailed part of stage 7*, written on 2026-11-29 from what was read then. Snippets is a `Project`, so the carrying between two projects open in the view (`project/elsewhere.ts`, `carryAcross`, with its undo paired across both) carries between Snippets and a project too, once Snippets is known as a tree of no project (`markUnlisted`), so that what goes out of it says no project and what comes into it remembers the project. The steps:

1. **The carrying**: `carryAcross` split so that a portable form made ready first can be carried (`carryCarried`); `notebook/between.ts` with the rule (`movesAcross`) and the three ways: snippets into a project open in the view, at a place; snippets to a project of the list, open or not (`sendElements`); elements of a project into a box of Snippets, given the time they came. What Snippets alone holds of the files is put in the library first (`out.ts`, `heldIntoLibrary`); where that fails nothing is moved. `into-map.ts` goes.
2. **The drops**: the tree and the diagram of a project take snippets moved, Ctrl copying; a drop between two projects copies, Ctrl moving (`putDragged`, the diagram, the side's words while dragging); the list of Snippets in the document pane takes elements of the project.
3. **Where Snippets stands**: a row of its own at the top of the list at the left (`home/ProjectList.svelte`), which takes elements dropped on it, the rows of projects taking snippets and elements of another project; the route `notebook` shows the list beside the page; the switch over the library is References and Files; the router, the row at the top and the keys follow.
4. **Words, guide, record, scripts**: `e2e/snippets-into-map.mjs` made anew; `notebook`, `window-row`, `files`, `languages` changed where what they read changed.

*Built on 2026-11-29* (record 0146): all four steps. Where the building differs from the design above: Ctrl does the other of the rule both ways, since Shift places an element alone on the diagram; Snippets is not opened in a side beside a project, for its page needs the width of the window and the list at the left, beside both, is where they meet.

**Stage 8 — Snippets' tools on any element.** As designed; and the surface of a box becomes the surface of an element (record 0143), with what the notebook's surface has beyond it (the strip, the widths and heights of cards, files dropped, links drawn by dragging) offered on any element, and `src/lib/notebook/surface/` goes (stage 5 left it reading the tree). Read first: `src/lib/notebook/book.svelte.ts`, `split-pages*.ts`, `edit-image.svelte.ts`, `edit-all.svelte.ts`, `pdf-pages*.ts`, `selected-menu.ts`; records 0108, 0130, 0135 to 0139. Checked by the scripts of each tool, run on an element of a project. Record.

*The detailed part of stage 8*, written on 2026-11-29 from what was read then. The tools read Snippets' records (`SnippetRecord`, `StackRecord`) and write through `SnippetTree`; but the tree is a project's document, and what they need of it is what any project has, but for one thing: what Snippets knows of the files its snippets hold (the map `files`: name, where it came from, what it was made from, the words read in it). That is made the project's, as the sources were in stage 3, and the tools then take a project and elements. An element *is a picture* where its text is one figure of a picture and nothing else but empty paragraphs; *what is under* a group of elements is read in the order of the tree, each element before what is under it (record 0126's order, a stack's snippets before the stacks in it, goes: the one surface shows the order of the tree). Each step is committed and leaves the application working:

1. **What a project knows of its files, and the elements the tools make.** The map `files` of the document is the project's (`changing/files.ts`: `holdFile`, `setFileText`, `setFileSource`, `fileOf`); Snippets reads it through its project as before. The project makes an element whose text is a picture, or words, after an element or under one (`changing/things.ts`), sets the picture of an element (`setPicture`), and lays elements made in one change under another; `SnippetTree` calls these, adding only what is Snippets' own (the box, the name of the time, the place on its surface). In a project that is not Snippets a file the tools make is put among the library's files, as one dragged out of Snippets is (`heldIntoLibrary`).
2. **The tools on any element.** `book.svelte.ts`, `reading.svelte.ts`, `edit-image.svelte.ts`, `edit-all.svelte.ts`, `split-pages*.ts`, `splitting.ts` take a project and elements, and move with the dialogs and the view of splitting to `src/lib/pictures/` (their words keep their names). *Read the text* and *Make text of it* where pictures are, at any depth; *Make a PDF* on an element with elements under it; *Split the pages…* where pictures of pixels are, its view in the place of the page or of the project's view while it goes on, the new group after the element it was made from (in Snippets beside it on the surface, as before); *Edit* on a picture, back to where it was asked for, and *Keep for all* for the pictures under the element it stands under; *Without its details* on a picture; *Pages to Snippets…* on an element whose text holds a PDF. One function gives these entries (`pictures/items.ts`), put in the element's menu in the diagram, the text and the surface, and in Snippets' menu of what is selected.
3. **Join, and Divide made one with Alt+Enter.** **Join** (Ctrl+J), on two or more elements with nothing under them, in any tree: the first keeps its name, or takes the first name of the others where it has none; the texts of the others follow its own in their order; the name of each other, unless it is the name of the time it was collected (what Snippets gives a snippet with none), stands as a paragraph before its text, so that no heading of a project is lost; sources, tags and associations as Snippets joins them. **Divide** goes: Alt+Enter, *Make the paragraph an element* or *Make the selection an element* (record 0108), is offered in a snippet's text as in the text of a project, with the same cut; where a tree names its elements by their time (Snippets), the paragraph or the selection is the first paragraph of the new element's text and the element is named by its time, else it is the name. Lifting what is selected out of the middle goes with Divide.
4. **One surface.** `src/lib/surface/SurfaceView.svelte` is the surface of Snippets' boxes too (`NotebookView` shows it for the box in view) and has what the notebook's surface had: cards made wider and higher by hand (the element's `card`, its right edge, its lower edge, the corner, two presses for the usual; a column by its right edge), links drawn from the handle of a card, a band with Shift, the arrows, Ctrl+A, Delete, files dropped (made elements where they are let go, as Snippets makes them, in a project with their files among the library's), *New element here* on the ground; what is chosen given to whoever shows it (Snippets' selection of the page), the menu and Enter theirs (a project enters, Snippets opens the snippet beside or the stack alone). Ctrl+G gathers what is chosen in the order the surface is read (placed cards from the top down and from the left, then the row), on any surface. The card shows what a snippet's card showed: its name, its text as the pieces are drawn or its picture, cut with a fade at its height. **The strip goes, and the row of what is not placed stays**, laid in lines that wrap (no line wider than about eight cards), so that a box of hundreds is a block and a chapter of five sections still opens as five columns side by side. One width of card, 280. `src/lib/notebook/surface/` goes, with the tests read again into those of the one surface.
5. **Words, guide, record 0147, scripts**: `surface`, `notebook-surface`, `notebook-stacks`, `notebook-stack-long`, `notebook-boxes`, `snippets-book`, `split-pages`, `snippet-image-edit`, `edit-all`, `straighten`, `split-image`, `pdf-to-stack` run again where what they read changed, and a new `e2e/element-tools.mjs` tries the tools on elements of a project (a picture read and made text, a group made a PDF, two elements joined, Alt+Enter in a snippet).

*Built on 2026-11-29* (record 0147): all five steps. Where the building differs from the steps above: Snippets' own making of snippets and stacks (`#make`) stays and the tools make elements through the project; *Keep for all* is for the group the picture stands in, which is no box of Snippets; a column counts all it holds at every depth; the empty row takes what is dragged a little lower than a row would begin, so that a card moved down is not taken off; a project's messages say elements where Snippets' say snippets; Alt+Enter in a snippet is caught before the text's own keys, as the project's text catches it; *Pages to Snippets…* on a project's element puts the stack in Snippets. A project's Find does not yet look in the words read in its pictures.

**Stage 9 — the source information when a project goes to others.** As designed. Read first: `src/lib/sharing/`, `crates/core/src/sharing.rs`, `src/lib/project/shared-pictures.ts`, `crates/core/src/projectfile.rs`, `library/figures/details.rs`, `src/lib/project/drafts.svelte.ts` (how something is kept with a project on this computer); records 0006, 0036, 0094, 0131. Checked by: the test of the bytes sent; tests of a project file written both ways; `e2e/sharing.mjs` with a second application that must not see the sources. Record.

*The detailed part of stage 9*, written on 2026-11-30 from what was read then. What goes to the others of a shared project is the document in the page's memory, sent by the protocol of Yjs (`sharing/connection.svelte.ts`): publishing only makes the room. Yjs keeps the content of what was deleted for as long as the undo may bring it back (`keep`), and collects it after. A change whose update is sent is the transaction's: what a transaction wrote and took out again before it ends goes as nothing. So what does not follow must never be written into the document of a project it does not follow, and what was there must be taken out with the undo cleared and what was deleted collected. *Where things came from* is: the sources (`sources` of the document, and of each element its list), what is known of an element (`about`) and when it was collected (`made`), and of each file held its source, when it was taken and what it was made from (`files`); the pictures, by what they say of themselves. Each step is committed and leaves the application working:

1. **What stays on this computer, in the model.** The document says, in `meta`, that where things came from stays with each writer (`whence: 'here'`), a choice of the project that every copy follows. What stays is a record of the project on this computer (`project/model/whence.ts`, `Kept`), in the shape the document has it, kept by the core in `projects/<id>/kept.json` (`project_kept`, `project_save_kept`), loaded with the project and saved a moment after it changes. The project reads the two together, so that everything that shows or carries sources (the window *Where it came from…*, the Org copy, Copy and Move to another project) is as before. In a project whose choice is *here*, every change of one's own (`Project.transact`) moves what it wrote of where things came from into the record before the transaction ends. `takeOut()` moves all of it from the document into the record, by an origin that is not undone, clears the undo and collects what was deleted; `putBack()` does the other. Tested by the bytes: a project with sources and what is known, taken out, synced with a socket that records what is sent, then an element carried in from another project with its sources: no address, device or name in any of it.
2. **Sharing.** *Share* has *Include where things came from*, not ticked; unticked, the project is taken out before the room is made. While it is shared the owner can change it, and the others see it: turned on, what this computer kept goes into the project; turned off, it is taken out (*What the others have received is not taken back*). When the sharing ends, what was kept goes back into the project. The pictures: in a project whose choice is *here*, before the pictures are sent each picture this computer holds is given a copy without what it says of itself, kept beside it in the library as *Without its details* keeps one, and the copy takes its place in every figure (`pictures/plain.ts`), by an origin that is not undone; and the core sends no picture that says something of itself (`files_sync` with `plain`).
3. **Export.** *Export as a file* and *Export as Org* ask once, with *Include where things came from* not ticked, where the project has anything of it or a picture. The project read from disk is made of the document and the record put back, or the document taken out and its pictures given their copies without details; that is what is written.
4. **Words, guide, record 0148, scripts.** `e2e/sharing.mjs`: a project with a source, what is known and a photograph shared unticked; the second application sees the element and the picture and no *Where it came from…*, and the picture it fetched says nothing of itself; the first still sees its sources. A test that a project file written with the document taken out holds no source, and one written with it holds what this computer kept.

*Built on 2026-11-30* (record 0148): all four steps. Where the building differs from the steps above: the test of a project file is the interface's (`home/project-file.test.ts`), since the core does not read the document; only the owner changes the choice while the project is shared, and turned on it puts in what the owner's computer kept, each other writer's staying on theirs; the undo does not keep what a change held back, so sources given where they stay here are no step of their own; when the sharing ends what was kept goes back into the project; what is kept is on this computer, not the writer's others. Two faults of ending a sharing were mended on the way (the owner told that another had taken the project off the server; the panel reading what it showed after closing it).

### Part three — what a document is made from

**Stage 10 — one chain of document types. Asks first** (proposals 15 and 16). As designed. Read first: `crates/core/src/templates/`, `crates/core/src/formats/mod.rs`, `shelf.rs`; `src/lib/preview/documents.svelte.ts`; `src/lib/look/to-type.ts`, `changes.ts`, `TypeSection.svelte`, `LookHead.svelte`; `src/lib/document/DocumentType.svelte`, `templates.ts`, `composition.ts`; the scripts `templates-from-formats.mjs` and `check-templates.mjs`; `crates/core/src/sync/shelves.rs`; records 0038, 0042, 0054, 0117 to 0119, 0133. The test of what each type comes to is written and committed before anything else is changed. Checked by that test; the tests of Look and of the types; `e2e/look.mjs` and the scripts of document types. Record, which says what of 0038, 0042 and 0119 it changes.

*Asked on 2026-11-30* (the brief's section of that day): proposals 15 and 16 as proposed; **nothing is converted** ("Start fresh"): the writer's own types and looks, and the looks and styles documents chose by themselves, are let go.

*The detailed part*, written on 2026-11-30 from the code:

1. **The test first** (`crates/core/src/templates/chain.rs`, a test module of its own): for each of the 52 types that come with the application, and for the look `manuscript`, what it comes to today, worked out as `src/lib/preview/documents.svelte.ts` does it: the look the type names, else `reading` (the usual look of a fresh installation, `defaultSettings.defaultFormat`), with what the type sets in `look` laid over it; the reference style the type names, else the look's, else `chicago-notes-bibliography`. Kept as `crates/core/src/templates/come-to.json`: for each type, what it comes to otherwise than `DocumentFormat::default()`, so that the file stays small and a difference is named by its path. Written once by the test with `GLAUKOPIS_WRITE_COME_TO=1`, then committed. Laying changes over a look is done in the core by `templates::chain::laid_over`, on JSON as `laidOver` of `look/changes.ts` does it: objects path by path, a list whole, `null` under `kinds` and `parts` taking the measure away.
2. **The chain in the core.** `Template` loses `layout` and `style` (and `Output` its `layout`, which no type uses); its `look` says what it has otherwise than its base, every path of a look, the reference style (`style`) and the line numbers among them, and is not filled in from the base on reading. `Templates::comes_to(id)` is `DocumentFormat::default()` with the looks of the chain laid over it from the plain document down, then the writer's own changes of the plain document; a base that cannot be found is the plain document. The writer's changes of the plain document are a file `plain.json` among their own types holding only `look`; `get("plain")` gives the plain document with them laid over its own look, and `Templates::save_plain` and `reset_plain` write and remove it. `TemplateSummary` carries what the chooser says of the pages, worked out from what the type comes to (paper, font, size, line spacing, the reference style). The commands: `templates_come_to(id)` gives what a type comes to; `templates_save_plain(look)` and `templates_reset_plain()`. Gone: `Formats`, the commands `formats_*`, `resources/formats/` and `formats/` of the data folder, `DocumentFormat`'s `kind` and `based_on`.
3. **The files made from those there are**, by a test that is run once (`GLAUKOPIS_WRITE_CHAIN=1`) and removed in the same commit: the plain document's `look` is what `reading` has otherwise than `DocumentFormat::default()`, with the style `chicago-notes-bibliography`; each other type's is what it came to in step 1 otherwise than what its base comes to by the new chain, written in the order of the chain. The look `manuscript` becomes a type of its own, *Manuscript*, based on the plain document, in the group *Other*. `scripts/templates-from-formats.mjs` and `scripts/modernise-formats.mjs` go; `check-templates.mjs` checks `look` against the shape of a look. The test of step 1 then holds the new chain to what each type came to.
4. **The interface.** `documents.choice` gives the type and the reference style of what the type comes to with the document's changes over it; `documents.formatFor` is what the type comes to with the changes laid over (`typeFormat`, from the core, or for a type the application does not have, the project's copy laid over its base, down the chain). `DocumentSettings` loses `format` and `style`; `style` is a path of the document's changes like any other (taken off `NOT_LOOK` in `look/changes.ts`), and the row of the reference style in Look writes it. *Look taken from* in Look's part *Document type* becomes ***Look as in…***: a list of the types, of which the one chosen makes the document's changes on the element whatever that type comes to otherwise than the document's own type with the changes over it, in one step of undo. A type of the writer's own is saved as its base and the document's changes (`saveToType`, no look file); the project keeps copies of it and of the writer's own types it is based on. *Edit* on the plain document in the chooser edits the writer's changes of it as a type of their own is edited, every change written into it; *Reset* there takes them away. *Settings › New documents* keeps *Default document type*; `defaultFormat` and `defaultStyle` leave the settings, the core's lists of settings and the copying of references, which takes the plain document's reference style.
5. **The words, the guide, the record**: Look's words where it named a look or the writer's default (`look-your-default`, `look-taken-from`, `look-from-type` where it named a look) go; *Look as in…*, *Edit* and *Reset* of the plain document are said in English and Bokmål; the guide's parts on document types, Look and the settings; record 0149, which says what of 0038, 0042 and 0119 it changes.

Told: a shared project of a type that does not set a thing shows it as each writer's plain document says, as it shows each writer's default look today.

*Built on 2026-11-30* (record 0149): as detailed, with four things chosen in the building: the chooser names a type's reference style only where it has one of its own otherwise than the plain document (and on the plain document); a journal that names its own style still brings the style row among Look's first rows; *Look as in…* acts and stands at *—* again; *Default document type* has no *none*. The interface asks the core for any type and takes the plain document where the core has none. New script `e2e/document-types.mjs`.

**Stage 11 — one form for how text looks.** As designed, thing by thing. Read first: `crates/core/src/formats/kinds.rs`, `formats/typst.rs`, `export/latex.rs`, `export/reference.rs`; the rows of each part in Look; `src/lib/byhand/hand.ts`. Checked by tests in every kind of document for each thing given the form (a heading in another font and colour than the text, in the PDF, Word and Writer), and `e2e/look.mjs`. Record.

**Stage 12 — Look by the thing pointed at.** As designed. Read first: the chips (`src/lib/preview/`, record 0056), `src/lib/look/choosing.svelte.ts`, record 0059. Checked by a script: a heading pressed on the pages, its size changed, every heading of the level follows; the same from the cursor in the text. Record.

### Part four — the page

**Stage 13 — the core writes Typst.** After the owner's answer to stage 2. As designed. Read first: `crates/core/src/document/` whole, `export/mod.rs` from `prepare` to `preview_made`, `formats/typst.rs`, `resources/pandoc/`, Pandoc's own writer and template for Typst (for what they write, not to copy them), record 0005 and 0023. Checked by setting both ways, as designed, as a test of the core that runs where Pandoc is installed; `e2e/look.mjs`, the scripts of typesetting and `e2e/huge-shared.mjs` for the time it takes. Record.

**Stage 14 — arrangements. Asks first** (proposals 22 and 24). As designed, in this order: the data and the ordinary page as one box, with nothing looking otherwise; the page settings of decisions 17 to 19; boxes in the PDF with the three ways of too much and the remark; the choosing; one's own; the other kinds of document. Read first: `crates/core/src/document/placing.rs`, `beside.rs`, `export/typeset.rs` (`places`), `formats/mod.rs` (`Page`); `docs/plans/a-presentation-with-the-looks-there-are.md`; records 0011, 0057, 0059. Checked by tests of what an element holds and which box takes it; of a page with too much in each of the three ways; of each arrangement that comes with the program in each kind of document; and a script that makes an arrangement by splitting and sets a page with it. Record.

**Stage 15 — what was made several times. Asks first.** As designed; each of its four is a step of its own, and any of them is left as it is where the building finds that it gains nothing, which is then said. Read first: `formats/mod.rs` (`RunningHead`, `TitleBlock`), `export/reference.rs` for what Word and Writer make of a header, records 0027, 0055, 0057. Record.

**Stage 16 — the presentation.** As designed. Checked by a new script, `e2e/presentation.mjs`: a project of the type, an element with elements under it dragged in from Snippets, the pages counted and their headings read, one page given another arrangement, the PDF looked at. Record; the earlier plan is marked as closed.

### Part five — every screen

**Stage 17 — by finger.** As designed. Read first: the counts above, made anew; `src/lib/ui/` (menus, drag, `pan-zoom.svelte.ts`); `src/lib/phone/hover.test.ts`; `e2e/android/`. Checked by the widened test of what is shown under a pointer; scripts that drive the application by touch in the harness; the emulator.

**Stage 18 — the narrow screen.** As designed. Read first: `src/App.svelte`, `src/lib/shell/`, `src/lib/project/ProjectView.svelte` and its panes, `src/lib/phone/places.svelte.ts`. Checked by scripts in a window of a phone's width that go through a project from the list to its text, its outline, its pages and Look, and back.

**Stage 19 — Glaukopis for Android. Asks first** (proposals 26 and 27). The last. As designed, in this order: the application's role built for Android and started on an emulator of a tablet made for it (the owner's own emulators are never touched); what it takes of its home, with its tests against the real server; the pages and the PDF; reading text; a phone; given out. Read first: `src-tauri/src/application.rs`, `starting.rs`, `lib.rs`; `src-phone/` as it is after stage 6; `crates/core/src/isolated.rs`, `ocr/child.rs`, `export/served.rs` for what a child does and what is done without one; `crates/core/src/languages.rs`; oikonomos, `app/src/main/java/app/oikonomos/ocr/` (read, never touched); `docs/plans/an-app-for-android.md`. Tesseract4Android is a new dependency of the Android build, from JitPack: named to the owner before it is added.

## What becomes of what is there

Told as the standing rule asks. The owner decides each when its stage is begun.

- **Stage 1**: nothing is lost. A table that never said whether it is numbered loses its number in a document that is not academic.
- **Stage 5**: the snippets, stacks and boxes there are would not be read in the new shape; the stage converts them, on each device the same, and keeps the folder from before. The filter *used* and the saying of where a snippet went are gone.
- **Stage 6**: the form of the home is raised: every computer of the home is updated together, and one that is not says that an update is needed and stops synchronizing. The app on the phone is replaced by another app.
- **Stage 9**: nothing is lost; a project shared before the stage is asked the question the first time it is opened shared.
- **Stage 10**: the writer's own document types and looks, and the looks and styles documents chose by themselves, are not carried into the new shape: the owner chose to start fresh (2026-11-30). What documents changed in Look stays.
- **Stage 15**: what a document has changed of the title page, the columns, the header and the footer is converted with it.
- **The server** is not changed by anything here, as far as was read; a stage that finds otherwise stops and says so.

## What may go wrong

- **The citations differ** between the two engines more than is bearable. Then Pandoc stays for the citations on computers, a document that cites is set by Typst's engine on Android with a remark, and the owner has said so beforehand (stage 2).
- **Setting both ways never agrees wholly** (stage 13): what Pandoc's writer does in small things is found one by one. The differences are listed and judged by looking at the pages, and the stage is not left with two ways to the pages.
- **A box that grows** pushes what stands under it to the next page, and an arrangement of two rows is then no longer what was drawn. *Runs on* is offered for boxes that stand in one row; the editor of an arrangement says so where it is chosen otherwise.
- **Made smaller to fit** needs the box measured; a note at the foot of a page or a figure moved to the top of one may not be in what is measured. Tried with both before it is told as done.
- **Word and Writer** follow least of an arrangement. Look goes on saying plainly what is not followed.
- **A project of thousands of elements on a surface**: every card drawn at once is too much. Long columns are their heads alone, and only what is in view is drawn; measured with `e2e/huge-shared.mjs`.
- **Two computers convert Snippets at once** (stage 5). The rule gives the same elements by the same ids; tried with two applications and a server before it is given out.
- **A thing collected is taken in twice, or its file is taken off the server before it is fetched** (stage 6): held by the tests against the real server.
- **What was taken out of a shared project is still in what is sent** (stage 9): held by the test of the bytes.
- **The chain comes to something else than today** for some type (stage 10): the test written first names it.
- **One form asks every kind of document to follow a font and a colour for each thing**: LaTeX does not follow fonts today. Said in Look, not hidden.
- **The interface by finger** is a rule for every later change; a part forgotten is found only on a phone. The widened test and the scripts by touch are what holds it.
- **Android ends an app that is not in front**: what is written is on disk at every pause, as when a window closes; typesetting a large book may be more than a phone's memory, and is then said, not crashed into.

## Left out

- Placing things freely on a page, and boxes that overlap.
- Showing a presentation in Glaukopis, a screen for the speaker, words for the speaker, a PowerPoint file.
- One element shown in two places; elements of two projects laid on one surface with the changes landing in both.
- Starting texts made kinds of elements: they stay as they are.
- On Android: Word, Writer, LaTeX, the web page and the e-book; documents brought in; printing; more than one window; the plugin's helper.
- An app for iPhone.
- A full Glaukopis in Google's shop.
- The other languages, which have their rounds.

## For the owner

Asked when each stage is begun; none stands in the way of the stages before it.

1. **Stage 1**: the plain page is looked at once it is there: the font, the spacing, the margins.
2. **Stage 2**: which engine does the citations (proposal 19).
3. **Stage 5**: may the conversion be tried on a copy of your Snippets?
4. **Stage 7**: does Snippets stand with the projects in the list, out of the library (proposal 11)?
5. **Stage 9**: one question, all or nothing, *does not follow* unless chosen (proposal 12)?
6. **Stage 10**: no look and no reference style chosen by itself, *Look as in…* in their place (proposal 15); and the plain document yours to change, in the place of the default look and style (proposal 16)? *Answered 2026-11-30: yes to both, and nothing converted.*
7. **Stage 14**: the word for a box of a page, in English and Bokmål (proposal 24); and a name printed only where a box holds the heading (proposal 22)?
8. **Stage 15**: which of the four are done.
9. **Stage 19**: what the app takes of its home (proposal 26); whether it is offered in Share beside *Glaukopis snippets*; Tesseract4Android as a dependency.

## What holds throughout

- Nothing is built beside what there is: what a new need lacks is added for every document, every element and every screen.
- Content and presentation stay apart: an arrangement, a type and a look never change what is written.
- An element is one thing wherever it lies: in a project or in Snippets, on the diagram, in the text or on a surface.
- Nothing the writer wrote is left out of a document unless they chose it, and then it is told.
- What an element remembers never goes to others unless the writer said so.
- Every stage leaves an application that works, and says what it would lose before it is built.
