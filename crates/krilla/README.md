# krilla

What writes the PDF of the pages, for Glaukopis:
[krilla](https://github.com/LaurenzV/krilla) 0.8.2 by Laurenz Stampfl, under the
MIT licence or the Apache licence 2.0, at one's choice (`LICENSE_MIT`,
`LICENSE_APACHE`; what it took from other projects is in `NOTICE.md`), taken
into the tree so that it can be changed. Its own README is `README-upstream.md`.
Every use of krilla in the workspace is this copy, Typst's own too, by
`[patch.crates-io]` in the workspace's `Cargo.toml`; it is no member of the
workspace, so that its own code is neither formatted nor held to clippy there.

Why: a PDF for a printing press has nothing in it but inks, and parts of it are
printed over what is under them rather than cut out of it. krilla can write
inks, special inks and a profile for them, but it cannot print over, and what
is drawn by its own SVG step comes in the red, green and blue of a screen
(step 25 of `docs/plans/typesetting-anew/steps.md`; record 0213).

What is changed from 0.8.2 (see the history of this folder; the first commit
is the crate as it was, with its examples and what only its tests use left
out of the manifest):

- `inks::Inks` (`src/graphics/inks.rs`), how the colours of a screen and greys
  become the four inks of a press, given to a document by `Document::set_inks`
  and kept by its serializer (`SerializeContext::inks`), for krilla to ask of
  every colour of a screen that comes to it.
