# Glaukopis, for whoever works on the code

Glaukopis is a desktop application for writing. A project is one tree of
elements, seen as a diagram, as text and as finished pages, with references
and files beside it, an Inbox for what comes from
outside, and surfaces on which copies are laid out as cards. Tauri 2 on the
system's web view, a core in Rust with no Tauri in it, Svelte 5 with runes,
TypeScript, ProseMirror for the text, Yjs for the project. Typst is compiled
into the core; Pandoc and Tesseract are installed programs. GPL-3.0-or-later.

## What is being done now

The program is divided into parts, so that each can be changed without reading
the others (the owner, 2026-12-22): the page engine, the window and the core
(`docs/plans/page-engine-by-itself.md`, `docs/plans/dividing-the-rest.md`). What
is left to do, and its order, is in `docs/plans/the-rest-of-the-program.md`, and
how one works with the pages in `docs/plans/working-with-the-pages.md`. References and
files as two places, `docs/plans/references-and-files.md`, is done. A cross-reference to
a place in the text, `docs/plans/a-place-in-the-text.md`, is built, and waits for the
owner to try it. What the pages lacked, `docs/plans/what-the-pages-lacked.md`, and what
the owner chose after that, `docs/plans/chosen-from-the-doubts.md`, are built, and wait for
the owner too. The whole has been gone through, by
`docs/plans/going-through-the-whole.md`: trials with real publications, the code, the interface (done 2026-12-27). All that the
owner chose of the trials, `docs/plans/chosen-from-the-trials.md`, is built and waits for them to try it. What they chose of the
rest, `docs/plans/chosen-from-the-check.md`, is built too (2026-12-27). Among it: cloning elements is retired, and no pasted text is
read as Org. The numbering of a text, `docs/plans/numbering-a-text.md`, is made anew (2026-12-28), and waits for them to try it; so does one part of it that was built after that, a numbering started and stopped by hand in the place of passages (2026-12-29). The export to Word and Writer, `docs/plans/word-and-writer.md`, is built (2026-12-29), and waits for them to try it: what is left of it, or is otherwise than one may think, is said at the head of the plan. The work is done on the branch `main` (the owner, 2026-12-29): the branch `modular`, where the
program was divided into parts, is finished and is left as it was. The owner says when each step begins, and nothing of it is built
before. What is not done, not right or not certain about the pages is in
`docs/plans/page-engine-doubts.md`: the owner decides about each, and nothing of it is
mended before. What was seen while other things were
mended, and left as it was, is in `docs/plans/seen-and-not-mended.md`, of the pages and of all else: the same holds for it. What stands
there waits until 0.4.0 is out, and is not to be forgotten (the owner, 2026-12-30).

**The next release is 0.4.0** (the owner, 2026-12-30), the last that converts what older versions wrote. What was done before it is in
`docs/plans/before-0-4-0.md`, built 2026-12-30: every document says the version of its file format from then on (`src/lib/project/model/form.ts`), which
is raised with each change of what a document is stored as. Export… offers PDF, Word and Writer alone for now, by one switch
(`src/lib/print/kinds-of-file.svelte.ts`), and nothing is removed.

**What older versions wrote is converted, for a time** (the owner, 2026-12-28): at the first start, asked first, and each
document is kept as it was among its earlier versions (`src/lib/home/shaping.ts`, `src/lib/project/model/earlier/`). Text and
structure come first; looks and other formatting only where that is easy. A small risk of loss is accepted, since backups
are made first, but it is kept as low as it can be: every word is held against the document as it was before anything is
written. A clone stays an empty element with its name, and a heading set by hand in a sheet of rich text is plain text. When
the need is over, all of it goes out of the program in one move. It is tried on data folders that the program of 0.3.3
itself wrote (`e2e/earlier-versions.mjs`).

**The kinds of paragraph and of words live with the document**, and a document type brings them
(`docs/plans/kinds-with-the-document.md`): built (2026-12-30), and waits for the owner to try it. What is otherwise than one may
think is said at the head of the plan and in its section *Settled while it was built*.

**The element *Boxes* is gone** (`docs/plans/only-in-boxes.md`): any element can be *Only in boxes*, a document type has its
elements under one that is called as the type, and the writer says where what is new in a box goes. It is built (2026-12-30), and
waits for the owner to try it.

**The document types made for one journal, publisher or style guide are not offered for now** (the owner, 2026-12-29): they are
left aside until they are worked on by themselves. One switch in the window (`src/lib/document/publication-types.svelte.ts`), and
nothing removed: their files stay, and a document that has one keeps it. They are not turned on unasked, and no plan decides anything
for them.

**One session works in this folder now** (the owner, 2026-12-29): the one for Word and Writer is finished. A file that is changed
here and is not one's own is not staged, formatted, put back or mended, and the owner is told of it.

