# The Inbox on the phone: *Glaukopis snippets* holds the Inbox, makes its documents and edits them — the build plan

Asked for by the owner on 2026-12-11: read the section of that day in `docs/brief.md` named *the Inbox on the phone*, which holds their words and what was decided from them. Until now the app for a phone (*Glaukopis snippets*) only collects. It sends what it collected through the home to a computer, which makes the documents. From this plan **the phone is a device of the home as a computer is, for the Inbox alone**:
- it holds the Inbox's folders and documents, with their pictures, and a library of its own that holds only what those documents show;
- it makes the documents of what it collects itself, and they are synchronized as between two computers;
- on it the writer chooses the folder that receives; makes, renames and deletes folders; moves, renames and deletes documents; and edits them: the text of a text, and the pictures of a document of pictures.

**To be built**, on the owner's word of 2026-12-11. The owner chose to have it built by **two agents, with the main thread designing, reviewing, merging and running the application**. They were told it costs about five to seven ordinary sessions of usage, most of a day, and about the same usage with agents, done in less time; the camera screen (part B, item 5), asked for after, about half a session more. While it runs, say when a part is done and what the rest will cost (`CLAUDE.md`, *With the owner*).

| Part | Who | What |
| --- | --- | --- |
| 0 | main thread | The commands the page calls, agreed and merged first |
| A | agent, Opus | The core and the shell: the phone holds the Inbox and a library of its own and synchronizes them as a computer does; a thing shared is made a document by the core |
| B | agent, Opus | The phone's page: the Inbox as its first place, what is collected made documents, the choosing, the folders, a document edited; the camera screen turned and locked |
| C | main thread | Merging, the scripts, the emulator, the record, the map, the guide read over |

Agents read `docs/agents.md`, work in worktrees, commit every step on their branch and keep a progress note. Neither pushes. Agent B begins from part 0 and does not wait for part A: the commands it calls are those a computer has already.

## What the owner wants

- **What is in the Inbox is always synchronized on all devices, the phone too.** The phone holds every folder of the Inbox and every document in them, with their pictures.
- **The phone makes its documents itself**, and they are synchronized as between two computers. **The phone has a library of its own**, synchronized as a computer's is, for the pictures and files of what is in the Inbox.
- **What another app shares is a document at once**, made and sent without the app being opened, as what is shared is sent today.
- **The phone chooses the folder of the Inbox that receives.** It is **one choice, shared with the computers**: what the phone collects, what Firefox sends and *Quick document* all go to the same folder.
- **Folders are made, renamed and deleted in the Inbox on the phone.**
- **Documents are moved between the Inbox's folders, several at once**, chosen together. **Only within the Inbox.**
- **Documents are renamed and deleted on the phone.**
- **A document is edited on the phone**: the text of a text; the pictures of a document of pictures deleted, and new ones added.
- **A single picture stays the document's own content**, as it is today. Only when a second is added are the pictures parts under the document: the first moves into a part of its own, so that the two are alike.
- **The Inbox is the first place of the app.** The list *Collected* goes.
- **A document that is not yet on the server is coloured**: one colour, until what was made or changed on the phone is on the server. Whether a computer has fetched it is not shown. There is no list of what waits.
- **The setting *Keep on the phone* / *Remove once sent* goes.**
- **The camera screen uses the screen in landscape**: the shutter is **always at the edge that is the phone's bottom when it is held upright**, whichever way it is turned, so that the picture keeps the rest.
- **The camera works after the phone was locked and opened again** on the camera screen.

## How it stands now, for whoever builds

