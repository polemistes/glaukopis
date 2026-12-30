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
| `choices.rs` | What is chosen of a file for Word or Writer (`Choices`), what of it a document has (`offered`), and what was left out by it |
| `numbers.rs` | The numbers of a text and the annotations of its lines, put among its words before it is written, by the way that was chosen |
| `frames.rs` | A text box or a frame, as Word and as Writer have it: where it hangs, how large it is and what is about it |
| `on_pages.rs` | What the pages told of the document, laid to its text: what fields said, the numbers of the lines as they fell, and where each box has its place |
| `boxes.rs` | What boxes show: taken out of the text, written as any text is, and hung or put where it comes |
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

- **What stands at the head and the foot of the pages** is what the elements say that are only in boxes and that a
  box shows alike on every page (`Document::boxed`, `margins` in `form/read.rs`). Nothing else of
  those elements is in a file.
- **A caption is the paragraph that the writer wrote**, kept with what it is of by the rule of the pages (`kept` in
  `placing.rs`), and nothing is made beside it. What a count counts is the word before it: by that the fields of Word and
  Writer are named, and by that a list finds what it lists.
- **A field is two pieces of Word's or Writer's own markup around ordinary words**, since Pandoc gives a look to words
  alone. `word/right.rs` and `writer/content.rs` give the look to the whole field.
- **Word and Writer go by the kinds that the document is handed over with**, and by no list of the program's: the style has
  the name of the kind, as the window says it, and nothing asks which kind one is. A form for them is made so
  (`MadeFor::word_processor`). In the others a few kinds are known by their ids, for how
  their paragraphs are grouped and what their styles are called (`crates/core/src/written/kinds.rs`), and nothing else in the
  program asks for a kind so.
- **What stands about the words of a kind is said by its look** in every kind of file (`Set::sign_before`,
  `Kind::about_words`), and is put into the text as it is written: about a paragraph before anything else is made of it
  (`with_signs`), and about a whole stretch of words of one kind. The running text is the ordinary kind of the document
  (`Form::ordinary_kind`), whose look is that of `Form::text`.
- **A choice lets go of a part of `Form`** (`Form::chosen`), and what writes the file asks the form alone: *Plain* leaves the
  styles their names, *None* takes the head and the foot out of the page. A new choice is a field of `Choices` with what holds
  at first, a line of `offered`, and a row in the window (`src/lib/print/FileChoices.svelte`).
- **The pages are asked by whoever has them, and never from here.** What they tell comes with the options
  (`ExportOptions::pages`, `ForFiles` of the engine), and only where a choice needs it. It is told by letters of the text as
  it is written, so all of it is put into the text at once, with the numbers (`numbers.rs`, `written`), before anything else
  changes it.
- **What hangs is written last**, in its frame, between two remarks (`gkbox-begins`), so that all that sets the file right
  reads it as it reads any text; and is moved to where it hangs when that is done (`boxes::moved`).
- **A name and a number are of the text**, whatever box shows them: a contents is made of headings.
- **A frame hangs on the letter at which it is put**, and never on the page: in Word on the column and the line, in Writer on
  the character. So it goes with its line. At the inner or the outer margin it is set from the edge of the page that is
  inside or outside, which both programs know. What stands in it is in styles of the file.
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
Pandoc and look into the files (`tests/`), and are passed over where it is not installed. Four
are run by hand: LaTeX set to a PDF (`tests/latex.rs`) and files to look at (`tests/web.rs`, and `tests/choices.rs`
and `tests/boxes.rs` for what can be chosen).