**No more document types in this round, and no pass over the guide** (the owner, 2026-12-29): no type is added or reworked,
and the guide is not gone through; a sentence of it that a change makes wrong is still mended with that change.

**The first production release is 1.0.0** (the owner, 2026-12-28). Every release before it says clearly that much may
not work as expected and may break things. Before 1.0.0 a printer, and someone with Acrobat, look at the files for a press
and for an archive; until one can, that waits (`docs/plans/page-engine-doubts.md`, 7).

**The program is not used before all of it is finished** (the owner, 2026-12-23):
the order is the one that finishes the whole soonest and most safely, and nothing
is made to be of use by itself on the way.

**The page engine answers to the PDF alone** (the owner, 2026-12-28): what it can set is never held
back by what Word, Writer or any other kind of file can hold. Those files are first the text as it is
written. What is set on the pages goes into them by options, as near as the kind of file can have it,
and they are never meant to look as the pages do.

**A commit either moves code or changes what the program does, never both.**
The hundreds of small things the owner has tuned by hand must come through
unchanged.

## Where things are

| Place | What it is |
| --- | --- |
| `src/` | The window: `src/README.md`. One folder for each part under `src/lib/`. `src/lib/api/` has the calls to Rust; `contract.generated.ts` there is written by a test, never by hand |
| `crates/core/` | Everything that is data and not interface, but the three under it: `crates/core/README.md` |
| `crates/pages/` | The page engine: a document and its design made into pages. Its door is `src/lib.rs`. The process that keeps the pages for the window, and Pandoc asked for citations and formulas, are in `crates/core/src/pages/` |
| `crates/document/` | The document as the window hands it over, with the kinds of paragraph and of parts, and BibLaTeX |
| `crates/base/` | What all of these stand on: errors, writing files, the words that are said and printed, where the files of a library lie, what a picture is; and what the tests share |
| `src-tauri/`, `src-phone/` | The shell: windows and thin commands into the core; the same for Android |
| `crates/server/` | The server for working together and for synchronization |
| `crates/krilla/`, `crates/pdf-text/` | Borrowed code, changed: writing PDFs, reading them |
| `locales/`, `resources/`, `extension/` | The words, what comes with the program, the Firefox plugin |
| `e2e/` | Scripts that drive the real program off-screen |
| `packaging/`, `scripts/` | Packages and releases; small tools |
| `converter/` | A page that says what in the program is there only to convert what older versions wrote, for a time, and where it lies |

- **Each part has a `README.md`**: read that, then its code. It says what
  holds today, and is changed in the same commit as what it describes.
- **The parts lie in layers, and each uses only what is under it.** The order is
  in `src/parts.json` and `crates/core/parts.json`, for the window with the files
  of each part that others may use, and a test for each holds to it. What lies too
  high is moved down (`scripts/move-files.py` for the window), or is handed in from
  above. `python3 scripts/count-links.py window` or `core` tells how it stands.
- **A word the user sees**: grep it in `locales/en/` for the message's name,
  then grep the name in `src/lib` or `crates/`.
- `docs/checking.md`, `docs/releasing.md`, `docs/two-computers.md` and
  `docs/agents.md` (for an agent given a part of the work) are read when they
  are needed. `docs/guide.md` is the user's guide.

**History is not a guide to how things should be.** `docs/old/`, `docs/adr/`,
`docs/brief.md`, `PLAN.md` and every plan but the eighteen named above tell how the
program came to be; much in them has been replaced since. Look there only for
the reason of something you are about to change and cannot explain, and then
only for that. `docs/archive/` is never opened, listed or searched unless the
owner asks. No new records of decisions are written: what is decided is
written where it holds, in the text of the part, as if it had always been so.

## How the code is written

- **Tools, not decisions.** The program never works out what the writer means,
  never changes or translates what they wrote, and puts nothing on a page they
  did not place. A default is seen and changed at the thing itself. No rule is
  made for one type of document.
- **Every document type can be built from nothing**, also those that come with the program. They are
  examples of what people may want to make; what they assume lies in them, never in the core. The program
  does not foresee what a writer will write, and is made for anyone, not for its owner's own texts (the
  owner, 2026-12-28).
- **Nothing goes by the name of a kind.** What a kind of paragraph or of words is to a rule, it says
  itself, as a fact that a document type can hold; no rule asks whether a kind is *speaker*, *text* or
  any other by its name, least of all in the core (the owner, 2026-12-28). There is no list of kinds in the
  program: a document has those that its type brought, and what is asked of a kind is asked with the list of
  the document. What the files of other kinds ask by the ids of a few lies with them
  (`crates/core/src/written/kinds.rs`), and nothing is added to it.
- **The plain, conventional interface first.** Things are named, not
  described: *Caption*, *Zoom in*. Few words, no hints, no tooltip that
  repeats its button. A help text is there only where one could not use the
  thing without it. An input field has no example in it: what stands grey in one
  names the field, or says what holds while it is empty. An action on a project
  never requires closing it first.
