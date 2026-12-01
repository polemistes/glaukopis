# The reference of a file, what a PDF holds, and its size — the build plan

From the owner's words of 2026-11-30 (the section *a collection of PDFs handled* of `docs/brief.md`: read it first). **All four stages are built** (2026-12-01: records 0156, 0157 and 0158, and an addendum to 0134). Four stages, in this order (the first three were built side by side and merged in this order), each leaving an application that works and each committed when it is verified:

1. The reference of one file, and the services searched by title and author.
2. What a PDF holds, and a copy made without what the writer chooses.
3. *Make smaller* reads the images it passes over today, and writes black and white as fax.
4. The same over many files, with what each would come to shown first.

The order is the owner's (2026-11-30, by "write the plan" to the order proposed).

For whoever builds it: read `CLAUDE.md`, the brief's section, and the records each stage names. Each stage gets its record when it is built: take the next free number in `docs/adr/README.md` then, not before (0156 was free when this was written, and another plan in progress says the same of itself). Where this plan and the code disagree about what stands in the code, the code is right and the plan is mended in the same commit. What the owner said is marked *the owner's word*; what was chosen in writing the plan is marked *Proposed*; what could not be settled without building is marked *To find in the stage*. The owner's answers to the questions of the first draft are at the end, under *Answered*, and are written into the stages.

## What it is for

A writer has a collection of PDFs, of any size, and wants to keep it in order: each file known by its reference and named by it, without what does not belong in it, and no larger than it need be. The owner's own collection is the example, never the specification (*the owner's word*: "just because I use my specific needs as an example, all of Glaukopis' development will be for general use. It does not matter how many files I have").

Three things the owner said that decide the design:

- **Glaukopis does not decide what is superfluous.** "I am not sure how Glaukopis will know that a stamp is part of the book or made by a website? It should be possible to choose what to remove." It finds structure (the same picture drawn on every page), shows it, and the writer chooses.
- **Comments and markings can be removed too**, "since I might want to send the pdf to someone without them."
- **The reference of a single PDF can be found**, from the file's own pane, not only by going through many.

## What stands in the code today

Read on 2026-11-30.

