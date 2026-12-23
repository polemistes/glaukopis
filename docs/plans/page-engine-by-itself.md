# The page engine as a part by itself

A plan for one or more sessions, written 2026-12-22. The owner reads it before
anything is built, and says when to begin.

The page engine, `crates/pages/`, makes the pages of a document: it
reads the document and its design, chooses where lines and pages end, draws the
pages for the window and writes the PDF. It works. It is to become a part that
can be changed by someone who has read only it.

It is done first because it needs it most, and as a trial of the way the whole
program is to be divided. When it is done the owner decides whether the rest is
done the same way.

## What must not change

Nothing the writer can see: not a page, a PDF, a word of the window or how
quickly pages follow what is typed. **A commit either moves code or changes
what it does, never both.** A fault found on the way is written in
`docs/plans/page-engine-doubts.md` with where it is, and is not mended here,
except those of step 2.

The window's side of the pages, `src/lib/pages/`, is not touched, except where
a name it is given by the contract has moved. How one works with the pages is
to be made anew after this, with sketches for the owner first.

## How it stands today

Counted 2026-12-22, tests left out:

- 57 modules, about 32,800 lines, beside 24,600 lines of tests (466 tests).
- About 11,450 lines read a document and its design into what is to be set
  (`reading`, `made`, `order`, `design`, `settings`, `sheet` and others). About
  14,800 are the heart, which sets it (`letters`, `lines`, `flow`, `down`,
  `filling`, `paging`, `feet`, `margin`, `table`, `figure`, `drawing`, `pdf`
  and others). About 6,300 tell the window of it (`served`, `told`, `map`,
  `laying`, `everything` and others).
- 40 of the 57 depend on each other in one circle. By a rough count, cutting 57
  of the 395 links between them would undo it.
- It uses ten other parts of the core, and seven use it. Most of what is
  outside reaches straight into its inner modules.
- The core is one single crate of 127,000 lines (a crate is what Rust builds
  as one piece). So whoever changes the engine builds and tests all of it: from
  nothing 2 minutes and a process of 5 GB, after a small change 13 seconds,
  where nothing else is running.
- The core's 1,995 tests take 10½ minutes. 36 of them take 84 % of that time,
  nearly all of them the engine's.

What it uses of the rest of the core, all of it:

| Used | By | What to do with it |
| --- | --- | --- |
| The document as it is handed over: `document/mod.rs`, `kinds`, `breaks`, `beside`, `grounds` | the reading, and small enumerations (`Side`, `BreakKind`, `Stand`, `NotePlace`) in the heart | goes into a crate under both |
| `templates::GeneratedPart` and `templates/kinds.rs` | `design`, `made`, `order`, `carried`, `ends`, `asking` | goes with the document |
| `export::{joined, role_lines, affiliation_lines}` | `made`, `reading` | goes with the document |
| `document::pandoc::{Converter, meta_bool, meta_string}`, `document/bibliography.rs`, `export/asked.rs`, `export/tools.rs`, `library::Library` | `asking` alone | `asking.rs` stays in the core; the engine is handed the answers |
| `document::pandoc::safe_href` | `reading` | goes with the document |
| `children`, `isolated`, `export::tools::{Tools, STOPPED}` | `served` alone | `served.rs` stays in the core, as the one who uses the engine |
| `library::figures::{file_of, without_details}` | `held`, `picture`, `pdf/pictures` | goes into the lowest crate |
| `error`, `fsutil`, `i18n::term`, `written::roman` | several | goes into the lowest crate |

## Step 1. Tests and builds are made quick: done 2026-12-22

First, since every step after it is tested again and again. **No check is taken
away.** Measured 2026-12-22 on the first computer, in seconds:

| Test in `book_tests.rs` | Today | With light optimization |
| --- | --- | --- |
| `pages_with_boxes_after_a_change…` (20 designs) | 611 | 284 |
| `what_is_said_of_places_and_within_elements…` (8) | 409 | 160 |
| `divided_documents_after_a_change…` (23) | 359 | 200 |
| All 51 designs, 14 at a time, as programs of their own | not tried | 102 |

1. **The designs side by side.** These three go through their designs one after
   another on one processor, though no design needs what another did. They are to
   run beside each other, as many at once as there are processors, and so is
   `pages_after_a_change…` (126 s) if it can be parted. Each design keeps the
   dice it has now, `GLAUKOPIS_THROW` and `GLAUKOPIS_DICE` work as before, and a
   failure says which throw it was. They have been tried side by side only as
   programs of their own: see whether anything they share within one program
   stands in the way.
2. **The other slow ones.** Next come three tests in `keeping_tests.rs` (168, 115
   and 71 s), `in_a_long_book_the_rules_broken…` (164), and those that make a
   whole book by its type (152, 151, 80 and 67). Look at why each is slow. Where
   a shorter text shows the same thing, use it, but only if the test still fails
   on the fault it was made for. Where it cannot be told, the test stays as it is.
