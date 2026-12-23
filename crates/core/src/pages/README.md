# The pages, beside the engine that makes them

The page engine is a crate of its own, `crates/pages/`, with its own paper. Here is what it
needs of the core:

- `served.rs`: the child process that keeps the pages of a document while the window shows
  them. The document is written as a file in a work folder; the child makes the pages, follows
  the changes, and answers what is asked: draw, find, tell, write the PDF.
- `asking.rs`: Pandoc asked for the citations and the formulas, which the engine cannot make.
  What was answered is remembered.
- `mod.rs`: the door. What the shell needs of the engine is let through here too. The rest of
  the core names the engine itself, `glaukopis_pages`.

The shell uses all of it. `tasks.rs` has the task of the child, and `ocr/book/texts.rs` makes a
PDF at once with `pdf_here`.

How a child is kept, asked and let go of is in `children.rs`, which only this uses.

## What must be kept

- The child has no library: the works are put into the document before it is handed over
  (`document::bibliography::carry`).
- A child may be gone at any time, ended for its memory, its time or because nothing was asked
  of it. The file in the work folder is enough to begin another, and the window never knows.
- One thing is asked at a time of a child, each with its own time.
- Pandoc is slow. Nothing is asked again that was answered: what is asked with and the style
  are the key.

## Tests

`cargo test -p glaukopis-core --lib pages::` tries the questions to Pandoc, and
`--test pages_served` a real child. The engine's own tests are `-p glaukopis-pages`.
