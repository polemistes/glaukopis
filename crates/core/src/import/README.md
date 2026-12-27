# What is brought in

References, documents, tables and notes from other programs, and what the PDFs of the library
may be. Nothing of the other program is ever changed.

| File | What it does |
| --- | --- |
| `mod.rs` | **References, in three steps**: the source is read into candidates, a plan compares each with the library, and the plan is applied after the writer has seen it |
| `bibfile.rs`, `zotero/` | The sources: a `.bib` file, and Zotero's own data |
| `pdf.rs` | What work a PDF is, by what is printed in it and what it says of itself |
| `proposals.rs`, `searched.rs` | Which reference a file belongs to: compared with the library, and searched for in words at the services |
| `document.rs`, `document/` | A document by Pandoc, in sections, with its pictures and citations |
| `notes.rs`, `notes/` | Notes from Obsidian, Joplin, Notion, Bear, Evernote, Keep and OneNote |
| `tables.rs` | A table out of a sheet or a text |
| `decoding.rs` | The letters of a file of text, whatever it was written in |

## What others use

The shell uses all of it, and has each as commands of its own (`commands/import.rs`,
`sources.rs`, `reading.rs`, `notes.rs`, `tables.rs`). `projectfile.rs` uses the words by which a likeness is told and
`fill_missing`; `ocr/` makes its documents in the shape of `document::Imported`; `ocr/` and `pdf/`
ask `pdf.rs` for the text of a page and what a file says of itself.

## What must be kept

- The writer sees what is to be done before it is done. An import that fails adds nothing.
- **Pandoc reads nothing but the file it is given** (`--sandbox`). What a document takes in from
  other files is read in `includes.rs`, from its own folder and below only. A document from
  someone else may name any file on this computer.
- Nothing is fetched from the network because a file names it.
- Zotero is looked for when the writer asks for it, and not before. Its database is copied and the copy is read.
- A PDF and OneNote's files are read in a child process.
- A key says something in its own file alone. A chapter that is added names its book by the key
  that the book has here, or has what it had from the book, where that is left out.
- What a file says of itself may be certain. Its name and its first page are only ever probable.
- A citation that cannot be made one of the library stays in the text as it was, under the mark
  `found` (`found/`).
- What the program has no place for is kept as text or left out, and the remarks say so.
- A format is added in `Format::of` (`document.rs`), and its ending in `files/mod.rs`.

## Tests

`cargo test -p glaukopis-core --lib import::`. The documents they read are in
`crates/core/tests/documents/` and the sheets in `tests/fixtures/tables/`. What needs Pandoc is
passed over where it is not installed.
