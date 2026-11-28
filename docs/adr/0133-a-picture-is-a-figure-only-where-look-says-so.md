# 0133 — A picture is a figure only where Look says so

Date: 2026-11-28. Status: built the same day; the owner chose which documents number pictures, the rest is not yet confirmed. Stage 1 of `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`. Changes 0009 (figures numbered by the application in every kind of document) in part.

## Context

- The owner: "In Glaukopis images are now always seen as figures, and it seems to be impossible to remove the figure label from them. This is a remnant from when Glaukopis was planned as a mainly academic writing program. That is far from the case now. As a start, we should make the figure labels on images something that can be turned on in Look, instead of something that is there whatever one does."
- Asked which documents number pictures where nothing else is said: "only specifically academic document types".
- Each picture had its own box *Numbered, as "Figure 1"*, ticked on every new picture, and Look said nothing of it: it had to be unticked picture by picture. Every picture already made has `numbered: true` written in the project.

## Decision

1. **A setting of the look**, `figures.numbered`, shown first under *Figures* in Look's *Figures and tables*: **Number pictures, as "Figure 1"**. Off where nothing says otherwise.
2. **On in the formats of journals, academic publishers and style guides** (the 36 format files of those kinds); off in the rest, and in the generic types (*Thesis*, *Paper*, *Report* …), which take the writer's usual look. Any document can tick it, as everything in Look.
3. **A picture is numbered where its document numbers pictures and its own box is ticked.** The box is shown in a picture's panel only where the document numbers pictures; it leaves one picture out. So no picture already made needs changing, and none is changed: the box keeps its meaning, and the document says whether it counts.
4. **Where a picture has no number** nothing new is made: no label, no caption where nothing is written under it, words that point to it say its name, it is not in the list of figures. In Look the rows of what a figure is called are hidden where pictures are not numbered; how what is said under a picture is set stays.
5. **Tables and equations** keep their numbers as before.

## Chosen in the building, to be told

- The plan proposed a three-valued box (as the document says, yes, no). It was dropped for the two settings above: a three-valued box would have needed every text of every project rewritten on opening, since every picture says `numbered: true`, and in a shared project that rewriting would meet another's.
- A document that does not number pictures cannot number one picture alone: tick Number pictures and untick the others.

## What was tried

- `numbering.test.ts` (pictures uncounted where the document does not number them, equations counted), the counting tests run with a document that numbers; the export test `a_picture_is_no_figure_where_the_format_does_not_number_pictures`, the export tests of figures run with a format that numbers.
- `pnpm check` clean, `pnpm test` 2903, `cargo test --workspace`, clippy clean. The off-screen scripts are left for the end of the plan, on the owner's word.
