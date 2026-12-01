# 0165 — The same part of the screen again

Date: 2026-12-01. Status: built the same day; stage 3 of `docs/plans/a-part-of-the-screen-cut.md`; what was chosen in building it is not yet confirmed by the owner. Builds on 0164 (a part of the screen cut), beside 0102 and the plugin's *same area again* (stage 5 of `docs/plans/snippets-and-stacks.md`, `notebook/series.ts`).

## Context

- The point of marking in Glaukopis' own window rather than each system's (0164) was that Glaukopis then knows where the part lies, so that it can cut it again: the pages of a book turned in any viewer, a cut between each.
- The plugin gives every cut of one marked area a series, and the application lays the cuts of a series in one stack.

## Decision

1. **`glaukopis --cut-again`**, the same role as `--cut` (`src-tauri/src/cut.rs`, `run(again)`): the screen is read as for a cut, and the rectangle last marked is cut from it with no window to mark in, put into the inbox, and the role ends.
2. **What is remembered**: each marking (not of a picture chosen in the desktop's own window, which lies nowhere) is remembered in `cut.json` of the data folder, in place of the one before: the rectangle in the pixels of the picture, the picture's size and the monitors the system said in it, and a series of its own (`Marked`, `crates/core/src/notebook/cut.rs`). The file stays on this computer; nothing synchronizes it.
3. **Where the screen is no longer what it was marked on** (another size, other monitors, or a picture the desktop's window chose), and where nothing was marked: nothing is cut, and the screen is shown still to be marked, as by `--cut`; that marking is remembered from then on.
4. **One stack by the series**: every cut of one marking, the first and each cut again, has its series in the inbox (`series`, as the plugin's), and the application lays them as the plugin's (`inSeries`): the first alone, the second making a stack where the first lay, each later one at its end. The stack is named by the time (stage 4 names it by a window's title where there is one).
5. **That it was cut is seen**: a window with no frame over the part exactly, showing the part as it was cut with a frame drawn round it (white, and a line of blue within), for a quarter of a second; above the rest, in no list of windows, taking no focus and no press (asked of the system: `focused(false)`, `focusable(false)`, and the pointer ignored once it is shown). Only where the system says where the picture lies on the desktop (X11, Windows, macOS); on Wayland, where a program places no window, nothing is shown.
6. **No cut reads another's frame**: a cut holds `cut.lock` of the data folder while it reads the screen, and the same part again holds it until its frame is gone, so that a cut started meanwhile waits for it rather than cutting the frame.
7. **Not from the application**, as the cut is not (0164, 9).

## Chosen in building this, not asked about

- The frame shows the part as it was cut, not a frame with the screen seen through it: a window seen through needs a compositor (none on X11 without one) and, on macOS, a private interface of the system's.
- The frame's window may be resized, though nothing resizes it: GTK makes a window that may not be resized no smaller than the web view would be of itself, 200 by 200 pixels, larger than a small part.
- Under the e2e scripts' hooks the frame is shown for a second and a half, so that a picture of it can be taken.
- The series is made with the marking (an id of the inbox's kind), not with the first cut.

## What was found in building it

- On X11 (Xvfb, no window manager) the frame lay over the part exactly, the focus stayed with the program that had it (an `xterm`), and the window says to a window manager that it takes no input (`WM_HINTS`: *input focus: False*). Under a window manager, on Windows and on macOS, whether the focus stays is untried.
- On Linux the pointer cannot be ignored by a window not yet shown (tao takes a GDK window that is not there yet, and the program ends); it is asked once the frame is shown.
