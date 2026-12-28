# What is collected from outside

What comes in from Firefox, from a part of the screen, from a small window for a note, or from
another app on a phone. It lands in the inbox on the disk, and becomes a document in the writer's
Inbox. The notebook was a document by itself once, and so was Snippets, which it became. What they
held stays on the disk as it was, in `notebook/` and `snippets/` of the data folder.

| File | What it does |
| --- | --- |
| `../notebook.rs` | The documents of the notebook and of Snippets on the disk, which are only read, to be converted, for a time (`converter/README.md`). Only the synchronization writes in them, what comes from another computer |
| `inbox.rs` | **The inbox**: a folder for each thing, whole or not there at all |
| `host.rs`, `firefox.rs` | The helper that Firefox starts, which is the application in another role, and setting it up |
| `cut.rs`, `note_window.rs` | The application in two more roles: a part of the screen, and a note in a window of its own |
| `shared.rs`, `pieces.rs`, `smaller.rs` | From a phone: what another app shares, a large file sent in pieces, a photograph made smaller |
| `into_document.rs` | A thing of the inbox made a document by the core, where no window is open to do it |
| `facts.rs` | What a file says of when and where it was made |

## What others use

The shell uses all of it: `main.rs` asks `host`, `note_window` and `cut` first whether the program
was started for them. `sync/` uses the inbox, `Notebook` and `into_document`; `import/notes/`
uses `facts`.

## What must be kept

- **Whoever writes into the inbox needs no running application**, and the application is reached
  from nowhere. A thing is written under another name and given its own when it is whole.
- Nothing is lost that is not sent: a note half written is kept, and found again.
- `into_document.rs` and the window (`src/lib/notebook/`) make the same document of the same
  thing. The cases in `tests/made-documents/` at the root of the sources hold both to it; change
  both, or neither.
- The name of the device is handed in (`sync::device_of`), since the synchronization knows it.
- What comes with files puts them in the library (`library/notebook.rs`), where they are as any other.
- Times, places and names in a file are read before it is copied or made smaller, which loses
  them.
- What Firefox is told in answer are fixed words. The plugin (`extension/`) says them to the
  writer.

## Tests

`cargo test -p glaukopis-core --lib notebook::`. The tests write in folders of their own and never
in `~/.mozilla`.