- The phone joins its home as a device that takes nothing (`Takes::Nothing`, `crates/core/src/sync/kept.rs`). Its round is `collected_round` in `crates/core/src/sync/engine.rs`. It reads the home document (`home_read`) and writes into its map `inbox` alone (`sync/collected.rs`). Then it sends the files of each thing it collected. A computer takes each such thing into its own inbox (`take_collected`). Its page makes the thing a document in the folder that receives (`src/lib/notebook/into-documents.ts`, `documentsOf`; `receiving()` of `src/lib/home/inbox.ts`), and puts the thing's files among the library's first (`notebook/to-library.ts`).
- **The home document says** the folders (`sync/arrangement.rs`, `Folders`; the Inbox itself is on every device by itself and never exchanged), the folder each document is in (the store beside it in the same file), what the list shows of each document, with its name and the pictures it uses by their names in the store (`sync/facts.rs`, `Shown`), and the settings that follow the writer, among them `inboxReceives`, the folder that receives (`sync/settings.rs`).
- **The library is a document of its own** (`sync/library.rs`), its maps brought to be the same as the library's stores: the folders of its files, the records of the files (`files`, by hash), the references, the collections, and what the home holds (`stored`). **Every file of the store has a record, and the files follow their records** (`sync/files.rs`). A picture in a document is a file of the store, by its hash. The phone is built with the core's library and its database (`src-phone/Cargo.toml`, `bundled-sqlite`).
- A document made of one picture has the picture as the text of its top. One made of several (photographs taken together) has an element under the top for each, each holding its picture.
- On a computer, deleting a document puts it in the trash, and deleting a folder moves what was in it up to where the folder was (`deleteThings` in `src/lib/home/changes.ts`).
- **What another app shares** is put into the phone's inbox by the Android part through the door (`Sharing.kt`, `src-tauri/src/door.rs`), with no page running: a short message is shown, and the round of Android's WorkManager (`Round.kt`) sends it with the app closed.
- The phone's page is `src/lib/phone/`. *New snippet* writes with the editor of the texts and its row of tools (`WritePlace.svelte`, `ToolRow.svelte`), *Photograph* is `CameraPlace.svelte` with `camera.ts`, *Picture or file* the phone's picker. The camera screen is a column whichever way the phone is turned: the row at the top, the picture, and a row of 96 pixels with the shutter, the last photograph small and the count. In landscape the two rows take most of the height. It does not listen for the page being hidden: the camera it opened is not let go when the phone is locked, nor opened again when it is opened, and after it the screen shows nothing until it is left and opened anew. The commands the phone may call are listed in `src-tauri/src/phone.rs`, and a test holds the list.

## The app as it is to be

```
┌───────────────────────────────────┐
│ Inbox                       ⋮  ⚙  │   ⋮: New folder; ⚙: the settings
│ Inbox › Letters                   │   the path; a step pressed goes there
├───────────────────────────────────┤
│ ▸ From the phone           ⤓      │   a folder; ⤓ the one that receives
│ ▸ Recipes                         │
│ ▣ 2026-12-11 14.22   (coloured)   │   not yet on the server
│ ≡ 2026-12-11 14.20                │   a document of text
│ ▣ 2026-12-11 14.05   3            │   a document of pictures, the first small
│ ≡ A page of the web               │
├───────────────────────────────────┤
│ New snippet   Photograph   Picture or file │
└───────────────────────────────────┘

Chosen, by a long press, then each tap:
┌───────────────────────────────────┐
│ ✕  3 chosen      Move to…  Delete ⋮│   ⋮: Rename (one), Receive here (one folder)
└───────────────────────────────────┘
```

## Part 0: what the page calls, agreed first

A small commit by the main thread, merged into `main` before the agents begin, so that both branch from it:

- `src-tauri/src/phone.rs` registers, beside what it has, the computer's commands for:
  - the list of documents and folders and their changes: the list; a folder made, renamed, moved and deleted; a document moved to a folder, renamed and put in the trash;
  - opening a document and writing its changes;
  - what a computer's page calls when it makes a document of what comes in (`documentsOf`, `filesIntoLibrary`) and when a picture is put into a text: the files of the store read and added, and their records;
  - nothing of the library's references and collections, the surfaces, the notebook or typesetting.
  Those of collecting that the page no longer calls go off the list. The test of the list is changed with it.