- **Files are taken in by copying.** *Add files…* copies each into the library's store, under its hash, with its own name (`crates/core/src/library/attachments.rs`, `library/files.rs`: `FileRecord`, folders, `made_from`, the reader's bookmarks). A file is known everywhere by its hash.
- **A PDF is identified** by `identify` in `src-tauri/src/commands/sources.rs`, for a PDF dropped in and for the going-through alike. It reads the file in a child (`crates/core/src/import/pdf.rs`: `identify_scan`, giving `PdfFacts`: DOI, ISBNs, arXiv number, the title and authors of the metadata where they look real, the year, the text of the first page). A scan with no text has its first pages read by Tesseract first, where it is installed (`ocr::first_pages`). **The services are asked only for a DOI, an arXiv number or an ISBN.** A title from the metadata or the first page is never searched for.
- **The going-through** (records 0046 and 0074; the plans `files-given-to-their-references.md` and `files-by-their-references-named-on-request-and-a-menu-of-projects-for-the-tabs.md`): `files_identify` in `src-tauri/src/commands/files.rs` makes a `Known` of each file and `proposals::propose` (`crates/core/src/import/proposals.rs`) compares it with the library: by identifier, by the metadata, by the file's name (`pdf::from_name`), by the folder's name, and by the first page (`duplicates::by_first_page`: a line of the page is the title of a work whose author is named there). What the services said of an identifier the library does not have is proposed as a new reference. The window is `src/lib/files/GoThroughDialog.svelte`: four groups, a row at the head of each that answers for all of it, Undo after.
- **For one file**, its pane (`src/lib/files/FilePane.svelte`) has *Assign to a reference…* (`files-assign`), which opens `ReferenceChooser.svelte`: a search of the library, and a new reference looked up from words the writer types. *Go through it…* (`files-go-through-chosen` with one file) is in the file's menu only (`fileItems` in `FilesView.svelte`), and opens the window of the four groups for the one file.
- **The services can be searched in words already**: `lookup::lookup` with `Query::Text` and a `Scope` (`crates/core/src/lookup/mod.rs`, `by_words`) asks the library catalogues (`sru::for_words`) and Crossref at once and puts the hits in order. It is what the lookup field of a new reference uses. The answers of the services are kept for tests in `lookup/samples.rs`.
- **Named by the reference** on request (*Name by the reference*, *Name by their references*), and on export (*Export…*, *Export all files…*, with a `references.bib`). The name in the library changes; the file on disk is named when it is exported.
- **Make smaller** (record 0134; `crates/core/src/pdf/smaller.rs`, `src/lib/files/smaller.svelte.ts`, `SmallerDialog.svelte`, `e2e/pdf-smaller.mjs`): one PDF at a time. Each image that is stored raw, with Flate or as JPEG, of eight bits to a colour in grey or RGB, is decoded, made no denser than asked at the size it is drawn (`pdf/drawn.rs`), made grey where it has no colour, and written as JPEG, or for *Black and white* as one bit to the pixel packed with Flate. What is no smaller is left. **Left as they are**: JBIG2, CCITT fax, JPEG 2000, anything not of eight bits, indexed and CMYK colours, images with a mask, stencils. It runs in a child with limits (`isolated.rs`, the task `pdf-smaller`, `pdf/work.rs`); the estimate is made on the eight largest images it can read; the new file is kept beside the original by `Library::keep_smaller_pdf` (*name (smaller).pdf*, same folder, same references, `made_from`), and the original is never changed.
- **Nothing reads a PDF's comments, links, thumbnails or attached files**, and nothing removes anything from a PDF.
- **What reads PDFs**: lopdf 0.42 (structure, and writing it again), hayro 0.7.1 (draws pages, `crates/core/src/ocr/drawing.rs`), `pdf-text` (the text), the crate `image`. Through hayro and `image` the lock file already holds `hayro-jbig2` 0.3.0, `hayro-jpeg2000` 0.3.5, `hayro-ccitt` 0.3.0 (decoders) and `fax` 0.2.7 (which has an encoder of Group 4), none of them named by the core.

## What was measured

On 2026-11-30, on a copy of a book of the owner's, read with their leave for that day (asked anew before it is read again; tests make their own files). The trial programs were small and are not kept; what they did is said here so that it can be done again.

**The book**: 627 pages, 84 MB, made by ABBYY in 2010. 622 pages are each one image of one bit to the pixel at 600 dots to the inch (about 5400 × 6800), packed as JBIG2, about 126 KB each, 74 MB together. One picture of 580 × 70 is drawn on 625 pages (*Digitized by Google* beside a line in Russian): the same object, a few bytes. 25 links, 37 `PieceInfo` dictionaries, no thumbnails, no comments, no bookmarks. *Make smaller* does nothing to it, whatever is chosen, since every page is JBIG2.

**Six of its pages** (60, 150, 250, 350, 450, 550) were drawn in grey by `pdftoppm` at 600, 400 and 300 dots to the inch, made black and white at the middle grey, and packed. Mean of a page, in KB:

| | 600 | 400 | 300 |
| --- | --- | --- | --- |
| As it is in the file (JBIG2) | 126 | | |
| JBIG2 again, without loss | 124 | | 66 |
| Fax (Group 4), the crate `fax` 0.2.7 | 170 | 120 | 87 |
| One bit with Flate, as *Make smaller* writes today | 385 | 224 | 152 |

So for the whole book: fax at 300 comes to about 54 to 57 MB, and JBIG2 at 300 to about 41 MB. **One bit with Flate is larger than the file is now**: reading JBIG2 without also writing something better than Flate would gain nothing.

At 300 the small print is readable and heavier: the middle grey as the threshold thickens the strokes.

**Proven by trying**:

