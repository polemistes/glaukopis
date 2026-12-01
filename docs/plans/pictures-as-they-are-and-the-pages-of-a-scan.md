# Pictures as they are, and the pages of a scan — the build plan

From the owner's words of 2026-11-28 (the last section of `docs/brief.md`: read it first). Six things, built **one stage at a time, in this order**, each leaving an application that works and each committed when it is verified, so that work cut short by a limit loses nothing:

1. A picture is numbered as a figure only where Look says so.
2. A PDF made smaller.
3. A stack made of the pages of a PDF, and the image of a snippet edited.
4. An image split in two.
5. The images of a stack split together.
6. A stack's text snippets in the PDF made of it (what the owner noticed, outside the numbered list).
7. to 14. What the owner may have forgotten, added on their word of 2026-11-28 as later stages (*Later stages*).

The owner stops the work between each stage (2026-11-28), and the off-screen scripts are run at the end of it all, not stage by stage; the tests beside the code are run with each stage, since each is committed.

For whoever builds it: read `CLAUDE.md`, the brief's sections of 2026-11-24 and 2026-11-28, and the records each stage touches (named in it). Each stage gets its record when it is built; the next free number is 0133. Where this plan and the code disagree about what stands in the code, the code is right and the plan is mended in the same commit. The owner's answers to the questions of the first draft are under *Answered*; the other choices made in writing it are marked *Proposed*.

## What stands in the code today

