# How small things are written

One rule for each, used wherever it is met: in the library, the lookup, the imports, the reading of
PDFs and the export.

| File | What it has |
| --- | --- |
| `identifiers.rs` | DOI, ISBN, arXiv: what each is, and the one form it is kept and compared in |
| `locators.rs` | What a citation points to in a work, in the words of each language |
| `pages.rs` | Ranges of pages, with their dash |
| `languages.rs` | The names of languages that babel knows |
| `entities.rs` | `&amp;` and its like |
| `words.rs` | What counts as a word |
| `kinds.rs` | What the files of other kinds than the PDF, those that are made and those that come in, ask of a few kinds of paragraph and of words by their ids: how each groups its paragraphs there, and the name of its style. Nothing else in the program knows a kind by its id |
| `times.rs` | The time, as records have it |

Numbers in Roman letters are in `crates/base/`, since the page engine needs them, and are let
through here.

## What must be kept

- These are functions of what they are given: they read no file but the terms that are built in.
- Words are counted as the window counts them. Both are tried against
  `crates/core/tests/fixtures/words.json`.
- A second rule for any of these is never written elsewhere.

## Tests

`cargo test -p glaukopis-core --lib written::`
