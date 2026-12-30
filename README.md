# Glaukopis

**Be aware: The text below is AI generated, as is the code of Glaukopis. AI code can be good. AI text cannot. The first non-beta release of Glaukopis will not have AI generated texts, except for standard short text for features in the user interface.**

A desktop application for writing: a book, an article, a thesis, a novel, a
play, a report, a letter, whatever is to be written. The work is done in one
place: collecting, developing ideas, writing, and making the finished pages.

**Glaukopis is not finished.** Until version 1.0.0, much may not work as
expected, and may break things. Keep what matters elsewhere as well.

**If you have used a version before 0.4.0**, install 0.4.0 before any later
one, and choose *Convert* when it starts, on each of your computers. It
converts what earlier versions wrote, and later versions will not.

- **One tree of elements.** A document is one tree, seen as a diagram, as
  text and as finished pages. Any element, with all under it, can be entered
  and typeset by itself.
- **The pages** are set by Glaukopis itself, and are worked on as they are
  seen: write in them, change how a paragraph, a heading or a page looks, draw
  boxes and shapes, and say where what you change is to hold.
- **Files** are made as PDF, for a screen, a printing press, an archive or a
  booklet, and for Word and Writer.
- **Document types and reference styles** come with it, and can be changed, or
  made from nothing and saved as your own.
- **What you have written already** is brought in as a tree of elements, from
  Word, OpenDocument, Markdown, LaTeX, HTML and other kinds of file.
- **References** are one library for all documents, kept as a BibLaTeX file
  that other tools can read. They are looked up by DOI, ISBN or title, made from
  PDF files, and imported from `.bib` files and from Zotero.
- **Your files** are one store for all documents. Text in scans and images is
  read by Tesseract.
- **The Inbox** takes what comes from outside: from Firefox, from a phone, or
  cut from the screen. **Surfaces** are for laying things out.
- **Working together**, and the same on all your computers, through a small
  server of your own.
- **In your language.** The interface is complete in eighteen languages.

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