- A command, and an event when it changes, saying **which documents have something not yet on the server**. The engine knows it of each document already: what is kept unsent.
- The phone's data folder has the folders of documents and of the library a computer has (`Projects`, `Library`), so that the list works in the phone's role before anything is synchronized.

Where a command needs more on the phone than on a computer, agent A says so, and the main thread agrees it with agent B.

## Part A: the core and the shell (agent A)

1. **What a phone takes.** `Takes::Nothing` is replaced by a value for the Inbox (`Takes::Inbox`), and `narrower` gives the narrower of two in the order Inbox, Everything. A phone joined before reads as one that takes the Inbox: nothing is joined anew.
2. **The round of the phone is a computer's round, narrowed to the Inbox.** It reads and writes the home document through the same stores (`mirror`). **Each speaks only of the Inbox** (`Store::speaks_of`):
   - **the folders** whose chain of parents reaches the Inbox;
   - **where each document is**, for documents in the Inbox or in one of its folders. A document a computer moved out of the Inbox is no longer spoken of on the phone: it leaves the phone. The phone never writes where a document outside the Inbox is;
   - **what the list shows** of those documents;
   - **of the settings, `inboxReceives` alone.** The phone's other settings stay on the phone, as now.
   Every change is said to the engine as a computer's is (`touched`), and goes at the next round, also with the app closed (WorkManager's round).
3. **The documents of the Inbox.** Every document in the Inbox or its folders is exchanged as a computer exchanges a document (`projects_round`, its `Shelf` limited to them). One that comes into the Inbox on a computer comes to the phone. One that leaves it is taken off the phone's disk, not into a trash. One deleted on the phone is deleted as a deletion on a computer is: it is in the trash on the computers. A document that is shared with others is exchanged as a computer exchanges it. Nothing of the surfaces, the notebook or the tree of Snippets is exchanged.
4. **The phone's library.** The phone keeps a library of its own, in its data folder, and exchanges the library's document as a computer does (`library_round`). Its stores speak only of **the records of the files the Inbox's documents show** (by `Shown.pictures`), and of the files the phone added until the home holds them. They never speak of the references, the collections or the folders of the files. The files follow their records as between computers (`sync/files.rs`): the phone fetches those of the Inbox's documents, sends those it added, and lets a file go once no document of the Inbox shows it and the home holds it.
   - **A picture the phone puts into a document is entered in its library** with a record, where it came from and which phone, as a computer's page enters one. The record and the file reach the computers as between two computers.
   - **A file shared that is neither text nor picture** goes to Files, as on a computer: entered in the library, sent, and let go on the phone once the home holds it.
5. **A thing shared is made a document by the core**, at the door, with no page running: a module of the core makes of what another app shares (words, an address, pictures, files) **the same document the page makes of it**:
   - in the folder that receives (`inboxReceives`, as the phone has it from the home);
   - named as the page names it (`inboxPrefix` and the time where it has no name of its own);
   - one picture the top's own, several a part each;
   - with where it came from: the phone, and the app it was shared from;
   - its pictures entered in the phone's library.
   Android's round then sends it with the app closed, as what was shared is sent today. A photograph shared is made smaller where the phone's setting says so. **The two makers are held to the same result by one set of written expectations**: the same things shared, given to the page's `documentsOf` in a vitest and to the core's maker in a Rust test, each compared with the same expected documents in a folder both read. A change of how a document is made fails one of them until both follow.
