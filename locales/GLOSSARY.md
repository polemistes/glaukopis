# The words of Glaukopis, and what they mean

The application has words of its own. A translation chooses one word of
its language for each, and keeps to it in every file. Each language writes
its choices in `locales/<tag>/GLOSSARY.md`, with the form of address it
uses. The English is what the writer of the application chose: plain words
of the everyday language, used in a particular sense, rather than terms of
computing. Choose in the same spirit: the plain word a scholar of the
language would use, not a transliteration of the English.

## The work

- **document** — one piece of work: a book, an article, a thesis, a
  letter. It is one tree of elements, whose top element bears the
  document's name, and is what is shared with others. *Documents* is the
  house in the row at the top of the window. Until 2026-12-10 it was called
  a *project* (the owner's word); the code, the names of the messages and
  the files on disk still say *project*. Never used of a file: what is
  brought in, and what is exported, is a *file*. In Bokmål *dokument*.
- **mind map** — a file of another program, as Freeplane and XMind: a document
  can be imported from one, and exported as one. Nothing in Glaukopis itself
  is called a *map*: the view is *the diagram*, and what is made is a
  *document* or an *element* (the owner, 2026-12-27). The names of the
  messages, and the code, still say *map*.
- **element** — one node of a document's tree: a name, a text, a part,
  children. In the text view an element is a heading with its text under
  it; in the diagram it is a box. Any element can be typeset by itself.
- **typeset from here** — said of an element that is typeset by itself, with
  a document type and pages of its own, beside the top of the document, which
  always is: in the menu of an element (*Typeset from here*, checked where it
  is so); the same words are its sign in the path, the list and the diagram.
  What is shown, printed and exported of an element is of the nearest one at
  or over it that is typeset: it is *what is typeset*, never *the document*,
  which is the whole. In Bokmål *Brekk om herfra*, and *det som brekkes om*.
- **printed**, **not printed** — an element that stays in the document
  and is left out of what is typeset is *not printed* (never *left out of
  the document*); so is a name that is no heading, and a draft note. In Bokmål *skrives ut*, *skrives ikke ut*.
- **the centre** — the element in view, which the diagram is drawn around.
- **the diagram** — the view where the elements are drawn as boxes and lines.
- **the text** — the view where the document is read and written as a running
  text with headings; "text mode".
- **passage** — a stretch of the text: a paragraph or a run of paragraphs
  that is spoken of as one, as in "the passage selected".
- **numbering** — what gives a text its numbers along it, of its passages,
  its paragraphs, its lines, the lines of its pages or places in it (the owner,
  2026-12-27). An element has as many as one wants, in its *Numbering*. It is
  *turned off* where it is not to hold; a number is *shown* or not, and a line
  is *numbered* or not. It is never named for a kind of text, as for verse. In
  Bokmål *nummerering*.
- **saved numberings** — the numberings of an element kept under a name, to be
  added in any document. In Bokmål *lagrede nummereringer*.
- **kind** — what a paragraph or some words *are*, as against how they look:
  a paragraph has a kind (text, quotation, verse, list, dialogue…), and a run
  of words may have a kind (foreign words, the title of a work, a term, a
  mention). The same word is used for both, and for nothing else:
  a file has a *type*, and an element is a *part* (the owner's
  word, 2026-12-11). A kind is a meaning, never a look. The messages and the
  code still say `kind` of an element.
- **type** — what a file is (an image, a PDF, a text file, another file), and what a reference is (a book, an
  article…): never *kind*, which is a paragraph's and a run of
  words'. *File type* in the details of a file. Not to be confused with a
  *document type*, which is said in full. In Bokmål *type*, and *filtype*.
- **text file** — a file of the library, or one brought in, that holds a
  text to be read by Pandoc: Word, OpenDocument, Markdown, LaTeX and the
  like, as against a PDF, an image or another file. Never *document*. In
  Bokmål *tekstfil*.
- **look** — how a kind is set in a document: size, spacing, italics and
  so on. Looks belong to the document type, and those of kinds of the
  writer's own to the kind, not to the text.
- **layout** — not said to the writer (2026-11-22). Underneath, how the
  pages of a document look: the margins, the fonts, the headings, the notes,
  the looks of the kinds. To the writer this is the **look** of a document,
  and a document type holds it. The files and the code call it
  the *format*; the word "format" is kept for file formats (Word, PDF) only.
- **document type** — never "template" (2026-11-22): what a document of a
  kind consists of and how its pages look: which parts it suggests and in
  what order, which kinds of passages it offers first, its look and
  reference style, what it requires (words, keywords, anonymity), and which
  files it makes. "Journal article", "Novel" and a journal's own are
  document types. One is chosen in Document properties, and inherits down
  the tree. The code
  and the files call it a *template*.
- **adjust** — to have something on the pages otherwise than it is, by the
  bar at what was clicked. It is *asked* to be less or more (*Smaller*,
  *Wider*, *Looser*), or *fixed*, so that it stays as it is whatever else is
  changed; and what was said is *let go* of, never *reset* or *removed*. In
  Bokmål *justere*, *fest* and *slipp*.
- **where it holds** — only here, in an element by its own name, or
  everywhere like this. An element is never called a chapter there, nor
  anything else by the program but what its document type says it is.
- **style** — the reference style: how citations and the bibliography
  are written (author–date, notes, numbers). Beside the pages, and nowhere
  else, also a look with a name, of which something is: *Text style*,
  *New style…*, *Styles*.
- **choice**, **option** — what a document type offers to be chosen, as
  *Page size*, and what it can be, as *A5* and *A4*. In Bokmål *valg* and
  *alternativ*.
- **Document properties**, of an element in the document **Properties** — the
  window of what is typeset from an element: its document type, its details (title, authors, date, keywords,
  identifiers), its parts, its look and style, its language, and the
  checklist.
- **part** — what an element is in the document: a chapter, a scene, the
  abstract, a dedication, an appendix, the cover, or one of the writer's own
  with a name and a colour (a character, a place); never the *kind* of an
  element (2026-12-11). An element *is* a part, or has none. Those Glaukopis
  comes with say how the element is set when it is printed. In Bokmål *del*.
- **title block** — the part that prints the title, the subtitle, the
  contributors and the date of a document; never *title page* (2026-12-11),
  since it has a page of its own only where the document type says so. In Bokmål
  *tittelblokk*.
- **the manuscript** — what is typeset, as it is printed or exported.
- **export** — making what is typeset as a file for others, as Word, PDF,
  LaTeX and so on: *the file* that is made, never *the document*. A
  document is *exported* too, as a document file, as Org or as a mind map:
  what is written leaves the program, and is no longer the document (never
  *save as*, which says that it is; the owner's word, 2026-11-21).
- **import** — a document file, an Org file or a mind map is *imported*,
  and a new document is made of it (never *open*, which says that the file
  is worked in); references are *imported* from Zotero (where the common
  word is kept).
- **bring in** — the English avoids "import" for a text file or a PDF: a
  *file* is *brought in*, and becomes a document or elements of one; the
  file is never called a document.

## References and citations

- **the library** — all the references the writer has, shared by every
  document; the book in the row at the top of the window. Not a document's
  own.
- **reference** — one entry of the library: a book, an article, a chapter;
  a *work*.
- **collection** — a named group of references within the library, like a
  folder.
- **attachment** — a file kept with a reference, usually its PDF.
- **note** — a note written on a reference, in the library, and a footnote
  or endnote of a document.
- **citation** — a reference cited in the text, with its pages: what the
  style turns into "(Berge 2026, 12)" or a footnote.
- **locator** — the part of a citation that says where: page, chapter,
  verse, line.
- **lookup** — finding a reference's details on the net by DOI, ISBN or
  search.
- **loose citations** — citations in a text brought in from elsewhere,
  recognised as such but not yet tied to a reference of the library, and
  offered to be matched with it; *made into citations* when they are. Until
  2026-10-12 the interface called them *found citations*.

## What comes from outside

- **Inbox** — the folder among the documents that is always there, in which
  what comes from outside is put, each thing as a document: a page of the web,
  an image, a part of the screen that was cut, what a phone sent. With a
  capital. One folder in it *receives*. In Bokmål *Innboks*.
- **surface** — a thing of its own beside the documents, on which copies of
  elements and images are laid out as *cards*, to be moved about; never a
  document. In Bokmål *flate*, and *kort*.
- **Snippets**, **snippet**, **stack** — of earlier versions, and said only
  where what they held is converted into the Inbox at the first start: the
  place for what was collected, one thing collected, and several in order. In
  Bokmål *Snutter*, *snutt*, *bunke*. On the phone *New snippet* is a short
  text that is written there and becomes a document in the Inbox.
- **convert** — to make what an earlier version of Glaukopis wrote what this
  version reads. In Bokmål *konvertere*.

## On the pages

- **box** — a place on a page that shows something: a text, an image, a page
  number. What it shows is what it *contains*. A box is drawn on one page, or
  stands on all pages that have it. In Bokmål *boks*.
- **Only in boxes** — said of an element that is in no running text, and is
  printed only where a box shows it; beside *Not printed*. In Bokmål *Bare i
  bokser*.
- **running text** — the text of the document as it goes on from page to
  page, as against what stands in boxes.
- **Loose elements** — the name that is offered for the element under which
  new texts for boxes are put.
- **target** — words that are marked, so that a cross-reference can point to
  them. In Bokmål *mål*.

## Words and marks

- **foreign words** — a kind of words: words in another language than the
  document's, which carry their language, for spelling and for the document.
- **title of a work** — a kind of words: the title of a book or article
  named in the text, set as the document type says (usually italics).
- **term** — a kind of words: a word where it is introduced or defined.
- **mention** — a kind of words: a word spoken of *as a word*, set in the
  quotation marks of the language of the document.
- **highlight** — a colour behind words, as of a marker pen.
- **marks** — italics, bold, small capitals, underline, superscript,
  subscript, struck through, code: how letters look, as against kinds.

## Pictures, captions, tables and formulas

- **image** — a picture kept as a file of the library, like every other
  file of it, at the top of the files unless it is moved to a folder: no
  folder is made by Glaukopis (2026-12-01). It is shown among the files of
  the library under *Images*, a row of its type over the folders, and, in
  a document, under *Images* in the document pane. The names of the messages
  say `picture` for it.
- **image in a text** — an image as it stands in a text, with what is said of
  it there, a width and a place of its own. It is called an *image* there too,
  never a *figure* (2026-12-15): the message names still say `figure` for it.
- **field** — a name or a number in a text that follows when what it says is
  another: the number of the page, the title, the name of the chapter. In Bokmål
  *felt*. The fields are called by what they say, *Page number*, *Chapter name*.
- **count** — the field that says how many there have been by now with the same
  words before it: *Figure 3*, *Plate 3*. In Bokmål *løpenummer*, since *telling* is
  the act of counting and *nummer* is that of a chapter.
- **figure** — said only of an image that is called one in its caption, *Figure 1*, as
  in the list of figures. In Bokmål *figur*.
- **caption** — a paragraph that belongs to an image, a table or an equation: after an
  image, before a table, beside an equation, where it is its number. It is a kind of
  paragraph, *Caption* and *Table caption*. In Bokmål *bildetekst* and *tabelltekst*;
  of all three together, as in the switch, *bildetekst*, as the Norwegian Word has it.
- **pointer** — a reference from one place in a text to another: to an
  image, a table, an element, a page.
- **table** — a table in the text.
- **formula** — mathematics set in the text, in a line or on its own.
- **placing** — where an image or table stands on the page: here, at the
  top, at the side, floating.

## Time, comments, history

- **timeline** — elements that have a time, shown along a line.
- **when** — the time or span of time an element has.
- **comment** — a remark on a passage or an element, for those one works
  with; answered in a thread, and resolved.
- **history** — the past states of a document, which can be looked at and
  gone back to.
- **changes** / **review** — what others changed since one last looked,
  shown to be accepted or rejected one by one.
- **sharing**, **working together** — several writers on one document,
  through a server; one *joins* a shared document.

## Reading and checking

- **spelling** — the checking of spelling; **dictionary** — a dictionary of
  spelling for a language; **own words** — words the writer has added to
  the dictionary.
- **reading text** / **OCR** — reading the text of a scanned PDF or a
  picture with Tesseract; a PDF *made searchable* has its text laid under
  the picture of its pages.
- **search** / **replace**; **found** — what a search turns up.

## The interface

- **the row at the top** — the row over the window with its places: the
  list of documents and Documents at its start; Library, Search, Keys and
  Settings at its end.
- **the panel at the side** — the pane beside the text with references,
  pictures, comments, changes, history.
- **pane** — one side of a split, when two maps are open side by side.
- **the palette** — the box of commands opened with a key, where commands
  are found by name.
- **the writing tools** — the row of tools over the text: kinds, marks,
  citations, figures, spelling.
- **fold**, **fold away** — hiding what is under an element, in the
  diagram or in the text, and opening it again.
- **settings** — the application's settings.
- **data directory** — the folder on the computer where Glaukopis keeps
  the writer's things.
- **device** — one of the writer's computers or phones that are
  synchronized with each other (the owner's word, 2026-11-22). The words of
  the synchronization say *device*, never *computer*, since a phone is one;
  the one sentence that says what is the same on each (*the same on each of
  your computers*) is of computers alone. Bokmål *enhet* (Bokmål has no
  glossary of its own: it is written with this one).

## Names that are not translated

Glaukopis; Pandoc, Typst, Tesseract, Hunspell, LaTeX, LuaLaTeX, BibLaTeX,
Zotero, CSL, Markdown; the names of file formats (DOCX, ODT, PDF, EPUB,
RTF, HTML, SVG, PNG); the names of fonts; the names of reference styles
(APA, Chicago, MLA); DOI, ISBN, ISSN, arXiv, URL; the keys of the keyboard,
written as the keyboard of the language writes them (Ctrl is *Strg* on a
German keyboard).
