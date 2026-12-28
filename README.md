# Glaukopis

**Be aware: The text below is AI generated, as is the code of Glaukopis. AI code can be good. AI text cannot. The first non-beta release of Glaukopis will not have AI generated texts, except for standard short text for features in the user interface.**

A desktop application for writing: a book, an article, a thesis, a novel, a
play, a report, a letter, whatever is to be written. The work is done in one
place: developing ideas in mind maps, collecting what has been read, writing,
and producing the finished text in the form it is to be published in.

It is made for a way of working that begins with ideas, and that lets the
text grow out of them. Scholarly writing, with its references and citations,
is one of the kinds of writing it is made for, and was the first.

- **A map that is the document.** A document is one tree of ideas, each an
  element with text, citations, notes, figures, tables and mathematics. Any
  element, with all under it, is read as a diagram, as text, and as the
  manuscript.
- **What you have written already** is brought in as a tree of elements, from
  Word, OpenDocument, Markdown, LaTeX, HTML and other kinds of file; tables
  from CSV files and from spreadsheets.
- **Text in scans and pictures** is read by Tesseract: a scanned PDF or a
  picture becomes elements, a page to each, and a PDF of the library is
  made searchable, looking as it did.
- **One store of pictures** for all documents, with what you have said of
  each: its caption, what it shows, your notes.
- **One library** for all documents, kept as a BibLaTeX file that other tools
  can read. References are looked up by DOI, ISBN or title, made from PDF
  files, and imported from `.bib` files and from Zotero.
- **The manuscript as the publisher wants it.** Document types and reference
  styles can be chosen, and styles changed; export to PDF, and to Word,
  OpenDocument, LaTeX, Markdown and HTML.
- **Working together**, through a small server of one's own.
- **In your language.** The interface speaks some forty languages, from
  Norwegian to Japanese, and a document prints its own words in each.

How to use it is told in [docs/guide.md](docs/guide.md); how to run a server
in [docs/server.md](docs/server.md).

## Where things are

| | |
| --- | --- |
| `docs/brief.md` | What was asked for, in the words of the one who asked. |
| `PLAN.md` | The plan: the stack, the central idea, the milestones. |
| `docs/adr/` | The decisions, one in each file, with their reasons. |
| `CLAUDE.md` | The map of the code and of how it is worked on, for whoever works on it. |
| `resources/brand/` | The owl, as the author of the application has drawn it, with its licence, which is not that of the program. `scripts/icons.sh` makes the icons of it; nothing in the application that is drawn is made by a machine. |
| `docs/research/` | What was found out about publishers' requirements and about the services that are asked for references. |
| `crates/core/` | Everything that is data and not interface: the library, duplicates, import, lookup, documents on disk, export. Does not depend on Tauri. |
| `crates/pages/` | The page engine, which makes the pages of a document. |
| `crates/document/`, `crates/base/` | The document as the interface hands it over, with BibLaTeX; and what all of these stand on. |
| `crates/server/` | The collaboration server. |
| `src-tauri/` | The desktop application: a window, and commands that call the core. |
| `src/` | The interface, in Svelte. |
| `resources/` | What comes with the application: reference styles, document types, filters for Pandoc. |
| `e2e/` | Scripts that exercise the real application, off-screen. |
| `packaging/` | The package for Arch Linux, the desktop entry, the service of the server. |
| `converter/` | What in the program is there only to convert the documents of earlier versions, and where it lies. |

## What it is made with

Rust and [Tauri 2](https://tauri.app) for the application, which uses the web
view of the system and brings no browser of its own; Svelte 5 and TypeScript
for the interface; ProseMirror for the text; Yjs for the document, which is
what lets several write in it at once. Pandoc makes the citations and every
kind of document but the PDF, and Tesseract reads the text of scans; they are
used as they are installed. The pages of a document, as they are seen, printed
and written as a PDF, are made by Glaukopis itself, which asks Typst, a part of
the application, for letters and formulas. The pages of PDFs are drawn for
Tesseract by hayro, in Rust. The reasons are in `PLAN.md` and
`docs/adr/0001-tauri-rust-svelte.md`.

## Building

Needed: Rust, Node.js, pnpm, and on Linux `webkit2gtk-4.1` and `gtk3` with
their headers. To use it, also Pandoc, and Tesseract with the data of the
languages you read.

```
pnpm install
pnpm app            # the application, with the interface reloading as it is changed
pnpm app:build      # the application as it is released
cargo run -p glaukopis-server -- --help
```

On Arch Linux, `makepkg` in `packaging/arch` builds packages of the
application and of the server.

While it is being developed, the application keeps its data in
`~/.local/share/glaukopis`, as it does when installed. Set
`GLAUKOPIS_DATA_DIR` to try things out elsewhere.

## Testing

```
cargo test --workspace     # the core and the server
pnpm test                  # the model of a document, and other parts of the interface
pnpm check                 # types
pnpm e2e:build && pnpm e2e # the application itself
```

The last runs the real application on a display of its own (Xvfb), driven
through WebKitWebDriver, with a data directory that is thrown away. Nothing
appears on the desktop. It leaves screenshots in `e2e/output/`.
`pnpm e2e sharing` runs the scripts whose name contains *sharing*.

`e2e/sources.mjs` asks the real services a handful of questions; without the
network those checks are passed over. Tests of the core that ask the services
are marked `#[ignore]`.

## Licence

GPL-3.0-or-later. See [LICENSE](LICENSE).

The owl, which is the icon and the mark of the application, is not under
that licence but under Creative Commons Attribution-Share Alike 3.0
Unported. It is drawn by Robert Emil Berge after a photograph by Classical
Numismatic Group, Inc. (http://www.cngcoins.com), which is under that
licence and asks the same of what is made after it. See
[resources/brand/README.md](resources/brand/README.md).
