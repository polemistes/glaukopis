# What is made of files with more than the files themselves

Two things that need the store of files and, besides, what draws PDFs or a child process.

- `small.rs`: the thumbnail of a file, an image or the first page of a PDF, 480 pixels wide at
  the most. Made when it is first asked for, and kept in `library/small/`.
- `batch.rs`: many images at once, for the pages of a scan: the slant and the fold of each found
  (`find_folds`), and each edited, and split in two where it is asked for (`edit_all`).

The shell (`commands/files.rs`, `commands/splitting.rs`) uses these three functions, and
`tasks.rs` the two tasks of `batch.rs`.

## What must be kept

- A thumbnail needs no library, only its folder, so that a list is quick while a PDF is drawn.
  Two who ask for the same at once have it made once. Where it lies, and that it goes with its
  file, is in `files/small.rs`.
- The work of `batch.rs` is done in a child process, with a limit of time and memory. An image
  that cannot be read is no failure of the whole: it is given as none. A run that is stopped
  keeps nothing. What was made is entered in the library by the one who asked.

## Tests

`cargo test -p glaukopis-core --lib images::`, and `--test image_batch`, which starts a real child.
