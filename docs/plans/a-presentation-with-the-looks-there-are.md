# A presentation, with the document types and looks there are — the build plan

**Taken into `docs/plans/a-general-writing-program.md` on 2026-11-29, and not to be built from.** What the owner decided here is kept there (its decisions 17 to 19); what is proposed here of columns chosen on an element, their widths and a picture that fills its page as a setting of a figure gives way to arrangements of boxes (its stages 14 to 16), on the owner's word that the document types and Look are refined and a page can be an arrangement. This plan was read for what it found in the code, and is **closed**: that plan's stage 16 was built on 2026-11-30 (record 0155).

From the owner's words of 2026-11-24 (the last section of `docs/brief.md`, under *snippets and stacks*: the third use, and the answers about the presentation). It is built after `docs/plans/snippets-and-stacks.md`, when the owner asks. Nothing is built. Each stage is given its detailed part here when it is begun, after the code it touches has been read, and its record when it is built. The next free record is 0132.

**It was read again on 2026-11-25**, on the owner's asking, against what the building of Snippets chose (stages 1 to 7, records 0125 to 0131); it had been written before that building, on purpose, while what the owner wants of it was fresh. What the reading found stands in *Read again, 2026-11-25* at the end, and is worked into the parts it touches. The design holds. Three things changed: how a page gets its heading and how it does without one (*A page and its heading*), which the plan had wrong; what of a stack is a page (*From Snippets*); and three proposals more, which the owner agreed to the same day (decisions 6 to 8), with a word on what is no worry now (9 to 11). Asked then to settle the four proposals that were left, the owner said yes to them with three things more (decisions 12 to 15): the width of each column can be set, every element a page is a setting in Look that any type can have, and what a page cannot hold either runs on or is not shown, with a warning. How those three are made is proposed below and fitted to the rest (*How it sits in the application*).

## What it is

A presentation is a document like any other: a tree of elements, of a document type among the others, with a look among the others. Each element is a page, shaped as a screen, with the element's name as its heading and its text under it in large type. What stands on a page is set in one, two or three columns, chosen for that page.

Nothing of this has a status of its own. It is made of what every document type and every look already has, and the few things it lacks are added for every document.

## Decided by the owner

1. **No special kind of document.** "This should not be a document type that has a special status apart from the other document types. We should implement a way that presentations can be made within the document type and look system we have."
2. **A choice for each page of how what is on it stands**, from a short list. Not WYSIWYG: "just the ability to take the snippets and throw it together on pages that mostly would be their own elements in a map".
3. **It is made into every kind of document a type can be made into**, "with different results, as with all document types"; the PDF is expected to serve best.
4. **It is shown in any PDF reader.** Nothing is built in Glaukopis for showing it.
5. **No words for the speaker**, for now.

On 2026-11-25, when the plan had been read again ("I agree to 1, 2 and 3", which are these three):

6. **An element begins its page whether it has a name or not**, in every document: where a level begins on a new page, an element of that level without a name begins one too, and prints no heading on it. Today it begins none, and its text runs on under the page before.
7. **A stack without a name arrives in a map as an element without a name**, in every map. Today it arrives named *Stack*, which is the interface's word for a stack that has no name, and would be printed as a heading.
8. **A stack can be made of one snippet** (*Stack* offered where one snippet is selected too), for every use of stacks. Without it, a page of one picture cannot lie among the pages of a stack of stacks.
9. **A name made of the time is the writer's to mend.** "When making a presentation from snippets, the user must find a title or delete the date if no title is wanted. That should not be a problem." Nothing is built to tell such a name from another, or to take many away at once.
10. **Earlier versions are no great concern.** "We do not care so much about earlier versions." Nothing is held back or guarded for their sake in this plan.
11. **Ways to change photographs come later**, "when making books etc.": nothing here makes the file of a picture smaller or turns it for a document made; how large a picture stands on its page is another matter, and stays in the plan. "All is just testing now, anyway."

On 2026-11-25, of the four proposals that were left:

