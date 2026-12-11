# 0186 — Many documents: what thousands cost, and what was mended

Date: 2026-12-10. Status: measured and mended on the owner's word of 2026-12-10 (their words are in the brief, *a document and nothing on its page, the Inbox, and surfaces*); stage 3 of `docs/plans/the-inbox-and-surfaces.md`. Nothing the writer sees is changed, but that it is quick. One thing is left as a question for the owner, at the end.

## The owner's words

Of the Inbox as a folder with folders in it, in which everything that comes from outside is a document of its own:

> If this becomes a problem with syncing, I suggest that we look at how syncing works, since some people will have a lot of documents, also outside the inbox.

## Why

The later stages of the plan make every snippet a document. A writer who collects then has thousands of small documents, most of them in one folder, where the program had been tried with tens of documents, some of them long. Before anything makes those thousands, it was measured what they cost, and what was slow was mended.

## What was measured

**The material**, made by `e2e/many-documents.mjs` through the application itself: 5,000 documents in one folder, and 8 beside it. Each is a name and a paragraph or two (30 to 150 words); one in sixteen has two to nine elements under it, as a stack of collected things has, and one in twenty-five has a picture, a small PNG of its own in the library's store. Each is made by the page as it makes a document of a file (`src/lib/home/many.ts`, a hook of the scripts), so that what lies on the disk is what the application writes: `project.json`, `state.bin` (430 bytes to 5 kB), the readable copy. The home on the server is made by the first round of the application's own engine against the real server. A data folder of it is 146 MB on the disk and the server's folder 63 MB, nearly all of it the least a file takes there.

**The machine**: an AMD Ryzen 7 PRO 7840U (16 threads), 31 GB, ext4 on an NVMe disk, Arch Linux, WebKitGTK 2.54.4, the application off-screen as every script of `e2e/` runs it (without the graphics card), in the build the scripts use, which is not optimized. The server ran on the same machine. Other agents built Rust and ran scripts beside every measurement; the load is said with each number in the logs and was between 3 and 14. A small file written as the core writes one (flushed, renamed, its folder flushed) took 15 ms on that disk beside those builds.

Each thing was measured five times unless it says otherwise; the number is the median, with the least and the most after it.

| What | Before | After |
| --- | --- | --- |
| The program started, to a list that can be used, the folder folded | 939 ms (779 to 1,119) | 799 ms (789 to 818) |
| The same, the folder unfolded as it was left | 3,909 ms (3,679 to 4,338) | 829 ms (819 to 859) |
| Rows of the list drawn, the folder unfolded | 5,010, of 65,183 nodes | 41, of 588 nodes |
| The folder unfolded by a click | 2,168 ms (2,003 to 2,409), the window standing still for 1,641 ms | 36 ms (34 to 46), the window standing still for 53 ms |
| The folder folded | 311 ms (285 to 683) | 16 ms (13 to 21) |
| The memory of the page, the folder folded and unfolded | 85 MB and 2,718 MB | 97 MB and 145 MB |
| One press of the arrow down, of two hundred | 95 ms | 8 ms |
| The list scrolled from its top to its foot in sixty jumps, each of eighty rows | 1,035 ms, the slowest jump 36 ms | 1,948 ms (1,907 to 2,326), the slowest jump 74 ms |
| The window standing still while the list is read again, after any document was saved | 439 ms (355 to 505) | 18 ms (15 to 20) |
| The documents listed by the core, as the page asks for them | 73 ms | 61 ms |
| The first search of a run, which reads every document (three times) | 4,952 ms (4,887 to 6,608) | 1,048 ms (939 to 1,141) |
| A search after it | 395 ms (390 to 519) | 91 ms (55 to 99) |
| A word that a tenth of the documents hold (500 found; once) | 1,867 ms | 135 ms |
| A word that every document holds (5,000 found; once) | 100,770 ms | 316 ms |
| The memory of the page with every document read by the search | 377 MB (80 MB before the search) | 399 MB (94 MB) |
| A round of the synchronization in which nothing changed | 863 ms (837 to 940), one request | 585 ms (555 to 683), one request |
| A round in which one document changed | 916 ms (899 to 1,060), two requests | 670 ms (628 to 682), two requests |
| The first round of a computer that has every document, which makes a new home of them (once) | 1,517 s | 191 s |
| The first round of a computer that has nothing, which fetches every document | 1,038 s (once), 5,247 requests, the window standing still for 34 ms at the most | 398 s and 436 s, 5,227 requests, 71 ms at the most |

The rounds are those the engine makes by itself, a moment after something was written and every half minute, timed from its first request until it says that it rests.