- **Words.** Every word the user sees is a Fluent message, `t('…')` in the window,
  `tr!("core-…")` in the core, written **in English alone**: all translations,
  Bokmål too, are made at the very end, before a release (the owner, 2026-12-26). They were made for 0.4.0, in the seventeen languages that it is
  offered in besides English; `node scripts/locale-rest.mjs count` says what is left since. Only the words that are
  printed in a document (`document.ftl`) are still written in Bokmål and Nynorsk at once.
  An image is called *image*, never *picture*: in the interface, the guide, the plans
  and what is said to the owner.
- **Large documents stay quick**: nothing works in proportion to the whole
  text at every keystroke.
- **What is already written does not count.** No compatible code, nothing
  converted, and never a reason for or against a change, nor a cost of one;
  but what a version that was given out wrote is brought forward once, by the
  conversion at the first start, for as long as that is there.
  Where a project could no longer be opened, the owner is told when the work
  is finished, and the program never writes over what it cannot read.
- What can crash or hang runs in a child process with limits. Icons come from
  Lucide; the owl is the owner's own drawing. Never `display: contents` where
  there may be thousands.

## Checking

Nothing is run twice, and nothing the change does not reach. Edit first, format
after (`cargo fmt --all`, `pnpm format`).

- **While working**, only the test of what is being changed, by its whole name.
  While a fault is mended, the test that failed and no other, until it passes.
- **Once, when a piece of work is whole**: `pnpm check` and `pnpm test`; where
  Rust changed, clippy and the tests of the modules that were changed; and the
  scripts of `e2e/` whose part was touched. Say first how many scripts,
  and about how long they take.
- **GitHub runs the whole**, on every push that changes more than plans and other
  text; the guide is no such text, since Help is made of it (`.github/workflows/tests.yml`).
  Look once at how it went before beginning the next piece of work. **The long test
  of the pages is run once a night** (the owner, 2026-12-29), where the page engine
  or what it stands on has changed since it last passed (`dice.yml`): no session
  waits for it, and whoever begins the work of a day looks first at how it went.
  What fails at GitHub is mended first, or the owner is told; it is never left to
  go on failing.
- **Before a package or a release the owner is to rely on**, everything is run
  here too.
- **While the owner reports one fault after another**, make the changes and keep
  a list; test and commit once, when they say the round is over.
- **A helper with a build folder of its own** runs no Rust tests: it type-checks,
  and says which tests it wrote that have not been run.
- **One heavy build at a time**, through `./capped.sh`. All tests of the workspace
  get `CAPPED_MEMORY=10G`; the engine's (`-p glaukopis-pages`) and the core's own
  (`-p glaukopis-core --lib`) get `CAPPED_MEMORY=8G CARGO_BUILD_JOBS=8`.
- No more tests than are needed, and none that shows what another already does.

`docs/checking.md` has the commands and the reasons.

## Committing

- Verified work is committed and pushed without asking. Tags, releases,
  packages and the Installers workflow only when the owner asks.
- Fetch first. One's own commits go on top by rebase, never by force.
- Stage files by name, never a whole folder: other sessions may be at work.
- The message says in plain sentences what changed and why. The guide, the
  words and the contract go in the same commit as the change.
- An agent in a worktree commits every step. Work is never thrown away
  without the owner's word, also where it turned out wrong.

## With the owner

- English is the working language.
- Say things in plain words: no record or step numbers, no name out of the
  code that was not explained.
- Where a plan or an opinion is asked for, give that, answer every question,
  and build when told to. Answers to your own questions are no go-ahead.
- What was not asked for is put as a question, not built.
- A plan has only what is to be built, as it stood when the talk ended.
- In long work, say now and then where you are.
- Never more than four agents at a time, whatever they do (the owner, 2026-12-27). Those that write code run on Opus.
- GitHub is asked seldom: `gh run watch --interval 60`, never in a loop.
- A standing word of the owner's about the work is written here, since the
  other computer does not have this one's memory.

## Never

- Read or write `~/.local/share/glaukopis`, `~/.local/share/org.glaukopis.Glaukopis`
  or `~/.mozilla`: they are the owner's own. Tests make folders of their own. A program that is
  tried is opened with `HOME` set to an empty folder, as `e2e/harness.mjs` does: it looks for Zotero, Firefox and
  fonts in the home folder otherwise.
- Drive the owner's screen or keyboard, or stop a program by name; stop only
  what you started, by its number.
- Send any personal detail anywhere, or connect to a service the program does
  not already use. The only address that may be public is
  `develop@robertemilberge.no`.
- Plan around a paid store, a certificate or anything closed beyond what a
  platform forces, or bring a browser engine along.