12. **The choice for a page is its number of columns, and the width of each column can be set.** "Columns: yes, but it should be possible to adjust the width of each column."
13. **Every element a page is a setting in Look**, on in the presentation's type, for any type to have. "Every element a page: Yes, as the default in the presentation document type, and it should be a setting in Look, which any document type should be able to take, as everything else."
14. **What is added for the sake of presentations is added for every document** ("as everything else"): a page shaped as a screen among the sizes; what a page holds set in the middle of its height; a picture never higher than the room of its page; a picture that fills its page; and the three of decisions 12, 13 and 15.
15. **What a page cannot hold: a setting**, asked as a question. "Could there be a general setting for overflow too? Either running on to the next page or no be shown, perhaps with a warning?" The assistant answered yes; how it is made is proposed below.

## Proposed, and not confirmed

How decisions 12, 13 and 15 are made. The assistant's, told to the owner on 2026-11-25.

1. **A width is a share**: beside *Columns* in Look, where there is more than one column, a number for each, in hundredths of the width of the text with the gaps aside; equal until one is set. It is a setting of the page as the number of columns is, the look's or an element's own.
2. **In the PDF, columns of unequal width do not flow into each other**: each holds what stands between two column breaks. In Word and Writer they flow, as theirs do. Columns of equal width stay as they are everywhere.
3. ***Each element on a new page*** is a switch in Look's part of the page. While it is on, the *Placement* of the levels of heading is not shown and not followed, since nothing is left for it to say. An element can have it for its own stretch, as any setting of the page: the plates of a book.
4. ***More than fits on the page*** stands under that switch and is shown only while it is on: *Runs on to the next page* or *Is not shown*. Where elements are not pages, running on is what pages do, and there is nothing to choose. It runs on where nothing is said, in the look of the presentation too: nothing the writer wrote is hidden unless they chose it.
5. **The warning is given whichever is chosen**, where the pages are set: among the remarks of the typesetting pane and of an export to PDF, one for each element that holds more than its page, naming it. Not in the checklist, which is made without pages.
6. ***Is not shown* is followed by the PDF alone.** Word and Writer cannot know what fits on a page before it is opened in them, and run on; Look says so, as it says what a kind of document does not follow.
7. **Nothing shrinks the type to make a page fit.**
8. **Every element is a page at every level**, while the switch is on: an element with sub-elements and no text of its own is a page with its name alone, as the opening of a part.
9. **The order of the stages** below, with *Is not shown* a stage of its own, after the rest works.

## Under discussion, 2026-11-25: what stands side by side

Not decided. Until the owner has answered, proposals 1 and 2 above (the widths of columns, and unequal columns as boxes that do not flow), *Columns* on an element's menu with the breaks put, and *The whole page* as a setting of a figure are **withdrawn**, and the parts of the design and the stages that rest on them are not to be built from. The rest of the plan stands.

The owner, of what the assistant had proposed:

- "Perhaps we must have both columns and boxes, columns must be of eaqual width, and text run into the next, while boxes can have different widths (and heights, perhaps?), and text does not run into the next."
- "And why are we saying that columns are a special thing outside Look?"
- Of the picture that fills its page: "I think it would be better that this too was something that integrates into the system we have already made, just with a helper form that makes it easy to set the right settings for it to look right."

What the assistant found then, which this plan and its reading had both missed: **the texts already have what stands side by side and does not run on.** *Two texts side by side* (`parallel` in `src/lib/editor/schema.ts`, record 0027) is a block of two sides, each a text of its own, of paragraphs alone; a **row** (record 0011) is figures, tables and equations beside each other. Both are made in every kind of document: a grid in Typst, two boxes in LaTeX, a table without lines in Word and Writer.

What the assistant answered, as its view:

