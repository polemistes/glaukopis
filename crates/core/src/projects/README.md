# Projects on the disk

A project is a document that the window owns (Yjs). Here it is kept as bytes. It is never made a document, and
is looked into for one thing alone: whether what is saved holds what is stored.

```text
projects/<id>/project.json   the name, the dates, and what the list of documents shows
projects/<id>/state.bin      the whole document, as it was last saved
projects/<id>/updates.log    the changes since
projects/<id>/history/       earlier states, fewer the older they are
projects/<id>/changes.log    every change, where the writer has turned that on
projects/folders.json        the folders, the favourites, and what is open
projects/.trash/             those deleted
```

- `../projects.rs`: `Projects`, all of the above but the full history; the folders, with the
  Inbox always among them (`INBOX`); what is known of how a project is shared.
- `history.rs`: the records that `updates.log` and `changes.log` are made of (`Record`), and the
  full history: read, made smaller, cut, put in an archive.
- `whole.rs`: a document from its bytes, with none made of it: what it holds, whether it holds what another
  does, and the moment it is at.

## What others use

The shell uses all of it. `surfaces.rs` keeps the surfaces by the same code in a folder of their
own. `notebook.rs` and `sync/` use the records, the log and the earlier states (`append_record`,
`read_log`, `keep_history`, `keep_whole`), and `sync/` the folders and what is known of each
project.

## What must be kept

- A change is on the disk when `append_change` returns.
- **The log goes only after the state that holds it is written**, and after the full history has
  taken it in where that is on. A save cut short leaves the same change in both, and that is seen
  when it is read again.
- **What is stored is never written over by something that lacks it.** Two windows may save the same document, and
  one may not have heard yet what the other wrote (`with_what_lies`).
- What a window still writes of a project that was deleted in another is written in the trash, where the project
  is (`dir_to_write`): it is saved with it, and comes back with it. Nothing is read or opened from there.
- A record cut short or damaged ends the reading there. What follows cannot be trusted. So it is taken off the
  end of a log before anything is added after it (`open_to_add`).
- What a document holds is read, added to and saved by one at a time (`HELD_LOCK`): two windows may have it open.
- `project.json` and `folders.json` are each read, changed and written under a lock of their
  own; `FOLDERS_LOCK` is taken first where both are.
- The list is asked for often and by every window, so what was read of a project is kept until
  its file lies otherwise (`LISTED`). Whatever writes `project.json` does it by `write_info`.
- The Inbox has the same id on every computer.
- The token of a shared project is in a file of its own, and is never told to the window.

## Tests

`cargo test -p glaukopis-core --lib projects::`