- `hayro_jbig2::Image::new_embedded(data, globals)` with `decode(&mut impl Decoder)` (0.3.0, the version in the lock file) read the stream of a page of the book to the same bits as Poppler. (Record 0134 and the plan of that stage say hayro's decoders are not public; they are crates of their own with public calls. The decoders of JPEG 2000 and of fax were read, not tried.)
- `fax::encoder::Encoder` with `fax::VecWriter` (0.2.7) wrote a page that Poppler read back the same from a PDF, as `/CCITTFaxDecode` with `/K -1`, `/Columns`, `/Rows` and `/BlackIs1 false`, in `DeviceGray` of one bit.
- Two JBIG2 encoders in Rust, `jbig2enc-rust` 0.6.2 and `jbig2enc` 0.1.2, both wrote generic regions without loss, of the same size, which `jbig2dec` and Poppler read back the same. Neither is wanted as a dependency (*Left out* says why).

**Read in the sources, not measured**: the JPEG encoder of the crate `image` keeps colour at full sharpness (no subsampling) and uses the standard tables. Another encoder would likely write smaller JPEGs at the same look. It is not in this plan (see *Left out*).

## Stage 1 — the reference of one file, and the services searched by title and author

Built on 2026-12-01: record 0156.

The owner: *"Now it is not possible to find the reference for a single pdf, it seems. That should be possible."* And of the collection: *"try to determine what the title and author is, and find the reference based on that."*

It is possible today only from the file's menu, in a window made for many, and it finds nothing for a file with no number in it whose work the library does not have.

### The finding

- **Where no identifier is found, or the services do not know it, and the library has no certain match, the services are searched in words** (`Query::Text`, the catalogues and Crossref). Beside `sources::identify`, for the going-through and for one file. *Built otherwise* (record 0156): a PDF dropped in is not searched for in words, since the writer did not ask for the words of its first page to be sent; and the first page is asked by `lookup::by_page`, not `Query::Text`.
- **What is searched for**, the first that gives anything: the title and the authors of the metadata, where `PdfFacts` kept them as real; what the file's name says where it is named as files are (`pdf::from_name`), with the folder's name where that says more; then the first page.
- **A hit is proposed only where the file bears it out.** Glaukopis does not decide which line of a page is the title. It searches, and keeps a hit whose title stands on the first page (or is the metadata's title, or the name's) with a family name of one of its people there too: the comparison `duplicates::by_first_page` already makes between a first page and the works of the library, made between the first page and the hits. What the services send back and the file does not bear out is dropped.
- **Always probable, never certain**, with a reason of its own beside the proposal, as *from the services, by its title*. Several hits may stand (editions, a chapter and its book): at most `proposals::MATCHES`, the nearest first.
- **How the first page is made a search** is *to find in the stage*: Crossref takes free words well; the catalogues want title and name. Try it on a set of real files before settling: PDFs of articles and books with their numbers taken out, so that what was found can be compared with what the number gives. Say in the record how many of how many it found, and how many it got wrong.
- **One request at a time**, as the network client already holds (`net.rs`). A going-through of a thousand files that searches in words is thousands of requests: the progress and Stop that the going-through has are enough, and nothing is sent in parallel to one service.

### What is sent

Today only a number printed in the file leaves the computer. Words of a first page are more: the file may be a letter, a contract or the writer's own unpublished text, and its first lines would go to Crossref and the catalogues.

- **For one file**, the writer asks for it by pressing the button, and the window shows the words searched, in a field that can be changed and searched again. *Proposed.*
- **For many**, a box in the going-through, *Search by title where no number is found*, **not ticked from the start** (*the owner's word*, 2026-11-30), with the words sent shown beside each proposal it gave. What was chosen is not kept from one going-through to the next: the box is unticked each time. *Proposed.*
- No personal detail is added to any request, as now.

### In the interface

- **The pane of a file that belongs to no reference** gets the main button **Find its reference…** (*Finn referansen …*). *Assign to a reference…* stays beside it. In the file's menu, *Go through it…* for one file becomes the same words; for several it stays *Go through these N…*.
- **One file is shown as one file**, not in four groups: what was read of it (title, people, year, number), the proposals with the reason of each (works of the library first, then what the services describe), the search field, and for each proposal *This one*; *Another reference…* (the chooser) and *New reference* as now. Choosing gives the file to the reference, a new one made where it came from the services, with Undo in the message after, as the going-through has. *Proposed*: the rows of a proposal are shared with `GoThroughDialog.svelte`, which is split along that seam and not added to.
- **A file that has a reference** keeps its pane as it is.
- **Checks**: core tests with the answers kept in `lookup/samples.rs` (add what a search in words answers), for a hit borne out, a hit not borne out, and nothing found; that no search in words is made where a number answered or the box is not ticked; vitest for the pane and the one-file window; `e2e/files.mjs` and `e2e/found.mjs` where their look changed, a new script for one file, and `languages`. The guide's *Going through the files* and *Files and references*. Record: *The reference of one file, and the services searched by title*.

## Stage 2 — what a PDF holds, and a copy without what is chosen

**Built 2026-12-01** (record 0157, which says what was found where this stage left it to be found: the numbers of a picture repeated, the words under a scan taken out safely, object streams written).

The owner: *"remove superfluous information in the file, so only the essential remains"*; then *"It should be possible to choose what to remove. All comments and markings should also be removable, since I might want to send the pdf to someone without them."*

### What a PDF holds

A new part of the core, in `crates/core/src/pdf/`, read with lopdf in a child with limits as *Make smaller* is (`pdf/work.rs`): one task that says what the file holds, each kind counted and weighed in bytes, and one that writes a copy without what was chosen.

| Kind | What it is in the file | From the start |
| --- | --- | --- |
| Comments and markings | The annotations of the pages that are not links or form fields (notes, highlights, lines, drawings by hand, stamps), with their pop-ups | kept |
| Pictures repeated on the pages | The same image drawn on many pages, not covering them | kept, each shown |
| Links | Link annotations | kept |
| Bookmarks | The outline | kept |
| Attached files | Embedded files, and the annotations that hold one | kept |
| Forms | Form fields, with what is written in them | kept |
| Scripts | JavaScript, and what is done on opening | removed |
| Thumbnails | A small picture of each page | removed |
| What the file says of itself | The information dictionary and the XMP metadata | kept |
| What programs left for themselves | `PieceInfo` and the like | removed |
| The words under a scan | Text drawn unseen | kept |

The kinds are *proposed*. What is ticked from the start is *the owner's word* (2026-11-30): **only what cannot be seen and nobody reads** (scripts, thumbnails, what programs left). Everything a reader could miss is kept until the writer ticks it.

- **A picture repeated** is found by structure alone: one image object (or images of the same bytes) drawn on at least half the pages and at least three, each time over less than, say, a quarter of the page. *To find in the stage*: the numbers. It is shown as the picture it is, with on how many pages. Removing it takes its drawing out of the pages' content (the `Do`, with the `q … Q` about it where that holds nothing else), in forms too. A stamp that is part of the scanned page cannot be found or removed, and the guide says so.
- **Always, with nothing to choose**: what nothing in the file refers to goes (`prune_objects`), streams of the same bytes become one, and what is stored unpacked is packed. *To find in the stage*: whether lopdf writes object streams, and what that gives.
- **Never touched**: the text, the fonts, the numbers of the pages, the structure a screen reader reads, and the pages themselves.
- **Said in the window where it holds**: a signed PDF is no longer signed in the copy; forms removed take what was filled in with them; a locked PDF cannot be read (as *Make smaller* says).
- **The words under a scan** are text drawn unseen in the pages' content. `ocr/searchable.rs` and `ocr/layer.rs` lay such words under pages: see there what can be reused to take them out. *To find in the stage*; where it cannot be done safely the kind is left out, and said so in the record.
- **Words printed on every page** (a line as *This content downloaded from … on …* at the foot) are not in this stage: they are text in the pages' content, among the text of the page. Record 0045 already finds a line at the edge of a page that recurs on three pages or more, when a PDF is read into elements; a later stage may show such lines as the repeated pictures are shown.

### In the interface

- **A new entry in the menu of a PDF**, wherever *Make smaller…* stands: that entry is made in one place, `src/lib/files/smaller.svelte.ts`, for every menu of a PDF, with a button in `library/ReferencePane.svelte`, and the new entry is made beside it. The words are **Make a copy without…** (*Lag en kopi uten …*), which the owner took "for now" (2026-11-30).
- **The window** lists the kinds the file holds, each with how many and how large, each with a box; a kind the file does not hold is not listed; the repeated pictures are shown. At its foot what the copy comes to. One button, **Make the copy**.
- **A new file beside the original**, kept by `Library::keep_made_pdf(source, made, word)`, which `keep_smaller_pdf` became, the one way a PDF made from another is kept, named by what was done: same folder, same references, `made_from`, the original never changed. It is named *name (copy).pdf*, for now likewise. The message after has **Show**; from there *Copy* and *Show in the file manager* send it on.
- The reader's own bookmarks and places are Glaukopis's, outside the file (`FileRecord`), and are not what this removes.
- **Checks**: core tests on PDFs made in the test, one for each kind, that it is counted and gone in the copy; that the text (`pdf-text`), the count of pages and their numbers are as they were; **that the pages drawn by hayro before and after are the same picture, dot for dot, wherever only what cannot be seen was removed**; that a damaged PDF fails in the child and not the application. Vitest for the window. A new script `e2e/pdf-copy-without.mjs`, and `languages`. The guide's part on files. Record: *What a PDF holds, and a copy without what is chosen*.

## Stage 3 — Make smaller reads what it passes over, and writes black and white as fax

**Built 2026-12-01**, the addendum to record 0134, as proposed below, with these differences: the threshold of a black and white image made less dense is Otsu's on its grey, not the one that keeps the share of black, which on small print kept the share by losing the thinnest strokes (the record has the trial); an image of one bit is made fewer by the triangle filter, which reads the same as Lanczos in half the time; a JBIG2 globals stream no page names any more is not written; the making is given eight seconds to the megabyte, where it had four. What follows is the stage as it was planned.

Most scanned books are packed as JBIG2 or JPEG 2000, and *Make smaller* leaves them all. And where it does write black and white, it writes larger files than need be.

- **Read**: JBIG2 (with its globals, `JBIG2Globals` in the decode parameters), CCITT fax (Group 3 and 4, with `K`, `Columns`, `Rows`, `BlackIs1`, `EncodedByteAlign`), and JPEG 2000, by `hayro-jbig2`, `hayro-ccitt` and `hayro-jpeg2000`, **named in `crates/core/Cargo.toml` at the versions the lock file already holds** (pinned, so that the core and hayro share one copy; they move when hayro does). Nothing new is fetched. The owner was told so on 2026-11-30 and asked for the plan with it.
- **Images of one bit to the pixel are taken in** (from JBIG2, fax, Flate or raw): `screen` in `smaller.rs` refuses anything not of eight bits today. They are black and white already, whatever *Colour* says.
- **Black and white is written as fax, Group 4**, by the crate `fax` (named likewise), in place of Flate. Mind which of black and white is one: JBIG2 says black is one, the decode array of the image may turn it about, and the fax parameters say it again; a test holds a page read back to be the page that went in.
- **A black and white image made less dense** is made grey and less dense first, then black and white again. *Proposed*: the threshold is set so that the share of black is what it was, so that the strokes are not thickened (the middle grey thickened them in the trial). *To find in the stage*: whether that reads better than Otsu's method, on small print.
- **What is no smaller is left**, as now. That rule already does right by the book measured: at its own resolution fax is larger than its JBIG2 and every page is left; at 300 each page is a third smaller.
- **Still left as they are, and said**: images with a mask and stencils (the layered scans of the Internet Archive are these), indexed and CMYK colours.
- **The estimate** takes the new kinds in: it is made on the eight largest images that can be read, which are now far more.
- **Checks**: core tests on PDFs made in the test with an image in each packing (the JBIG2 and JPEG 2000 streams kept as small fixtures; make sure they are free to keep), that each comes back smaller and reads back the same where nothing was made less dense; the existing tests of `smaller`; `e2e/pdf-smaller.mjs`. The guide's line on what is left changes. An addendum to record 0134.

## Stage 4 — the same over many files, with what each would come to shown first

**Built 2026-12-01** (record 0158), as below; a copy is made only of a file that holds something chosen, and Undo removes only the files made that were new to the library.

The owner: *"go through all the files"* and *"see if the file can be made much smaller with the ways we have available."*

- **What they would come to**, for the files chosen or a folder: each PDF's estimate (the one *Make smaller* shows), made one file after another in the child, with the line at the foot and Stop. Listed with the most to gain first: *name, 84 MB → about 57 MB*; those with little to gain folded together, as the going-through folds a large group; the sum at the foot. *Proposed*: "little" is less than a tenth.
- **One choice of resolution, quality and colour for all**, the estimates made again when it changes. The writer ticks which files; from the start, those with more than a little to gain.
- **Made one after another**, never two children at once (memory), with Stop: what was made before stays.
- **Beside the originals, and nothing deleted for many at once** (*the owner's word*, 2026-11-30: "Let us not batch delete. So for now, the users must manually delete the big files. Later we might make an interface to do it more efficiently, but not yet."). Each new file is kept beside its original as one is today. No original is removed and none is replaced; whoever wants the large files gone removes them by hand, as files are removed in Files. Nothing is built towards removing them together.
- **The copy without what is chosen, over many files**: the same window as stage 2, the kinds summed (*Comments and markings: 312 in 40 files*), one choice for all, the repeated pictures shown file by file.
- **What the going-through did can be undone at once**; so can this: Undo in the message removes the files it made.
- **Many of a thing** (`CLAUDE.md`): the list draws only the rows in view (`ui/FixedRows.svelte`).
- **Checks**: core tests for the estimate of several and for Stop between two; vitest for the list, the fold and the sum; a new script over a folder of a few PDFs made for it. The guide. Record: *Many PDFs made smaller together*.

## Left out

- **JBIG2 written.** It is the smallest packing a PDF has for black and white: a quarter smaller than fax on the pages measured, without loss. *The owner's word* (2026-11-30): "Just fax for now." What was found, should it be taken up: `jbig2enc-rust` 0.6.2 is 31,500 lines by one author, its home moved three times in a year, its own notice says a part once ported from GPL code was replaced without the replacement being shown to be independent, and it pins a dependency to an exact version; `jbig2enc` 0.1.2 is a plain port of the original in 4,000 lines, but brings a port of the whole Leptonica library, 146,000 lines, to hold a picture; the original is C++ on Leptonica, to be built for three systems. The part that is needed, a generic region without loss, is the arithmetic coder of the standard (T.88), the context of each pixel, and the two segments a PDF's stream holds: about 1,600 lines with its tests in the small port, and could be written in the core, every page checked against `hayro-jbig2`. The sharing of letters between pages gained nothing with the one encoder tried, and its lossy form can put one letter for another that looks like it.
- **Layers for colour and grey scans** (the letters sharp in black and white, the paper coarse behind them): the one way that would make such scans many times smaller. A large piece of work of its own.
- **A better JPEG encoder**: a new dependency, to be asked about. Likely some tens of percent on colour and grey images; not measured.
- **The PDF of a group of pictures** (`ocr/book.rs`) lays a JPEG in as it is and anything else in without loss, so a group of PNG or TIFF scans makes a large PDF. It could offer to write them as JPEG; today *Make smaller* afterwards does it.
- **Brotli and JPEG XL in PDF**: the first was published as a packing by the PDF Association in August 2026 and not every reader opens it; the second has no specification yet.

## Answered

The owner's answers of 2026-11-30 to the questions of the first draft, written into the stages above:

1. **Searching by title when many files are gone through** (stage 1): the box is not ticked from the start.
2. **The words** *Make a copy without…* and *name (copy).pdf* (stage 2): "For now."
3. **Ticked from the start** in that window (stage 2): only what cannot be seen.
4. **Many files made smaller** (stage 4): kept beside the originals; nothing is deleted for many at once, and the large files are removed by hand. An interface for that may come later, "but not yet".
5. **An encoder of JBIG2**: "Just fax for now."
