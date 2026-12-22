# The trial of the engine

The code is throwaway, written densely, and is there to be read for the ideas.
All of it is in `src/`:

| File | What it does |
| --- | --- |
| `engine.rs` | Asks Typst for a paragraph, line by line, and remembers the answer |
| `flow.rs` | Fills one frame from a place in a stream: shapes in the way, no lines alone, headings kept with what follows. The heart of it, 90 lines |
| `book.rs` | Pages with footnotes, pictures and adjustments; going on from a page until the pages are as before |
| `edition.rs` | Two streams held together by sections, and an apparatus made of what is on the page |
| `magazine.rs` | The spread |
| `changes.rs` | The measuring: 800 changes, and Typst alone to compare |
| `out.rs` | Pages put together and written as a PDF |

How it works, and what cost time to find:

- **Lines out of Typst.** `typst_layout::layout_fragment` is public and takes
  the heights of the regions to fill. With regions 1 pt high each line gets
  one of its own. The text is set with `top-edge` and `bottom-edge` at the
  baseline, so a line's baseline is at 0 and Glaukopis places it. No change to
  Typst is needed, but nothing promises that this stays so.
- **Regions have one width** in Typst, so a paragraph is set again from the
  word reached wherever the width changes. Round a circle that is once for
  each line, and is still fast.
- **Where a line ends in the text** is found by following its letters through
  the paragraph, passing over spaces and added hyphens. Anything Typst changes
  in the text (its own quotation marks, say) stops the trial with an error; the
  real one needs a better way, perhaps the spans of the glyphs.
- **Speed** comes from remembering lines by paragraph, place and width. All
  paragraphs are set first, on all processors; making the pages is then cheap.
- **A page begins in a state**: the place in the text, a note going on, pictures
  owed. After a change, pages are made until one begins in a state an old page
  began in; the rest are the old ones. It must not stop before the paragraph
  that was changed is past: that was a real error, found only because every
  tenth change was checked against all pages made from the start. Keep such a
  check.
- **A footnote** takes its whole height where it fits, or else at least two
  lines, and nothing more with a note comes on that page.
- **Colour.** Flat CMYK comes through Typst. Gradients become RGB, pictures
  become RGB or grey (`typst-pdf`, `image.rs`), and no colour profile for CMYK
  is given (`convert.rs`). The library under it, krilla, takes CMYK pictures,
  gradients, profiles and spot colours, and `moxcms` converts to CMYK; both are
  in Glaukopis already, and it was tried (`small/cmyk/`). krilla has no
  PDF/X and blends in RGB; *Print* in `words-and-findings.md` says what there is.
- **Black text** must be black ink alone from the start, or a later conversion
  makes it of four inks.
- **A tight line** is mended by setting the paragraph again with a higher least
  space (`par.justification-limits`), better than by a forced break
  (`small/tight/tight.py`).

To run it, in `trial/` (the first build takes about four minutes; look at
`free -m` first, since the owner's machine is often full, and `CAP=3G` gives a
lower limit on memory):

    ./capped.sh cargo build --release -j 4
    ./capped.sh ./target/release/trial edition     # or magazine, book, typst

`target/` and `cargo-home/` are 1.4 GB and can be deleted; they are made again
by a build. `text/` is what was fetched from Perseus and Project Gutenberg,
with `prepare.py`, which made the texts the trial reads.

The texts are not in git; where they are missing, `text/prepare.py` says which
they were. The engine being built (`crates/core/src/pages/`) asks Typst for
letters and not for lines, so that of this what is worth reading is how boxes are
filled, texts held together, and pages made again after a change.