1. **Two things, as the owner says, and neither is new.** Columns stay exactly as they are: a setting of the page in Look, equal, the text running from one into the next, nothing added to them and nothing of them outside Look. What stands side by side without running on is the block the texts have, made general: two to four sides, each holding paragraphs, pictures and tables, each with a width. It is seen side by side while it is written, and it works in any document, on a page of a presentation and in the middle of an article.
2. **No new word.** It is *side by side*, as the editor says today. "Box" is taken twice: the boxes of Snippets, and the rich text, which is never called a box.
3. **Heights later, if at all.** A side by side is as high as its highest side. A height of its own would be a share of the room of a page, and means something only where an element is a page; it waits until two rows of pictures on one page have proved awkward, and *More than fits on the page* tells meanwhile.
4. **A helper form, and nothing it sets is its own.** *Arrange the page* on an element, with the short list the owner asked for (one thing; two or three side by side; a picture beside words; a picture over the whole page). It only does what the writer could do by hand, and what it did is seen and changed afterwards in the text and in Look: it puts the things of the element side by side with their widths, and for a picture over the whole page sets the margins of the element's page to nought and the picture to the whole width. So a picture that fills its page is no setting of a figure, and all it needs that is new is what every document gets: a picture never higher than the room of its page.
5. **A picture cut at its edges to cover a page of another shape** is then left out: it stands whole, with the page showing beside it.
6. **The PDF of a stack of page images** (record 0130) is another thing and stays: its pages are the images themselves, with the text read laid unseen under them, which typesetting does not do.

## What stands in the code today

Read on 2026-11-24, and what Snippets touches again on 2026-11-25; each to be read again by whoever builds on it. Nearly all of a presentation is here already. Between the two readings nothing changed in Look, the types or the formats; of what makes a document only `place_files` did (record 0131).