3. **A lighter build of the core's tests**, in `Cargo.toml` for the core's own
   crate: `opt-level = 1` and `debug = "line-tables-only"`. After a small change
   it builds in 13 seconds, as today, and its largest process takes 3.4 GB in
   place of 4.4. From nothing it takes 270 seconds in place of 124, so see that
   this is worth it for the program built for the scripts too, which uses the
   same setting. When the engine is a crate of its own the optimization goes there
   alone.
4. **`capped.sh` says what goes on.** All that a build says goes into a file, so
   one that works and one that waits look alike. Once a minute it is to say on
   the screen the last line of the log, or what it waits for: memory, or another
   build that holds the build folder, which happened at least 140 times in a week.
   The memory it reports counts files the system keeps at hand and can let go of:
   9 GB where the largest process took 5. It is to report what the processes
   themselves take. It reckons 2 GB for each compiler, while one of the core takes
   5: the number of compilers it gives is to follow that. Then find by trying what
   cap the core's tests need, and write it in `CLAUDE.md` and `docs/checking.md`.
5. **The books the tests read go into git** (the owner, 2026-12-22). At least nine
   tests read whole books that lie in `docs/plans/typesetting-anew/trial/text/` on
   the first computer alone. Elsewhere, on GitHub too, they pass without having
   tried anything. The six prepared texts, 2.7 MB, get a place beside the core's
   tests; what they were made from (`pg*.txt`) stays out. All are typed from
   editions that are out of copyright. A `README.md` beside them says which:
   - `gibbon.txt`, Gibbon's *Decline and Fall*, volume 1; `pride.txt`, Austen's
     *Pride and Prejudice*, the edition of 1894; `sult.txt`, Hamsun's *Sult*, 1890;
     `story.txt`, a piece of Nansen's *Farthest North*, 1897. They were fetched from
     Project Gutenberg, whose terms let a text like these be passed on freely where
     its name is taken out of it. It is out of these files: do not put it back,
     nor in the README.
   - `greek.txt` and `english.txt`, Plato's *Apology* in Burnet's edition of 1905 and
     Fowler's translation of 1914, from the Perseus Digital Library. These are under
     the licence CC BY-SA 4.0: the README names it, with links to it and to
     <https://www.perseus.tufts.edu/>, and says that the texts were changed (the
     markup taken out).

   A test that does not find its text then fails on GitHub, as the others that are
   passed over do (`testing.rs`). When GitHub's tests have passed with the books,
   what `CLAUDE.md` and `docs/checking.md` say of books that GitHub lacks is taken
   out.

*Done when* the core's tests take less than three minutes on the first computer
and are as many as before, a capped build says once a minute what it is doing, and
GitHub's tests pass.

## Step 2. The long test is mended: done 2026-12-22

`dice.yml` on GitHub throws the tests of `book_tests.rs` twenty times as long.
Two of the twelve fail in every run looked at since the evening of 17 December.
Neither says that a page came out wrong after a change:

- `divided_documents_after_a_change…`, throw `2.0`, at `book_tests.rs:1338`.
  An element named *Under it*, of the level *section*, in the appendix *The
  tables*, is numbered `A.1`, while the test counts it as the third. Either the
  numbering or the test's own count is wrong, and which is not known. Find out
  what the number should be by what the design says of where sections begin
  again, before mending either.
- `pages_with_boxes_after_a_change…`, throw `15.9`, at `book_tests.rs:1085`,
  *nothing was run in*. The test asks that every design should at least once
  have a text beginning on the line where another ends, and in that throw none
  came in ninety changes. See whether that can rightly happen; if so the test
  asks too much there, and if not the engine lost it.

One throw alone is run with `GLAUKOPIS_THROW=2.0 GLAUKOPIS_DICE=3`, and
`GLAUKOPIS_THROW=15.9 GLAUKOPIS_DICE=16` (the dice must be more than the first
number of the throw), and says every change.

*Done when* the long test passes on GitHub.

## Step 3. The pages are held fast: done 2026-12-22

One new test, which makes the same documents every time and compares each page
with how it was before: the documents and designs that `book_tests.rs`,
`whole_tests.rs` and the tests of the types already have, without their throws.
For each it keeps in one file in git the number of pages, a short sum of what is
drawn on each page, and one of the PDF, with its date fixed. `GLAUKOPIS_PAGES_ANEW=1`
writes the file anew, and is used only for a change that is meant to be seen.

It uses the fonts that come with Glaukopis alone, so that it gives the same on
both computers and on GitHub. It should take less than a minute. It is run after
every commit of the steps below; the long test and the rest of the tests are run
at the end of each step.

*Done when* it passes twice in a row, and fails when one letter of one document
is moved.

