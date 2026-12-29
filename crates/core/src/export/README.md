# The export

Makes a document into every kind of file but a PDF: Word, Writer, LaTeX, the web, an e-book
and Markdown. The PDF is the pages, and is made in `pages/`.

The document is made one tree in the shape of Pandoc's JSON, which Pandoc writes as the kind of
file that is asked for. What Pandoc cannot be told is set right in the file afterwards.

| File | What it does |
| --- | --- |
| `mod.rs` | `Request` and `export_until`; what stands in the file and in what order; Pandoc started; a reference style shown |
| `form/` | **How everything looks, read once from the design for all kinds of file** (`Form`), what the window shows of it (`window.rs`), and what is said of less than a document as the window hands it over (`nearer.rs`) |
| `pandoc.rs`, `placing.rs` | The tree: the document, and its figures, tables and equations |
| `styled.rs` | Its paragraphs in Word and Writer: each in the style of its kind |
| `passages.rs` | Its paragraphs in all other files, grouped by their kinds; the lines of a paragraph, lists, and texts side by side, for all |
| `fields.rs` | Fields, and the counts and captions among them: the fields of Word and Writer that say the same, and what the lists list |
| `numbers.rs` | The numbers of a text, put among its words before it is written |
| `made.rs`, `ranged.rs` | What Glaukopis makes, such as contents and bibliographies, also under a chapter, and the citations worked out for each |
| `word/`, `writer/`, `latex.rs`, `web.rs` | Each kind of file: its styles, and what is set right in it |
| `after.rs`, `package.rs` | What several of them need: the properties of a file, and a file as the zip it is |
| `asked.rs`, `math.rs` | Pandoc asked for citations and for formulas alone |

## What others use

- The shell: `export_until`, `style_sample`, `style_entries`, `style_written`, `math::render`
  and `form::window`.
- `pages/`: `asked`, and the converter of `pandoc.rs`, to ask for the citations as here.
- `ocr/book.rs`: `Context`.

## What must be kept

- **What stands at the head and the foot of the pages** is what the elements in *Boxes* say that a
  box shows alike on every page (`Document::boxed`, `margins` in `form/read.rs`). Nothing else of
  those elements is in a file.
- **A caption is the paragraph that the writer wrote**, kept with what it is of by the rule of the pages (`kept` in
  `placing.rs`), and nothing is made beside it. What a count counts is the word before it: by that the fields of Word and
  Writer are named, and by that a list finds what it lists.
- **A field is two pieces of Word's or Writer's own markup around ordinary words**, since Pandoc gives a look to words
  alone. `word/right.rs` and `writer/content.rs` give the look to the whole field.
- **Word and Writer go by the kinds that the document is handed over with**, and by no list of the program's: the style has
  the name of the kind, as the window says it, and nothing asks which kind one is. A form for them is made so
  (`MadeFor::word_processor`). The others still go by the list that comes with the program.
- **How something looks is asked of `Form`** and of nothing else. A new setting of a design is
  read in `form/read.rs` once, and then said by each kind of file.
- What an element is called, its number, and where it begins a page is told by the page engine
  (`glaukopis_pages::told`), so that the files and the pages never disagree.
- Marks are put in the tree for what Pandoc cannot say (`<!--gk:…-->`), and are all taken away
  again by `word/` and `writer/`. A new one needs both ends.
- An anonymous document is made of what `Document::for_readers` gives, before anything else, so
  that nobody who wrote it is named anywhere.
- What cannot be set in a kind of file is told among the remarks, or stands there without its
  looks. No word is lost.
- The Lua filters are in `resources/pandoc/`, and are part of this.

## Tests

`cargo test -p glaukopis-core --lib export::`, half a minute. They make whole documents with
Pandoc and look into the files (`tests/`), and are passed over where it is not installed. Two
are run by hand: LaTeX set to a PDF (`tests/latex.rs`) and files to look at (`tests/web.rs`).
