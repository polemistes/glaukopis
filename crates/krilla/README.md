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
(step 25 of `docs/old/typesetting-anew/steps.md`; record 0213). Nor can it
write a file of PDF/X, the standard that presses ask for (step 26).

What is changed from 0.8.2 (see the history of this folder; the first commit
is the crate as it was, with its examples and what only its tests use left
out of the manifest):

- `inks::Inks` (`src/graphics/inks.rs`), how the colours of a screen and greys
  become the four inks of a press, given to a document by `Document::set_inks`
  and kept by its serializer (`SerializeContext::inks`), for krilla to ask of
  every colour of a screen that comes to it.
- `Surface::set_overprint` (`src/surface.rs`): what is filled, and what is
  stroked, is printed over what is under it or not, for what is drawn after
  it until it is set otherwise. It is kept in the graphics state that is
  simulated (`ExtGState::overprint`, `src/graphics/graphics_state.rs`), which
  writes `OP` and `op`, with `OPM` 1 where either is printed over; where it is
  never set, nothing of it is written. A clip path now saves and restores that
  state as a transform does (`ContentBuilder::push_clip_path`), so that what
  is set within a clip is as it was when the clip is popped.
- Where a document is given inks, every colour of a screen and every grey is
  written as inks (`inks::inked`, `inks::regular_inked`), at the places where
  every colour passes:
  - a colour that is filled or stroked, and a shading of one stop
    (`ContentBuilder::content_set_fill_stroke_properties`, `src/content.rs`),
    which is what letters, shapes, a letter that is a drawing (by
    `render_svg_glyph_fn`), the letters of colour fonts and krilla's own SVG
    step all draw with;
  - the stops of a shading, but not of the shading that a mask is made of,
    which is grey (`ShadingFunction::serialize`, `inked_stops`,
    `src/graphics/shading_function.rs`);
  - the look of a special ink (`SeparationColorSpace::serialize`,
    `src/graphics/separation.rs`);
  - the dots of a picture of red, green and blue, or grey, from any decoder of
    krilla's or a `CustomImage`, sixteen bits made eight, by the picture's own
    profile where it has one, which is then not written (`Image::serialize`,
    `inked_dots`, `src/graphics/image.rs`; `ICCProfile::data` gives a profile
    back as it was, `src/graphics/icc.rs`); what shows of a picture stays grey;
  - the space a group blends in, of a form (`XObject::serialize`,
    `src/graphics/xobject.rs`) and of a page, which then has a group
    (`InternalPage::serialize`, `src/page.rs`), both by `inks::group_color_space`;
    what a mask is drawn by blends as before, as a screen does
    (`XObject::new_of_mask`, used by `Mask::serialize`);
  - the colour of the border of a link (`src/interactive/annotation.rs`).

  What is drawn into a mask is drawn as anything else is, and its colours are
  made inks too: krilla cannot tell, as it is drawn, that it is to be a mask.
  A page of another PDF that is drawn (the feature `pdf`) is not made inks.
- A file of PDF/X-4 (`configure::PdfX`, `src/configure/pdfx.rs`), asked for by
  `Document::set_pdfx` and kept by the serializer (`SerializeContext::pdfx`):
  - its output intent, of the kind `GTS_PDFX`, with the profile of the press
    and the name of what it prints by, written in the stead of one of PDF/A
    (`SerializeContext::serialize_destination_profiles`, `src/serialize.rs`);
  - `GTS_PDFXVersion` and `Trapped` (`False`) in the document's info
    (`Metadata::serialize_document_info`, which is told whether the file is
    of PDF/X-4, `src/interchange/metadata.rs`), and `pdfxid:GTS_PDFXVersion`,
    `pdf:Trapped` and `xmp:MetadataDate` in its XMP
    (`Metadata::serialize_xmp_metadata`);
  - `xmpMM:VersionID`, and `xmpMM:RenditionClass` as `default` rather than
    `proof` (`ChunkContainer::finish`, `src/chunk_container.rs`).
- A `CustomImage` can give its colours as a JPEG (`CustomImage::jpeg`, `src/graphics/image.rs`), which is
  written as it is, with how much is seen of each dot beside it: a photograph that is seen through in
  places took many times the room as dots. Not for a document that is given inks.
- `Font::postscript_name` is public (`src/text/font.rs`), so that a font that
  a standard refuses can be named.
- A letter that is in no font, which a standard refuses, is said to be where
  what is drawn now is (`Surface::set_location`) where the glyph itself says
  nothing of where it is (`ContentBuilder`, `src/content.rs`).
- A glyph can say what it stands for by itself, where several stand for a letter together, as α and the
  accent of ἄ (`Glyph::own_text`, `src/text/glyph/mod.rs`): that is what the file has it stand for
  (`src/text/group.rs`). Else the first of them stood for the whole letter in all of the file, and those who
  do not read `ActualText` found ἄ for every α.
- The last of several glyphs that have one `ActualText` is followed by as much room between letters (`Tc`) as
  is left of what they are wide together (`ContentBuilder::encode_consecutive_glyph_run`, `src/content.rs`):
  Poppler has the letter end where its last glyph ends, and read a space after one whose accent is last.
- A font can be in a file more than once (`Font::copy`, `src/text/font.rs`), so that a glyph that stands for two
  letters, as the one that many fonts have for a space and a space where no line ends, stands for one of them in
  each: a file says once of each glyph of a font what it stands for, and not everyone reads `ActualText`.
