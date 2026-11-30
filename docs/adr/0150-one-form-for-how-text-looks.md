# 0150 — One form for how text looks

Date: 2026-11-30. Status: built the same day. Stage 11 of `docs/plans/a-general-writing-program.md`. Changes 0040 (the looks of kinds as a delta on their base) by widening it to every thing printed, and 0057 and 0133 in the shape of what they keep.

## Context

- The owner, 2026-11-29: how a document is made to look is to be "much simpler and more flexible". The assessment of that day found how a piece of text looks said in at least six forms of their own: a level of heading, the title, the captions of figures and of tables, the notes, the bibliography, the header and the footer, a part, and the kinds of paragraph and of words, each with its own few settings and no font or colour of its own. A heading could not be set in another font or colour than the text.
- The record of a kind of paragraph (`formats/kinds.rs`, `Look`) was already the fullest of them, every measure optional and resolved against its base, and Look already showed it with *As the base (…)* where it said nothing (0040).

## Decision

1. **One record.** The record of a kind of paragraph is the form for every thing printed. It gains a **font** (a family, kept as a font set by hand is) and a **colour** (`#rrggbb`), and the text has a colour of its own (`font.colour`). Each thing's record takes the form *flattened* into it, beside what is its own, so that the paths the document types and the documents' changes use stay as they were:
   - a level of heading keeps where it begins, its numbering and counting, running in and its indent;
   - the title keeps where it stands and what it shows; the subtitle and the half-title take its font and colour;
   - the notes keep their kind and their heading at the end;
   - the bibliography keeps its heading, hanging indent and the space between entries, its *Begins a new page* being the form's;
   - the header and the footer keep their places, switches and separator;
   - a part keeps whether its name is a heading, its page of its own and its letters, its *new page* being the form's.
   What is said of a figure or a table takes the form as **`caption`**, in place of its four settings of size, italics, alignment and line spacing; its label keeps its own bold and italic.
2. **What a thing comes to** is the text's look, then what the thing is before anything is said of it (its base: a heading single-spaced, at the left, kept with what follows; a caption and a note with nothing indented …), then what the format says (`formats/looks.rs`). A size or a line spacing of nought, which meant the text's, is a measure not said.
3. **Every kind of document takes a thing from the one resolved look**: the PDF by Typst's show rules; Word and Writer by their styles (`w:rFonts`, `w:color`; `style:font-name`, declared, and `fo:color`); LaTeX by `\fontspec` where LuaLaTeX or XeLaTeX has the font, as words set by hand are, and `\color`; the web page and the e-book by their styles. A font or a colour that is the text's writes nothing, so that every document type is set byte for byte as before (held during the building by the Typst, Word, Writer and LaTeX of all 53 types written before and after each step).
4. **One form in Look.** `lookRows` (`src/lib/look/rows.svelte.ts`) is the form for a kind as for each thing, with the rows the thing can have and no more (`only`), each that says nothing showing what it comes to: *As the text (14 pt)* for a thing, *As the base (…)* for a kind. It gains the font, the colour and the line spacing; the settings form gains a row for a font and one for a colour (the plain colours of rich text, `PLAIN_COLOURS` in `byhand/hand.ts`, or *Another…*, the system's chooser). The rows of size, bold, italics, letters, alignment, spacing and space in the headings, the title, the captions, the notes, the bibliography, the header and the footer are the form's. A part the document has shows the form under *How it looks* in Look's part *Parts*, where until now only the document types could say a part's look. The text's colour is a row of *Type*, *Automatic* where nothing is said.
5. **The resolved looks for Look** come with the kinds' from one command, `format_looks` (in place of `format_kind_looks`): `heading-1` and on, `title`, `figure-caption`, `table-caption`, `notes`, `bibliography`, `header`, `footer`, and `part-` with each kind of part.

## Chosen in the building, to be told

- **LaTeX can follow a font after all**, where the plan said it would not: as rich text already did, through `\fontspec` where the engine takes the computer's fonts and has the font. LaTeX sets the bibliography as the text.
- **The rows a thing has**: a heading font, colour, size, bold, italic, underlined, letters, alignment and the space before and after; the title the same without the space; a caption the same with the line spacing and without the space; the notes and the bibliography font, colour, size and line spacing; the header and the footer font, colour, size, bold, italic and letters; a part font, colour, size, bold, italic and alignment.
- The kinds of paragraph gained a row of their line spacing, which they could always say and Look did not offer.
- The text itself keeps its rows as they were (it is the base of everything, every measure said), with the colour added; it is not shown as the form with *As the …* rows.

## What is lost

Told as the standing rule asks: what a document changed of the four old settings of a caption (`captionSize`, `captionItalic`, `captionAlign`, `captionLineSpacing`) is not read any more, and a heading's switch of a new page from before 0057 is not read. Nothing is damaged; the four document types that said something of their captions, and the 41 that said nought of the bibliography's size or spacing, were written in the new shape, and `templates/come-to.json` with them.

## What was tried

- The core: for each thing, a test that it is set in its font and colour in Typst, Word and Writer, and in LaTeX for the kinds, the headings, the title, the captions, the notes and the footer; `formats/looks.rs` for what a heading comes to; `templates/chain.rs` holds every type to what it came to.
- The interface: `look/rows.test.ts` for the font, the colour and the line spacing of the form.
- `e2e/look.mjs`: the first level of heading given a font and a colour in Look, read in the Typst of the preview.
