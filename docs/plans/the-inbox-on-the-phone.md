# The Inbox on the phone: *Glaukopis snippets* holds the Inbox, its folders and its documents — the build plan

Asked for by the owner on 2026-12-11: read the section of that day in `docs/brief.md` named *the Inbox on the phone*, which holds their words and what was decided from them. Until now the app for a phone (*Glaukopis snippets*) only collects and sends, and holds nothing of the writer's home. From this plan it holds the Inbox: its folders and its documents, kept the same as on the computers. On the phone the writer can choose the folder that receives, make, rename and delete folders, move documents between folders, rename and delete documents, and edit them: the text of a text, and the pictures of a document of pictures.

**To be built**, on the owner's word of 2026-12-11. The owner chose to have it built by **two agents, with the main thread designing, reviewing, merging and running the application**. They were told it costs about four to six ordinary sessions of usage, most of a day, and about the same usage with agents, done in less time. While it runs, say when a part is done and what the rest will cost (`CLAUDE.md`, *With the owner*).

| Part | Who | What |
| --- | --- | --- |
| 0 | main thread | The commands the page calls and what it is told of a thing collected, agreed and merged first |
| A | agent, Opus | The core and the shell: the phone holds the Inbox; its changes go to the home; the pictures it puts in reach the library |
| B | agent, Opus | The phone's page: the Inbox as its first place, the selection, the folders, a document edited |
| C | main thread | Merging, the scripts, the emulator, the record, the map, the guide read over |

Agents read `docs/agents.md`, work in worktrees, commit every step on their branch and keep a progress note. Neither pushes. Agent B begins from part 0 and does not wait for part A: the commands it calls are those a computer has already.

## What the owner wants

- **What is in the Inbox is always synchronized on all devices, the phone too.** The phone holds every folder of the Inbox and every document in them, with their pictures.
- **The phone chooses the folder of the Inbox that receives.** It is **one choice, shared with the computers**: what the phone collects, what Firefox sends and *Quick document* all go to the same folder.
- **Folders are made, renamed and deleted in the Inbox on the phone.**
- **Documents are moved between the Inbox's folders, several at once**, chosen together. **Only within the Inbox.**
- **Documents are renamed and deleted on the phone.**
- **A document is edited on the phone**: the text of a text; the pictures of a document of pictures deleted, and new ones added.
- **A single picture stays the document's own content**, as it is today. Only when a second is added are the pictures parts under the document: the first moves into a part of its own, so that the two are alike.
- **The Inbox is the first place of the app.** The list *Collected* goes.
- **What the phone collected and no computer has yet taken in stands where it will be, coloured**: **one colour while it is not sent, another once it is on the server**. Once a computer has taken it in, it is a document like the others. There is no list of what waits.
- **The setting *Keep on the phone* / *Remove once sent* goes.** What the phone collected is seen as the document it became.

## How it stands now, for whoever builds

- The phone joins its home as a device that takes nothing (`Takes::Nothing`, `crates/core/src/sync/kept.rs`). Its round is `collected_round` in `crates/core/src/sync/engine.rs`. It reads the home document (`home_read`) and writes into its map `inbox` alone (`sync/collected.rs`). Then it sends the files of each thing it collected.
- **The home document already says** the folders (`sync/arrangement.rs`, `Folders`: name, parent, order of each; the Inbox itself is on every device by itself and never exchanged), the folder each document is in (the store beside it in the same file), what the list shows of each document, with its name and the pictures it uses by their names in the store (`sync/facts.rs`, `Shown`), and the settings that follow the writer, among them `inboxReceives`, the folder that receives (`sync/settings.rs`).
- A computer takes what the phone collected out of the home's `inbox`, into its own (`take_collected`). Its page makes each thing a document in the folder that receives (`src/lib/notebook/into-documents.ts`, `receiving()` of `src/lib/home/inbox.ts`). The page puts the thing's files among the library's first (`notebook/to-library.ts`).
- **Every file of the store has a record in the library**, and the files follow their records between devices (`sync/files.rs`). A picture in a document is a file of the store, by its hash. The phone holds no library.
- A document made of one picture has the picture as the text of its top. One made of several (photographs taken together, a stack) has an element under the top for each, each holding its picture.
- On a computer, deleting a document puts it in the trash, and deleting a folder moves what was in it up to where the folder was (`deleteThings` in `src/lib/home/changes.ts`).
- The phone's page is `src/lib/phone/`. *New snippet* already writes with the editor of the texts and its row of tools (`WritePlace.svelte`, `ToolRow.svelte`). The commands the phone may call are listed in `src-tauri/src/phone.rs`, and a test holds the list.

## The app as it is to be

