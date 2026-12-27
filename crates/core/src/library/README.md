# The library

The references of the writer, one library for all projects, in one BibLaTeX file that any
other program can read. It lies over the store of files (`files/`) and over what a reference is
(`references/`), and is the only place that knows which files belong to a work.

```text
library/library.bib         the references
library/collections.json    the collections
library/files.json          what is known of the files, and their folders
library/attachments/        the files, by the hash of what they hold
library/small/              thumbnails, made when they are asked for
```

| File | What it does |
| --- | --- |
| `mod.rs` | `Library`: opening, saving, adding, changing, merging and removing references; their files; files named, copied, moved and removed; `FileView`, a file with the references it belongs to |
| `images.rs` | The library as where images are found and kept (`Images`, `KeepImages`) |
| `fonts.rs`, `profiles.rs` | Fonts, and the profiles of printing presses, that documents carry |
| `notebook.rs` | The files that the Inbox and the notebook hold, beside the library or alone |
| `elsewhere.rs` | What the writer's other computers wrote. Only `sync/` uses it |
| `export.rs` | Files exported into a folder, named by their references |
| `migration.rs` | The pictures of earlier versions, taken in once |

## What others use

`Library`, mostly behind a `Mutex` that the shell owns. The functions that take
`&Mutex<Library>` (`edited`, `split_edited`, `smaller_copy`, `fonts::take_in` and others) hold
it only while they look a file up and while they keep what was made, never while they work on
pixels.

What touches only files is here too, and not in `files/`: it is saved with the library, counted
with it (`writes`), and gives the file with its references.

## What must be kept

- **Changes by hand in `library.bib` are taken up.** Whatever changes a reference calls
  `refresh` first, which reads the file again where it differs from what was last read.
- **Nothing that could not be read is lost.** What the file holds besides entries, and what
  could not be understood, is written back as it stood. A file not in UTF-8 is copied aside
  first. Where the files cannot be read again, as while their disk is away, what is held
  stays as it was (`load`).
- All or nothing: an import that fails halfway adds no entry, and a merge that is refused keeps
  both.
- Whatever is written goes through `save`, `save_collections` or `save_files`. They count the
  writing, by which `sync/` sees that something was written, and tell the windows (`changes.rs`).
- What is looked up by key and by likeness is worked out once (`keys`, `index`) and thrown away
  by `reindex` and `save`. A new way of changing the entries must do the same.
- A work that names the one it is in (`crossref`) says little by itself. Where the other is
  removed it is given what it had from it, and what a document keeps of a work has that too
  (`by_itself`, `kept`).
- Removing a reference leaves its files, unless that is asked for. A file leaves the store by
  `remove_file` and `remove_files`, and one that the notebook holds stays there. Besides these,
  only the sweep of `notebook.rs` and `replace_file` take a file away.
- A file that the record knows and the store has lost is there again when its content comes
  again, by whatever way: what stores one asks `under_its_name` where it lies, since the
  references name it by its path.
- `elsewhere.rs` stamps no time and makes no name: what it writes is what the other computer
  wrote, or it would be sent back as a change made here.

## Tests

`cargo test -p glaukopis-core --lib library::`. How the library is kept the same on several
computers is tried in `crates/server/tests/synchronized_library.rs`.
