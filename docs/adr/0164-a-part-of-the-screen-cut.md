# 0164 — A part of the screen cut as an image snippet

Date: 2026-12-01. Status: built the same day; stage 2 of `docs/plans/a-part-of-the-screen-cut.md`, from the owner's words of that day ("There should also be a standalone image snippet program, that works like the image snippets in the firefox plugin", and the answers under *Asked* in the plan); what was chosen in building it is not yet confirmed by the owner. Beside 0102 (the plugin's part of a page), 0109 and 0163 (the window of a snippet, a role of its own), 0145 (the inbox).

## Context

- **What each system gives** was tried in stage 1 (the plan's *Found*): Windows and X11 give the screen at once; macOS by `screencapture`, once *Screen Recording* is allowed; every Wayland desktop through the portal, which asks the user once, under the name the portal knows the program by; `grim` gives on the wlroots compositors what the portal gives, and fails at once elsewhere. The picture of several monitors lies on them in their places, on X11, Windows and Hyprland.
- **The plugin cuts a part of a page** by marking it on the page as it stands, and hands it to the inbox, where Snippets takes it in as an image snippet (0102).

## Decision

1. **`glaukopis --cut`** is a role of the application (`src-tauri/src/cut.rs`, taken in `main.rs` before the phone), beside the application and never through it, whether it runs or not: no part in the single instance, the data folder found as the window of a snippet finds it, nothing moved, made or claimed.
2. **The screen is read once, whole, before any window of Glaukopis shows** (`src-tauri/src/screen/`, one function, a module for each way behind `cfg`): Windows by GDI (the virtual screen, aware of each monitor's scale); macOS by `screencapture -x` in a child, a file for each display, laid by the displays' places from Core Graphics; Linux on X11 through X (`x11-dl`), the monitors by RandR; Linux on Wayland the portal first, and `grim -` where the desktop has no piece of the portal for the screen. The way is chosen by the session: `XDG_SESSION_TYPE` where it says X11, else Wayland where `WAYLAND_DISPLAY` names a display (an empty one names none), else X11 where `DISPLAY` does; never by there being an X to ask.
3. **The portal**: Glaukopis says who it is at `org.freedesktop.host.portal.Registry` first, by the name of its desktop file, `org.glaukopis.app`; a refusal there is no fault. It is asked plainly, and its answer waited for with no time limit, while its question stands. Refused (response 1 or 2), it is asked interactively: the desktop's own window, and what the user chose there is the picture, shown fitted, to be marked or taken whole by Enter. Given up there, nothing happens. The portal's file is deleted as soon as it is read.
4. **Where there is no way** (a Wayland desktop with neither the portal's piece for the screen nor a `grim` that can read it), the system's small window says so in a sentence (`core-cut-no-way`), naming what is missing: the desktop's piece of the screenshot portal, or `grim`. A refusal or a failure is said the same way (`core-cut-failed`); on macOS, a `screencapture` that gives nothing says that *Screen Recording* is to be allowed.
5. **The windows that mark**: over each monitor a window with no frame filling it, above the rest and in no list of windows, showing that monitor's part of the picture one pixel to one. It is placed and sized as its monitor, and asked to be fullscreen there (Tauri asks it of the monitor its place lies on): the place is what places it on X11 and Windows; on Wayland, where a program places nothing, fullscreen on a monitor is what can be asked. The picture lies on the monitors where the system said their places in it and each is one of those the windows are placed on (X11, Windows, macOS), or, where it said none (the portal, `grim`), where the monitors are of one scale and the picture is the whole of them. Otherwise, and for a picture chosen in the desktop's window, **one window** on the monitor of the pointer, the whole picture fitted in it. A monitor that wholly holds another is none of its own (Xvfb's whole screen beside its parts).
6. **Marking**: the pointer is a cross; a rectangle pressed and dragged, its size in the picture's pixels beside it; letting go makes the cut. **Esc** gives it up, and so does a press of the other button. A rectangle stays within the window it was begun in. Nothing else is in the window.
7. **The picture reaches the page as raw pixels**: the shell holds it, each window asks for its part (`cut_view`, `cut_pixels`, the bytes through Tauri's answer of bytes, no encoding) and draws it on a canvas before it is shown. The page is mounted by `src/main.ts` by the window's label, `cut-<n>`, and loads nothing of the application, nor the settings (so the size of the interface does not scale the picture).
8. **The part cut is written as a PNG by the core** (`crates/core/src/notebook/cut.rs`), the rest of the picture dropped, and handed to the inbox as a thing of a kind of its own, `screen`: its file beside it as a note's files lie (`files/<hash>`, named `screen.png`), when, and nothing of a page. Room is left for the series of cuts of one part (`series`, as the plugin's) and for the windows that showed in it (`windows`, of `FromScreen`), both empty until stages 3 and 4. The application takes it in as a part of a page (the shell's `take`, kept as the writer's settings say), an image snippet in the folder that receives, named by its time, with no source, *About* saying that it came *Cut from the screen* (the way `screen` in `sources.ts`) and on which device.
9. **Not from the application.** A cut is started by the command alone, `glaukopis --cut`, as a key of the system starts it; nothing in Glaukopis' own window starts one (*the owner's word*, 2026-12-01: "We do not want to start a cut from inside Glaukopis, since we have the stand alone program to do that. I did not ask for it, and did not notice it in the plan."). It was built first as *A part of the screen…* beside *New snippet*, with the window hidden meanwhile, which the plan had proposed and the owner had not asked for; it was taken out the same day.
10. **No key is taken by Glaukopis**, and no process waits for one (the plan's *Asked*, 3).

## Chosen in building this, not asked about

- A rectangle is marked within one monitor's window, not across two.
- Enter takes the whole only of a picture chosen in the desktop's own window, as the plan says; elsewhere a rectangle is always marked.
- The picture of the screen is held in the shell's memory until the cut is made or given up: the core is handed the part to write, never the whole.
- Of the size of a picture chosen in the desktop's window that is smaller than the window: it is shown one to one in the middle, never made larger.
- A grim that is there and cannot read the screen (KWin, Mutter) is told as no way, as a missing one is: on those desktops it is the portal's piece that is missing.

## What was found in building it

- **Time to the still screen** (Xvfb, 1920×1080, one monitor, a build for trying): under half a second from the start of the process; the numbers are in the plan, under stage 2, *Built*.
- **A window over each monitor** on X11: placed and sized as its monitor, with no window manager (Xvfb), exactly over each of two monitors of RandR.

## Untried

Windows, macOS, the portal for real and Wayland's windows over monitors could not be tried here: Windows and macOS are compiled by the workflow `try-screen` (clippy on `windows-latest` and `macos-latest`); the portal is played by the unit tests on a bus of their own (given plainly; refused, then interactively; given up; no piece; no portal; the registry refusing); the laying of windows on monitors is tested as a function of the picture and the monitors Tauri names.

## Addendum, 2026-12-08: the windows have no ground until the still screen is drawn

The owner saw the screens flicker before a cut began (their words are in the brief, 2026-12-08). The windows were shown only after the picture was drawn on the page, but each was an opaque window with a black page: where the system shows a window before its first drawn frame is there, the screen went black or white for a moment and then showed itself again.

- **The windows of a cut are transparent** (`cut.rs`, not on macOS, where a transparent window asks for the private interface), and the page has no ground until the picture is drawn in it (`CutPage.svelte`, `drawn`): what shows before the still screen is the screen itself.

- **The windows of a cut have a title of their own**, *Glaukopis, a part of the screen* (`WINDOW_TITLE`), where they were named as the application's window is. On the owner's desktop, Hyprland, every new window grows in from 87 % of its size while it fades in (`windowsIn`, `fadeIn`), and so the still screen did on each monitor: that is the compositor's doing, which no program decides for itself, but a rule in the compositor's settings turns it off for windows of a name, and the name makes such a rule possible without touching the application's own window.

None of this could be seen where it was built: the scripts run off-screen without a compositor, and the owner's screen is not driven. The rule is the owner's to write in the settings of the compositor.
