# 0156 — The reference of one file, and the services searched by title

Date: 2026-12-01. Status: built the same day, on the owner's words of 2026-11-30 (the brief's section *a collection of PDFs handled*). Stage 1 of `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`. Builds on 0046 (files given one by one, the going-through) and 0074 (files by their references); changes 0046 in part (the menu of one file).

## Context

- The owner: "Now it is not possible to find the reference for a single pdf, it seems. That should be possible." And of a collection of PDFs: "try to determine what the title and author is, and find the reference based on that."
- The reference of one file could be found only from the file's menu, *Go through it…*, in the window made for many, with its four groups for one row. Its pane had only *Assign to a reference…*, which searches the library as citing does and reads nothing of the file.
- The services were asked only for a number printed in the file: a DOI, an arXiv number or an ISBN. A file with none, whose work the library did not have, was *Nothing found*, though its title and its authors stood on its first page or in what it says of itself. The services can be searched in words (`lookup::lookup` with `Query::Text`), as the field of a new reference does.
- Words of a first page are more than a number: the file may be a letter, a contract or the writer's own text, and its first lines would go to Crossref and to the catalogues of libraries.

## Decision

### One file, as one file

The pane of a file that belongs to no reference has the main button **Find its reference…**, *Assign to a reference…* beside it; the pane of a file that has a reference is as it was. In the menu of one file, *Go through it…* is **Find its reference…**; over several it stays *Go through these N…*. Both open a window of its own (`files/FindReferenceDialog.svelte`, the command `file_find_reference`): what was read of the file (its title, its people, its year, its number, from what the PDF says of itself, else from its name); the works proposed, those of the library first, then what the services describe, each with where it is from and why, and **This one**; the field of the words searched, which can be changed and searched again; **Another reference…** (the chooser of the library) and **New reference** (the form, filled as the going-through fills it). Choosing gives the file to the work, a new reference made where it came from the services, and closes; the message after has **Undo**, as the going-through's has (`rememberGoing`). While it searches, a spinner and **Stop**.

### The services searched in words

Where no number in the file answered (none is printed, or the services do not know it) and no work of the library is certain, the services are searched in words (`import/searched.rs`, nothing of Tauri in it, tried without the network by the asking it is given):

1. **What is searched for**, the first that finds anything the file bears out: the title and the first two authors of the file's metadata, where `PdfFacts` keeps them as real; what the file's name says, with its folder's where that says more (the `named` of the proposal), where the title has two words of letters at least; then the beginning of the first page.
2. **The first page is asked as it stands** (`lookup::by_page`): Glaukopis does not decide which line is the title. Crossref, which takes a reference as it is written, is given the words of the page that are not small words twenty at a time, the first twenty and, where nothing the file bears out comes of them, the next twenty, and none of what it answers is left out there; the catalogues, which want each word they are given in a title or a name, are given the first five of each. The metadata and the name are asked as the field of a new reference asks (`Query::Text`).
3. **A hit is kept only where the file bears it out** (`searched::borne_out`): its title stands on the first page, in a line or in up to three lines one after the other, as alike as a title on a first page must be for the library (`duplicates::on_page`, made of what `by_first_page` does), or it is the title of the metadata or of the name; and the family name of one of its people stands on the page or among the people the file names. What the services send back and the file does not bear out is dropped.
4. **Always probable, never certain**, with a reason of its own: *from the services, by its title* (`ReasonWord::Searched`). At most five, the nearest first. A hit that is a work of the library is proposed as that work, among the matches, with the reason added; the others are new references the services describe (`Proposal.found`), made with the file where they are chosen. The words sent are kept with the proposal (`Proposal.searched`); what went wrong in asking is among its notes.
5. **Words the writer types** into the field and searches again are searched as typed (`Query::Text`), and what they find is proposed as it is found, unfiltered: the writer chose them. Their reason says so: *from the words searched* (`ReasonWord::Words`).

### Many files: a box, never ticked from the start

