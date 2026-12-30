# The same on every computer of the writer

A writer's computers share a *home* on a server (`crates/server/`). One thread brings this
computer to be the same as the home, one request at a time.

| File | What it does |
| --- | --- |
| `engine.rs` | **The thread and its rounds**: what is done in which order, and what is said of it (`Status`) |
| `wrote.rs` | Whether the writer wrote in a project |
| `home.rs`, `mirror.rs` | The home document, maps of strings for what is no document; how a store and its map become the same |
| `arrangement.rs`, `facts.rs`, `surfaces.rs`, `settings.rs`, `shelves.rs`, `library.rs` | The stores, one file each: folders, what the list shows, surfaces, settings, own styles and words, the library |
| `files.rs` | The files of the library, which follow their records |
| `inbox.rs`, `collected.rs` | A phone, which holds the Inbox alone; what an earlier version of it sent |
| `remote.rs` | The calls to the server |
| `kept.rs` | What this computer keeps of all this, in `sync/` of the data folder |

## What others use

The shell only: `Sync` (begun, woken with `touched`, stopped), `Status`, `kept` and `device_of`.
No other part of the core knows of it.

## What must be kept

- **Nothing is lost.** A project deleted on one computer and written in on another is kept. A
  store that could not be read here is not told to the others as emptied (`Library::take_damaged`,
  `take_missing`; of the small stores `Store::stands_in`).
- What changed here and what changed there is told apart by what both agreed on last
  (`sync/base/`). A store that has never met its map takes what the map says.
- A document in a later form than this version knows stops the synchronization, and nothing more
  is sent. The number is `projects::FORM`.
- **A document that was written in here and not yet converted is converted here before a converted one is taken in**
  (`converts_first` in `engine.rs`): what was written in its captions would be lost otherwise. Until then it is asked for
  again in each round. A phone converts nothing, and takes what comes.
- A setting is in one of two lists in `settings.rs`, to follow the writer or to stay. A test of
  the window fails for one that is in neither.
- A phone takes nothing off the server. It does no more than both its role and what it joined as
  allow (`Takes::narrower`).
- The library is held only while something is looked up or kept, never while the network is
  waited for. A file is never held whole in memory.
- The token stays in `remote.rs` and `kept.rs`.

## Tests

`cargo test -p glaukopis-core --lib sync::`. The engine and the server are tried together, with
several computers, in `crates/server/tests/` (`-p glaukopis-server`): change either, and run them.
