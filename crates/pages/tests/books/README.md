# The books that the tests read

Whole texts, for tests that need a long book, a language other than English or
two texts side by side. `book` in `src/pages/reading_tests.rs` reads them. All
are typed from editions that are out of copyright.

| File | What it is |
| --- | --- |
| `gibbon.txt` | Edward Gibbon, *The History of the Decline and Fall of the Roman Empire*, volume 1, with its notes |
| `pride.txt` | Jane Austen, *Pride and Prejudice*, the edition of 1894 |
| `sult.txt` | Knut Hamsun, *Sult*, 1890 |
| `story.txt` | A piece of Fridtjof Nansen, *Farthest North*, 1897 |
| `greek.txt` | Plato, *Apology*, edited by John Burnet, 1905 |
| `english.txt` | The same, translated by Harold North Fowler, 1914 |

`greek.txt` and `english.txt` are from the
[Perseus Digital Library](https://www.perseus.tufts.edu/), under the licence
[Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
They were changed: the markup is taken out, with the notes and what the editor
had struck out, and the numbers of the sections are written as below. They stay under that licence.

## How they are written

One thing on each line: a letter that says what it is, a tab, and the thing.

| Letter | What it is |
| --- | --- |
| `C` | A chapter: its number, or `c` where it has none of its own, a tab and its name |
| `P` | A paragraph |
| `B` | A break between paragraphs |
| `N` | A note: its number, a tab and its text |

Within a paragraph `{n:12}` is where note 12 stands, `{i:words}` is words in
italic, and `{s:17a}` is where section 17a begins.