```
┌───────────────────────────────────┐
│ Inbox                       ⋮  ⚙  │   ⋮: New folder; ⚙: the settings
│ Inbox › Letters                   │   the path; a step pressed goes there
├───────────────────────────────────┤
│ ▸ From the phone           ⤓      │   a folder; ⤓ the one that receives
│ ▸ Recipes                         │
│ ▣ 2026-12-11 14.22   (colour two) │   collected here, on the server
│ ≡ 2026-12-11 14.20   (colour one) │   collected here, not yet sent
│ ▣ 2026-12-11 14.05   3            │   a document of pictures, the first small
│ ≡ A page of the web               │   a document of text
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

- `src-tauri/src/phone.rs` registers, beside what it has, the computer's commands for the list of documents and folders and their changes: the list; a folder made, renamed, moved and deleted; a document moved to a folder, renamed and put in the trash. It also registers those for opening a document and writing its changes, and those for reading and adding the files of the store a document shows. These are the same commands a computer calls (`src-tauri/src/commands/`), and nothing of the library's lists, the surfaces, the notebook or typesetting. The test of the list is changed with it.
- `collected_list` says of each thing how far it has come: **not sent**, or **on the server** (written into the home and every file sent). A thing a computer has taken in is no longer listed.
- The phone's data folder has the folder of documents a computer has (`Projects`), so that the list works in the phone's role before anything is synchronized.

Where a command needs more on the phone than on a computer, agent A says so, and the main thread agrees it with agent B.

## Part A: the core and the shell (agent A)

1. **What a phone takes.** `Takes::Nothing` is replaced by a value for the Inbox (`Takes::Inbox`), and `narrower` gives the narrower of two in the order Inbox, Everything. A phone joined before reads as one that takes the Inbox: nothing is joined anew.
2. **The home on the phone.** The phone's round reads and writes the home document as a computer's does, through the same stores (`mirror`). **Each speaks only of the Inbox** (`Store::speaks_of`):
   - **the folders** whose chain of parents reaches the Inbox;
   - **where each document is**, for documents in the Inbox or in one of its folders. A document a computer moved out of the Inbox is no longer spoken of on the phone: it leaves the phone. The phone never writes where a document outside the Inbox is;
   - **what the list shows** of those documents;
   - **of the settings, `inboxReceives` alone.** The phone's other settings stay on the phone, as now.

   What the phone writes is said to the engine as a computer's change is (`touched`), and goes at the next round.
3. **The documents of the Inbox.** Every document in the Inbox or its folders is exchanged as a computer exchanges a document (`projects_round`, its `Shelf` limited to them). One that comes into the Inbox on a computer comes to the phone. One that leaves it is taken off the phone's disk, not into a trash. One deleted on the phone is deleted as a deletion on a computer is: it is in the trash on the computers. A document that is shared with others is exchanged as a computer exchanges it. Nothing of the surfaces, the library, the notebook or the tree of Snippets is exchanged.
4. **The pictures.** The phone fetches every picture that a document of the Inbox shows (by `Shown.pictures`) and keeps it in its store. It lets one go when no document of the Inbox shows it any more.
   **A picture the phone puts into a document** is put into its store, written into the document by its hash, and sent to the server. A map of the home of its own then says which document it is in, the picture's name, which phone and whether it was a photograph of the app's camera. **A computer, at its round**, fetches it and enters it among the library's files as a picture taken in from the phone, with where it came from. Then it takes it out of that map. Until a computer has done so, the computers show it as a picture not yet fetched. A photograph is made smaller on the phone first, where its setting says so, as it is when it is taken today.
5. **What was collected.** A thing collected says how far it has come (part 0). Once a computer has taken it in, it is taken off the phone. **The setting `collectorKeep` goes**, out of the core's lists of settings with it.
6. **The form of the home is raised**: a device of an earlier version says that an update is needed and stops synchronizing, as before.
7. **The tests**: unit tests beside the stores and the round. A test against the real server, `crates/server/tests/inbox_on_the_phone.rs`, in the manner of `collecting.rs`, shows:
   - the phone gets the Inbox's folders, documents and pictures, byte for byte, and nothing of the rest;
   - a folder made, renamed and deleted on the phone is so on a computer;
   - documents moved, renamed and deleted on the phone are so on a computer;
   - the folder that receives, chosen on the phone, is the one a computer puts the next thing in;
   - a text edited on the phone, and on a computer at the same time, is both;
   - a picture added on the phone is in the computer's library and in the document, byte for byte;
   - a document moved out of the Inbox on a computer leaves the phone;
   - a thing collected reads *not sent*, then *on the server*, and goes once a computer took it in;
   - a device of the earlier form stops.

## Part B: the phone's page (agent B)

1. **The Inbox, the first place** (*Inbox*, *Innboks*), in the place of *Collected* (`CollectedPlace.svelte`, `collected.svelte.ts`):
   - the path from the Inbox to the folder shown; a step pressed goes there, and Back goes up a folder;
   - **folders first, in their order**, then the documents and what was collected, **the newest first**. A folder is opened by a tap. The folder that receives is marked;
   - a document by its name, with its first picture small where it has one. A document of pictures says how many it holds;
   - **what the phone collected and no computer has taken in** stands in the folder that receives, among the documents by when it was collected: **one colour while it is not sent, another once it is on the server**. Its only action is *Delete*, as today. It is edited once it is a document;
   - *New snippet*, *Photograph* and *Picture or file* stay as they are;
   - *New folder* in the menu of the row at the top: a folder made in the one shown and named at once.
2. **Choosing.** A long press chooses a folder or a document, and then each tap chooses or lets go. ✕ or Back ends it. Over what is chosen:
   - ***Move to…*** for documents: a sheet of the Inbox and its folders as a tree, the folder they are in marked;
   - ***Delete***, asked first, as on a computer: documents to the trash on the computers, a folder deleted with what was in it moved up;
   - with one chosen, ***Rename***; with one folder chosen, ***Receive here***.
3. **A document opened.**
   - **A document of pictures**, one in which every text holds one picture and nothing else, the top's text possibly empty, shows its pictures in a grid. A picture pressed is shown whole, with *Delete*. ***Photograph*** and ***Picture from the phone*** add pictures at the end:
     - each added picture is a part of its own, named as photographs taken together are;
     - where the document's one picture was its top's own, it moves into a part first;
     - deleting the last picture deletes the document, asked first.
   - **Any other document** opens as its text: the top's text, then each part under its name, as a computer's text view shows them, each edited with the editor and the row of tools of *New snippet*, a picture put in where the cursor is.
   - The document's name, at the head, is renamed there.
   - The document is opened with the computer's model of a document (`src/lib/project/model/`) and the editor's holder for a document (`src/lib/project/holder.ts`). What is written is kept as on a computer, and goes at the next round.
4. **The settings**: the section *Collected* goes. The rest stays.
5. **The words** in English and Bokmål, written together. *Collected* goes out of both.
6. **The guide**: *Glaukopis snippets, on a phone* written anew: the Inbox on the phone, choosing, moving, folders, the folder that receives, a document edited, the two colours. It says that a picture added on the phone is on the computers after their next round, and that the Inbox, with its pictures, takes room on the phone.
7. **The tests**: vitest beside each part (the places and their steps, the choosing, the order of the rows, what counts as a document of pictures). `hover.test.ts` holds every file the page draws.

## Part C: the main thread

- Parts 0 and the merging. Agent A's branch is merged before agent B's last round of checks, so that B's scripts run against the real round.
- **The scripts**: `e2e/phone-role.mjs`, `phone-collect.mjs`, `phone-sync.mjs` and `phone-closed.mjs` made to the new first place. A new `e2e/phone-inbox.mjs` runs a server, a computer and `glaukopis --phone`, and does on the phone everything the owner asked for, seeing each on the computer and the other way about. Also `inbox.mjs` and `inbox-taking.mjs` on the computer, and `languages`.
- **The emulator** (`e2e/android/`): the app built and tried on the new Android and the oldest it runs on. An app built to be tried is left in `packaging/android/out` for the owner.
- **The record**: one record, *the Inbox on the phone*, superseding in part what the record of *Glaukopis snippets* (0145) says of a phone taking nothing, holding no documents, its first place and the setting *Keep on the phone*. Its line goes in `docs/adr/README.md`. Take its number after a fetch.
- **The map** in `CLAUDE.md`: the rows of `phone/` and of `sync/`, and the paragraph *On a phone*.

## What could be lost

Copies of what the phone collected, kept after sending while *Keep on the phone* was on, are removed once a computer has taken them in. Each is in the Inbox on the computers, and from now on on the phone too, as the document it became. Nothing else is lost.

## Chosen in writing the plan, to be told to the owner

- In a folder, the folders stand first and in their order, and then the documents with what was collected, the newest first.
- The two colours are two of the theme's, picked so that they are told apart in light and dark, and the guide says what each means.
- What was collected is deleted, not edited, until it is a document.
- A document is shown as its pictures where every text in it holds one picture and nothing else; any other is shown as its text.
- Deleting the last picture of a document deletes the document, asked first.
- A picture added on the phone shows on a computer as not yet fetched until a computer has entered it in the library, at its next round.

## Checking

As `CLAUDE.md` says, in its order:
- `cargo test --workspace` and clippy, with the new server test;
- `pnpm check` and `pnpm test`;
- the scripts of part C, one after another, each with `timeout 300`;
- the emulator.

GitHub's tests pass before the work is called done. Push when they pass.
