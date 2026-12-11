# Parts, the title block, and the look of a part — the build plan

Asked for by the owner on 2026-12-11: read the section of that day in `docs/brief.md` named *parts, the title block, and the look of a part*, which holds their words and what was decided. Four changes, each small, built by one session without agents, a commit for each, in this order. About one to one and a half ordinary sessions in all.

Read `CLAUDE.md` first (the map, how code is written, the checks and their order) and `docs/two-computers.md`. Words the writer sees are written in English and Bokmål together; the other languages follow in their next round. Every change the writer can see goes into `docs/guide.md` in the same commit, in the guide's own voice. One record at the end, *Parts and the title block*, its number taken after a fetch, with its line in `docs/adr/README.md`; it supersedes in part what the records of the parts and of the title page say of the name *Title page* and the word *kind* for elements.

## 1. A part on a page of its own: what it makes, then its text, then the page break

**The fault.** A part that stands on a page of its own (*On a page of its own* in its look: the title page where it is set so, a dedication, an epigraph, a copyright page …) is broken off wrongly:
- with no text of its own, the next element follows on the same page;
- with text, its text goes to the next page, after a page break written straight after what the part makes.

**As it is to be.** On the part's page: what the part makes (for the title block, the title, the subtitle, the contributors and the date; for a part Glaukopis makes nothing of, nothing), then the element's own text. Then the page break, and the next element begins on the next page. The same whether the element has text or not.

- Where it is written for Typst: `crates/core/src/formats/typst.rs` (the show rule of `<gk-front>` where the title is on a page of its own, around `title_own_page`; and the opening of a part on a page of its own, the `own_page` of `templates::kinds::resolve`), and the text of an element in `crates/core/src/document/typst.rs`. Find where the break is written and where the element's text is written, and put the break after both.
- **In every kind of file**: the PDF and the pages, LaTeX (`export/latex.rs`, `document/placing.rs`), Word and Writer, the e-book (the tree of `document/pandoc.rs`, `export/frames.rs`). Each puts the element's text on the part's page and breaks after it.
- Tests in the core beside each: a part on a page of its own with no text, then an element after it, two pages; with text, the text on the part's page and the next element on the next. Typeset, not only written: count the pages of the PDF, as the tests of `export/` do.
- The script of the typesetting pane whose part this is (`grep -l` *On a page of its own* in `e2e/*.mjs`); look at its screenshots.

## 2. *Title page* is called *Title block*

The part's name, in every word the writer sees: `parts-title-page`, `preview-what-front`, `template-generated-title-page`, `format-title-anonymize` (*Anonymize the title block*), `checklist-anonymous`, the comments of `document.ftl` and `checklist.ftl`, any core word (`core-*.ftl`), and the guide (about twenty places: grep *title page*). An element made by *Add a part* is named *Title block*. Bokmål: *Tittelblokk* (check `locales/GLOSSARY.md`, and write the word there).

- The id of the part, `title-page`, stays as it is in the code, the types and the documents: only the words change.
- *On a page of its own* stays a choice of its look, off unless the document type sets it. **Every book has the title block on a page of its own** (the owner, 2026-12-11): *Academic book* (`resources/templates/book.json`) sets it, as *Novel* does (`"parts": { "title-page": { "ownPage": true } }` in its look), and the types of publishers' books, which are based on it (Bloomsbury, Brill, Cappelen Damm, Routledge, SAGE, Universitetsforlaget), follow it; check that each does in what a type comes to (`Templates::comes_to`), and run `scripts/` checks of the templates. The other types stay as they are.
- What the guide says of the half title is unchanged.

## 3. Every kind of an element is a part

In every word the writer sees, what an element is in the document is its **part**, never its kind: *kind* is left to paragraphs and words (*Paragraph kinds*, *Words kinds*).

- The element's menu (`src/lib/project/elements.ts`): **Part** for *Kind*, **New part…** for *New kind…*, **Parts of this document…** for *Kinds of this document…*, and *Change the part* and the like.
- The dialogs (`KindDialog.svelte`, `KindsDialog.svelte`) and their words (`locales/*/kinds.ftl`): *Parts of elements*, *New part*, a part of your own; the examples and the hints said anew so that they speak of parts (a part is what an element is in the document: a chapter, a scene, an abstract, an appendix, or one of your own with a name and a colour; *In the document* says what it is when printed, and one that is *nothing in particular* is printed as an ordinary section).
- Everywhere else an element's kind is named to the writer: the label over an element's title, the tooltip of an element (`ElementTooltip.svelte`), the outline, the diagram, the keys (Ctrl+Alt+digits in the sheet of keys), the checklist, the search, the guide (the chapters of the kinds of elements, of the diagram, of Look's *Parts*). Grep the English words *kind* and *kinds* in `locales/en/` and decide each by whether it speaks of elements.
- The code keeps its names (`kind`, `KindDialog`, the messages' names): only the words change.

## 4. *Part* in the Insert menu

The editor's **Insert** (`src/lib/editor/WritingTools.svelte`, `editor-insert`) has a submenu **Part**:
- first the parts the document type suggests, in its usual order, under the type's name, so that they are seen to be the type's;
- a separator, and every other part that comes with Glaukopis;
- a separator, and the document's own parts, in their colours.

The order and the lists are those of **Add a part** in Look (`src/lib/look/ContentsSection.svelte`, `type-parts.ts`): read them from there, so that the two never differ. Nothing marks a part the document has already.

**Where the new element is placed**: after the element being written in, at its level, as its next sibling. Written in the text of the document's own top, which has no level beside it, the new element is the first element under the top, so that it stands first in the document. It is made as *Add a part* makes one: an element of the part, named after it (and for a table of contents, a list or a bibliography with the word documents print over it, in the language of the document). One step of undo.

- A vitest of the menu's order and separators, and of where the element is placed (after an element among siblings; from the top's own text, first under the top).
- A script, or the script of the parts: Insert, Part, a part of the type, and the tree and the text show it where it was placed.

## 5. *Edit look* on the part's name, and in the element's menu

- **On the name of the part over an element's title** in the text (`src/lib/project/text/TextSection.svelte`, its `kindLabel`): where the pointer is over the name, a small button **Edit look** stands beside it. Pressed, it opens the typesetting pane, in the window where it is, with Look at that part, brought to the top with its rows, as a press on a chip of the preview does now (`lookAt` in `src/lib/preview/PreviewPanel.svelte`, `lookFor` in `src/lib/preview/spots.ts`, `lookUi.open` with `part` in `src/lib/look/look.svelte.ts`; the pane in its own window, `src/lib/typesetting/`). Where Look already opens a part by its id, use that; where a part of one's own has no place there, open Look at *Parts* with that part's rows.
- **In the element's menu**, beside **Part**: **Edit look**, doing the same for the element's part; not offered where the element has no part.
- Words: `Edit look` (*Rediger utseende*), with no hint.
- A vitest of what is asked of Look for a part, and the script of the typesetting pane: the button shown under the pointer, pressed, Look open at the part.

## Checks

As `CLAUDE.md` says, in its order: `cargo test --workspace` and clippy (heavy builds capped: `CAPPED_MEMORY=…` after reading `MemAvailable`, one capped unit at a time; another session may be building the app for Android and running the emulator), `pnpm check` and `pnpm test`, the scripts of the parts touched (the typesetting pane, Look's parts, the element's menu, the text view) and `languages`. GitHub's tests pass before the work is called done. Push when they pass.
