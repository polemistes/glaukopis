# 0152 — The core writes Typst

Date: 2026-11-30. Status: built the same day. Stage 13 of `docs/plans/a-general-writing-program.md`. Changes 0005 (documents through Pandoc, the pages through Typst) in who writes the Typst; builds on 0023 (Typst within the application) and 0141 (Pandoc's citeproc makes the citations).

## Context

- The pages of the typesetting and the PDF were made in three steps: the core wrote the document as a tree in the shape of Pandoc's JSON (`document/pandoc.rs` and its neighbours, with what is Typst's own already in it as raw pieces); Pandoc wrote that tree as Typst, making the citations by its citeproc, placing the notes by `resources/pandoc/notes.lua` and turning the formulas from TeX on the way; and the core put the opening before it (`formats/typst.rs`) and had Typst, which is compiled in, set it.
- The plan needs the core to say what stands where on a page (arrangements, stage 14), and a device of Android to make its pages without Pandoc's writer (stage 19). The owner chose Pandoc's citeproc for the citations (0141).
- The plan had the writer made "from its own `Document`, beside `document/pandoc.rs`". Read closely, that would have been a second converter: the one there is some seven thousand lines (passages, lines and their numbers, what stands beside what, the parts, the title page), written once for every kind of document, and the citations come back from Pandoc as a tree of that same shape whatever is done.

## Decision

1. **The core writes the tree as Typst** (`crates/core/src/document/typst.rs`, `written`): one tree of a document for every kind of file, as before, and for the pages and the PDF a writer of the core's own in the place of Pandoc's. No second converter. What a later stage needs to say of a page it says in the tree, as raw pieces of Typst, and the writer writes them as they stand.
2. **Pandoc is asked for two things on the way** (`export/asked.rs`), and for nothing where a document has neither:
   - **The citations and the bibliography**, where the document cites: the tree goes through Pandoc from JSON to JSON with `--citeproc`, the style and the works, and comes back with each citation as the style writes it, a note where the style makes notes, and the bibliography in the block `refs`.
   - **The formulas**, which are written in the notation of TeX: each is given to Pandoc alone, in a small document of formulas, and comes back as Typst's mathematics (`resources/pandoc/formulas.lua`). A formula is turned once and remembered while the application runs, so a document set again after every change asks only for the new ones. One that cannot be read stands in the document as it was written, and the pages say so in the words the formula's panel uses.
3. **The notes are put where they stand by the core** (`document/notes.rs`), after the citations are made: at the end under their heading, before the bibliography, numbered or lettered, as `notes.lua` does it, which stays for the documents Pandoc writes.
4. **Every other kind of document is Pandoc's as before**: Word, Writer, LaTeX and its PDF, the web page, the e-book, Markdown; the sample of a reference style and what is copied in a style; documents brought in; the formulas shown where they are written.
5. **Where the core's writer differs from Pandoc's, on purpose**:
   - A typographic apostrophe and the dashes are written as they stand. Pandoc's writer wrote the apostrophe as a straight one for Typst to curl again, which the opening of the document turns off: every ’ came out as ' in the pages and the PDF. Mended by this.
   - What would begin a list, a heading or a term (`-`, `+`, `=`, `/`, `1.`) is escaped at the start of anything in brackets and after the mark of a list, not at the start of a line alone. An item of a list whose words begin with a hyphen became a list within the list, its hyphen gone; a note that began with one, a list in the note. Mended by this.
   - A hyphen before a question mark is written so that Typst does not read the two as a hyphen that may be left out.
   - A straight quotation mark is escaped, so that it stays straight whatever a file of Typst given away is later told about quotation marks.

## Held to what was there

- **Every document the tests make as Typst is written both ways** (`export/both_ways.rs`, in the tests alone, where Pandoc is installed): by the core, and as before by Pandoc's writer with its citeproc and `notes.lua`; both are set, and they must have as many pages, the same words on each, every run of text where it stood to a hundredth of a point, and every element beginning where it began. Pandoc is told there to write the apostrophe and the dashes as they stand, so that the comparison can be that exact. A text with everything a text can hold (every mark, every sign Typst gives a meaning, verse with its numbers, lists, terms, code, a table, equations, a row, two texts side by side, rich text, notes set against the look, citations of every kind) is set so with notes at the foot and at the end, a style that cites in the text, one that cites in notes and one that numbers, in one column and two.
- Of the 140 documents the tests set, what the core writes is, byte for byte, what Pandoc's writer writes when told the same about apostrophes, but for the escaped straight quotation marks; and so of the 109 documents the scripts of typesetting set in the running application, and of the large book of `e2e/large.mjs`, each kept while it was set and written again by Pandoc afterwards.
- The comparison goes when the two writers are meant to part; it is no second way to the pages, which have one.

## Consequences

- **Faster.** The large book of `e2e/large.mjs` (1.2 MB of Typst) is written by the core in 40 ms; Pandoc's writer took 1.5 s for the same tree, at every change while the typesetting pane is open.
- **The pages and the PDF of a document that neither cites nor has a formula need no program.** *Make a PDF* of a group of pictures and texts no longer needs Pandoc for its texts, unless one has a formula.
- A document with a citation or a new formula, where Pandoc is not installed, says that Pandoc is missing, as every document did before.
- The reason the least Pandoc was 3.1.10 (the first to write citations as Typst read them) is gone; an older one may do, and none was tried. It is left at 3.1.10.
- On Android (stage 19) what remains to be found for the pages is Pandoc for citations and formulas alone, as 0141 says for the citations; a formula is now in the same place.
- Nothing written before is read otherwise. Documents look as they did, but for the apostrophe and the two faults of lists above.

## Chosen in the building, to be told

- The writer writes the converter's tree, not `Document` (above).
- The formulas are Pandoc's to turn: no reader of TeX's mathematics is added to the core. A library that turns TeX into Typst's mathematics would be a new dependency and would set formulas otherwise than the panel shows them, which Pandoc reads too.
- A document that cites still passes whole through Pandoc, once, as JSON; no slower than before, when Pandoc also wrote it. Only what cites could be sent; it was not needed for the time it takes.

## What was tried

- `document/typst.rs`: paragraphs and empty lines; every sign of markup; what begins markup; headings, blocks and names; marks, notes, links, pictures; lists and terms; a table.
- `document/notes.rs`: notes at the end gathered before the bibliography, the note set to the foot left, the note made by a citation taken; a note set to the end lettered.
- `export/asked.rs`: formulas turned, one that cannot be read, nothing asked the second time and nothing for a document without formulas.
- `export`: a document that neither cites nor has a formula is set, and made a PDF, with no Pandoc; a formula, a citation and a file of Word each say that Pandoc is missing. Every test of the export with the pages held both ways.
- The scripts that reach the pages: `look`, `preview`, `figures`, `tables`, `notes-placed`, `numbers`, `verse`, `line-numbers`, `rich-text-look`, `parts-in-order`, `todo`, `highlight`, `snippets-book`, `print`, `document-types`, `one-form`, `look-pointed`, `the-document`, `huge-shared` and `large` pass. Three fail on checks that are older than this and read nothing it changed: `placing` and `pointers` expect a figure numbered in a plain document, which it has not been since 0140, and `kinds-of-passage` expects the small capitals of a speaker made of capitals, as in Times New Roman, where the plain document is now set in Libertinus Serif, which has its own. The documents they set were the same both ways.
