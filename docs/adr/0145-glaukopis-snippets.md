# 0145 — Glaukopis snippets: the app that collects

Date: 2026-11-29. Status: built the same day; the owner decided that there are two apps for Android, the full one last, and that *Glaukopis snippets* only collects and sends, with a choice of keeping what it collected; the rest is proposed and not yet confirmed. Stage 6 of `docs/plans/a-general-writing-program.md`, given out with stage 5 (record 0144).

## Context

- The owner, 2026-11-29: two apps for Android, *Glaukopis*, "the almost full app", last of all, and *Glaukopis snippets*, "which only collects and sends", with a choice of holding what it has collected or not.
- Snippets became a tree of elements (record 0144); the phone of records 0121 to 0124 held the notebook, which no computer sends to once it has the tree.
- The server takes any document of a home by its kind and id, and keeps files by their hash.

## Decision

1. **The inbox of the home.** The home document has a map `inbox`: a thing's id, and as its value the thing (its `item.json`) with each file of its folder by its place there and its SHA-256 (`crates/core/src/sync/collected.rs`). The form of the home document is raised to 2, by whichever device of this version meets it first; a version that knows the first form stops and says that an update is needed. Nothing is new on the server.
2. **What a device takes is everything or nothing** (`Takes`). A device that takes nothing, the app, reads the home document and writes into its `inbox` alone: each thing of its inbox on disk not yet written in is written in, saying the device's name, the document sent, then each file sent by its hash; the thing is marked sent, or taken away where the setting says. A thing deleted on it after it was written in is withdrawn, and taken out of the home again. It exchanges no notebook, no tree, no library, no file of the library.
3. **A computer takes each thing whose files the server holds** into its own inbox under the same id, where its page takes it in as it takes what the plugin hands over; takes it out of the home; and takes its files off the server where no record of the library and no other thing names them. A thing whose files are not all there yet waits. Of two computers, one takes it in; taken in on both at once, it is the same elements twice, by ids made of the thing's (`src/lib/notebook/inbox.ts`: the snippet or stack the thing's own id, its parts the id with their number), and one that came from the other computer first is not made again.
4. **What it says of itself**: the device it was collected on and the app it was shared from are carried with the thing (`device`, `app`) and written into what is known of what it becomes. Photographs of the app's camera are a kind of their own (`camera`), and arrive saying so.
5. **The app holds no Snippets.** The phone's role registers the commands of collecting (`collected_list`, `collected_delete`, `collected_small`, `collected_take`), the pieces a file is sent in, and the text written as the window of a snippet writes one (`note_window_*`); the door writes what is shared into the inbox and nothing more. A photograph is made smaller on the phone, where its setting says so, when it is taken in, and what the original said of itself is carried beside the smaller file.
6. **The page that collects** (`src/lib/phone/`): *Collected*, the newest first, with *Not sent* and *Delete*; *New snippet* (a text, with the row of tools over the keyboard, sent with *Done*), *Photograph* (the camera that counts), *Picture or file*; the settings: the synchronization, *Keep on the phone* or *Remove once sent* (`collectorKeep`, on at first), photographs, language, colours.
7. **The app is *Glaukopis snippets*** (*Glaukopis snutter*), application id `org.glaukopis.snippets`, built from `src-phone`; `org.glaukopis.app` is left for the full app. The code keeps its namespace.

## Chosen in the building, to be told

- A computer takes the files of a thing off the server once it has taken it in, so that nothing lies there that nobody names; another computer that has not fetched them by then leaves the thing, which the first has.
- The phone writes a thing into the home first and sends its files after; a computer that meets the thing before its files waits for them.
- *Glaukopis snippets* is told apart from *Glaukopis* by its application id alone; the Kotlin package and the JNI names stay `org.glaukopis.app`.
- The words *Collected* (*Samlet*) for the first place, and *New snippet*, *Photograph*, *Picture or file* for its three ways.
- What is shared from another app is made smaller, where the setting says so, on the computer that takes it in, as before; what the app's own camera and picker take, on the phone.

## What becomes of what is there

- The home's form is raised: every computer of the home is to be updated together; one of an earlier version says that an update is needed and stops synchronizing.
- The app installed before (*Glaukopis*, `org.glaukopis.app`) stops synchronizing for the same reason; what it holds stays on it. *Glaukopis snippets* is installed beside it, and the old one removed.
- The phone's pages of snippets, stacks, boxes, filters and sources are gone, with the old notebook's opener on a computer and the core's writing into the notebook with no page running (`notebook/keeping.rs`). The notebook's model stays as the reader of the notebook of before, of which the tree is made once (record 0144).

## What was tried

- `crates/core/src/sync/collected.rs`: a thing written into the home with each file by its place and hash, said of its device, withdrawn again; only the places of a thing taken from the home.
- `crates/server/tests/collecting.rs`, against the real server: a thing collected is taken in by a computer once, its picture byte for byte, and its file leaves the server; a thing whose picture is not there waits and nothing of it is taken off meanwhile; of two computers one takes it in; what is sent leaves the device where the writer keeps nothing; a thing withdrawn is taken out of the home; the home raised to the form of its inbox stops a computer of the earlier form; and what holds of a device that lacks everything (no deletion learnt from it, nothing of its own reaching the home, no document taken off).
- `src/lib/notebook/inbox.test.ts`: the same ids on two trees, a thing not made again, the device and the app carried.
- The phone's scripts made anew: `e2e/phone-role.mjs`, `phone-collect.mjs`, `phone-sync.mjs` (a text and a picture from the phone in a computer's Snippets, byte for byte, saying the phone; *Remove once sent*), `phone-closed.mjs` (the round with the app closed sends what was shared, with the phone's name and the app's).
- On the emulator of a new Android, by hand: the app starts at *Collected*; a text shared from another app, and one typed with *New snippet* and *Done*, are listed, *Not sent*. The scripts of `e2e/android/` were written for the pages of the snippets and are not yet made anew.
