# What is done to a PDF as a file

A copy of a PDF made otherwise than it was: smaller, without what the writer chooses, or its
pages as pictures. Reading what stands on its pages is `ocr/`; finding out what work it is, is
`import/pdf.rs`.

| File | What it does |
| --- | --- |
| `smaller.rs`, `smaller/` | *Make smaller*: its images made no denser than they are shown |
| `holds.rs`, `things.rs`, `without.rs` | *Unclutter file*: what it holds besides its pages, each kind weighed; the things of a kind, one by one; a copy without those chosen |
| `pages.rs` | Its pages as pictures: a scanned page is the scan's own image, any other is drawn |
| `drawn.rs` | How large each image is drawn, and what else a page draws |
| `many.rs` | Many files, one after another |
| `work.rs` | What the tasks share: how a failure crosses, and the folder they work in |

The shell uses all but `drawn.rs` and `work.rs`; `images/batch.rs` uses `work.rs`; `tasks.rs`
has the three tasks.

## What must be kept

- **The file itself is never changed.** What is made is a new file, which `library/` keeps beside
  it (`keep_made_pdf`).
- All of it is done in a child process (`isolated.rs`), with limits of time and memory, since a
  file can lead what reads it into work without end. One child at a time.
- What cannot be read is left as it is and counted as such, never guessed at.
- An image that comes out no smaller stays as it was. A JPEG goes byte for byte from a scan to
  its picture.
- The text that is seen, the fonts, the page labels and what a screen reader reads are not
  touched.
- Glaukopis does not decide what is clutter: it shows, and the writer chooses.
- What a stream packs is unpacked only by `unpacking.rs`, as far as its limit.

## Tests

`cargo test -p glaukopis-core --lib pdf::`. `--test pdf_pages`, `--test pdf_smaller` and
`--test pdf_without` start a real child, and `--test pdf_not_started` tries what is said where
none can be started.