6. **What a phone of the earlier version sent stays taken in**: the computers' taking in of the home's map `inbox` (`take_collected`) stays as it is, so that a thing sent before the phone was updated still becomes a document. The phone no longer writes into it. At the first start of the new version, the phone makes documents of what it collected and had not sent. It deletes what it had sent, which is in the Inbox on the computers and comes to it from there. **The setting `collectorKeep` goes**, out of the core's lists of settings with it.
7. **The form of the home is raised**: a device of an earlier version says that an update is needed and stops synchronizing, as before.
8. **The tests**: unit tests beside the stores, the round and the maker. A test against the real server, `crates/server/tests/inbox_on_the_phone.rs`, in the manner of `collecting.rs` and `synchronized_library.rs`, shows:
   - the phone gets the Inbox's folders, documents and pictures, byte for byte, and nothing of the rest: no reference, no collection, no file no document of the Inbox shows;
   - a document made on the phone, with its pictures, is on a computer in the folder that receives, byte for byte, saying the phone;
   - a thing shared with no page running is a document on a computer after the phone's round, saying the phone and the app;
   - a file shared that is no picture is in a computer's Files and leaves the phone;
   - a folder made, renamed and deleted on the phone is so on a computer;
   - documents moved, renamed and deleted on the phone are so on a computer;
   - the folder that receives, chosen on the phone, is the one a computer puts the next thing in, and the other way about;
   - a text edited on the phone, and on a computer at the same time, is both;
   - a picture added on the phone is in the computer's library and in the document, byte for byte;
   - a document moved out of the Inbox on a computer leaves the phone, with the files only it showed;
   - what a phone of the earlier form left in the home's `inbox` still becomes a document;
   - a device of the earlier form stops.

## Part B: the phone's page (agent B)

