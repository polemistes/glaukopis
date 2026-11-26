# 0132 — A file out of Glaukopis, from wherever it is seen

Date: 2026-11-26. Status: built the same day; its choices beyond the owner's words are not yet confirmed by the owner. Builds on 0070 (the library's files, pictures among them) and 0101 (the files a snippet holds, in the store and out of the library's lists).

## Context

- The owner, having tried Snippets: "it is almost impossible to get images out of the system. The only way I found was to put the note into a document, and then from the files page I could open the folder of the image and copy it from there. It should be possible to copy images and other files and open them in other apps from anywhere they can be seen or reached inside Glaukopis."
- Files, the files of a reference and the tabs of a side had *Open in another program*, and some *Show in the file manager*; nothing anywhere put a file on the clipboard, and Snippets had none of the three.

## Decision

1. **Three actions of a file of the store, in one place** (`src/lib/files/outward.ts`): *Open in another program*, *Copy* and *Show in the file manager*, by the file's hash. One file has the three; several have *Copy* alone.
2. **Where a menu of its own is, they stand in it**: a file in Files (the pane too), the selected image snippets (in the list, on the surface, in a stack opened alone, and in the document pane), the images of a stack at every depth, the pictures of a project, the tab of a side. In the menu of snippets *Copy* says *Copy the image* or *Copy the 2 images*, since a snippet is more than its image.
3. **Everywhere else the right button finds them from the window**: what shows a file of the store is marked with its hash (`data-store-file`, with its ending), and a picture of a text already was (`img[data-picture]`). So the picture of an image snippet, a file a snippet holds, a picture in a text written or read, the thumbnails, a file of a reference, and the file shown in a side have the three without a menu of each.
4. **Copied, a file goes on the clipboard as a file manager copies files**, through GTK on Linux (`clipboard_files`): `text/uri-list` and GNOME's `x-special/gnome-copied-files`, with the file of the store, which is under its own name; and one picture as a picture too, in its own kind and as PNG, read from the file only when a program asks for it. No text is offered: a program that pastes text would take the path and not the file. A paste in Glaukopis that finds a picture's file and the picture takes the file and not the picture a second time.
5. **On Windows and macOS** a picture is copied by the page as PNG, and other files are not offered to be copied: writing files on those clipboards needs code of each system, which is left until it is asked for.

## Chosen in the building, to be told

- The file copied is the file of the store itself, not a copy elsewhere: it has the name the file came with (a name changed in Files changes the name in the lists, and the file keeps its own).
- *Open in another program* opens the file of the store, as it always did in Files: a program that changes it changes it there.
- The phone has none of this: Android's own Share would be the way, another piece of work.

## What was tried

- Beside the code: `outward.test.ts` (the items for one file, several, on Linux and elsewhere; the file found under the pointer), a case in `selected-menu.test.ts` (one image, two at different depths of a stack, a text snippet); `pnpm check` clean; `pnpm test` 2902; clippy clean; `cargo test -p glaukopis`.
- The running application: `files-outward` 13 (the clipboard read by another program on the same display through Python's GTK: the kinds offered, the files, the picture's size; the application's own paste; the menu of the list, of the picture, of two, of Files).
