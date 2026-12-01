# 0166 — The windows a part of the screen was cut from

Date: 2026-12-01. Status: built the same day; stage 4 of `docs/plans/a-part-of-the-screen-cut.md`, from the owner's question of that day ("whether it is possible to record which program(s) the cut is taken from") and answers ("Record it where possible"; the window's title as the name of a stack: yes); what was chosen in building it is not yet confirmed by the owner. Builds on 0164 and 0165; beside 0148 (where things came from stays on this computer).

## Context

- Windows, macOS and X11 tell any program the windows on the screen, with their places, their order, their titles and their programs (the plan, stage 1, *Found*). Wayland tells a program nothing of other windows, on any desktop; some desktops have ways of their own, which are things made for one desktop.

## Decision

1. **Read with the screen**, by the shell's reader of each system, in the same moment (`src-tauri/src/screen/`): X11 from the window manager's list (`_NET_CLIENT_LIST_STACKING`), else the windows of the root, the title `_NET_WM_NAME` or `WM_NAME`, the program the class of `WM_CLASS`, windows of the desktop and of docks left out; Windows by `EnumWindows`, the frame as drawn (`DWMWA_EXTENDED_FRAME_BOUNDS`), the program the name of its file without its ending, windows hidden, put away or cloaked, and the desktop's and the taskbar's, left out; macOS by `CGWindowListCopyWindowInfo`, ordinary windows only (layer nought), each part on a display put in that display's pixels. On Wayland, and on macOS where the displays could not be laid exactly, none. Each window is laid where it lies in the picture (`ShownWindow`, `crates/core/src/notebook/cut.rs`).
2. **The windows that show in the part**, the one in front first: each that lies in the part where no window before it wholly covers what it shows there; one with neither program nor title is left out (it still covers), and one said just as the one before it is said once (`Screen::windows_in`). At most 100.
3. **Kept in the item** (`windows` of the inbox's thing of the kind `screen`, each a program and a title) and **in *About*** of the snippet (`windows`), which, as all of *About*, stays on this computer and goes to no one unless the writer sends where things came from (0148).
4. **Shown under *About***, right under *Came*: a row *Window* for each, its title and its program in brackets, or the one that is said.
5. **A stack of cuts of one marking is named by the title of the window in front** where there is one, as the plugin's is by the page's title; else by its time. It is named when it is made, at the second cut.
6. **Nothing is made of it**: no source, no reference, no link back into the program. A title is what a window called itself.

## Chosen in building this, not asked about

- Every window that shows in the part is said, not only the one in front; a window wholly covered there is not.
- The program on X11 is the class a window gives itself (`XTerm`, `okular`), on Windows the name of the program's file (`notepad`), on macOS the name the system gives its owner (*Preview*).
- Windows of the desktop, docks, panels and the taskbar are not said; menus and other windows without a title are said by their program where they have one.

## What was found in building it

- On X11 in Xvfb, with no window manager: an `xterm` titled *Iliad.pdf - Viewer* over the part was told, as `XTerm`, and two away from it were not (`e2e/cut.mjs`).
- Windows and macOS are compiled by the trial's workflow (`try-screen`, clippy on Windows and both kinds of Mac); what they tell is untried by a person.
