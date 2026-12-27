# The document, as the core has it

The document itself, as the window hands it over, is a crate: `crates/document/`. All of it is
let through here, so that the core names it `crate::document`. Two things are added that need
the library:

- `bibliography.rs`: the works that a document cites, as the BibLaTeX that Pandoc reads
  (`gather`), and the works carried in the document (`carry`), so that the process that makes
  the pages needs no library.
- `samples.rs`: the little document that shows what a reference style does.

The export, the pages and the shell use `gather` and `carry`.

## What must be kept

- The library's entry is used where there is one, since it is the newest. What the document
  carries serves for the rest: so the works of someone one writes with are found.
- `gather` must come to the same with the library as without it after `carry`. The pages are
  made without one.
- **Pandoc changes no letter of a title.** In an English document it would put English titles
  into small letters as it reads BibLaTeX, before the reference style says anything. What it is
  given (`Bibliography::asked`) keeps it from that; the file that is given to the writer beside an
  exported document (`text`) has the works as they are.
- Two works with the same key get keys of their own in this document alone. Two ids of one
  entry are one work.
- A work inherits from its parent (`crossref`, `xref`), so the parents are in the file too,
  after their children.
- The works are told in an order that does not follow the text, so that what was answered of
  some of them can be used again when others are cited before them.

## Tests

`cargo test -p glaukopis-core --lib document::`, and those of the document itself with
`-p glaukopis-document`.
