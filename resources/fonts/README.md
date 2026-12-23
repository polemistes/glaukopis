# The fonts that come with Glaukopis

They are on every computer that has Glaukopis, and the pages of a document are
set in them before any of the same name that is installed there, so that the
lines are the same everywhere (`crates/pages/src/read/fonts.rs`). They are as
their makers published them, not one changed, and each folder has the licence
of those in it. The app for Android has none of them.

| Folder | Families | Version | Taken from | Licence |
| --- | --- | --- | --- | --- |
| `libertinus/` | Libertinus Serif, Libertinus Serif Display, Libertinus Sans, Libertinus Math | 7.051 | `Libertinus-7.051.zip` of <https://github.com/alerque/libertinus/releases/tag/v7.051> | SIL Open Font License 1.1 |
| `literata/` | Literata, in every weight from 200 to 900 and cut for sizes from 7 to 72 points | 3.103 | `3.103.zip` of <https://github.com/googlefonts/literata/releases/tag/3.103>, the files of `fonts/variable/` with simpler names | SIL Open Font License 1.1 |
| `inter/` | Inter, in every weight from 100 to 900 and cut for small and large sizes | 4.1 | `Inter-4.1.zip` of <https://github.com/rsms/inter/releases/tag/v4.1> | SIL Open Font License 1.1 |
| `liberation/` | Liberation Serif, Liberation Sans, Liberation Mono: as wide, letter for letter, as Times New Roman, Arial and Courier New | 2.1.5 | `liberation-fonts-ttf-2.1.5.tar.gz`, named in <https://github.com/liberationfonts/liberation-fonts/releases/tag/2.1.5> | SIL Open Font License 1.1 |
| `courier-prime/` | Courier Prime, for screenplays | 3.018 | <https://github.com/quoteunquoteapps/CourierPrime>, `fonts/ttf/`, on 2026-12-14 | SIL Open Font License 1.1 |
| `dejavu/` | DejaVu Sans Mono, for code | 2.37 | `dejavu-fonts-ttf-2.37.zip` of <https://github.com/dejavu-fonts/dejavu-fonts/releases/tag/version_2_37> | that of Bitstream Vera, and of Arev |
| `stix/` | STIX Two Math, for formulas | 2.13 | <https://github.com/stipub/stixfonts/tree/v2.13b171>, `fonts/static_otf/` | SIL Open Font License 1.1 |
| `andika/` | Andika, made for those who learn to read | 7.000 | `Andika-7.000.zip` of <https://github.com/silnrsi/font-andika/releases/tag/v7.000> | SIL Open Font License 1.1 |
| `new-computer-modern/` | New Computer Modern Math, which formulas are set in where nothing else is said | 4.0, the bold 5.3.0 | the package `typst-assets` 0.15.1, `files/fonts/` | GUST Font License 1.0 |

What they have besides the letters of Western and Central Europe, as read in
the files: small capitals and old-style figures, Libertinus Serif and Sans and
Literata (Andika has small capitals); Greek with all its accents, Libertinus,
Literata, Inter, Liberation and DejaVu Sans Mono; Cyrillic, all but Courier
Prime and New Computer Modern Math; Hebrew, Libertinus and Liberation.
