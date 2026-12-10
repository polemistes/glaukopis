# Nothing on a page before it is placed: fields, lists by where they stand, and document types as examples — the build plan

From the owner's words of 2026-12-10 (the last section of `docs/brief.md`: read it first). Today the document types and Look decide what appears on a page, and offer switches to turn it off. This plan turns that round. The writer places what the program can fill in, each thing filling itself in from where it stands; Look says how what is there looks; a document type is a saved example. Everything there is today is still offered.

Nothing of it is built. The next free record was 0180 on 2026-12-10; take the number after a fetch (`docs/two-computers.md`).

For whoever builds it: read `CLAUDE.md`; then in the brief the sections of 2026-11-22 (*one name, one form, and nothing on the page that was not put there*), 2026-11-29, the two of 2026-11-30 (*one chain of document types*, *arrangements*) and the last; then the records 0038, 0055, 0057, 0059, 0118, 0119, 0140 and 0149 to 0155, and in the guide *What goes into the document*, *What you are writing* and *The look of a document*. Build the stages in their order, one at a time; each leaves an application that works. Commit every step. Where this plan and the code disagree about what stands in the code, the code is right and the plan is mended in the same commit. **Every stage asks first**: it begins by putting its questions under *For the owner* to the owner, each with how the thing is today, and waits for the answers; what the owner did not ask for is asked, not built (`CLAUDE.md`, *With the owner*). Each stage is given its detailed part here (the files, the words, the checks) when it is begun, after the code it touches has been read, and its record when it is built. Each ends with the checks of `CLAUDE.md`, the guide, the words in English and Bokmål, a record, and a short list for the owner of what was built and what to try. Never the owner's data.

**Above the stages**: a need of one kind of publication is never answered with a switch, a setting or a document type made for that kind. Ask what general thing a writer would place to have it, and make that. Where there is none, say so to the owner and build nothing for it.

## The rule

Decided by the owner on 2026-12-10.

1. **Nothing made by the program is on a page before it is placed.** The plain page has no title, and numbers no pages until a page number is placed.
2. **What is placed fills itself in from where it stands.**
3. **Look says only how what is there looks, and how the page is.**
4. **A document type is a saved example**, made of the same things anyone can place.
5. **Everything there is today is still offered.**

The words: the small things that fill themselves in are **fields**. What is made of an element is **typeset**; *print* means the printer.

Most documents need none of this: the writer types what is wanted on the page.

## What there is to place

- **Fields**, in a line of text or in a frame: the title, the subtitle, the authors, the editors, the translators, the date, the keywords, the page number. A field in a text speaks of the element it stands in. In a header or a footer it speaks of the whole document, or of the chapter the page is in, as now.
- **Parts that make a list**: contents, list of figures, list of tables, works cited, notes. Each lists what is in the element it stands under.

Both are found under *Insert*, where the writer is writing, not in Look. What is left of options sits on the thing itself: a field of authors says whether it shows affiliations.

| Today | Then |
| --- | --- |
| The title block, with seven switches | The title where a field for it is placed: in a text, or on a title page whose lines are fields |
| Footnotes or endnotes, said once for the whole document | Notes at the foot of the page, unless a part *Notes* is placed; then they are gathered there |
| A bibliography that counts only for the element typeset from | *Works cited* wherever it is placed, listing what is cited in the element it stands under |
| A line of the contents, fixed | A line made of the pieces chosen: number, name, authors, page |
| The page number, there unless turned off | A field in the footer |
| A document type that decides what appears | An example to start from, or to take parts from |

## What stays as it is

- **The names of the elements under the one typeset from are its headings**, by level and by the element's own word (records 0065 and 0153). They are the writer's own, placed by making the element.
- **Typesetting anonymously is a setting**: fields of people then show nothing.
- **Every document type stays**, each with its look and its checklist, and choosing one is still one choice.
- **How each thing looks**, in the one form (record 0150), and where a change of look holds (record 0059).
- **The header and the footer**, which already hold pieces in places (record 0057), and **the parts that are elements placed in the tree** (record 0118). These two ways are made the only ways.

