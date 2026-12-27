# Where words may be divided

The rules by which the words of a language are divided at the end of a line, for languages that the library Glaukopis
divides the others with (`hypher`) has none for. Each file is as it was made, but for what is said under the table, and
names its author and its licence at its head:

| File | Language | By | Licence | Made for, and from |
| --- | --- | --- | --- | --- |
| `hyph-grc.tex` | Ancient Greek | Dimitrios Filippou | MIT (`LICENSE`), or LPPL | TeX, the [hyph-utf8 project](https://github.com/hyphenation/tex-hyphen) |
| `hyph-ro.dic` | Romanian | Adrian Stoica, Lucian Constantin | GPL, version 2 or later | LibreOffice, its [dictionaries](https://github.com/LibreOffice/dictionaries), `ro/hyph_ro_RO.dic` |

One rule is added to those for Romanian, at the end of the file: *ea* is not parted, which it was wrongly in many words (*dre-ap-ta*). So
a few words lack a place where they could be divided.

The rules for Romanian that were made for TeX say no licence, and are not used. Bosnian is divided as Croatian, which the library has.

They are read by `crates/pages/src/read/syllables.rs`, which says what of such a file it reads. A language is divided as
soon as its file lies here, by the name `hyph-<code of the language>.tex` or `.dic`.

Fetched 2026-12-27.
