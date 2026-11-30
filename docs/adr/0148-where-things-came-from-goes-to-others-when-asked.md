# 0148 — Where things came from goes to others when it is asked for

Date: 2026-11-30. Status: built the same day; the owner decided that when a project is shared or exported the program asks whether the source information follows; the rest is proposed and not yet confirmed (proposal 12 of the plan). Stage 9 of `docs/plans/a-general-writing-program.md`. Changes 0006 (what a shared project sends) and 0036 (what a project file holds), in part.

## Context

- The owner, 2026-11-29: "Could it be an idea that when sharing or exporting a project, the program asks whether source information should follow or not?"
- An element remembers where it came from (record 0142): its sources, what is known of how it came, when it was collected; a project knows the source of each file it holds (record 0147). A photograph says, inside its file, where and when it was taken and with what.
- What goes to the others of a shared project is the document in the page's memory, by the protocol of Yjs (record 0006); publishing only makes the room. A project file holds the document and the pictures as they are (record 0036).
- Yjs keeps the content of what was deleted for as long as the undo may bring it back, and the undo keeps whatever a change of one's own deletes, even what that change wrote itself. What Yjs sends of a change is what the change left, after what was not kept has been collected.

## Decision

1. **One question, all or nothing: *Include where things came from*, not ticked.** Where things came from is the sources (the map `sources`, each element's list), what is known of an element and when it was collected (`about`, `made`), each file's source, when it was taken and what it was made from (`files`), and what the pictures say of themselves.
2. **For a shared project it is a choice of the project**, asked in *Share*, said in the document (`meta.whence`), and followed by every copy. Where it does not follow:
   - It is **kept on each writer's computer** (`projects/<id>/kept.json`, `project/model/whence.ts`), in the shape the document would have it, and the project reads the two together: *Where it came from…*, the Org copy, Copy and Move to another project are as before.
   - It is **taken out** before the room is made, by a change that is not undone; the undo is cleared and what was deleted is collected.
   - **Every change of one's own moves what it wrote of it into the record before the change ends** (`Project.transact`), and the undo is not let keep it, so that nothing of it is in what is sent.
   - **The pictures**: before they are sent, each picture this computer holds is given a copy without what it says of itself, kept beside it in the library as *Without its details* keeps one, and the copy takes its place in every figure (`pictures/plain.ts`). The core sends no picture that still says something (`files_sync` with `plain`).
3. **The owner can change it while the project is shared**, asked first; the others see it. Turned on, what the owner's computer kept goes into the project. Turned off, it is taken out, and *what the others have received is not taken back*. **When the sharing ends**, what was kept goes back into the project.
4. **For an export it is asked once**: *Export as a file* and *Export as Org*, where the project has a source, what is known of an element, or a picture. Unticked, what is written is the project taken out, with its pictures given copies without details; ticked, the project with what this computer kept put back.
5. Never printed, as before (record 0142).

## Chosen in the building, to be told

- Only the owner changes the choice while the project is shared; the others see the box and cannot change it. A writer who turned it off would otherwise take what the owner had put in out of the project for everyone.
- Turned on by the owner, only what the owner's computer kept goes into the project; what each of the others kept stays on their computers, merged into what they see, until they share or export it themselves.
- What is kept is on this computer only, as the design says: the writer's other computers, which have the shared project through the home or the server, see nothing of where things came from in it. Taking the record into the synchronization of the home would be a step of its own.
- Sources given to an element where they stay here are no step of undo of their own (the document did not change); they come and go with the element undone and done again.
- Turned on again, the pictures that were given copies keep them; only what is put in afterwards goes as it is.
- A picture that cannot be read as an image is sent as it is: nothing is known of what it says.
- Found and mended on the way: the owner was told, after ending the sharing, that *the one who shared it* had taken it off the server, since the server closed the connection while the ending was still on its way; and the panel read what it showed after closing it.

## What is lost

Nothing: projects made before say nothing of it and share as before, unticked; a version before this one that opens a shared project whose choice is *here* writes its own sources into the document, as all versions did.

## What was tried

- `project/model/whence.test.ts`: a project with sources, what is known, when it came, a file's source and an element deleted with what was known of it, taken out: its state holds none of it and reads as before; sent through the connection to a socket that records the bytes, with an element carried in from another project and sources given after: no address, device or name in any of it; undone and done again; kept on disk and read again; put back.
- `home/project-file.test.ts`: a project file written without, its pictures given copies and its bytes holding no source; and with, what this computer kept put back.
- `crates/server/tests/application.rs`: against the real server, a picture that says who made it is not sent where asked, and its copy is.
- `e2e/sharing.mjs`: an element copied from another project and a picture that says who made it, shared unticked; the second application has the element and no *Where it came from…*, and a picture that says nothing; the server's room holds neither; the owner still sees it, kept on disk, and has it in the project again when the sharing ends.
