# The store of files

Every file of the library: pictures, PDFs, documents, fonts. It knows no reference.
Which files belong to a work is known one layer up, in `library/`.

| File | What it does |
| --- | --- |
| `attachments.rs` | The store on the disk. A file lies by the hash of what it holds, so the same file is never there twice |
| `mod.rs` | The record (`Files`, in `files.json`): what a file is called, its folder, where it came from, its bookmarks. The folders. What kind of file it is, by its ending in the store |
| `figures.rs`, `figures/` | What an image is, how large, what a figure shows of it, and editing: turned, cropped, lighter, split in two; finding the fold and the slant of a scan. Functions of pixels |
| `small.rs` | Where the thumbnails lie. They are made in `images/` |

Where a file lies by its hash, and what a picture is, are in `crates/base/` (`stored.rs`,
`pictures.rs`), since the page engine asks the same.

## What others use

`Files`, `FileRecord` and `FileFolder`, which `library/` alone changes.
`attachments::{store_file, store_bytes, absolute, hash_bytes, hash_of_path}`, `kind_of`,
`store_paths` (a folder of files copied in), and `figures`. `Images` and `KeepImages` are two
traits by which whoever carries pictures (`onefile.rs`, `sharing.rs`, `readable.rs`) finds and
keeps them without knowing the library; `library/images.rs` answers them.

## What must be kept

- A file is never changed where it lies. What is made of it is a new file beside it, which
  says what it was made from (`made_from`).
- What an entry says of a file is its path in the store, so the path never changes.
- What the writer calls a file says nothing of what it is: its kind and its ending are those of
  the file in the store (`FileRecord::kind`, `FileRecord::ending`), on every computer.
- The record holds what the store cannot say. A record that cannot be read is set aside
  (`sidefile.rs`), and made anew from what lies in the store (`reconcile`).
- What came by the Inbox is marked so (`FileRecord::collected`), for the synchronization, which sends
  it first. It is listed, exported and removed as any other file.
- Copying a large file into the store does not hold the library: `store_file` and
  `store_paths` ask only for its folder.
- The formulas of light, contrast and colour are those the browser shows the edit with.
- An ending is added in the lists of `mod.rs`. A test in `import/document/tests.rs` holds
  that each of `DOCUMENT_ENDINGS` is a format that can be read.

## Tests

`cargo test -p glaukopis-core --lib files::`. The pictures they use are made in
`crates/base/src/testing/pictures.rs`.
