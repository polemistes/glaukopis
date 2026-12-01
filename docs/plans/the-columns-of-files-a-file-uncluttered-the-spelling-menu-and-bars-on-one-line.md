# The columns of files, a file uncluttered, the spelling menu, and bars on one line — the build plan

**Built whole on 2026-12-01**, every part in the main thread. Asked for by the owner on 2026-12-01: read the last section of `docs/brief.md`, which holds their words and what was decided from them. Five parts. The owner read the plan, and said: "You will build it all yourself": every part is built in the main thread, on `main`, part after part, no agents. Three agents had begun before the owner had read it and were stopped; what two of them committed (`bars`, `unclutter`) is taken over and read as one's own.

| Part | What | Record |
| --- | --- | --- |
| 1 | A project remembers that nothing stood beside it; Snippets and Favourites *Unfolded at start* | addenda to 0073 and 0086 (built, d2319c05) |
| 2 | The columns of the list of files | 0168 (built, f073841a) |
| 3 | *Unclutter file…*, and what a PDF holds shown | 0169 (built, db6480f6) |
| 4 | The spelling menu; then the bars on one line | 0170, 0171 (built, 0275a4b8 and dded0773) |
| 5 | The typesetting pane, with its Look, in a window of its own | 0172 (built, f438ef9e) |

## What holds for every part