**Without a window and without the disk.** The rounds were measured once more with the engine and the server alone, built optimized, in a folder that lies in memory (`many_small_projects_are_quick_when_nothing_changed` in `crates/server/tests/synchronization.rs`, a measure run by hand), after the mends: 5,000 projects sent to a new home in 2.2 s, fetched by a computer that had nothing in 1.4 s, and a round in which nothing changed in 0.27 to 0.34 s. So what the first rounds wait for, after the mends, is the disk: every document fetched is four files (`state.bin`, `project.json`, `sync.had`, `sync.json`), each flushed and its folder flushed after it.

## What was mended

**The list at the left draws only the rows in view.** It drew a row for every document of every unfolded folder, and the keys read the rows from what was drawn, all of them at every press. Now the rows are worked out from what is known (`src/lib/home/list-rows.ts`: the folders, the documents, the favourites, and the elements of the trees unfolded under documents, each with where it begins), and only those the list's scroll shows, with a little round them, are drawn, the rest being room kept above and below (`rows-in-view.svelte.ts`, as `rows-window.svelte.ts` does for the rows of Snippets, which are all of one height). A document whose tree is unfolded is one row as high as itself and the rows under it, which are drawn with it. A row gone to by a key, or by the list being opened at a place, is drawn first; where the row that had the focus is scrolled out of what is drawn, the focus stays with the list, so that the keys go on from the row selected. Where nothing scrolls the list, all of it is drawn.

**The search asks about many documents at once.** It asked its worker once for each document at every search, each time with the words the document shows for what stands outside its text, and put each document something was found in into what the window shows by itself, so that a word every document holds made the list of what was found anew five thousand times. Now the documents are searched in runs of up to two hundred, fewer where they are long (`runsOf` in `search/everything.svelte.ts`): the worker says which of a run hold the words, which needs no document's words, and those are then searched with the words around what is found (`count-many` and `search-many` in `reader.ts`). The documents of a run are read from the disk together, and one that fails is read once more by itself, so that it is named as before. What was found is drawn sixty documents at a time, more as its foot comes near the view (`FoundList.svelte`); all are counted in what is said over them.

**A computer adopts thousands of documents without reading everything for each.** When a document came to a computer, or was met there for the first time, what the home says of it (its folder, what the list shows of it) was taken as agreed by reading every `project.json` there is, reading all that had been agreed on of every document, and writing that again, twice for each document: the first round took the square of the number of documents. Now what was agreed on is held in memory while the round goes through the projects and written every hundred documents and at the end (`Agreed` in `sync/mirror.rs`), and only what the store and the map say of the one document is read (`Store::read_of`).

**A document fetched is written once.** It was written when it was made and twice more, for its folder and for what the list shows of it. Now those are said before it is first written (`Projects::create_from_with`), and what changes nothing of a document is not written at all (`Projects::update_info`).

**A round in which nothing changed writes nothing.** It wrote what each of ten stores and its map had agreed on, and what it knew to be gone and in the trash, at every round: twelve files, some two megabytes with 5,000 documents, each flushed twice, every half minute. Now each is written where the round made it another (`mirror::inward`, `projects_round`).

**The documents are listed without reading what lies as it did.** `Projects::list` read and understood every `project.json` each time; a round lists them four times, and every window lists them whenever any document is saved. Now a file that is as long as it was and was written when it was is taken as read (`LISTED` in `projects.rs`); what the process writes itself is forgotten as it is written.

Every mend of the engine keeps its rule: one request at a time, and who asks is said. Nothing is changed in what the server and the computers say to each other, nor in the form of the home.

## What was left, and why

- **A round in which nothing changed still goes through every document**: it lists them, reads what was last seen of each on the server, and looks at when its files were written, which is how it knows that nothing was written. With 5,000 documents that is a third of a second of one processor each half minute in a program built as it is released, and it grows with the number of documents. No writer notices it; a way to know that nothing changed without going through them all would be a new thing to get wrong.
- **The first round waits for the disk.** Seven minutes for 5,000 documents on this disk beside builds, where it was seventeen, and the window never stands still while it goes on: the documents come into the list as they arrive. Fewer flushes for each document would take what is safe about how a document is written; it is paid once for each computer.
- **A jump of the scroll bar over many rows shows the list empty for a moment**, since the rows there are drawn when the list arrives: a jump of eighty rows was drawn in 32 ms, the slowest in 74 ms, where the rows were there already before and a jump took 17 ms. Scrolling by the wheel and the keys stays within what is drawn round the view.
- **The first search of a run still reads every document**, a second for 5,000 small ones, and what it read is held in memory (some 300 MB of the page for 5,000). Nothing of it is kept from one run of the program to the next; an index on the disk would be a new thing beside the documents, and was not asked for.
- **The server keeps 10,000 documents of a home at the most** (`MOST_DOCUMENTS` in `crates/server/src/homes.rs`). A writer with more is told that the home is full. Left as it is until someone comes near it.
- **Not measured**: a document of all the documents (`ProjectsMapDialog`), the menus that offer every document to move or copy into, and where a work is cited among thousands of documents in the library; the phone, which holds no documents. The trees of elements unfolded under a document are drawn whole when their document's row is, as before.
- **Seen beside**: a small document that is opened once takes its type into itself (record 0184) and grows from 0.3 kB to 3.9 kB. For 5,000 documents all opened that is 18 MB, and nothing to mend.