The going-through has at its head, once the files are read, **Search by title where no number is found** (*the owner's word*: not ticked from the start). It is unticked each time the window opens, and nothing of it is kept. Ticked, the files still without a number that answered and without a certain work of the library are searched for in words, as one is, with the progress line and **Stop** the finding has (`files_identify` with `words`); each proposal it gives shows the words sent beside it. Unticking takes those proposals away, and what was decided of them. What the box found is kept apart from what the session keeps of the files (`files/searching.svelte.ts`, not `proposals` of `store.svelte.ts`), so that it does not stand there the next time unasked.

### A PDF dropped in is not searched in words

`import_pdfs` reads a PDF dropped on the window and looks up its number, as before, and sends no words: the writer did not ask for the words of its first page to be sent. Only the two ways above send words.

### One request at a time

Each service is asked one request at a time, from whatever thread, as the network client holds (`net.rs`); the catalogues and Crossref are different services and are asked together, as a search in words always asked them. A going-through of many files that searches in words is several requests a file: the progress line and Stop are enough.

### What was read is read once

What was found out of a PDF, what it says of itself and what the services said of its number, is kept by its hash while the application runs (`searched::PdfsRead`, in `AppState`), so that the box of the going-through, or a search again in the window, reads no file again, a scan through Tesseract least of all. A hash names one content, so nothing kept goes stale; what was cut short by Stop, or where the services could not be reached, is not kept. At most 4096 files are kept; past that, the kept are let go.

### The rows of a proposal are shared

The going-through is split along the row of a proposal: one work proposed, where it is from and why, and the words sent (`ProposedWork.svelte`), a work in a line (`WorkLine.svelte`), and the works proposed for a file in order (`proposed.ts`), which the new window uses as they are. The box is a component of its own (`TitleSearchBox.svelte`). `GoThroughDialog.svelte` is the shorter for it (663 lines to 622), and a work the services describe, of the number or of a search, is one more of a file's choices there, chosen by the same list as the works of the library.

## How the first page was made a search

Tried on 32 PDFs of articles fetched from arXiv, one at a time with a pause between: 18 well-known papers of many fields and 14 taken from the lists of six categories (the history of physics, economics, digital libraries, populations, statistics, astronomy). PubMed Central's PDFs could not be fetched by a program (its pages answer with a page that asks for a browser), and no books were to be had from the services the application asks, so books were not tried: the catalogues' half of the search is tried only by their kept answers. Each file's number was looked up for what the work is; then the DOI, arXiv number and ISBN were taken out of what was read, and the file searched for by its words alone, its name (*arxiv-0803.3911.pdf*) saying nothing. A search was counted found where the first hit kept had the work's DOI or its title, and wrong where it had another. The trial is the ignored test `trial_of_real_files` of `searched.rs`, which can be run again on any folder of PDFs.

| The first page sent as | Found | Wrong | Nothing |
| --- | --- | --- | --- |
| Its first forty words | 12 | 0 | 20 |
| Its first twenty words | 11 | 1 | 20 |
| Twenty words, then the next twenty, as settled | 12 | 1 | 19 |
| The same, a title of fewer than three words borne out by no page | 12 | 0 | 20 |

Of the twelve found as settled, four were found by the title and authors of the file's metadata and eight by its first page, one of them by the second twenty words (*Attention Is All You Need*, under a notice of the publisher's twenty words long). Forty words found that one at once, but the words after the title and the names, the addresses and the abstract, led Crossref's answers away from the work for others; twenty words led them nearer, and lost the work under a notice. The one found wrongly was a chapter titled *Estonia*, a line of the page of a paper on the geometry of Estonia: a title of one or two words stands as a line on too many pages, and is not borne out by a page since (`duplicates::on_page`). Of the twenty not found, five are works Crossref has under a DOI that arXiv names: one under another form of its title (*Beta Pic* on the page, *β Pictoris* at Crossref), one whose title is a formula, and three that Crossref did not give among its first ten for the words of the page. The other fifteen are papers of conferences that have no DOI at Crossref, preprints, or works published under another title: nothing was the right answer for most of them, and nothing wrong was proposed for any. A first page whose text is read badly (a font without its letters: *Abstra giv brie*) finds nothing.

## Why not otherwise

- *A PDF dropped in searched in words as well*: its first page would be sent without the writer asking; a dropped PDF is often a letter or a draft.
- *The first page asked as words of a search* (`Query::Text`): the catalogues are given every word to find in a title or a name, and find nothing for a page; Crossref's answers are kept only where they hold half the words asked for, and a right hit holds a few of a page's twenty.
- *The box ticked from the start*: the owner's word.
- *The writer's words kept only where the file bears them out*: the writer searched for them to find what the file does not say.
- *A hook to keep the services out of the scripts*: none of the scripts had one; `e2e/file-reference.mjs` checks a file matched by its name to a work of the library and the window's look, and the services may be asked by the name's words while it runs.

## Consequences

- A file of any kind named as files are, an EPUB as a PDF, is searched for in the going-through by its name's words where the box is ticked; only a PDF has metadata and a first page.
- `Proposal` carries `found`, `searched` and `read`; `files_identify` takes `words`; `file_find_reference` is new; `Reason` in the interface has `searched` and `words`.
- `e2e/files.mjs` finds the reference of the chapter in a folder named for its book through *Find its reference…*, no longer *Go through it…*.