## What the kinds of file can do

Said in Look where it applies, as the arrangements say it.

- **Word, Writer and e-books** get the words a field came to as ordinary text.
- **In Word**, a contents whose line is other than number, name and page does not make itself anew.
- **The page number** is a field only where a page is known: in a header, a footer and a frame.

## How it stands in the code

Read before a stage is begun; the code is right where this is not.

- **A look**: `crates/core/src/formats/mod.rs`, `DocumentFormat`. In it: `title` (`TitleBlock`: its look in the one form, and the seven switches `printed`, `show_authors`, `show_affiliations`, `show_roles`, `show_date`, `show_abstract`, `anonymous`); `notes` (`NoteKind`, footnotes or endnotes, and their look); `header` and `footer` (`Margin`: three places, each a list of `Item`: `PageNumber`, `Title`, `Subtitle`, `Author`, `Editor`, `Translator`, `Chapter`, `Date`, `Text`); `kinds`, how each kind of paragraph and of words looks (`formats/kinds.rs`); `parts`, how each kind of part looks; the arrangement of the page (`formats/arrangement.rs`: a `Frame` holds the heading, the next thing, or an `Item`).
- **What an item says**: `Particulars::words` in `formats/typst.rs`, the one place in the core that gives the words of the title, the subtitle, the authors, the editors, the translators and the date.
- **The kinds of elements that make a document**: the catalogue in `crates/core/src/templates/kinds.rs`, the same in `src/lib/project/parts.ts`. Those the core fills in are `title-page`, `half-title`, `keywords`, `contents`, `list-of-figures`, `list-of-tables` and `bibliography` (`GeneratedPart` in `templates/mod.rs`, which also has `Body` and `Notes`, of no kind).
- **A document type**: `Template` in `templates/mod.rs` (`contents`, `kinds`, `passage_kinds`, `kind_keys`, `requirements`, `outputs`, `look`); the 54 files of `resources/templates/`; what a type comes to in `templates/chain.rs`, held by the snapshot `templates/come-to.json`; `scripts/check-templates.mjs`. Thirteen of the files say endnotes, and 45 set a switch of the title. In the interface `src/lib/document/` (`DocumentType.svelte`, the chooser; `brings.ts`; `templates.ts`; `checklist.ts`) and `src/lib/look/type-parts.ts`.
- **The document handed to the core**: made in `src/lib/project/model/document.ts` (its head says the rules: which elements are parts, and that a part deeper than directly under the element typeset from "is of the element it stands under, and is printed when that is the document"); received as `Document`, `Section`, `Part`, `Placed` and `Inline` in `crates/core/src/document/mod.rs`. The document has the title, the subtitle, `title_printed`, the contributors, the date, the keywords and the identifiers of the element typeset from, and of no other.
- **The title**: written by the core for every kind of file in `crates/core/src/export/mod.rs` (`title_page`, `title_pieces`, `role_lines`, and the loop over `Item::Made(…)` that places what the core makes), as paragraphs in the styles *Title*, *Subtitle*, *Author*, *Affiliation*, *Role* and *Date* for Word and Writer, by `\maketitle` for LaTeX, by classes for the web and the e-book, by labels for Typst (`formats/typst.rs`, the opening).
- **The notes**: `document/notes.rs` (`place`: at the end they are gathered under one heading before the bibliography), the same for what Pandoc writes in `resources/pandoc/notes.lua`; one note set to the other place by `Inline::Footnote { place }`; the script `e2e/notes-placed.mjs`.
- **The citations**: one run of Pandoc with citeproc over the whole document, the bibliography in the block `refs` (`export/asked.rs`, `citations`); the works gathered in `document/bibliography.rs`. Pandoc has `pandoc.utils.citeproc` for a filter that makes the citations of a part by itself (seen in 3.11).
- **The contents and the lists**: for Typst an outline written where the part stands; for Word, Writer and the web made by Pandoc at the head and moved to a mark (`export/after.rs`, `placed_lists`); for LaTeX its own commands.
- **A thing in a line that fills itself in**: the cross-reference, `crossref` in `src/lib/editor/schema.ts` and `Inline::CrossRef` in the core. A field goes wherever it goes. In the interface: `editor/commands.ts`, `plugins.ts`, `views.svelte.ts`, `RichText.svelte`, `WritingTools.svelte` (the *Insert* menu), `project/model/text.ts`, `blocks.ts`, `html.ts`, `portable.ts`, `project/text/heading.ts`, `holds.ts`, `MapText.svelte`, `project/ElementBox.svelte`, `org/inline.ts`, `mindmaps/html.ts`, `history/`, `review/drawn.ts`, `search/`, `spelling/drawn.ts`, `shell/keys.svelte.ts`. In the core: `document/mod.rs`, `document/pandoc.rs`, `export/mod.rs`, `import/document/convert.rs`.
- **The form of the texts**: `src/lib/editor/form.ts`, `FORM = 3`; a version opens no text of a later form.
- **Look**: `src/lib/look/LookPanel.svelte` (`titleRows`; the rows of the notes; the items of the header and the footer), `look/has.ts` (what a document has, by which Look shows its parts), `look/rows.svelte.ts`.
- **A clone**: an element that stands for another, with the original's branch in its place; of its own it has its name and nothing else (`project/model/document.ts`, record 0065).
- **Scripts that read a title, notes or a bibliography on the pages**: `copying`, `editors`, `document-types`, `files`, `found`, `look`, `presentation`, `notes-placed`, `parts-in-order`, `one-form`, `templates`, `preview`, `what`, `the-document`.