## A question for the owner: many documents in one request

The first round of a computer that has nothing asks the server once for each document: 5,227 requests for 5,000 documents and their 200 pictures. A call that fetches, or sends, many documents in one request would make that some 60 requests.

- **What it would gain**: only the time the requests are on their way. On one machine, where that is nothing, the first round took 17 minutes before the mends and takes 7 now, and what is left is the disk, not the asking. With a server 50 ms away a round trip, 5,227 requests add about four and a half minutes, which the call would take away. Measured once, with everything said to the server and answered by it kept 25 ms on its way, the first round took 632 s, against 398 s and 436 s with nothing between: three and a half to four minutes more. It is paid once for each new computer, in the background, and the window never stood still for more than 71 ms while it went on.
- **What it would cost**: a new call in the server (`crates/server/src/homes_api.rs`) and in what the computers say to it (`sync/remote.rs`), the engine's going through the projects made to go by runs, and a rule for a server that does not know the call. The form of the home would not change.

It is not built and not planned. Whether it is worth building is the owner's to say, perhaps when the conversion of Snippets has made the thousands real and a first round has been seen against a real server.

## Choices made in building this, not confirmed by the owner

1. **The material is small documents as collected things are**, 5,000 in one folder. A writer whose thousands are long documents was not measured; a long document was measured before (`e2e/large.mjs`, `e2e/huge-shared.mjs`).
2. **The list keeps the focus itself when the row that had it is scrolled out of what is drawn**, so that the keys still work; nothing shows that it has it.
3. **What was found is drawn sixty documents at a time.** Nothing says that more will come; it comes as the list is scrolled.
4. **What was agreed on of adopted documents is written every hundred documents**, not for each. Where the program is ended in between, those documents are taken for changed here when they next meet the home, and written into it as they are, which is as the home had them.
5. **A `project.json` is taken as read where it is as long as it was and was written when it was.** A file changed by another program to the same length within the same moment of the disk's clock would be listed as it was until it is written again. Nothing but the application writes these files.

## Checks

- `e2e/many-documents.mjs` makes its material and measures, in parts (`start`, `list`, `search`, `rounds`, `send`, `first`), and says its numbers; run among the other scripts it makes 200 documents and holds the application to what was found here (no more than 150 rows drawn however many documents the folder holds, the window never still for more than a second and a half, a key answered within a tenth of a second, a round in which nothing changed within a second and a half). With `GLAUKOPIS_E2E_DOCUMENTS=5000` and `GLAUKOPIS_E2E_MATERIAL` it makes and keeps the material of this record; `GLAUKOPIS_E2E_DELAY` puts the server so many milliseconds away. Against the program as it was it fails where the list drew every row; against the mends it passes, 23 of 23 with 200 documents.
- Tests: `list-rows.test.ts` and `rows-in-view.test.ts` (the rows as they stand and where each begins; the rows a view shows); `everything.test.ts` and `engine.test.ts` (many documents counted and searched at once as each is by itself; the runs; a document that cannot be read named, and the others read, where the worker fails); `sync::mirror` (what was agreed on of many adopted kept now and then and at the end; a meeting in which nothing changed writes nothing), `sync::facts` and `sync::arrangement` (what a store holds of some names alone), `projects` (the projects listed as they are now whatever was listed before; a project made from a state with what else is known of it; what changes nothing is not written). `cargo test --workspace`, clippy, `pnpm check` and `pnpm test` pass.
- The scripts of what was touched, against the mends: `list` (42 of 42), `path` (48 of 48), `favourites` (34 of 34), `breaks-and-projects` (21 of 21), `parts-list` (10 of 10), `notebook-search` (25 of 25), `search-large` (12 of 12), `synchronization` (32 of 32). `projects` fails two checks and `search` stops at its first, each about the heading the text view showed over the text of the element in view, which it no longer shows since record 0181; both fail the same way against the program as it was before the mends. With that one wait taken out of a copy of `search`, every check it has of the search through everything passes (what was found in each document, the words around it with citations as the text shows them, the document opened last alone, what stands outside the texts, what was found chosen and gone to).