- **A look sets the page** (`crates/core/src/formats/mod.rs`, `Page`): a named size (`a4`, `letter`, `a5`, `b5`, `legal`) or one of the writer's own width and height, the margins, **the number of columns (1 to 4) and the gap between them**.
- **A level of heading begins in the text, on a new page or on a right-hand page** (`HeadingLevel.begins`, record 0057), and has its size, weight, alignment and space.
- **An element's own changes to the look hold for its stretch of any document it stands in** (record 0059): its page, its columns, its type. Page settings begin a new page. Look says *These changes hold for* and names the element. Word and Writer follow the page settings and the columns through sections; the web page and the e-book have no pages and follow none of it.
- **The columns of a page are of equal width in every kind of document**, each made its own way: Typst by the page's `columns` (`formats/typst.rs`), LaTeX by `multicol` (`export/latex.rs`), Word by `w:cols` and Writer by `style:columns` (`export/reference.rs`). Word and Writer can give each column a width of its own; `multicol` cannot, and the columns of a page in Typst were equal alone when this was read (Typst 0.15.1 is what is built with: read again).
- **The levels of a look are a list**, and an element deeper than the last is set as the last (`Headings.levels`, `DocumentFormat::heading`). *Placement* is a row of each level in Look.
- **The pages are set in the core, by Typst as a library**, for the preview always and for the PDF: the document set is in hand, and tells where each element begins on the pages (`Preview.places`, `typeset::places`, by marks in the text) and what it remarks (`warnings`, shown among the remarks of the typesetting pane and in the dialog of an export). The checklist (`src/lib/document/checklist.ts`) is made in the interface from the document, without pages.
- **A column break is a block of every text** (`pagebreak` with `what: 'column'` in `src/lib/editor/schema.ts`; *Column break* in the editor's words).
- **A figure has a width**, in hundredths of the width of the text, an alignment, and whether the text **flows around it** where it stands at a side (`flow`).
- **A kind of element can stand on a page of its own** (`PartLook.own_page`, `new_page`, `crates/core/src/templates/kinds.rs`).
- **A document type** is a file of `resources/templates/` (what it consists of, its limits, what it is made into: PDF, Word, Writer, LaTeX, Markdown, HTML, EPUB, Typst) and **a look** a file of `resources/formats/`; the writer makes types of their own from a document (record 0119). A type lists what it brings and explains nothing (record 0117).
- **Rich text** (records 0112, 0113) sets font, size and colour by hand on a sheet, for where a page wants a line larger or in a colour.
- **Every name of an element is printed as a heading** (record 0065, the owner's word of 2026-10-24: *Print the name as a heading* was not wanted, and the switch is gone; `NodeRecord.heading` is read and acted on nowhere). An element whose name is empty prints no heading. Only a kind of element that makes a document can say that its name is not printed (`PartLook.heading`).
- **The new page of a level is begun with its heading** (`crates/core/src/document/pandoc.rs`, where a section is written: `begins.before(level)` stands in the arm that has a heading). So an element without a name begins no page, in any kind of document.
- **From Snippets** (`src/lib/notebook/into-map.ts`, record 0128), as built:
  - A snippet or a stack dropped among elements, in the tree of the text view or on the diagram, is an element; dragged from the page of Snippets or from the list in the document pane, several at once in their order. One step of undo.
  - **A stack** is an element with its name; its text is the blocks of its snippets one after another, as one run, a text as its paragraphs and an image as one figure; each stack in it is an element under it, the same way down. Where one snippet ends and the next begins is not kept, and the names of the snippets in a stack go nowhere.
  - **A snippet dropped by itself** is an element with the snippet's name, which is the time it was collected where the writer gave none (`2026-11-25 14:32:07`, after what the setting says names begin with).
  - **A stack made by hand has no name** (`model/stacks.ts`, `stack`); it is shown as *Stack*, and arrives as an element named *Stack* in the language of the interface (`stack.name || t('notebook-stack')`). A stack that was collected is named: photographs taken in one go by the time, a page of the web by its title.
  - **A figure made of an image snippet** (`imagePiece`, `model/notebook.svelte.ts`) has no caption, says that it is numbered, and has the width `widthFor` gives a picture where nothing is said: the whole width of the text for a large one, less for a small one. Nothing of *About* goes with it, a caption the plugin found neither.
  - *Stack* is offered where two or more are selected, or one stack (`canStack`, `selected-menu.ts`); the model makes a stack of one.
- **A PDF is made of a stack of images** with no project (record 0130): each image a page of the image's own size. Pictures alone, shown one to a page, are there already.
- **Every picture of an anonymized document goes into it without what it says of itself** (record 0131), by `place_files`, which is given the figures of the document (`figure_files`); the cover of an e-book, which is no figure, needed a copy of its own.
- **The setting of JPEG or PNG** (record 0129) is followed where a cut is taken into the store, and by nothing that makes a document.

So a writer can make a presentation today, by hand: a page of their own size, every level beginning a new page, larger type, and for a page two columns with a column break between. What is missing is that it is ready, and quick; and a page without a heading.

## The design

### The document type and its look

- **A document type *Presentation*** in `resources/templates/`, in the group of the others that are no article or book, and **a look** for it in `resources/formats/`: a page shaped as a screen, sixteen to nine; type large enough to be read across a room, without serifs; *Each element on a new page* on (decision 13), the heading large at the top of the page, the levels alike in size, since the pages of a stack of stacks stand at the second level or the third; no first-line indent, space between paragraphs; the page number small at the foot; figures and tables without their numbers and labels, since nothing on a screen points to "Figure 3". It suggests a title page, as other types do, and nothing else.
- **The numbers and labels are left out by the look, not by each figure**: every figure that came from a snippet says that it is numbered and has no caption. A look has no setting that says so today (`Figures` in `formats/mod.rs`); whether an empty label is enough, or a setting is added for every look, is read when stage 2 is begun.
- It is chosen, changed in Look, saved as a type of the writer's own and made into every kind of document, as any type is. Under its name stands what it brings, as under every type.

### A page and its heading

- **The heading of a page is the name of its element**, as in every document, and **a page without a heading is an element without a name**. No switch is brought back for it: the owner took *Print the name as a heading* away, and an empty name says the same.
- **Such an element begins its page all the same** (decision 6). This is the one thing a presentation cannot do without and no document can do today. It holds for every document: a level that begins on a new page begins one for each element of it. In a book, a chapter without a name then begins its page too, where today its text runs on under the chapter before; the owner has agreed to it.
- **An element with no name and no text makes no page**: an empty page is never made of one. So a stack of stacks that has no name, and holds nothing but its stacks, is only what holds the pages.
- **A name made of the time is a name.** A snippet dropped by itself is headed by its name (the owner's word: "an element with the snippet's name"), and where that is the time it was collected, the page is headed by a time until the writer writes the heading or takes it away, which is theirs to do (decision 9). The program cannot tell a name the writer gave from one it made, and does not try.
- **A stack made by hand has no name, and so its page has no heading until it is named** (decision 7). The stack is where the heading of a page is written: named in Snippets, it arrives headed; not named, it arrives without.

### Each element on a new page

- **A setting of the page, in Look**: *Each element on a new page* (decision 13). On, every element of the document begins a page, at every level, with a name or without (decision 6); one with neither name nor text makes none. Off, a level begins where its *Placement* says, as today.
- **It says in one row what the levels could say one by one**, and is the better way where the whole document is pages: it reaches the elements deeper than the levels a look describes, and a type lists it in a line under what it brings (record 0117). The *Placement* of each level stays for where some levels begin a page and others do not, as the chapters of a book; while the switch is on it is not shown.
- **Any type can have it, and any element for its own stretch** (record 0059): a part of a book in which each element is a page of its own, as its plates are. Look counts it among what a document sets otherwise than its type, and saves it to a type, as every setting (record 0119).
- **The look of the presentation has it on.** It is what makes a presentation of a document, with the size of the page and the size of the type.

### More than fits on the page

- **Under that switch, and shown only while it is on** (decision 15): *More than fits on the page*: **Runs on to the next page**, or **Is not shown**. In a document whose elements are not pages, a text that goes on to the next page is no fault and there is nothing to set.
- **Runs on** is how it is where nothing is said: the element takes the pages it needs, the later ones without a heading.
- **Is not shown**: the page of an element is one page, and what would stand below its foot is left out of the document made. For who wants every page to be one page whatever happens, and reads the warning. In the PDF by Typst the page of an element is then a box of the room of the page, cut at its foot; what that does to notes at the foot of a page and to figures a look moves to the top of a page is read when the stage is begun. By LaTeX it is read then too; where it cannot be done, it runs on and Look says so.
- **The warning**, in both: *More than fits on the page:* and the name of the element, one for each, among the remarks where the pages are set (the typesetting pane, an export to PDF), and it leads to the element. Where it runs on, it is known with nothing measured: an element that begins more than one page after the element before it ran over (`places`). Where it is not shown, it is measured as the page is set, and told the same way. A remark that names its element is new: the remarks of typesetting are words alone today, those of the checklist name elements.
- **The type is never made smaller to fit.**

### A page shaped as a screen

- Two named sizes among the sizes of a page: **Screen 16:9** and **Screen 4:3**, for every look. They are sizes of a page as A4 is; a PDF of them fills a screen in any reader.

### How what is on a page stands

- **The choice**: on an element, *Columns*: one, two or three (four is there in Look for who wants it). It is the element's own change to its page, which is there today behind Look's *These changes hold for*; the choice is brought to where the page is being made: the element's menu, and a key.
- **Where the next column begins** is said by a column break, as today.
- **Chosen for a page that holds several things, the breaks are put for the writer**: a picture or a table is a thing by itself, a run of paragraphs between them is one thing, and with two or three columns chosen a break is put between the things, as far as there are columns. What is put is ordinary column breaks, moved and removed as any. A page already with breaks keeps them. This is what a stack gives (*From Snippets*): each image a figure, the texts between them runs of paragraphs. Two text snippets one after the other are one run, and the break between them is put by hand.
- **A picture's width is of its column**: a figure from a snippet commonly says the whole width of the text, and in two columns it is to be as wide as its column and no wider, in every kind of document with columns. Tried in stage 3, and mended where it does not hold.
- **The width of each column** (decision 12): in Look, beside *Columns*, where there is more than one, a share for each column in hundredths; equal until one is set, the last taking what the others leave. The number of columns is chosen on the element; its widths are set in Look, which says that the changes hold for that element. A picture beside words is what it is for: the picture two thirds, the words one.
- **How columns of unequal width are made**: Word and Writer have them, and their text flows from one to the next. In the PDF they are boxes side by side of those widths, each holding what stands between two column breaks; nothing flows from one into the next, and what a column cannot hold goes the way of *More than fits on the page*. By LaTeX they are read when the stage is begun (`paracol`, or boxes side by side); where they cannot be made, the columns are equal and Look says so. Columns of equal width are made as today.
- **So the short list is**: one thing over the whole page; two side by side; three side by side; a picture beside words (two columns, the picture in one); four as two and two (two columns, a break in the middle). **Words flowing around a picture at a side** is there today, in the figure's own settings.
- **In the middle of its height**: a page setting of every look, whether what a page holds stands at its top or in the middle of its height. The look of the presentation has the middle. A title page has its own already.
- **A picture is never higher than the room of its page**: it is made smaller to fit, keeping its shape, in every document.

### A picture that fills its page

- A setting of a figure, for every document: **the whole page**, without margins, the page holding nothing else. A plate of a book is the same thing. The name of the element is not printed on such a page.
- **It stays a figure of the text**, so that what reaches every figure reaches it: in an anonymized document it goes in without what it says of itself (record 0131), which a picture laid behind a page by another way would miss, as the cover of an e-book would have.
- Words set over a picture are not built (see *Left out*).

### In the other kinds of document

| | PDF by Typst | PDF by LaTeX | Word, Writer | Web page, e-book, Markdown |
| --- | --- | --- | --- | --- |
| A page shaped as a screen, the middle of its height | Yes | Yes | Yes | No pages |
| Each element on a new page | Yes | Yes | Yes | No pages: a text with headings |
| Columns and their breaks | Yes | Yes | Yes, through sections | One thing after another |
| The width of each column | Yes, without flowing | Read when built | Yes, flowing | — |
| More than fits: runs on | Yes | Yes | Yes | — |
| More than fits: is not shown | Yes | Read when built | No: runs on | — |
| The warning | Yes | With the preview | With the preview | — |
| A picture no higher than its page; one that fills its page | Yes | Yes | As far as they can | The picture, as a figure |

- The preview is always set by Typst, so the warning is given there whatever the document is made into afterwards.
- Look says what a kind of document does not follow where such a change is made, as it does today.

### From Snippets

- **What is a page**: a stack, or a snippet dropped by itself. A snippet that lies in a stack is part of that stack's page, not a page.
- **A stack of stacks dropped into a project of this type is the presentation**: each stack in it a page, headed by its name where it has one, its snippets on it in order. *Columns* is then chosen for the pages that want it.
- **The stack that holds them is an element too.** With a name it is a page with its name alone, the opening of the presentation or of a part of it; with snippets of its own, those stand on that page; with neither it makes no page. Or the stacks in it are selected and dragged without it.
- **A page of one picture** is a stack of one (decision 8), or the image snippet dropped into the tree by itself, between two pages, from the list in the document pane.
- **Two changes of Snippets, and both hold for every map**: a stack without a name arrives without one (decision 7; one line of `into-map.ts`, and an addendum to record 0128), and a stack can be made of one snippet (decision 8). Nothing of Snippets is made for presentations in particular.
- **Pictures alone, one to a page**, are made a PDF of a stack already (record 0130), each page the size of its picture. That is not replaced and not changed.

## How it sits in the application

- **Look is the one place.** Every new thing is a setting of a look and stands in Look's part of the page: two sizes, the middle of the height, *Each element on a new page* with *More than fits on the page* under it, the widths beside *Columns*. Each is counted among what a document sets otherwise than its type, saved to a type and reset, and can be set for one element's stretch, as all of Look is. `look/LookPanel.svelte` is the largest file there is: the part of the page is split out of it before it grows.
- **Two things stand outside Look**, both where the page is being made: *Columns* on an element (its menu and a key), which writes the same setting Look shows; and *The whole page* on a figure, among the figure's own.
- **A document type and a look, as the others.** *Presentation* is chosen in the chooser, lists what it brings, is made a type of the writer's own, and follows the writer to their other computers, as every type does. Nothing in the tree, the diagram or the text knows that a document is a presentation.
- **Written as any text**: the outline is the tree, a page is an element, and the typesetting pane keeps the text and its pages side by side, which is how one sees a page while writing it. Working together, comments, reviewing changes and the history are a project's and need nothing.
- **Told where the pages are known.** What does not fit is a remark of typesetting; the checklist stays what it is.
- **Snippets**: two small changes, for every map (decisions 7 and 8). **The phone**: nothing.
- **The words**: about a dozen messages, in `format.ftl` and the menus, in English and Bokmål; the other languages in their round.
- **Where it strains.** The PDF gets a second way of making columns (boxes, for unequal widths) beside the page's own, and with *Is not shown* a second way of making a page (a box cut at its foot): two paths each to keep right, and the reason both are stages of their own with tests of their own. Word and Writer follow least of what is new, the web page and the e-book none of it, and Look must go on saying so plainly.

## The stages

Each ends with the checks of `CLAUDE.md`, the guide, the words in English and Bokmål, and a record.

1. **The page: shaped as a screen, the middle of its height, each element on a new page, and what ran over told.** The two sizes; the page setting; the switch, with an element without a name beginning its page, and one with no name and no text making none, where the switch is on and where a level's *Placement* begins a page; the remark for each element that holds more than its page; in every kind of document that has pages. Checked by tests of the look as Typst, LaTeX, Word and Writer are given it, tests of a document with elements without names (the pages counted, none empty), a test of the remark, and the scripts of Look.
2. **The document type and its look.** The two files, their names in the words, what stands under the type; figures without numbers and labels by the look. Checked by the tests that hold every type and look to be whole, and a new script: a project of the type, three elements of which one without a name and one with a figure that says it is numbered, the PDF of three pages of the size, looked at.
3. **Columns chosen on an element, with the breaks put, and their widths.** Checked by tests of what is a thing on a page and where the breaks go, and of columns of unequal width as each kind of document is given them; the new script grown: a page of a picture and words in two columns, the picture two thirds, one of three pictures in three, in the PDF and in Word.
4. **A picture no higher than its page, and a picture that fills its page.** Checked by tests in the core for each kind of document with pages, and the script.
5. ***Is not shown.*** The second choice of *More than fits on the page*, in the PDF. Checked by tests of a page with too much on it (one page, the remark given), with a note at the foot and a figure the look moves, and the script.
6. **From a stack.** The two changes of Snippets (a stack without a name arrives without one; a stack of one), each with its test and its words, and the addendum to record 0128. Then tried, as `e2e/snippets-into-map.mjs` drops a stack: a stack of stacks into a project of the type, of which one stack named, one not, one of a single photograph and one of a picture and a text; the pages counted, their headings read, the PDF looked at.

## What may go wrong

- **Columns are filled one after another**, not evened out: without a break everything stands in the first. That is why the breaks are put when columns are chosen, and why it is tried with the things a page commonly holds.
- **A page setting begins a new page** (record 0059). In a presentation every element begins one anyway; in another document, choosing columns for an element in the middle of a page moves it to a new page, and Look says so, as today.
- **Columns made two ways in the PDF.** Equal ones flow and unequal ones do not, and a writer who makes two columns a little unequal finds the text no longer running from the first into the second. It is said in the guide; and the breaks are put when columns are chosen, so that a page seldom depends on flowing.
- **A page cut at its foot** may cut a note, or a figure a look moves to the foot of a page, and hides what the writer wrote. It is never how it is unless chosen, and it is always told.
- **Word and Writer** set columns through sections, and a section for every page of a long presentation is many: tried with a presentation of a hundred pages.
- **A page headed by a time.** A snippet dropped by itself brings its name, and most names are times. It is plain to see, and the writer writes a title or deletes the time, in the tree, one page at a time (decision 9); the guide says that the name is the heading.
- **A chapter without a name begins a page** where it did not (decision 6). Few documents have one; the guide says it.
- **Photographs are large.** They go into a document as they are: forty photographs of a phone are a PDF of a hundred megabytes or more. The phone's own setting makes them smaller where they are taken (record 0129); nothing makes a picture smaller for a document made, only for the preview. Left for later (decision 11).
- **A photograph says in its file which way it was held**, and it has not been tried that every kind of document turns it so. Stage 4 measures the room of a page against the picture as it is turned, and tries a photograph held upright in each kind of document with pages; what a kind of document does not turn is said in the record and left for later (decision 11).
- **A setting that an earlier version does not know.** A figure that fills its page is a new thing said of a block of a text, and an earlier version's editor would take it out of a document it writes in (record 0111). The form is not raised for it and nothing is guarded (decision 10); the record of stage 4 says so.

## Left out

- **Showing it in Glaukopis**, and a screen for the speaker.
- **Words for the speaker.**
- **A PowerPoint file.** It is no kind of document Glaukopis makes; were it added, it would be added for every type.
- **Placing things freely by hand.**
- **Dragging the divide between two columns on the page**: the widths are numbers in Look.
- **Making the type smaller so that a page fits.**
- **Words set over a picture**, movement between pages, and things that appear one by one.
- **Saying in the checklist which pages run over**: it is said where the pages are set, among the remarks of typesetting.
- **Ways to change photographs for a document made** (smaller, turned, cut): later, with those for making books (decision 11).
- **Taking the names made of the time away from many pages at once** (decision 9).

## Read again, 2026-11-25

After Snippets was built (stages 1 to 7) and before this is, the four things this plan had left to be read, and what was found:

- **How a stack arrives in a map**: as one run of text, the blocks of its snippets one after another, an image as a figure. That is the very thing the putting of breaks reads, a figure a thing and the paragraphs between figures a thing, so a page of a picture and a text, or of three pictures, gets its breaks by itself. Two texts side by side do not: nothing in a text says where one snippet ended. Left so, and said (*How what is on a page stands*).
- **What an image snippet becomes**: a figure of the whole width of the text, or less for a small picture, with no caption, that says it is numbered. So the look must leave the numbers out by itself. The setting of JPEG or PNG is followed where a picture is cut and reaches nothing in a document. The cleaning of an anonymized document reaches every figure, and so a picture that fills its page, as long as that is built as a figure.
- **The names**: here the plan was wrong. It said that an element can say of itself that its heading is not printed. It cannot: every name is printed, on the owner's word of 2026-10-24, and only an element without a name prints none; and such an element begins no new page today, since the page is begun with the heading. A stack made by hand, which has no name, arrives named *Stack*; a snippet dropped by itself arrives named by a time. Hence *A page and its heading* and what became decisions 6 and 7.
- **Records made meanwhile**: 0125 to 0131. None touches Look, the types, or what an element sets of its page. 0128 is what *From Snippets* now stands on, and gets an addendum in stage 5; 0131 is why a picture that fills its page stays a figure; 0130 already makes a PDF of pictures alone.

And one thing that was not asked: in a stack of stacks, the snippets that lie loose in the outer stack are its text, not pages, and *Stack* is not offered on one snippet. A page of a single picture, the commonest page there is, could not lie among the others. Hence what became decision 8.

Before the building, whoever plans it reads again what stands under *What stands in the code today*, as every plan asks, and the records made after 0131.

## What holds throughout

- A presentation is a document type and a look, and nothing else.
- What it needs and lacks is added for every document, and what it needs of Snippets for every map.
- Nothing is placed by hand on a page; a page is chosen columns, their widths, and what stands in them.
- Every new setting is a setting of Look, for any type and for any element's stretch.
- Nothing the writer wrote is left out of a document unless they chose it, and then it is told.
- The heading of a page is the name of its element, and a page without a heading is an element without a name.
