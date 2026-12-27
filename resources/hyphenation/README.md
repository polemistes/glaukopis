# Where words may be divided

The rules by which the words of a language are divided at the end of a line, for languages that the library Glaukopis
divides the others with (`hypher`) has none for. Each file is as it was made for TeX, unchanged, from the
[hyph-utf8 project](https://github.com/hyphenation/tex-hyphen), and names its author and its licence at its head:

| File | Language | By | Licence |
| --- | --- | --- | --- |
| `hyph-grc.tex` | Ancient Greek | Dimitrios Filippou | MIT (`LICENSE`), or LPPL |

They are read by `crates/pages/src/read/syllables.rs`, which says what of such a file it reads. A language is divided as
soon as its file lies here, by the name `hyph-<code of the language>.tex`.

Fetched 2026-12-27.
