# Anonymize, Document properties, and the look of one element's part — the build plan

Asked for by the owner on 2026-12-11: read the last section of that day in `docs/brief.md`, *Anonymize is of the document …*, which holds their words. Four changes, built by one session without agents, a commit for each, in this order. About one ordinary session in all.

Read `CLAUDE.md` first (the map, how code is written, the checks and their order) and `docs/two-computers.md`; then record 0190, whose *What follows* names the two faults this mends. Words the writer sees are written in English and Bokmål together. Every change the writer can see goes into `docs/guide.md` in the same commit. One record at the end, *Anonymize is of the document*, its number taken after a fetch, with its line in `docs/adr/README.md`; it supersedes in part 0055, 0131 and 0154 (anonymity as a setting of the title's look) and the last point of *What follows* in 0190.

## 1. What is set of a part for one element holds

**The fault.** With *These changes hold for* at one element, as a chip pressed on the pages sets it, Look writes the change on the element, and the core asks only the document's look. `converter.extras.parts` is one table made of the document's format (`export/mod.rs`, `kinds::table(f)`), and whether a part has a page of its own is read from it in `document/pandoc.rs` (`section`, `part_section`), in `export/mod.rs` (`alone`, `own_page`, `f.title_own_page()`) and in `export/arranged.rs`. What the title block shows (authors, affiliations, editors and translators, date, abstract) is read from the document's format too, in `export/mod.rs` and, for one made deeper down, in `export/made.rs`, whose `f` is the document's. And the look of the element is entered before what is made of it only where the part is on a page of its own (`alone` in the loop of `prepare`).

**As it is to be.** Every row Look shows for a part holds for the element it is set on: one dedication on a page of its own and another not; the title block of one chapter without its authors.

- What holds where an element stands is its own look, or that of the nearest element over it that has one: the stretches of `Stretches` in `export/mod.rs`. `document/printed.rs` already works out the same for whether a name is printed, before anything is written. Do it that way for the parts: settle for each section and each part, before writing, what its part is there (`PartInfo`), rather than ask the looks in each place that writes.
- Enter the look of the element before what is made of it also where the part has no page of its own.
- The Look side needs nothing: `looksWithin` (`preview/documents.svelte.ts`) sends the looks already.
- In every kind of file where it can be: what a page holds (own page, what is shown) holds in all; Word and Writer cannot set one stretch in other type (`look_switch` says so), and that stays.
- Tests in the core, typeset and the pages counted, beside `a_part_on_a_page_of_its_own_…`: two dedications, one with its page turned off for its element alone, and the other way round; a title block whose element alone does not show the authors; in the PDF, LaTeX, Word and Writer.
- A script: `e2e/insert-part.mjs` has a check that turns the page off with the changes holding for the document. Add the same with *Only Dedication* chosen in the line *These changes hold for*.
- **Edit look** stays as it is: it opens with the changes holding for the document. Its record's reason for that (0190, point 9) is then only that this is what *Parts* in Look does; say so in the new record.

## 2. Anonymize is a setting of the document

**In Document properties**, under **Details**, after the contributors: a box **Anonymize** (*Anonymiser*), with no hint. Kept with **Save**, as the other details are.

- `DocumentSettings` (`project/model/types.ts`) gets `anonymous?: boolean`, written and read as `lineNumbers` is: the window (`AboutDocumentWindow.svelte`, with the line that says which element it is taken from), and the Org form (`org/properties.ts`, `ANONYMOUS`, with `org/fixtures.ts`). It is inherited down the tree as the contributors are (`documentOf`), so that a chapter typeset alone from an anonymized book is anonymous.
- **It is the document's, whole.** What is asked is what holds for the element the typesetting starts at; the same setting on an element under it says nothing there. `buildDocument` (`project/model/document.ts`) puts it on the document, and the core's `Document` has `anonymous`.
- **It takes every contributor out of everything that is made**: the title blocks, also those of chapters (`ExportAbout`, `details` in `export/made.rs`); the header and the footer (`Item::Author`, `Editor`, `Translator`); what the PDF, Word, Writer, LaTeX, the web page and the e-book say of themselves; and the images, which go in without what they say of themselves (`place_files` and `copy_picture`, record 0131). Today eight places ask `f.title.anonymous`. Let the contributors be taken out of the document once, before anything is made of it, so that nothing written after can forget to ask; then only the images ask the setting. Check that nothing else of a contributor remains (affiliation, e-mail, ORCID), and that a file exported with comments or changes names nobody, if any kind of file has them.
- The document itself, its file, its Org copy and what is shared keep the contributors: it is what is made for readers that is anonymous.

**Out of the style system.**

- `title.anonymous` goes from `TitleBlock` (`formats/mod.rs`), from every type in `resources/templates/`, from the contract, and from Look (`LookPanel.svelte`: the row *Anonymize the title block*, and `named`, by which the rows of the authors were hidden). The message `format-title-anonymize` goes in every language. `scripts/` checks of the templates, and `templates/come-to.json`.
- **Nothing turns it on but the writer**: choosing a type, or having one, never does. Fourteen types of journals and books set it today; they no longer do.
- What a type **requires** stays: `requirements.anonymous` says what a publisher asks for, as its limit of words does, and is no look. The checklist still says so where the type asks for an anonymous document and **Anonymize** is off (`checklist.ts`, which then asks the setting and not the format), and points to the new place: *… Turn on Anonymize in Document properties, under Details.* Its words no longer speak of the title block.

**What was written before.** A document whose own changes to its look say `title.anonymous` true gets the setting in its place, on the element that said it, as it is opened (`project/model/migrate.ts`, written the same by every copy of a shared document, as `contributorsOut` is); where they say false, the change is only taken away. A document that is anonymous only because its type made it so is no longer, and the checklist says that the type asks for it. A type of the writer's own, and the copy of a type a document holds, may still have the key: it is passed over. See that reading them does not fail, and that Look does not count it as a change.

- Tests: the core's of anonymity (`an_anonymous_front_page_…` and those beside it in `export/mod.rs`, `formats/typst.rs`, `reference.rs`) moved to the setting, and one that makes every kind of file of a document with an author, an editor and a translator, with a title block at the head and one of a chapter, the names in the header and a picture with Exif, and finds none of the names in any of them. Vitests of the inheriting, the Org form there and back, the conversion, the checklist.
- The script `without-details` sets `title.anonymous` in the format it exports with, and is to say it of the document instead; `templates` reads *Anonymous* among what a type brings, which stays.

## 3. The warning

Where **Anonymize** is checked in the window, and a contributor's name stands as text in the document, the window says so under the box: one line, and the elements it stands in, each to be pressed, as the checklist has them.

- Words, to be made better if better are found: *The names of the contributors stand in the text of:* and the elements. Nothing is said where there are none, and nothing is changed in the text.
- **It follows the window as it is**: checked, it says so at once, before **Save**; a name written anew among the contributors is looked for too. It is also there when the window is opened on a document that is anonymized already.
- **The checklist has it too**: where the document is anonymized, as it is kept, a remark of the same words and the same elements (`checklist.ts`), from the same function. Nothing is said when a document is exported or printed.
- **The names**: those of every contributor of what is typeset, whatever the role, also of the chapters that have their own. Each name whole, capitals or not; *Berge, Robert* as well as *Robert Berge*; and its last word alone where it is written with a capital. Whole words only: `search/matching.ts` has what a word is, and folds the letters with marks.
- **Where**: what would be printed of what is typeset (the elements under it that are not left out): the names of elements, the title and the subtitle written in Document properties, the text, notes, captions, tables, rich text and texts side by side; and the writer's own words in the header and the footer, set in Look, which are named *Header* and *Footer* and open Look there. The contributors' own works are not looked for: neither citations nor the bibliography are gone through. `walk` over `project.blocksOf` as the checklist does for quotations; a document of thousands of elements is gone through once as the window opens or the box or a name changes, a moment after the typing, never at a key.
- **Pressing an element** goes to it in the text. The checklist's `go` closes the window without keeping the details; here the details are kept first, so that the box just checked is not lost.
- A function of its own, beside the checklist (`document/names-in-text.ts`), with a vitest: each place a name can stand, the two orders of a name, a word that holds the name, an element left out, a chapter's own contributor, a work of the contributor's cited, which is not named; and one of the checklist's remark.
- A script of the whole of 2 and 3: a document with an author whose name stands in a preface and in a note; **Anonymize** checked, the warning naming both, pressed, and the text there; the name taken out, and the window opened again without it; exported to Word and to PDF, with no name in either.

## 4. Document properties easy to find

- **A button in the row over the text** (`project/SideBar.svelte`), at its end before Typesetting: **Document properties**, with the key **Ctrl+Shift+D** in its tooltip where the side has the focus. It stands in every view (text, diagram, timeline) and opens the window for what is typeset of that side, as Print and Export in **More** do (`documentAt`). The icon is one of Lucide's that no other button of the row has (the views have `FileText`): `FileCog`, or what is plainer. The end of the row is never cut, so see in the narrowest side that it still has room (`bar-fit.ts`, record 0171).
- **In the menu of a document in the list at the left** (`home/project-actions.svelte.ts`, `items`), after *Rename*: **Document properties…**, for the document whole. One that is not open is opened, as *Open* does, and the window with it.
- The right-click menu of an element keeps its entry, and so does the key.
- The guide: the chapter *Document properties* begins with the button, and the row over the text is described with it.
- A script: the button in the text and in the diagram, in a narrow side, and the entry in the list on a document that is not open.

## Checks

As `CLAUDE.md` says, in its order. `cargo test --workspace` and clippy as capped units, after reading `MemAvailable`: the tests of the core were killed while compiling at 5 GB with three jobs, and passed with `CAPPED_MEMORY=6G CARGO_BUILD_JOBS=1`. The scripts of the parts touched: `insert-part`, `templates`, `without-details`, `what`, `look`, `one-form`, `types-held`, `org`, `preview`, `parts-list`, those of the bar over the text and of the list's menu (grep for the buttons' words), `languages`, and the new ones. GitHub's tests pass before the work is called done. Push when they pass.