## The stages

| Stage | What |
| --- | --- |
| 1 | Fields in a text; the title made of them; the plain page with nothing on it |
| 2 | Lists by where they stand: works cited and notes under any element |
| 3 | Lines made of pieces: the contents |
| 4 | Document types as examples; *Insert* gathers what can be placed; Look pared down |

The order matters: the title must be made of fields (1) before a type's example can hold it (4), and the parts under an element must be typeset with it (2) before the contents is given more to say of each (3).

### Stage 1 — Fields, and the title made of them

**What the writer sees.** *Insert* has *Field*, with the title, the subtitle, the authors, the editors, the translators, the date and the keywords. A field stands in the line as a cross-reference does: it shows its words, marked as filled in, and is not written in. Pressed, it says what it is, leads to where its words are written (*Document properties*), and can be made plain words. A title is typeset where a field for it stands and nowhere else: in any text, or on a title page, whose lines are fields the writer moves, deletes and writes between. The plain page has no title and no page number.

**The field.**

- **Stored** as a thing of its own in a line of text, as a cross-reference is, saying what it is and, for people, what of them is shown: their names, or their names with their affiliations. How names with affiliations stand in a line is settled when the stage is begun, by how the title page sets them today.
- **Whom it speaks of**: the nearest element, from the one whose text it stands in upward, that is no part of the catalogue. So a field on a title page speaks of the element the title page belongs to. Its words come by the rules there are: the title and the subtitle are that element's own, the contributors, the date and the keywords those of the nearest element above that says them.
- **Filled in where the document is made** (`project/model/document.ts`, which knows every element's details): the core is handed the field with what it is and the words it came to, writes the words, and leaves out those of people where the document is typeset anonymously. Where the writer writes, the same words are shown as they change.
- **With nothing to say**, it shows its name in grey where the writer writes and nothing in the document; a paragraph that holds nothing else is then not set.
- **In every kind of file** its words are ordinary text. The properties of a file (its title, its author) are set from the details of the document as now.
- **The items of the header, the footer and a frame are fields** by the same names, from one list in the interface; the page number and the chapter are offered only where a page is known, which is there.
- **In the Org copy** a field is written as Org's own macro where it has one (`{{{title}}}`, `{{{author}}}`, `{{{date}}}`) and as a macro of its name otherwise, and read back.

**The lines of a title are paragraphs of kinds**: *Title*, *Subtitle*, *Author* (for the lines of people) and *Date* join the kinds of paragraph, each with its look in the one form, taken from what `title` says in each look today. They are any text's to use: a title typed by hand in a paragraph of the kind *Title* looks as one made of a field.

**The title page** is an element of its kind that holds what the writer puts in it. Added, it begins with the lines its document type says (stage 4 makes that the type's example; here each type's file says them, converted from the switches its look has): the title, the subtitle, the authors with their affiliations where the type shows them, the editors and the translators where it shows those, and the date where it shows it. *On a page of its own* stays how the part looks. With an arrangement of its own, its frames take its lines in their order, and a frame may hold one field by itself, as now. The half title begins with the title's field alone, the keywords with their word and their field. A presentation's type has its title page on a page of its own, as now.

**What goes.** The title that stands at the head where no element places it (records 0154 and 0155). From the looks, `printed`, `show_authors`, `show_affiliations`, `show_roles`, `show_date` and `show_abstract`; from the document, `title_printed`, and with it *Name as a heading* of the element typeset from, which has nothing left to say. For the elements under it *Name as a heading* stays. The abstract is typeset where its element stands, as every part is.

**The plain page.** The plain document consists of its text. Its footer is empty; *Pages are numbered*, among the first rows of Look, places the page number in the middle of the footer and takes it away again. Every other document type keeps the page number it has today, said in its own look, so that only the plain page changes.

**Checks.** The core's tests of the title in `export/mod.rs` restated; `export/both_ways.rs`; the snapshot of what every type comes to; a new script `e2e/fields.mjs`; the scripts named above that read a title on the pages; `languages`.

### Stage 2 — Lists by where they stand

**What the writer sees.** *Works cited* placed under an element lists what is cited in that element, and is typeset there whenever the element is. *Notes* is a part to place, as the bibliography is: where it stands, the notes of the element it stands under are gathered; where there is none, notes stand at the foot of the page. A contents or a list of figures placed under an element lists what is in that element.

**The rule**: a part that makes a list lists what is in the element it stands under, and is typeset wherever that element is typeset. One under the document lists the whole document's.

- **Works cited.** Each lists the works cited in its element, with ids of its own, and a citation leads to the nearest list above it.
- **Notes.** `notes` joins the kinds the core fills in, named *Notes* in the language of the document when it is added. Notes gathered by it are numbered within it. Foot or end leaves the looks; the thirteen document types that say endnotes get the part in what they consist of. A single note set to stand at the other place keeps its say.
- **Contents and lists of figures and of tables** under an element list what is in it. Where Pandoc makes the list for the whole document (Word, Writer, the web), a list under an element is written by the core as a list of its own.
- **What goes**: the rule that a part deeper than directly under the element typeset from is passed over. What it serves today, a chapter that has a title page and references for when it alone is typeset, is done by a clone of the chapter with those parts under the clone: a clone has parts of its own from this stage.

**Checks.** `e2e/notes-placed.mjs` restated; a new script for a document of three parts, each with notes and works cited of its own; `parts-in-order`, `found`, `look`, `languages`; `export/both_ways.rs`; `export/citations_measured.rs`, which is run when asked.

### Stage 3 — Lines made of pieces: the contents

**What the writer sees.** Where the look of the contents is set, its line is made of pieces in an order, added as the pieces of the header are: the number, the name, the authors, the page. It comes as it is today: number, name, page.

- **The authors of a line** are those the element listed says of its own, and none where it says none.
- **For the pages**, the core writes the lines itself. **For Word and Writer**, a contents whose line is other than number, name and page is written as a list of its own. On the web and in an e-book it is a list of links.
- **One vocabulary**: the pieces of a line, the items of the header and the footer, and the fields of a text are the same things by the same names.

**Checks.** The script of stage 2 goes on to the contents of its document: each part with the authors it says of its own.

### Stage 4 — Document types as examples; *Insert*; Look pared down

**What the writer sees.** A document type is what it looks like and what it consists of, with what each part begins with; nothing in it happens by itself. *Insert* has everything that can be placed: the fields, and the parts (title page, contents, lists, works cited, notes, and the others of the catalogue). Look has what says how things look and how the page is, and nothing that says whether a thing is there.

- **A type's file says what each of its parts begins with**, as stage 1 began for the title page: its lines, of kinds, with their fields and the words between them. A type of the writer's own, saved from a document, keeps those of the document's title page, half title and keywords, and of every other part its kind alone.
- **A part is added from *Insert*** as *Add* in Look adds it today, and moved in the tree as any element is.
- **What leaves Look**: the list of parts to add, which is *Insert*'s and the chooser's. How each part looks stays.
- **The chooser** says of each type what it consists of, as now.

**Checks.** `document-types`, `templates`, `one-form`, `look`, `parts-in-order`; the snapshot of what every type comes to; `scripts/check-templates.mjs`; `languages`.

## What becomes of what is there

Told to the owner as each stage is told. Nothing is lost or damaged; one thing is not opened.

- **A project with a field in it is not opened by a version before stage 1**, which says that a newer version is needed. Everyone who shares such a project needs the new version.
- **A document that relies on the title standing by itself has none** until a field or a title page is placed (stage 1). The details it says are kept.
- **A document whose look says endnotes has its notes at the foot of the page** until *Notes* is placed (stage 2).
- **A part under an element that was meant only for when that element alone is typeset** is typeset with the whole from stage 2, until it is moved under a clone.
- **A document type of the writer's own** loses what it says of the title's switches (stage 1) and of foot or end (stage 2); what it consists of, and how it looks otherwise, are kept.

## For the owner

Asked as each stage begins, each with how it is today. None is built before it is answered.

*Stage 1*

1. **A document type chosen for a document already begun**: are its parts put in at once, or listed to be added, with one press for all of them? Today they are listed, each with *Add*, and only the title appears by itself. Advised: listed, with one press for all.
2. **Does the plain document suggest any parts?** Today the chooser says of it *Title page · The text · Notes · Bibliography*, and Look offers the title page and the bibliography to add. Advised: none; it is the text, and every part is in reach all the same.
3. **Where *Anonymous* stands**, once the switches of the title page it stands among are gone.
4. **Are the identifiers of a document fields too?** The publisher, the place, the ISBN, the DOI and any other a document names stand in *Document properties* today and go into the files as their properties; on a page they stand nowhere unless they are typed.
5. ***Edited by* and *Translated by***: a field shows names. Are the words before them typed by the writer, and brought by a type's example in the language of the document (advised), or said by the field itself?

*Stage 2*

6. **A second form of a text as a clone with parts of its own.** With every part typeset where it stands, a chapter can no longer have a title page and references that show only when the chapter alone is typeset, as it can today. The stage gives that to a clone of the chapter, which today has nothing of its own but its name. Is that the way?
7. **The citations of an element that has its own works cited**: made by themselves, so that the first mention of a work there is in full and a style that numbers its works begins at 1 there; or as in the whole document, where a work is in full once and a part's list of numbered works has gaps. Advised: by themselves, as the list is.

*Stage 3*

8. **Captions**: what is said of a picture or a table is written today as its word, its number, what stands between, and the caption, by settings of Look. Does that become a line made of pieces, as the contents' is? Advised: leave it; the settings already say what stands there and in what order.

*Stage 4*

9. **A new project of a document type** (the default type of the settings, or one chosen as it is made): does it begin with the type's parts placed? Today it begins empty.
10. **Where a part added from *Insert* lands**: last under the element the cursor is in, as *Add* does today, or where the cursor is.
11. **Do the requirements of a document type leave Look** for the checklist of *Document properties*, where they are counted? Today they are set under *Parts* in Look.
