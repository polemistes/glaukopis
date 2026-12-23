# The core

Everything of Glaukopis that is data and not interface. It knows nothing of Tauri: the shell
(`src-tauri/`, `src-phone/`) calls it, mostly in thin commands. Under it are three crates:
`crates/pages/` (the page engine), `crates/document/` and `crates/base/`.

It is one crate of parts. A part is a folder or a file right under `src/`. Each folder has a
`README.md`, and each file says at its head what it does. This file says how the parts lie, and
what those are that are one file.

## The layers

**A part uses only parts that lie under it.** `parts.json` has the order, from top to bottom, and
`src/parts_tests.rs` fails on what goes the other way. `python3 scripts/count-links.py core` tells
in a second how it stands, and who uses how many.

| Layer | Parts |
| --- | --- |
| What a child process can be asked to do | `tasks` |
| What is made of files | `images`, `pdf`, `ocr` |
| What is made of a document | `pages`, `children`, `export`, `templates` |
| A document given to others and taken in, and what comes from other programs | `readable`, `projectfile`, `import`, `found`, `lookup` |
| Between computers | `sync`, `sharing` |
| What the writer has, and what it is made of | `notebook`, `surfaces`, `projects`, `document`, `library`, `onefile`, `files`, `duplicates`, `references` |
| What all of these stand on | `spelling`, `releases`, `unpacking`, `isolated`, `tools`, `languages`, `styles`, `settings`, `changes`, `written`, `sidefile`, `paths`, `notices`, `net` |

A part that is new is put into the order. Where it needs something that lies over it, what it needs
is moved down or handed in from above, as `isolated` is handed its tasks and
`notebook::into_document` who tells the name of the device. `wrong` in `parts.json` is for what
cannot be cut without changing what the program does, with the reason. It is empty.

What others may use of a part is what its first file makes public. `pub(crate)` is for the core
alone. Nothing is let through from another part, but the three crates under the core: `crate::bib`,
`crate::document` and, for the window's side, what `pages` names of the engine.

## The parts of one file

| Part | What it is, and what must be kept |
| --- | --- |
| `tasks.rs` | The list of all that is done in a child process, by name. A new kind of such work is entered here |
| `isolated.rs` | **Runs work in a child process**, with a limit of time and of memory: for whatever a file can lead into work without end. The child is the program itself, started with a flag. It is killed with all it started, and ends when its parent is gone. It knows none of the work. `tasks::serve` is asked before the application begins. The tasks whose names begin with `test-` are for its tests alone |
| `children.rs` | Children that are kept and asked again and again, one for each work folder: found, ended when nothing is asked of them, begun anew. Only `pages` has such |
| `projectfile.rs` | A document as one file, to carry elsewhere, and its works compared with the library's before it is taken in. The form of the file goes up only with the form of the texts (`FORMAT`) |
| `onefile.rs` | What a document and a document type as one file have in common: a zip, what it says of itself, and the pictures and fonts it carries. No name in a file is ever used as a path |
| `readable.rs` | A copy of a document that anyone can read: Org, BibLaTeX and its pictures. Written at every save, and never read back but by opening it as a new document |
| `sharing.rs` | What is asked of a server when a document is shared: published, invited to, joined, and its pictures. The token is used here and never told to the window |
| `surfaces.rs` | The surfaces, kept as projects are, by the same code, in a folder of their own. They are in no list of documents |
| `duplicates.rs` | The same work known twice. Certain where the identifiers agree, probable where title, author and year do. Parts of a book, editions and volumes are told apart |
| `styles.rs` | The reference styles (CSL): those that come with Glaukopis, and the writer's own |
| `languages.rs` | Packages of languages for spelling and for reading text in pictures: offered by a server, put in, taken away, and given to Tesseract. What is fetched must have the hash that the server's list says |
| `tools.rs` | The installed programs, Pandoc, Tesseract and `pdftoppm`: found, their version, and the one way a program is run and stopped |
| `releases.rs` | The newest version there is, asked for on Windows and macOS |
| `unpacking.rs` | How far what a PDF packs is unpacked in our own process: a small file may unpack without end |
| `settings.rs` | The settings, as JSON. The window owns what they mean. A window writes only what it changed, and a file that cannot be read is set aside |
| `changes.rs` | Tells every window that something was written, by area. Each store says so where it writes, once, and only when it was written |
| `sidefile.rs` | A store's own small files. One that cannot be read is never taken for empty: it is set aside, and the writer is told |
| `paths.rs` | Where all data lie, and the moving of them. Tests always give a folder of their own |
| `notices.rs` | What the core has to say without being asked, kept until the window takes it, and put into words then |
| `net.rs` | The one client for the network. It says that Glaukopis asks, and nothing of the writer. Each service is asked one thing at a time, and waited for as it wants |

## Tests

`CAPPED_MEMORY=8G CARGO_BUILD_JOBS=8 ./capped.sh core-tests cargo test -p glaukopis-core --lib`, under
a minute when it is built; with `<part>::` after it, those of a part. Those in `tests/` start real
child processes, each file in a program of its own, since the program for children is set once.
`src/testing.rs` has Typst set a little document where a test needs a PDF. What needs an installed
program is passed over where it is not there. `docs/checking.md` has the rest.

Some tests go by the clock or listen for what others write, and can fail beside heavy work: run the
one that failed alone before looking for a fault.
