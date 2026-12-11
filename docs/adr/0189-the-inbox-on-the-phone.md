# 0189 — The Inbox on the phone: *Glaukopis snippets* holds the Inbox, makes its documents and edits them

Date: 2026-12-11. Status: asked for by the owner on 2026-12-11 (their words are in the brief, *the Inbox on the phone*); built from `docs/plans/the-inbox-on-the-phone.md`. Supersedes 0145 in part: what it says of a phone that takes nothing of its home and holds no documents, of a computer making the documents of what a phone collected, of the app's first place (*Collected*), and of the setting *Keep on the phone*.

## The owner's words

> The phone app should be able to choose the inbox folder where things go. It should also be able to create folders in the inbox and move snippets around between folders, with multiple select. It should also be able to edit snippets that are still in the inbox. That is, edit the text of text snippets, and delete and add new images to an image snippet.

> The setting goes. What is in the inbox is always synchronized on all devices, also the phone.

> Why cannot the phone just make documents that it sends? […] Could the phone not just have its own library and the sync work just as between two computers?

> Let us do (b). I think we can leave out marking that a computer has fetched the file. It is enough to know that it is on the server.

> The take picture button should be on the left or right side. Let us say it is always at the bottom of the phone (what is the bottom when held upright, I mean), no matter which way it is turned. […] When closing the phone while in take picture mode, the camera does not work when coming back. […] It should either just come back and work, or leave take picture mode when closing the phone.

## Why

The phone only collected: what it took was sent through the home to a computer, which made the documents. The writer could not see or arrange the Inbox on the phone, and a thing was something else until a computer had converted it. A phone that is a device of its home as a computer is, for the Inbox alone, makes its documents itself and needs no conversion anywhere.

## What was decided

**The phone is a device of its home for the Inbox** (`Takes::Inbox`; a phone joined before reads as one).

- **Its round is a computer's, narrowed to the Inbox**, through the same stores: the folders whose chain reaches the Inbox, where each document of the Inbox is and what the list shows of it, and of the settings `inboxReceives` alone. The documents of the Inbox are exchanged as between two computers. A document or folder that leaves the Inbox on a computer leaves the phone's disk, with no trash on the phone; one deleted on the phone goes to the trash on the computers. Nothing of the surfaces, the notebook or Snippets is exchanged.
- **It has a library of its own**, exchanged as a computer's is, which speaks only of the files the Inbox's documents show and of those the phone added until the home holds them. A file no document of the Inbox shows is let go on the phone once the home stores it; a picture added on the phone is kept ten minutes from when a round first saw it, so that the page can make it a document's first. A file shared that is neither text nor picture goes to Files and leaves the phone once the home holds it.
- **The phone makes its documents**: what is collected goes into the phone's own inbox, a queue on the phone alone, and the page makes documents of it with the same `documentsOf` a computer's page uses, in the folder that receives. The phone no longer sends anything through the home's map `inbox`; a computer still takes in what a phone of the earlier version left there.
- **What another app shares with no page running is made a document by the core**, at the door (`crates/core/src/notebook/into_document.rs`), the same document the page makes, and sent by Android's round. **The two makers are held together by cases both read** (`tests/made-documents/`, a test in Rust and one in vitest). While the app runs, what is shared waits in the inbox for the page.
- **Before the window opens**, what an earlier version had sent is taken out of the phone's inbox, and what it had written into the home without sending is withdrawn from the home at the next round; what it had not sent stays and is made documents by the page.
- **The home's form is 3**: a device of an earlier version says that it must be updated and stops.
- **Unsent**: a document is coloured on the phone while it, its pictures, its place or its name are not yet on the server (`sync_unsent`, and the event `sync-unsent`). Whether a computer has fetched it is not shown, and there is no list of what waits.

**The app's page** (`src/lib/phone/`):

- **The Inbox is the first place**; *Collected* goes. The path from the Inbox to the folder shown; folders first, by name, then documents, the newest first; the folder that receives marked; a document's first picture small, and how many pictures it holds. *New folder* in the menu of the row at the top.
- **Choosing**: a long press chooses, then each tap chooses or lets go; ✕ or Back ends it. *Move to…* (documents alone, within the Inbox), *Delete* (asked first; documents to the trash on the computers, a folder deleted with what was in it moved up), *Rename* (one), *Receive here* (one folder; one choice shared with the computers).
- **A document opened**: one in which every text holds one picture and nothing else is shown as its pictures, which are deleted and added (*Photograph*, *Picture from the phone*); a single picture is the top's own, and when a second is added the first moves into a part, so that each is a part of its own. Deleting the last picture deletes the document, asked first. Any other document opens as its text, each part under its name, edited with the editor of *New snippet*. The name at its head is renamed there.
- **The camera screen**, turned on its side, stands the shutter, the last photograph and the count, with the arrow and *Done* at its ends, in a column along the edge that is the phone's bottom when held upright: at the right where the screen is `landscape-primary`, at the left where it is `landscape-secondary`. The picture takes the rest. When the page is hidden the camera is let go, and when it is shown it is opened again, what was taken kept; where it cannot be, the screen is left as by *Done*.
- **The setting *Keep on the phone* / *Remove once sent* goes**, out of the core's lists of settings with it.

## Chosen in building, to be told to the owner

- Of the settings only `inboxReceives` is shared with the phone; `inboxPrefix` (what begins a name made of the time) is the phone's own.
- The phone keeps no trash of its own and deletes nothing off the server; a deletion on the phone reaches the trash on the computers.
- The colour of a document not yet on the server is the theme's warning colour, on its name.
- In a folder, the folders stand by name and the documents newest first.
- *Move to…* is offered where only documents are chosen.
- *New folder* asks for the name first.
- A picture added on the phone is kept on the phone ten minutes after a round first saw that nothing shows it.

## How it is built

- The core: `crates/core/src/sync/inbox.rs` (the stores narrowed to the Inbox) and `inbox_round` in `sync/engine.rs`; `Projects::let_go`; `Files::unheld` in `library/files.rs`; `files::bring` with the files it is to speak of; `notebook/into_document.rs`, the maker, its normal form and the cases; `Sync::clear_sent_before`, called in `src-tauri/src/phone.rs` before the window is made and by the door; `Sync::unsent`.
- The shell: `phone.rs` registers what the page calls (a test holds the list); `door.rs` makes a document of what is shared with no page running.
- The page: `InboxPlace.svelte` and `inbox.svelte.ts`, `choosing.ts` and `press.ts`, `MoveSheet.svelte`, `naming.svelte.ts` and `NameHost.svelte`, `making.ts`, `DocumentPlace.svelte` and `pictures.ts`, `turned.ts` with `CameraPlace.svelte`.
- Tested against the real server in `crates/server/tests/inbox_on_the_phone.rs` and `collecting.rs`; the page in vitest beside each part; the application in `e2e/phone-*.mjs`, `e2e/phone-inbox.mjs` among them; on the emulator by `e2e/android/`.
