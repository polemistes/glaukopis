# 0204 — The fonts come with Glaukopis, and others with the document

Date: 2026-12-14. Status: built on the branch `typesetting`, as step 16 of `docs/plans/typesetting-anew/steps.md` (the first part of stage D of its plan). Supersedes what 0023 says of the fonts that are compiled in on Windows and macOS and left to the system on Linux.

## Context

Pages were set in the fonts of the computer, and where an installer had been built with them, in those that Typst brings. A package for Linux depended on packages of fonts. So a document had other lines on another computer where a font was not installed or was of another version, and nothing said so: a font that was not there was set in whatever Typst took, and so was a letter that a font has not. The owner, 2026-12-12: *Yes, Glaukopis should come with a set of fonts. … And yes, a document should carry its fonts. And yes, say when a font is missing*; and of the set, on 2026-12-13: *The set of fonts look good. And embed them.*

## Decision

1. **Fourteen families come with Glaukopis on every system**, as files in `resources/fonts/`, unchanged, each folder with its licence (its `README.md` says where each was taken from and which version): Libertinus Serif, Serif Display, Sans and Math, Literata, Inter, Liberation Serif, Sans and Mono, Courier Prime, DejaVu Sans Mono, STIX Two Math, Andika, and New Computer Modern Math, which Typst sets formulas in. None is compiled in, no package depends on fonts of the system, and the app for Android has none of them: it makes no pages.
2. **A family that comes with Glaukopis is set in that and in nothing else**, whatever the computer has by the same name. Then come the files that the document carries, then the computer's (`crates/core/src/pages/fonts.rs`). Of a family that the document carries, the computer's other weights are there too, and come after it where they are as near.
3. **The fonts are a fact of the process that makes the pages.** Everything that is measured is remembered with them, so that process is given the document's files as it starts, and begun anew where the document comes to carry others, in place of every memory being told apart by them.
4. **A document carries the files that it is set in of fonts of the computer**: those of the faces used, with the upright and the italic in the usual weight and the bold, so that words can be emphasized elsewhere. It is the process that makes the pages that says which they are, once they are made, and the window that takes them in: among the files of the library, as pictures are, and by their hashes in a map of the document of its own, `fonts`, which is no part of undo. So they go to the writer's other computers, to those the document is shared with, into the file of a document, and with elements carried to another. They are let go when no design names the family and nothing can be undone.
5. **A font whose file says that it may not be handed on** (the embedding right *restricted* of its table `OS/2`, which other programs keep to as well) is not carried, and the pages say so. What is asked of is the font's own word, nothing the program judges.
6. **What is not there is set in what is like it, the same on every computer**: for Times New Roman, Arial and Courier New the Liberation fonts, which are as wide letter for letter; for others one with serifs, without, or with letters of equal width, by what the name says of it. Letters that a font has not are taken first of fonts that come with Glaukopis, so that they too are the same everywhere, and only then of whatever font has them.
7. **Both are said**, in the list that the triangle over the pages opens and where a PDF is written: the font and what is used instead; the letters, the first twelve, and what they are set in.
8. **A font is chosen in one list everywhere**, under whose it is: *Glaukopis*, *This document*, *This computer*, each family once and in its own letters. What is not there is not offered. The fixed list of fonts that documents are often set in, offered though the computer may lack them, is gone.

## What follows

- The installers and packages are some 20 MB larger, and the repository with them.
- A document set in a font of the computer is a few hundred kilobytes larger for each, and those it is shared with fetch that once. A font whose file is larger than 50 MB, as some for Chinese and Japanese are, is not carried, and that is said.
- Letters that a font has not and that were set in a font of the computer are not carried: that they are so is said, and to choose a font for those words has the document carry it.
- Word and the other kinds of file name their fonts, as before, and bring none along.
- A type of the writer's own is to carry the fonts of its design (step 22).

## Addendum, 2026-12-16 (step 28b, record 0222)

A document carries the fonts that stand in for letters as well, the faces they were set in. A font has no limit of 50 MB,
which is for pictures alone: one larger than that is carried with a warning and can be left out, and the warning names a server
the document is shared through that takes no file so large. A font whose maker does not let it be handed on is carried only
after the writer says yes, asked once for each document, and the answer is kept with the document by the font's name.