1. **The Inbox, the first place** (*Inbox*, *Innboks*), in the place of *Collected* (`CollectedPlace.svelte`, `collected.svelte.ts`):
   - the path from the Inbox to the folder shown; a step pressed goes there, and Back goes up a folder;
   - **folders first, in their order**, then the documents, **the newest first**. A folder is opened by a tap. The folder that receives is marked;
   - a document by its name, with its first picture small where it has one. A document of pictures says how many it holds;
   - **a document with something not yet on the server is coloured** (part 0's command and event);
   - *New folder* in the menu of the row at the top: a folder made in the one shown and named at once.
2. **Collecting makes documents.** *New snippet* (*Done*), *Photograph* and *Picture or file* make a document in the folder that receives, with the page's own `documentsOf`, as a computer's page makes one of what comes in. A file that is neither text nor picture goes to Files. *Show* is not offered. What another app shares is made by the core (part A) and is in the list when the page next reads it.
3. **Choosing.** A long press chooses a folder or a document, and then each tap chooses or lets go. ✕ or Back ends it. Over what is chosen:
   - ***Move to…*** for documents: a sheet of the Inbox and its folders as a tree, the folder they are in marked;
   - ***Delete***, asked first, as on a computer: documents to the trash on the computers, a folder deleted with what was in it moved up;
   - with one chosen, ***Rename***; with one folder chosen, ***Receive here***.
4. **A document opened.**
   - **A document of pictures**, one in which every text holds one picture and nothing else, the top's text possibly empty, shows its pictures in a grid. A picture pressed is shown whole, with *Delete*. ***Photograph*** and ***Picture from the phone*** add pictures at the end, entered in the phone's library:
     - each added picture is a part of its own, named as photographs taken together are;
     - where the document's one picture was its top's own, it moves into a part first;
     - deleting the last picture deletes the document, asked first.
   - **Any other document** opens as its text: the top's text, then each part under its name, as a computer's text view shows them, each edited with the editor and the row of tools of *New snippet*, a picture put in where the cursor is.
   - The document's name, at the head, is renamed there.
   - The document is opened with the computer's model of a document (`src/lib/project/model/`) and the editor's holder for a document (`src/lib/project/holder.ts`). What is written is kept as on a computer, and goes at the next round.
5. **The camera screen** (`CameraPlace.svelte`, `camera.ts`), which *Photograph* opens in the list and in a document of pictures alike:
   - **Upright, as now.**
   - **Turned on its side**, the row of the shutter (the shutter, the last photograph small, the count) is a column **along the edge that is the phone's bottom when held upright**: at the right where the phone was turned to the left, at the left where it was turned to the right (by `screen.orientation`, tried both ways on the emulator). The arrow and *Done* stand in that column too, at its ends, so that no row runs across the top. The picture takes the rest of the screen, as large as it fits.
   - A photograph looked at, over the screen, has its *Close* and *Delete* in the same column.
   - Turning the phone while the screen is open neither opens the camera anew nor loses what was taken.
   - **The phone locked and opened again**: the camera is let go when the page is hidden and opened again when it is shown. What was taken is kept, and the shutter works again. Where it cannot be opened again, the screen is left as by *Done*, keeping what was taken.
6. **The settings**: the section *Collected* goes. The rest stays.
7. **The words** in English and Bokmål, written together. *Collected* goes out of both.
8. **The guide**: *Glaukopis snippets, on a phone* written anew:
   - the Inbox on the phone, which is the same as on the computers, and takes room on the phone with its pictures;
   - what is collected and shared made a document in the folder that receives;
   - choosing, moving, folders, the folder that receives;
   - a document edited;
   - the colour of what is not yet on the server;
   - the camera turned on its side.
9. **The tests**: vitest beside each part (the places and their steps, the choosing, the order of the rows, what counts as a document of pictures, the expectations shared with the core's maker; the camera screen let go when hidden and opened again when shown, with what was taken kept). `hover.test.ts` holds every file the page draws.

## Part C: the main thread

- Part 0 and the merging. Agent A's branch is merged before agent B's last round of checks, so that B's scripts run against the real round.
- **The scripts**: `e2e/phone-role.mjs`, `phone-collect.mjs`, `phone-sync.mjs` and `phone-closed.mjs` made to the new first place and to documents made on the phone. A new `e2e/phone-inbox.mjs` runs a server, a computer and `glaukopis --phone`, and does on the phone everything the owner asked for, seeing each on the computer and the other way about. Also `inbox.mjs` and `inbox-taking.mjs` on the computer, and `languages`.
- **The emulator** (`e2e/android/`): the app built and tried on the new Android and the oldest it runs on, a thing shared from another app among what is tried, and the camera screen turned both ways and locked and opened again (`adb` sends the keys of sleep and wake), looked at in screenshots. An app built to be tried is left in `packaging/android/out` for the owner.
- **The record**: one record, *the Inbox on the phone*. It supersedes in part what the record of *Glaukopis snippets* (0145) says:
  - of a phone taking nothing and holding no documents;
  - of a computer making the documents of what a phone collected;
  - of the app's first place, and of the setting *Keep on the phone*.
  Its line goes in `docs/adr/README.md`. Take its number after a fetch.
- **The map** in `CLAUDE.md`: the rows of `phone/`, `notebook/` and `sync/`, and the paragraph *On a phone*.

## What could be lost

Nothing:
- what an older phone sent before it was updated is still taken in by the computers;
- what the phone had collected and not sent is made documents at the first start;
- what it had sent is in the Inbox on the computers, and comes to the phone as documents.

## Chosen in writing the plan, to be told to the owner

- In a folder, the folders stand first and in their order, and then the documents, the newest first.
- The colour of what is not yet on the server is one of the theme's, told apart in light and dark, and the guide says what it means.
- A document is shown as its pictures where every text in it holds one picture and nothing else; any other is shown as its text.
- Deleting the last picture of a document deletes the document, asked first.
- What is shared while the app is open is made a document by the core too, as when it is closed: one way for everything shared.
- On the camera screen turned on its side, the arrow and *Done* stand in the column of the shutter, so that the picture has the whole height.
- After the phone was locked, the camera comes back and works, as the first of the two ways the owner offered; leaving the screen is only what happens where the camera cannot be opened again.

## Checking

As `CLAUDE.md` says, in its order:
- `cargo test --workspace` and clippy, with the new server test;
- `pnpm check` and `pnpm test`;
- the scripts of part C, one after another, each with `timeout 300`;
- the emulator.

GitHub's tests pass before the work is called done. Push when they pass.
