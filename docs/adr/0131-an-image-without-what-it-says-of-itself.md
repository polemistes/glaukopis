# 0131 — An image without what it says of itself, in an anonymized document and by a command

Date: 2026-11-25. Status: stage 7 of the plan `docs/plans/snippets-and-stacks.md`, built from its section *Stage 7, in detail*, which is the specification; its choices beyond the owner's words are not yet confirmed by the owner. Builds on 0070 (the library's files) and the format's *Anonymize the front page*.

## Context

- The owner: "we should have a function to strip exif and other metadata from images, which should employed automatically when a document is anonymized"; "If a library is needed, add it." (the brief, 2026-11-24). A photograph carries in its file where and when it was taken and with what, and went as it is into every document made.

## Decision

1. **One function of the core** (`library/figures/details.rs`, `without_details`) gives a copy of an image that shows the same and says nothing of itself: a JPEG without its Exif, XMP, IPTC, other application segments, comments and what follows its end (where phones put a second picture with its own Exif), its colour profile, density and Adobe segment kept and its turning kept in an Exif of that one tag, the picture itself to the byte; a PNG kept by what draws it (its picture, transparency, animation, colour, density) and nothing else, a turning it said carried out without loss; a WebP without its EXIF and XMP; a GIF without its comments and application extensions other than looping; a TIFF and a BMP written again; an SVG without its comments, `<metadata>` and the attributes Inkscape writes (which name the writer's own folders). An image it cannot read is refused, never passed on.
2. **Used by itself where *Anonymize the front page* is on**: every image of the document goes into it through the function, in every kind of document made (Typst, LaTeX, Word, Writer, EPUB with its cover, HTML, what goes through Pandoc) and in the preview, which keeps its images apart for an anonymized document. The store is not touched; a document not anonymized has its images as they are.
3. **A command, *Without its details***, on a picture in Files and on an image snippet: a copy kept beside the image, *… (without details)*; an image snippet then shows the copy (one step of undo), the old file kept. Where the image says nothing already, that is said and no copy is made.
4. **The library `img-parts`** (0.4.2, MIT or Apache-2.0) is added for JPEG, PNG and WebP.

## Chosen in the building, to be told

- In Files the command stands in the pane of a picture, not in the side where a file is shown.
- A JPEG keeps its small JFIF thumbnail and its colour profile, which may carry a description; an image inside an SVG as data keeps its own details; an animated PNG that says it is to be turned keeps only its first frame, and a TIFF of several pages its first page.

## Who built what

The detailed design, the merge, the mends of the merge, and the runs of the application (the main thread, Opus); the building (Opus). The diff was read before it was merged.

## What was tried

- Beside the code: 12 tests of the function (what is gone read back with the reader of Exif, what stays, the picture the same: a JPEG's scans to the byte, a PNG's pixels), tests of `place_files` anonymized and not and of the preview's lighter copy, and with Pandoc a DOCX and an EPUB anonymized and not; `pnpm check` clean over 1417 files; `pnpm test` 2897 in 300 files; `cargo test --workspace` and clippy clean.
- The running application: `without-details` 27 (in Files, on an image snippet with its undo, a DOCX anonymized and not, unzipped and read), `files` 120, `look` 84, `snippets-book` 25, `notebook-finding` 35, `languages` 17.
