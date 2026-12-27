# Text read from PDFs and pictures

A PDF often has text already, and that is taken. Pages without it are drawn as pictures and read
by Tesseract, which is an installed program. What is read becomes a document, or is laid unseen
over the pages of the PDF so that it can be searched.

| File | What it does |
| --- | --- |
| `mod.rs` | `look`, `read_pdf`, `read_picture`, `make_searchable`, `pages_at`, and the documents made of what was read |
| `child.rs`, `server.rs` | The PDF taken apart in a child process: one task, or a file kept open while its pages are shown |
| `layer.rs`, `schemes/` | The text a PDF has, and whether it reads as text; fonts that keep their letters in a way of their own, such as Greek |
| `drawing.rs`, `pages_cache.rs`, `tesseract.rs` | Pages drawn, those drawn kept on the disk, and a picture read |
| `text.rs`, `shape.rs`, `shaped.rs`, `rules.rs` | From lines to paragraphs, headings, and lines kept as they stand, by where they are on the page. How lines and words are joined into running text is in `text.rs` alone |
| `searchable.rs` | The text laid over the pages |
| `book.rs`, `book/` | A PDF made of images and texts, with the words of the images under them |

## What others use

The shell uses what is named in `mod.rs`, `book`, and `server` (to keep a file open and to end
it). `images/` asks for the first page of a PDF (`pages_at`). `pdf/` reads and draws pages by
`layer`, `drawing` and `searchable`. `fixture.rs` is a Greek PDF for tests alone.

## What must be kept

- The application itself never takes a PDF apart: it is done in the child, with limits, and what
  comes back is data. Where no program is set for children, as in the tests here, the same work
  is done in place.
- A page that has text is not read again. One with only a stamp or a line at its foot is.
- Whatever joins lines or words asks `text.rs` (`join_to`, `join_lines`), the window too
  (`ocr_join_lines` in the shell), so that a word broken at the end of a line is mended everywhere
  alike, and a script that has no spaces gets none.
- What a page is made of is told by the geometry of its lines, never by what they mean. The
  writer says what a style is.
- **A PDF made searchable is the same to the byte**, with what is new written after it. It is
  written anew only where that does not read back.
- How many pages are read at once goes by the processors and by the memory that is free.
- Poppler's `pdftoppm` is asked only where our own drawing cannot open the file.

## Tests

`cargo test -p glaukopis-core --lib ocr::`. `--test ocr_child` and `--test served` start real
children. The files are made by the tests, by Typst and Tesseract, and what needs those is
passed over where they are not installed.
