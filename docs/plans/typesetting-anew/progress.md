# How far the typesetting anew has come

On the branch `typesetting`. Nothing of it goes into `main` before the owner
says so. Whoever goes on reads `plan.md` (what is to be built, and last in it
what the owner answered), then this.

What is to be done in each session, and how the parts fit together, is in
`steps.md`. Here is what each step found, the newest last.

## Step 1, letters and lines (2026-12-12)

Built: `settings.rs`, `ready.rs`, `letters.rs`, `lines.rs`, `colour.rs` in
`crates/core/src/pages/`, with `lines_tests.rs`.

- **Glaukopis chooses where every line ends; Typst is asked for letters alone.**
  The trial asked Typst for lines at a width. Then a paragraph had to be begun
  again wherever the width changed, and hyphenation by own rules had no way in
  that did not upset the costs. Now a fixed gap, a line ended by hand, rules for
  dividing words and text round a shape are all plain.
- The mark that tells where a glyph came from must be put on the text itself,
  before it is given its look; put on afterwards it is lost, and no letters come
  back.
- What something costs: an open line grows by the cube of how open it is; more
  divided lines in a row than allowed is worse than any open line, and a line too
  full for its room worse than that. A divided word costs 90, what Knuth and Plass
  set to 50. These are to be judged on real books in step 3.
- `a_page_to_look_at` in the tests draws a page: `GLAUKOPIS_PAGES=<folder>
  cargo test -p glaukopis-core --lib pages::`, then `rsvg-convert`.
- Typst can paint with special inks (`Color::Spot`), which the plan did not know.
- Three libraries are named as the core's own that came with Typst before
  (`icu_segmenter`, `unicode-segmentation`, `hypher`); nothing new is
  fetched.
- Not done: a letter made wider or narrower to fill a line, which Typst's frames
  have no way to say. How fast it is has not been measured; that is step 4, and
  `letters::sign` and `Look::key`, which makes JSON to make a number, are the
  first to look at.