- Read `CLAUDE.md` (the map and how the code is written) and the code of what you change. The records you build on are named in your part; read those, not the rest.
- Nobody answers questions while you build. Where the plan leaves a choice, take the plainer thing, write it in your progress note and your report under *Choices*. **Do not add what the plan does not ask for**: a thing you think is missing goes into the report as a question, never into the code.
- Nothing written before has to be kept: no migration, no shim. A setting of a new shape is read with care (what is not one of the choices is the default), as `filesViewOf` in `state/settings.svelte.ts` does.
- Words: every word the user sees is a Fluent message in `locales/en/` and `locales/nb/`, written together, in the plain voice of the files they stand in; few words, no hints in menus. A message whose English changes meaning is taken out of the other languages (`node scripts/prune-locales.mjs`, read its head) so that they fall back; a message removed goes from every language.
- Each part carries: its tests (`*.test.ts` beside the code; Rust tests in the module), the guide (`docs/guide.md`, in its own voice), its record in `docs/adr/` with a line in `docs/adr/README.md` (the numbers above are yours; look at a recent record for the shape, and end it with *Choices made in building this*), and an e2e script (new, or the one named in your part brought up to date). **You do not build or run the application**: write the script as the neighbours are written (`e2e/harness.mjs` is the client), unrun; the main thread runs it.
- Checks before every commit: `pnpm check` and `pnpm test` (after `pnpm install` once in your worktree). Edit first, format after: `pnpm exec prettier --write <the files under src/ you changed>`; never Prettier over `e2e/`. Where Rust changed: `cargo fmt --all`, `cargo clippy -p glaukopis-core -p glaukopis --all-targets -- -D warnings`, `cargo test -p glaukopis-core -p glaukopis`, all with `CARGO_TARGET_DIR=/home/proteus/koding/glaukopis/target` (the main working copy's, shared: Cargo takes turns). Never `--workspace`, never the binary, never `pnpm e2e:build`. The contract test rewrites `src/lib/api/contract.generated.ts`: commit it.
- Commit after every step that builds, on your branch, full sentences saying what changed and why, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Keep `PROGRESS-<branch>.md` at the worktree root, untracked, written anew after every commit: done, doing, next, decided, found. Never push, merge or tag.
- Never read or write `~/.local/share/glaukopis`, `~/.local/share/org.glaukopis.Glaukopis` or `~/.mozilla`. Do not leave your worktree except to read.
- Your report: what was built and where, the choices, what was verified with its numbers, what was not, and faults found outside your files (said, not mended).

## Part 1 — what was not beside a project, and the list's two headings (the main thread)

- `project/ProjectView.svelte`, `project/sides.svelte.ts`: a project arriving in a side (from the list, a link, the start screen) that was left with nothing beside it closes the file side that shows another project's tabs, and the second view of the project it takes the place of. A map of another project that stays beside it stays (two projects side by side are put so on purpose), and so do tabs of no project (a file opened with no project): they become the arriving project's, as today.
- `home/`: the headings *Favourites* and *Snippets* get *Unfolded at start* in their menus, as a folder has it (`home-folder-open-at-start`), off for both from the start; while the program runs each stays as it was put (`listUi.byHand`). Two settings that follow the writer.

## Part 2 — the columns of the list of files (branch `columns`, record 0168)

Read records 0073 (files by their references), 0090 (references copied in a style) and 0162; the code is `src/lib/files/` (`FileList.svelte`, `FilesView.svelte`, `order.ts`, `store.svelte.ts`), `library/written.ts`, `library/copying.ts`.

Today a line of the list changes shape with the file (people, year, title and publisher where it has a reference; its name where it has none; a short form where the list is narrow), has no headings, and is sorted from a menu. It becomes a table of columns the writer arranges.

1. **The columns** are: *Folder*, *File name*, *Size*, *Reference*, *Date* (when the file was taken in, as `added` today) and *Type* (the kind in words, as `kindWords`). From the start: Folder, File name, Size, Reference, in that order. The icon of the kind stays at the head of every line and is no column.
2. **A row of headings** stands over the list in the list form (not over the tiles), and stays while the list scrolls. A press on a heading sorts by it; again, the other way; the heading sorted by shows which way with an arrow (Lucide). The border at the right of a heading is dragged to resize its column (a least width; a double press gives back the width it has from the start). A heading is dragged to another place among the headings. A right press on the row opens a menu of the six columns, each ticked or not, and the same menu stands as *Columns* in the menu that chooses how the files are shown (`FilesView.svelte`, about line 577). At least one column stays.
3. **Widths** are pixels, each column its own; the last column shown takes what room is left where there is more. Where the columns are wider than the list, the list scrolls sideways, the headings with it.
4. **Reference** is the file's first reference as the writer's usual reference style writes it in a bibliography: the setting record 0090's *copy as a reference* uses, through `styleWritten` (Pandoc; one call writes many). With the marks type has (italics), by the cleaned HTML `library/written.ts` makes; nothing else of the HTML reaches the page. More references than one: the first and ` +2`. Cut with an ellipsis where it is too long; the whole, every reference of the file an entry of its own, under the pointer. No reference: *No reference* as today, grey and slanted.
   - The entries are kept in a store of their own (say `files/entries.svelte.ts`), by reference and style, asked for in batches for the lines drawn only (those in view and the few drawn around them), after the scrolling rests; never the whole list, never one call a line, never a call that the drawing waits for. Writing an entry goes through Pandoc with the library held (`style_written`), one at a time: small batches keep a copy as a reference from waiting long. In a numbered style the number is left out: it is a place in a bibliography that does not exist. Until an entry has come the line shows the short form it shows today in little room (`where.words`). The entries of a style come back in the style's order, not the order asked: tell them apart by the id each entry carries. Asked anew for a reference that was changed, and all of them when the style or the language they are written in changes.
   - Sorting by Reference stays what *By reference* is today (people, then year), not the written words.
5. **Folder** shows only where it is chosen *and* the list holds files of several folders: what the `folders` prop says today (All files, a search through all, the folders under the one in view). In one folder alone it is not drawn, and takes no room.
6. **Sorting**: by each of the six (Folder is new: the folder's name as the list says it, then the file's name). The sorts by year, title and publisher go with their columns. The *Sort* menu stays, for the tiles, with the six.
7. **Kept** in `filesView` of the settings: the columns shown in their order with their widths, read with care. The narrow forms of a line (`wide`, `roomy`, the short form) and the rule that hides a file's name behind its reference go from the list form; the tiles are as they were.
8. The list still draws only the lines in view, and a line stays one height. Measure nothing per line.

Verify: unit tests for the settings read with care, the order of columns after a drag, widths within limits, the sort by folder, the store of entries (batches, the id of each entry, asked anew on a change); `e2e/files.mjs` brought up to date (find what it presses that is gone) and extended: the headings there, a sort by a press, a column taken out by the menu, the folder's column absent in one folder, a screenshot of the list. Guide: the part on the files of the library.

## Part 3 — Unclutter file…, and what a PDF holds shown (branch `unclutter`, record 0169)

Read record 0157 and the plan `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md` (stage 2), and the code: `crates/core/src/pdf/holds.rs`, `without.rs`, `work.rs`, `src-tauri/src/commands/` (where `file_pdf_holds` is), `src/lib/files/copy-without.svelte.ts`, `CopyWithoutDialog.svelte`, `copy-many.svelte.ts`, `CopyManyDialog.svelte`.

1. **The name.** *Make a copy without…* is **Unclutter file…** (Bokmål: *Rydd opp i filen…*), and what is offered for several PDFs at once **Unclutter files…** (*Rydd opp i filene…*). The titles and words inside the two windows stay: they say that a copy is made. The guide and the scripts follow the name. In the code the names may stay.
2. **What a PDF holds is shown**, in the window for one PDF: each kind in the list can be unfolded (a chevron at its row; the box that chooses it is as it was), and under it stands what the file holds of that kind, each thing a line that can be read:
   - *Comments and markings*: what kind it is in words (Note, Highlight, Underline, Struck out, Text on the page, Line, Shape, Drawing, Stamp; anything else *Marking*), who wrote it where it says, what is written in it, its page.
   - *Links*: where it leads (the address; *Page 12*; a named place or a file by name), its page.
   - *Bookmarks*: their titles, indented as they are nested, each with its page.
   - *Attached files*: name, size, and what it is said to be.
   - *Forms*: each field by its name with what is written or chosen in it, as words (no form is drawn).
   - *Scripts*: where it runs (when the file opens, by name, at a field), and its code.
   - *Thumbnails*: the small pictures themselves, the first dozen.
   - *What the file says of itself*: each field with its value (dates readable); of the XMP, each field with its value where it can be read so, else the text of it.
   - *What programs left for themselves*: whose it is (the name the file gives) and how large, with its page where it belongs to one.
   - *The words under a scan*: page by page, the words that lie unseen.
   - The pictures repeated are shown already.
3. **A thing that lies on a page is shown on its page**: comments and markings, links, the fields of a form. A press on its line shows that page beside the list, drawn by the core as the viewer draws a page of a file of the library (`filePage` in `api/viewer.ts`), with a frame laid over where the thing lies. The core tells where as parts of the page as it is drawn (left, top, width, height, each 0 to 1), turned and cropped as the page is; a test holds that against a turned page. If the drawing of pages has a setting for annotations (look in `ocr/drawing.rs` and the `hayro` crate), the page is drawn with them here, so that a highlight is seen as it is; say in the report what it draws. The window widens for the page; nothing else moves.
4. **In the core**: what a kind holds is read when the kind is unfolded, not when the window opens (the list of kinds comes as fast as today), in a child with limits as `holds` is, and can be stopped. Bounded: at most 500 things of a kind, with how many there are in all (the window says *and 4 812 more* in a message of its own), the text of a thing cut at 4 000 characters and of a script at 20 000. Text is made of the PDF's strings as the rest of `pdf/` makes it (PDFDocEncoding, UTF-16). A file that is malformed gives what can be read, never a panic: this code reads files from anywhere.
5. The window for many PDFs changes only its name.

Verify: Rust tests on PDFs built in the test (as `holds.rs` and `without.rs` build theirs): each kind's things read, the bound, the place of a thing on a turned page, a malformed annotation passed over; unit tests of what the window says; `e2e/pdf-copy-without.mjs` brought up to date for the name and extended: a kind unfolded, its things read, a comment pressed and its page shown with the frame, a screenshot. `e2e/pdf-many.mjs` for the name. Guide: the part on a copy of a PDF without what is chosen.

## Part 4 — the spelling menu, then the bars on one line (branch `bars`, records 0170 and 0171)

Read record 0064 (the bars; the plan `docs/plans/the-sides-the-panes-and-the-bars.md` only where you need it), 0091 and 0098, and the code: `src/lib/project/SideBar.svelte`, `src/lib/editor/WritingTools.svelte` (large: split along its seams rather than add to it), `src/lib/spelling/`, `crates/core/src/spelling/mod.rs`, `src/lib/spelling/SpellingSettings.svelte`. Two steps, committed apart, in this order.

### The spelling menu (0170)

1. The button of spelling in the row of writing tools opens **a menu** instead of turning spelling off and on. It still shows whether spelling is on. In the menu:
   - **Check spelling**, ticked where it is on (the setting it turns today).
   - **Case sensitive** (Bokmål: *Skill mellom store og små bokstaver*), ticked from the start.
   - a separator, then **Language of the document**, a submenu: the languages of texts (`TEXT_LANGUAGES`) with the one in force ticked, and *Other language…* as the passage's menu has it. It sets the language of the document the cursor's text belongs to, the same setting *Document properties* sets. Where the text has no document whose language can be set from here, the item is not there.
   - **Language of the selection**, a submenu: what *Language* in the menu of the kinds of words holds today (`ofPassage` in `wordsItems`: the text's own language, the others, *Other language…*), off where nothing is selected.
2. **Language leaves the menu of the kinds of words** (the owner: it is no kind of words). *Foreign words* stays there with its languages: it is a kind, with a look. Where else the language of a passage is offered (the menu of a right press, if it is), it stays.
3. **Case sensitive off** (the owner: poems written in lower case only): a word the dictionary refuses as it is written is accepted where the dictionary accepts it in lower case, with a first capital, or all in capitals. A setting of the writer's that follows them to their other computers (the core's list in `sync/settings.rs`; `sync/settings.test.ts` holds every setting to be in one list), true from the start; given to the core with what is checked, or read there, whichever is plainer in the code as it is; what was checked before is checked anew when it changes (`spelling.anew()`). Suggestions are as they were. It stands in the settings too, under *Check spelling as you write* (`SpellingSettings.svelte`).
4. Where the row has no spelling (`alone`: the window of a snippet, the phone), nothing changes. The phone's row (`finger`) keeps its own More; see that it still offers what it offered, without Language among the kinds of words.

Verify: Rust tests of the three forms accepted and of a word still refused; unit tests of the menu's items (a document, no document, a selection, none); `e2e/spelling.mjs` brought up to date (it presses the button to turn spelling off) and extended: the menu, lower-case `oslo` marked and then not, the language of a selection set from the menu. Guide: spelling, and the kinds of words.

### The bars on one line (0171)

1. **The bar of a side never wraps** (`SideBar.svelte` with the row of `WritingTools` in it): one line, whatever the width.
2. **Print… and Export… leave the bar** for a menu **More** at its end (Lucide `Ellipsis`; after *Document*), always. Their keys and what they act on are as they were (record 0091).
3. **What has no room moves into More**, one group at a time, in this order, and comes back in the opposite order as room returns:
   1. the marks of whitespace;
   2. spelling (in More a submenu holding its menu);
   3. Find;
   4. undo and redo, together;
   5. the two menus of kinds show the icon of the kind and not its name (`narrow`, which is there);
   6. the outline's button.
   The views, the menus of kinds and of marks, Insert, Typesetting and Document stay. If even that has no room, the bar is cut at its end and does not wrap.
4. In More each thing is a line with its name, its key where it has one, and its state (ticked where it is on, off where it cannot be used), and does what its button does.
5. **How the room is known**: measured, not guessed from the window's width; the names of the kinds and the language change what is needed. Beware the loop: a level that fits must not bring back a group that then does not fit. Keep what each level needed when it was measured, and go back a level only where the room is at least that. One observer for a bar; nothing measured on a keystroke.
6. The row of writing tools where it stands elsewhere than in a side's bar (the editor of a snippet, a box): find those places; if the same folding comes at no cost there, they get it, else they stay as they are and the report says where they wrap. The phone's row is not touched.

Verify: unit tests of the levels as a function of the room and what each level needed (in and out without a loop); a new `e2e/bars.mjs`: a wide window with everything in the bar but Print and Export, which More holds and which still open the export window and the print hook; the window narrowed step by step (the harness can size the window: look at how other scripts do) with the bar's height the same at every width and each group found in More in its turn; Find pressed from More; screenshots wide and narrow. Bring up to date the scripts that press Print, Export, Find, undo or the spelling button in the bar (`grep -l 'data-bar-print\|data-bar-export' e2e/*.mjs`, and those of the list in your notes). Guide: the bar of a side.

## Part 5 — the typesetting pane in a window of its own (record 0172)

The owner: "what if only the typesetting together with its look pane can be detached?" It is the widest pane and it reads the text and sets the look, needing nothing of the cursor; Look stays with its pages, so where Look belongs can wait.

1. A button in the pane's head (Lucide `PictureInPicture2` or `ExternalLink`, whichever reads as "in a window of its own") moves the pane, its pages and its Look, into a window of its own, and the side's room is given back to the sides. Closing that window puts the pane back where it was. Ctrl+P and the bar's Typesetting button, with the pane in its window, bring that window forward.
2. The window shows the document of the side it was taken from, as the pane does, and follows what is written there as the pane does: it opens the project as another window of Glaukopis does, and what one writes reaches the other through the changes windows already send each other.
3. A press on a page that goes to the text (*Go to the text*, a press on a heading) goes to it in the window the pane came from, which is brought forward: through an event between the windows.
4. What Look changes is written into the project in the pane's window and reaches the text's window as any change of another window does. Undo of a change of the look is the pane's window's own (Ctrl+Z there), as a change made in another window is today.
5. The window is labelled `typesetting-<n>`; `src/main.ts` mounts the pane's page there as it mounts the window of a snippet. Its place and size are kept, as the main window's are. Where the window system lets a program place its windows it opens where it was; on Wayland where it is put.
6. Memory: the window is a web view of its own with its copy of the project; say in the record what it costs, measured.

Verify: a new `e2e/typesetting-window.mjs`: the pane taken out, the sides wider, a word written in the text seen in the window's pages, a press on a heading there bringing the text to it, a change in Look seen in the text window's settings, the window closed and the pane back; screenshots of both windows.
