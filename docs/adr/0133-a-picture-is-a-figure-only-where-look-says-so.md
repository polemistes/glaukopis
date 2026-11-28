# 0133 — A picture is a figure only where Look says so

Date: 2026-11-28. Status: built the same day, and remade the same day as a choice of three on each picture; the owner chose which documents number pictures, the rest is not yet confirmed. Stage 1 of `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`. Changes 0009 (figures numbered by the application in every kind of document) in part.

## Context

- The owner: "In Glaukopis images are now always seen as figures, and it seems to be impossible to remove the figure label from them. This is a remnant from when Glaukopis was planned as a mainly academic writing program. That is far from the case now. As a start, we should make the figure labels on images something that can be turned on in Look, instead of something that is there whatever one does."
- Asked which documents number pictures where nothing else is said: "only specifically academic document types".
- Each picture had its own box *Numbered, as "Figure 1"*, ticked on every new picture, and Look said nothing of it: it had to be unticked picture by picture. Every picture already made has `numbered: true` written in the project.

## Decision

1. **A setting of the look**, `figures.numbered`, shown first under *Figures* in Look's *Figures and tables*: **Number pictures, as "Figure 1"**. Off where nothing says otherwise.
2. **On in the formats of journals, academic publishers and style guides** (the 36 format files of those kinds), and **in a thesis**, whatever layout it is written in (the owner: "include thesis as an academic text, which it is"). Off in the rest, among them the other generic types, which take the writer's usual look. Any document can tick it, as everything in Look.
3. **A document type can set something in Look over its layout** (`look` in a template, path by path as a document's own changes are kept, laid over the layout before the document's changes and inherited through `basedOn` as the other fields are). This is how the thesis numbers its pictures; Look shows what the type sets as what the layout says.
4. **A picture's own number is a choice of three**: *As the document says* (the default, kept as nothing), *Numbered* (`data-numbered`) and *Not numbered* (`data-unnumbered`). The first says which it comes to: *As the document says: numbered*.
5. **Where a picture has no number** nothing new is made: no label, no caption where nothing is written under it, words that point to it say its name, it is not in the list of figures. In Look the rows of what a figure is called are hidden where pictures are not numbered; how what is said under a picture is set stays.
6. **Tables and equations** keep their numbers as before (a later stage of the plan).

## Chosen in the building, to be told

- First built the same morning with the picture's box kept as it was (two values, shown only where the document numbers pictures), so that no text would be rewritten. On the owner's standing word of the same day that nothing written before has to be kept yet (`CLAUDE.md`), it was made the choice of three that the plan had proposed.
- Nothing old is corrupted: every picture made before says `numbered: true`, which now reads as *Numbered*, so those pictures keep their label wherever they stand until their number is set to *As the document says*.
- A picture taken in from a document brought in keeps what that document said: numbered where it had a caption, not where it had none.
- The core counted the numbers that words pointing to a figure say in a pass of its own, which the first building had not told of the setting; it is now told.

## What was tried

- `numbering.test.ts` (pictures uncounted where the document does not number them, one that says so counted alone, equations counted), the counting tests run with a document that numbers; the export test `a_picture_is_no_figure_where_the_format_does_not_number_pictures`, the export tests of figures run with a format that numbers; `a_thesis_numbers_its_pictures` in the templates; `scripts/check-templates.mjs`.
- `pnpm check` clean, `pnpm test` 2903, `cargo test --workspace`, clippy clean. The off-screen scripts are left for the end of the plan, on the owner's word.
