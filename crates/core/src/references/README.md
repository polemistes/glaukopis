# What a reference is

A work and what is known of it, and nothing of where it is kept: that is `library/`. The
lookup, the imports and the search for duplicates need only this.

| File | What it does |
| --- | --- |
| `entry.rs` | `Entry`, a reference as the library keeps it; `Draft`, one that is being made or changed, with its names taken apart; `Summary` and `EntryView`, as the window has them |
| `schema.rs` | The types and fields there are, from `resources/biblatex/schema.json`, which the window reads too |
| `keys.rs` | The key a work is cited by: which are good, and which is made for one that has none |
| `inherited.rs` | What a work has from the one it is in, which it names by its key (`crossref`): a chapter the title of its book, its editors, the year and the publisher. As BibLaTeX has it, and Pandoc |
| `collections.rs` | The collections: names with the ids of entries, one within another (`collections.json`) |
| `mod.rs` | `draft_from_source`: one entry from BibLaTeX that the writer typed |

BibLaTeX itself, its reading and writing, its names and dates, is `crates/document/src/bib/`,
and is called `crate::bib` here.

## What must be kept

- Fields are BibLaTeX's, by its names. A field that is not known is kept as it is.
- The fields that begin with `glaukopis-` are the application's own: the id, when it was added
  and changed, which entries were merged into it, what it is in Zotero. They are written in the
  library's file, and never shown or exported.
- An id never changes. Documents cite by it. A key may change.
- The type and the fields of the window's form and of this come from the one schema.

## Tests

`cargo test -p glaukopis-core --lib references::`