- **A picture in a text is always a figure.** The editor's block `figure` (`src/lib/editor/schema.ts`, the node `figure`) has the attribute `numbered`, **true by default**, kept as `data-unnumbered` where it is false. Each picture has a box *Numbered, as "Figure 1"* in its panel (`src/lib/figures/FigurePanel.svelte`, `figures-numbered`), which is why it seems impossible to be rid of: it must be unticked picture by picture, and every new picture comes ticked. Look has no setting for it: its section *Figures and tables* (`src/lib/look/LookPanel.svelte`, `captioned`) says only what a figure is called and how its caption is set (`Figures` in `crates/core/src/formats/mod.rs`). The core counts and labels in `crates/core/src/document/placing.rs` (`figure`, `label`); a picture with no number and nothing said under it already gets no caption (`caption`, "a place alone is no caption"), and a reference to a picture without a number already says its name. The editor shows the numbers by `src/lib/figures/hydrate.svelte.ts`.
- **A PDF of a stack** (record 0130): `src/lib/notebook/book.svelte.ts` takes only the image snippets (`imageSnippetsIn`), and the core's `crates/core/src/ocr/book.rs` (`make_book`) lays each image in as a page with lopdf, a JPEG as its own bytes, anything else compressed without loss, and lays Tesseract's words unseen under each page. Text snippets are passed over without a word: the fault the owner found.
- **What reads PDFs**: lopdf (structure), hayro (draws pages, `crates/core/src/ocr/drawing.rs`, with Poppler's `pdftoppm` where hayro fails), the crate `image` (PNG, JPEG, GIF, WebP, TIFF, BMP). Untrusted files are read in a child with limits (`isolated.rs`).
- **The image editor** (record 0071, `docs/plans/a-simple-image-editor.md`): `src/lib/viewer/EditRow.svelte`, `CropFrame.svelte`, the core's `library/figures.rs` (`Edit`, `apply`, `edited`): quarter turns, flips, a crop, brightness, contrast, saturation, kept as a new file of the library (`made_from`). It works on a file in a side; an image snippet (`notebook/SnippetImage.svelte`) has no way into it.
- **Copies of files** carry `made_from` (`crates/core/src/library/files.rs`). A file's menu has *Open in another program*, *Copy*, *Show in the file manager* (record 0132).

## Stage 1 — a picture numbered only where Look says so

**Built 2026-11-28, record 0133**, as proposed below, with the thesis numbering its pictures too (the owner's word), by a type that sets something in Look over its layout. The record says how; what follows is the proposal as it was.

The owner: *"we should make the figure labels on images something that can be turned on in Look, instead of something that is there whatever one does."*

- **A setting in Look**, in *Figures and tables* under *Figures*, first of its rows: **Number pictures** (*Nummerer bilder*), a box. Kept in the format as `figures.numbered` (`Figures` in `formats/mod.rs`, the TypeScript `DocumentFormat`), so that a document type, a format and the writer's own document each say it, as everything else in Look.
- **Off where nothing says otherwise.** On in the formats of journals, academic publishers and style guides (the owner: "only specifically academic document types"), off in the rest (`novel-book`, `novel-manuscript`, `poetry`, `play-script`, `screenplay`, `reading`, and the default). The format files in `resources/formats/` get the key where it is on.
- **A picture's own box says otherwise.** The attribute becomes three-valued: *as the document says* (the default, kept as nothing), *numbered* (`data-numbered`), *not numbered* (`data-unnumbered`, as today). So every picture already made follows Look from now on, except those whose box was unticked by hand, which stay unnumbered. The panel's box shows what the document says until it is changed, and *As the document says* in its menu brings it back. *Proposed*; the form of the texts (`editor/form.ts`) is not raised: an earlier version reads the new value as numbered, and earlier versions are no concern now (the owner's word, 2026-11-19).
- **What follows from it**, all already in the code once the number is gone: no label, no caption where nothing is said under the picture, a reference to it says its name, it is not in the list of figures (*Proposed*: a picture without a number is left out of the list, as it is today). The editor shows "Figure 1" only where the document in view numbers it (`hydrate.svelte.ts` reads the setting).
- **The caption line stays** in the editor under every picture, empty and quiet where nothing is written: words under a picture are the writer's choice, not the program's.
- **Tables and equations** are not touched in this stage (see the end).
- **Checks**: vitest for the three values and for `hydrate`; the core's tests in `placing.rs` for a picture with and without the setting; the format test that every format reads; `e2e/` the script of figures and of Look (grep `Numbered` and `Figures and tables`), with a screenshot of a novel with a picture and no label. The guide's part on pictures and on Look. Record: *A picture is a figure only where Look says so*.

## Stage 2 — a PDF made smaller

**Built 2026-11-28, record 0134**, as proposed below, with these differences: JPEG 2000, JBIG2 and CCITT fax are left as they are (hayro's decoders were taken not to be public, and the way to them could not be tried here; they are crates of their own with public calls, and from 2026-12-01 they are read, the addendum to record 0134); black and white is one bit packed with Flate, since no encoder of CCITT or JBIG2 is among the dependencies; the line at the foot with Stop is the library's line for long work, and the progress is told as a reading's; the estimate is made on the eight largest images that can be read; nothing is kept where no image came out smaller; the new file has none of the PDF's bookmarks. The off-screen script `e2e/pdf-smaller.mjs` is written and not yet run. What follows is the proposal as it was.

The owner: *"reduce the file size of pdf files by converting the image format and resolution of the embedded image files. Some scans use very large image formats without contributing much to the quality."*

- **Where**: *Make smaller…* in the menu of a PDF wherever its menu stands (Files, the tabs of a side, a file of a reference). A dialog:
  - **Resolution**: *As it is*, 300, 200, 150 dots to the inch (*Proposed*: 300 chosen; 200 is enough to read, 300 to print).
  - **Quality** of what is made JPEG: *High*, *Medium*, *Low* (JPEG quality 85, 70, 50).
  - **Colour**: *As it is*, *Grey*, *Black and white*.
  - What it will come to is measured on the first few images and said before anything is made: *About 48 MB → 6 MB*.
- **What is done to each image** (the core, new module `crates/core/src/pdf/`, `smaller.rs`): every image XObject is decoded, made no denser than asked at the largest size it is drawn at on any page (found by reading each page's content and its forms for `cm` and `Do`; where that cannot be found, as if it filled the page), made grey where it has no colour whatever was chosen, and written again as JPEG (colour and grey) or as one bit to the pixel compressed without loss (black and white, with a threshold found by Otsu's method). **What is not smaller is left as it was.** Text, the words laid under the pages, vector drawings, links, bookmarks and the page labels are not touched.
- **What is left as it is, and told**: images with a soft mask or a stencil, images in an indexed or unusual colour space, and those in formats the crate `image` cannot read (JPEG 2000, JBIG2, CCITT fax). *To find in the stage*: whether hayro's own decoders for those can be called; if they can, they are read too.
- **Kept as a new file** beside the original, named as it with *(smaller)*, with `made_from`, given to the same references, the original untouched (the owner: "sit beside").
- **In a child with limits** (`isolated.rs`), one image at a time, with the line at the foot of the window and Stop, since a scan of 600 pages takes minutes.
- **Checks**: the core's tests on PDFs made in the test (a JPEG at 600 dpi, a grey image stored in colour, a PNG, an image with a soft mask that must come back unchanged, a page with text that must keep its words: compared by `pdf-text`); a fuzz-like test that a damaged PDF fails in the child and not the application; `e2e/` a new script `pdf-smaller.mjs`. The guide's part on files. Record: *A PDF made smaller*.

## Stage 3 — a stack of a PDF's pages, and an image snippet edited

**Built 2026-11-28, record 0135**, as proposed below, with these differences: a page is "one image" where it draws one image over nine tenths of its crop box and nothing else that is seen (unseen words do not count), and where the core is not sure the page is drawn; a JPEG of a page shown turned is the same JPEG with the turn said in Exif, which Snippets already shows upright as it does a photograph, and not written again; a black and white scan in CCITT or JBIG2 is drawn at the resolution asked, as hayro's decoders were taken not to be public (as in stage 2; they are, and *Make smaller* reads them from 2026-12-01, while a page of the stack is still drawn); the words are kept only where they read as words; the page of a snippet is also its place in its source (the locator); a page that cannot be drawn is left out and said; a phone fetches every file its notes hold, so a stack of hundreds of scans goes whole to it (said in the record and the guide). *Edit* begins from a head over the picture and the menu; the side learns it edits for a snippet from a small state of Snippets (`edit-image.svelte.ts`). The off-screen scripts `e2e/pdf-to-stack.mjs` and `e2e/snippet-image-edit.mjs` are written and not yet run. What follows is the proposal as it was.

The owner: *"it should be possible to export the images of a pdf into a stack. It should then be possible to edit the images."*

### The pages as images

- **Where**: *Pages to Snippets…* in the menu of a PDF (the same places as above). A dialog: which pages (*All*, or from–to), and the resolution pages are drawn at where they must be drawn (300 chosen).
- **Each page becomes one image snippet** (the core, `pdf/pages.rs`):
  - a page that is **one image covering it** (a scan) gives that image **as it is**: a JPEG's own bytes, anything else as PNG, turned as the page says; its own resolution is kept, nothing is lost;
  - **any other page** (text, drawings, several images) is drawn by hayro as it shows, at the resolution asked, as PNG.
- **The words the page already has** (a searchable scan, a born-digital PDF) are kept as the words read in the image (`files.text` of the snippet's file), so *Text of images* works on them at once and nothing need be read again.
- **The stack** is named as the file and put in the box that receives (or the box in view, where Snippets is open). Each snippet is named by its page: the PDF's own page label where it has one (*iv*, *12*), else the page's number, as *Page 12* (*Proposed*; names of what is part of a whole are named by what it has, the plan of snippets says). Its source is the PDF's reference where the file is given to one, else the file.
- In a child with limits, with the line at the foot of the window and Stop; a stack of hundreds is drawn folded (`CLAUDE.md`, *Many of a thing*).

### An image snippet edited

- **Edit** on an image snippet (its menu and the head of `SnippetImage`) opens its image in a side in the editor that exists (record 0071). Its button reads *Keep* there, not *Keep as a new file*: the edited image **takes the place of the snippet's image** (a new file in the store with `made_from`; the earlier one stays in the store, and Undo in Snippets brings it back). The words read in it are dropped, since they belonged to the image as it was.
- **Checks**: core tests on a scanned PDF made in the test (JPEG pages come out byte for byte), on a PDF of text (drawn), on page labels; vitest for the stack made and the snippet's image replaced with undo; `e2e/` a new script `pdf-to-stack.mjs` and the image editor's script for the snippet. Synchronization: images made here go to the writer's other devices as every snippet's file does; a stack of 600 pages is hundreds of megabytes on a phone (*to find in the stage*: whether the phone takes files only when shown; if not, say so in the record and the guide). Record: *The pages of a PDF as a stack, and an image snippet edited*.

## Stage 4 — an image split in two

**Built 2026-11-28, record 0136**, as proposed below, with these differences: Split and Crop are not on together (turning one on puts the other away; the core itself would take both); the fold is looked for in the frame the edit has made (turned and flipped), so that a scan on its side is turned first and the fold looked for again, and flipping sideways mirrors the line; the finder gives a confidence and whether it is sure (one half), calibrated on drawn pages and never on a scan; the files made are named *(left)* and *(right)* by the side each lay on, the snippets *1* and *2* in the order chosen; the halves of a snippet that lay loose lie side by side, the first on its place; the split of a snippet also carries its tags and what is known of it, without the photograph's turn. The off-screen script `e2e/split-image.mjs` is written and not yet run. What follows is the proposal as it was.

The owner: *"we have a pdf with scans of a book, but each page is a double page."*

- **Split** in the editing row of the image editor, beside *Crop*: a line from top to bottom over the image, put where the fold is found, and dragged where it is not. Two choices beside it: *Left page first* / *Right page first* (a book read from right to left), and *Cut away* a strip either side of the line (none chosen) for the shadow of the fold.
- **Finding the fold** (the core, `library/fold.rs`): on the image made small, in its middle third, the column band where the page is most even (least ink) or darkest (the shadow of the fold), smoothed over about one per cent of the width. Given as a fraction of the width, with how sure it is; where it is not sure, the line stands in the middle.
- **What is kept**: two images, each the half with the edit's other settings applied. On an image snippet in a stack, the snippet **becomes two in its place**, in the order chosen, named as it with *1* and *2* after; one step of undo. (Asked how the halves are named, the owner left it to what seems natural: *Page 12* gives *Page 12 1* and *Page 12 2*, which stays clear whichever page comes first; the pages can be named anew in stage 13.) On a file in a side, two new files with `made_from`. The words read are dropped.
- Split is applied after turning and flipping, so a scan lying on its side is turned first; it is applied to the frame that shows, as the crop is.
- **Checks**: core tests of finding the fold on drawn double pages (white gutter, dark gutter, page off centre, a single page that must give *not sure*); vitest of the line and the order; `e2e/` the image editor's script with a split. Record: *An image split in two*.

## Stage 5 — the images of a stack split together

**Built 2026-11-28, record 0137**, as proposed below, with these differences: the view takes the place of the page of Snippets while it goes on (Snippets has no sides; it is not mounted meanwhile, so that its keys reach nothing behind it); the mark of an image that is higher than wide can be pressed to split it all the same; *Same place for all* takes the median of the folds that were sure among those to be split, else of all of them; an image whose line the writer moved is no longer marked; the count of those not sure is a button that goes to the next; the images are shown large with the ones before and after; text snippets of the old stack are not carried to the new, which holds images; the new stack lies beside the old on the surface where the old stood there; an image that could not be split lies whole in the new stack and is counted in the message. The off-screen script `e2e/split-pages.mjs` is written and not yet run. What follows is the proposal as it was.

The owner: *"If we could somehow semi-automate the process of dividing the pages into single pages, coming in the right order in a new stack, then it could save a lot of work."*

- **Where**: *Split the pages…* in the menu of a stack, and of image snippets selected.
- **A view of its own** (in a side, as the image editor): every image small, in a grid drawn row by row as it scrolls (`ui/FixedRows.svelte`), each with the fold found drawn on it. The fold is found for all at once first, in the core, one image after another, with the line at the foot.
  - An image wider than high is split, one higher than wide is not (a cover, a single page), each marked in its corner; a press on the mark changes it.
  - A line is dragged on the small image where it is wrong; a double press opens that image large to place it exactly.
  - *Same place for all*: the line put where most of them are found, on every one (scans made on a flat bed often fold in the same place).
  - *Left page first* / *Right page first*, and *Cut away*, as in stage 4, for all.
  - Where the finding was not sure, the image is marked, so the eye goes there first.
- **Split** makes **a new stack** beside the old, named as it with *(pages)*, holding the halves and the images not split in order; the old stack is left as it was (the owner: "Yes, the old stack should stay"). The halves are named as in stage 4.
- In the core, one image at a time, in a child with limits, with Stop; what is made of a stopped run is not kept.
- **Checks**: core tests of a run on twenty drawn images; vitest of the marks and *Same place for all*; `e2e/` a new script `split-pages.mjs` with a stack of drawn double pages, its screenshot looked at. Record: *The pages of a stack split together*.

## Stage 6 — a stack's text snippets in its PDF

**Built 2026-11-29, addendum to record 0130**, as proposed below, with these differences: the interface has no American English (its language is *English* alone), so the size is **A4 always** and Letter is not made; each text is a document of its own, set by Pandoc and Typst through the export, and its pages are taken into the book with lopdf; the margins follow the page where it is smaller than A4 and the type does not; a citation or words that point are left out of a text (set alone they print *[reference not found]*); a text that cannot be set (no Pandoc) is told as a snippet that could not be made a page, as an image that cannot be laid in is; a stack of texts alone makes a PDF with no Tesseract and no language; the reading's link to its image is `about.readFrom`, set by *Make text of it*. **Nothing in the notebook keeps where the words of a reading stood** (an image keeps its words as plain text, `HeldFile.text`, without Tesseract's places), so the corrections of a reading do not reach the words under the page: that is later stage 15. The off-screen script `e2e/snippets-book.mjs` is extended and not yet run. What follows is the proposal as it was.

The owner: *"I noticed that the text snippets of the stack did not become part of the pdf. That is unexpected behaviour, and should be fixed."*

- **Every snippet of the stack becomes pages, in its order**: an image a page, as now; a text snippet one page or more, typeset by Typst (`crates/core/src/export/typeset.rs`) in the document's plain look, its name printed as a heading over it as names are printed in a document (the owner's word of 2026-11-25; a name made of the time is the writer's to mend).
- **The size of a text's pages** is that of the image page before it, else of the one after it, else A4 (or Letter where the language of the interface is American English: *Proposed*).
- **A text snippet read from an image that stands in the same stack** (made by *Text of images*, its *About* saying so) is not made pages of its own. Asked, the owner: "If there is a record of the placement of the words, yes": its words go in where it is known where each stands, which is as the unseen words under the image's page, as Tesseract lays them; where Tesseract is not installed nothing records where the words stand, and they are left out. *To find in the stage*: whether a reading in Snippets can keep where its words stood (Tesseract's hOCR), so that the PDF lays those, corrections and all, without reading the image again.
- The pages made by Typst carry their own words, so they are searchable without Tesseract; only image pages are read.
- `book.svelte.ts` gives the core the order of snippets (images by hash, texts as the document form the interface already hands over for export); `book.rs` lays the pages made by Typst into the PDF in their places. The message counts pages of both.
- **Checks**: core test of a stack of image, text, image (pages in order, the text's words found by `pdf-text`); vitest of which texts are left out; the script of a book from a stack. Record: an addendum to record 0130.

## Later stages, what was not asked for

Added on the owner's word of 2026-11-28 ("Add your suggested things in the plan for later"), after stage 6, in this order; each is given its detailed part when it is begun.

7. **Straighten**: a slight turn by hand (±10°) in the image editor, and found by itself (the angle at which the lines of text lie straightest, by the profile of the dark rows); in the batch of stage 5 as one more choice, *Straighten each page*. Scans of double pages are nearly always a little askew, and a split is cleaner after it.

   **Built 2026-11-29, record 0138**, as written, with these differences: the angle is a whole number of tenths of a degree; the finder counts the dark points in rows at each angle, on the image made small (a thousand dots), and found the angle to within 0.05° on drawn pages (none were tried on a scan); a flip turns the angle about; the fold is looked for in the straightened image whether *Straighten each page* is on or not; the batch of stage 5 became one task that edits and splits (`batch::edit_all`), which stage 8 uses; an image not split but straightened is made again as a new file, and the words read in it are not carried. The off-screen scripts `e2e/straighten.mjs` and `e2e/split-pages.mjs` (extended) are written and not yet run.
8. **One edit to all**: what is set on one image of a stack (a crop, a turn, brightness and contrast, black and white) applied to every image in it, in a child, with Stop.

   **Built 2026-11-29, record 0139**, as written, with these differences: *Keep for all in the stack* is a second button beside *Keep* in the editor of an image snippet that lies in a stack of more than one image of pixels, and is not offered with *Split* on; black and white is not among the settings of the editor yet (it is later stage 9), so what is given to all is the turns, flips, slight turn, crop and the three colours; the image being edited is edited again by the core like the others; the task is the one stage 7 made (`images-edit`, `batch::edit_all`). The off-screen script `e2e/edit-all.mjs` is written and not yet run.
9. **Black and white as an edit**, with a threshold found by itself and moved by hand: smaller files and better reading.
10. **Pages in their order**: a stack turned back to front, and two stacks woven together, one after the other (a scanner that scans one side of each sheet: the fronts first, then the backs, often backwards).
11. **Empty pages found** and marked for leaving out.
12. **The choices of stage 2 when a PDF is made of a stack**, so that the PDF is small from the first.
13. **The page labels of the PDF made of a stack**, from the names of its snippets; and the pages of a stack named anew, numbered from a number the writer gives.
14. **Tables and equations numbered only where Look says so**, as pictures are after stage 1: a table in a novel needs no "Table 1" either.
15. **A reading laid as corrected, where its words stood**: the PDF of a stack lays the text of a reading, corrections and all, under the page of its image, each word where Tesseract found it. Stage 6 leaves the reading's words out and reads the image anew, so a correction never reaches the PDF. It needs the places kept (Tesseract's TSV, now thrown away when a picture is read into plain text, `HeldFile.text`) with the image, the corrections of the snippet carried over to them word by word (the edit of a word keeps its place; words added, split or joined get the place of their neighbours), and the owner's word of 2026-11-28, "If there is a record of the placement of the words, yes", which this would make true wherever there is a reading.

## Answered

The owner, 2026-11-28, to the five questions of the first draft:

1. Which documents number pictures where nothing else is said: "only specifically academic document types" (stage 1).
2. The smaller PDF: "sit beside" (stage 2).
3. The names of the halves: "split halves, or what seems natural" (stage 4).
4. The old stack after a split: "Yes, the old stack should stay" (stage 5).
5. The texts read from the images in the PDF: "If there is a record of the placement of the words, yes" (stage 6).