## Step 4. The engine says what it is: done 2026-12-22

`crates/core/src/pages/README.md`, for someone who is to change the engine and
has read nothing else. It is made from *How the parts fit together* in
`docs/plans/typesetting-anew/steps.md`, held against the code, which is right
where the two differ. It says:

- what goes in and what comes out;
- the way a document goes through it, and which file does what;
- the rules that must be kept, each with what goes wrong otherwise, such as
  that whatever is seen on a page must go into its stamp, or the window keeps the
  old picture;
- what can be said of a page, a box, a table and a picture in a design;
- how it is tested.

It has no dates, no numbers of steps or records, and nothing of how it was
before. Comments in the engine that name the old plan or a record are made to
say the reason itself, or go. Afterwards `docs/plans/typesetting-anew/` is moved
to `docs/old/`, when no test reads anything in it any more. What it says is not
yet done or not right is first put in `docs/plans/page-engine-doubts.md`, for the
owner.

*Done when* an agent that is given only this file and the code can say rightly
where three small changes would be made. The main thread chooses them, and knows
the answers.

## Step 5. One door: done 2026-12-22

What others may use of the engine is gathered in one place, with a sentence for
each thing. Everything else becomes private to it, and the compiler then holds
it so. What uses the engine today is the shell (`src-tauri/src/commands/pages.rs`,
`documents.rs`, `templates.rs`, `contract.rs`, `state.rs`, `note_window.rs`) and,
in the core, `export`, `templates`, `library`, `document`, `ocr`, `children` and
`isolated`.

The door is made as small as can be without changing what is done: where someone
outside takes an inner thing apart to find something out, the door gets a
function that answers it.

*Done when* no one outside names an inner module, and the pages are the same.

## Step 6. Crates of their own: done 2026-12-22

From below and up, each a commit or more of its own:

1. `crates/base`: errors, writing files safely, the core's words, the forms of
   numbers, and finding and cleaning the file of a picture.
2. `crates/document`: the document as it is handed over, with the kinds of
   paragraph and of parts. What makes other files of a document
   (`document/pandoc.rs`, `placing.rs`, `passages.rs`) stays in the core, since
   it uses both the export and the pages.
3. `crates/pages`: the engine, which uses these two, Typst and `krilla`, and
   nothing else of Glaukopis. `served.rs` and `asking.rs` stay in the core.

**The hard part is the tests.** Nearly all of them read a document through
`read_whole` in `reading_tests.rs`, which can ask Pandoc for citations and
formulas through `asking.rs`. The engine is to be handed those answers instead
of asking for them. Tests of documents with neither are handed nothing and move
with the engine. Tests that need the answers either get them from a file kept
with the test, or stay in the core. Find out early, before anything is moved,
how many there are of each.

*Done when* the engine and its tests build and run without the core, the core
builds against it, and the pages are the same.

## Step 7. Three parts inside: done 2026-12-23

The engine is parted in three folders: what **reads** a document and its design,
what **sets** pages of it, and what **tells** of them. The reading uses neither
of the others; the setting uses only what the reading gives; the telling may use
both. Which file goes where is settled by what it uses, and written in the
README.

A test reads the `use` lines and fails at a link that goes the wrong way. The
wrong links there are when it is made are listed in it, and the list can only
grow shorter: a new one fails, and so does one that is listed and gone. Mend
those that are simple. The rest stand in the list for later.

*Done when* the test holds, and the README says what is left in its list.

## Step 8. What came of it: done 2026-12-23

A short report to the owner in the reply, not a file:

- how much memory and time building and testing the engine takes, before and
  after;
- how many wrong links are left, and why;
- where the knot was worse than the count said, and what that means for the rest
  of the program;
- the faults and doubts found.

Then the owner decides on the rest: the core divided in the same way, how one
works with the pages made anew, and the window divided a part at a time.

## How the work is done

- On the branch `modular`. Each step that is done, with all tests passing, is
  pushed and taken into `main`.
- One session does the steps in order, and can begin the next when one is done.
  Where it is stopped, `git log` and this file say where it stands: each step
  gets *done* and the date after its heading.
- Steps 5 to 7 are thought out by one head. Helpers may move files or mend
  `use` lines once it is settled where each goes, and commit every step.
- What is tested, and when, is in `CLAUDE.md` (*Checking*).
- No script of `e2e/` is needed before step 5. At the end of steps 5 and 6
  `pages.mjs` and `pages-told.mjs` are run. At the end of step 7, once, all 20
  whose names begin with `pages` are, which takes about an hour.

**Stop and ask the owner** where:

- a step cannot be done without changing a page or something the writer sees;
- cutting a link would need a large part of the engine to be written anew;
- step 6 shows that most of the tests cannot move with the engine.

What has been done until then is of use in any case, and stays.
