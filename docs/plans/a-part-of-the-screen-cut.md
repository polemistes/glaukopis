# A part of the screen cut as an image snippet — the build plan

From the owner's words of 2026-12-01 (the section of that day in `docs/brief.md`: read it first). **All five stages are built** (2026-12-01; stage 2 is record 0164, stage 3 record 0165, stage 4 record 0166, stage 5 record 0167). What remains untried is listed under each stage's *Built*: Windows and macOS by a person, a real Plasma, and the frame and the windows over monitors under a window manager and on Wayland. It takes the place of step 2 of stage 5 in `docs/plans/snippets-in-the-list-sorting-and-the-file-pane-in-order.md`, which said only that the thing was to be tried and put to the owner first.

*The owner's word*: "There should also be a standalone image snippet program, that works like the image snippets in the firefox plugin." And, to what was found on the owner's own computer: "we are not building Glaukopis for me. I guess 0.00001% of future users will be on hyprland, so perhaps not make something specific for that? That said, I would like Glaukopis to work as well on my system as on any other. […] One thing I did not ask before is whether it is possible to record which program(s) the cut is taken from."

So: **nothing is made for one desktop.** Glaukopis reads the screen by the way each *kind* of system gives every program, four ways in all, and a desktop is served by being of its kind. Hyprland is served as GNOME and KDE are, through the same door.

Five stages, each leaving an application that works and each committed when it is verified:

1. Trying: what each system answers. Nothing kept in the application.
2. The cut: `glaukopis --cut`.
3. The same part again.
4. The program the cut was taken from, where the system says it.
5. The packages, the guide, the other languages.

For whoever builds it: read `CLAUDE.md`, the brief's section, records 0102 and 0110 (the plugin's part of a page, and the same part again), 0109 and 0163 (the window of a snippet: a role of the application with a window of its own), 0145 (the inbox), 0148 (where things came from stays on this computer). Each stage that changes what the program does gets its record by the next free number then. What the owner said is marked *the owner's word*; what was chosen in writing the plan, *Proposed*; what cannot be settled without trying, *To find in the stage*; what was put to the owner, at the end under *Asked*, with the owner's answers.

## What a system gives

Read on 2026-12-01, from the systems' own documents and the owner's computer; nothing was tried by reading a screen.

**There is no one way.** Whether a program may read the screen, and how, is each system's to say:

| The system | The way every program has | Asked of the user |
| --- | --- | --- |
| Windows | The screen is read as it is, by the system's own drawing interface (GDI). | Nothing. |
| macOS | `screencapture`, a program that comes with every macOS: the whole of a display, or a rectangle of it, without a sound or a window. | Once, by the system: *Screen Recording* for Glaukopis, in its settings of privacy. Recent versions ask again from time to time. |
| Linux on X11 | The screen is read as it is, through X. | Nothing. |
| Linux on Wayland (GNOME, KDE, Sway, Hyprland and the rest; the one that matters most on Linux, X11 being still supported) | The *portal*: one door on the session's bus, `org.freedesktop.portal.Screenshot`, behind which each desktop has its own piece. It hands over a picture of the screen as a file. | The desktop decides. GNOME asks once, *Allow … to take screenshots?*; a desktop may ask each time, or not at all. |

Of the portal, which is the one of the four with choices in it:

- Asked plainly it gives the whole screen; asked with `interactive` it shows **the desktop's own window for it**, in which the user chooses the screen, a window or an area, and it gives what was chosen. It never says *where* on the screen an area was. A newer version of it (3) can be asked for an area outright; that too gives no place.
- A program that is in no sandbox, as Glaukopis is in every package, is known to the portal by the unit it was started in, or by saying who it is at the portal's registry (`org.freedesktop.host.portal.Registry`, in the portals of 2025 and later). GNOME shows its question only to a program that has a window in front. So a cut started by a key, with no window of Glaukopis open, may be refused there without a question until the question has been answered once.
- **Hyprland** has its piece for the door as GNOME and KDE have theirs: `xdg-desktop-portal-hyprland`, which its makers tell everyone on Hyprland to install, since sharing a screen in a browser or a meeting goes through it too. It makes the picture with `grim`, and with `slurp` where an area is chosen.
- **A program of the compositor's own protocol**, `grim`, reads the screen directly on the wlroots compositors and their kin, which offer a protocol for it (`ext-image-copy-capture`, and the older `wlr-screencopy`); GNOME offers none, by its policy, and KWin its own, restricted. A cutter of Glaukopis' own could do no more than `grim` does.
- **The owner's computer had no such door on 2026-12-01**, until the owner installed the piece the same day. The portal runs, with the pieces of GTK and KDE; GTK's has no part for the screen and KDE's is used in a KDE session alone; `xdg-desktop-portal-hyprland` is not installed, though `hyprland-portals.conf` names it first. `grim` and `slurp` are installed. Once the package is there, the door is there, and nothing in Glaukopis knows that it is Hyprland behind it.
- A Wayland session has an X server too, for old programs (Xwayland). Read through it, the screen is black or holds only those programs' windows. Which of the two a session is, is read from the session (`XDG_SESSION_TYPE`, `WAYLAND_DISPLAY`), never from there being an X to ask.

**In the tree already**: `zbus` (the door of the bus; the chooser of a program uses it, record 0161), `windows-sys` (the core, on Windows), `x11` and `x11-dl`, `core-graphics`, `image` and `png`. Nothing in `Cargo.lock` reads a screen today.

## What is built, in short

*Proposed.* The cut is made as the plugin makes it of a page, with the screen in place of the page:

1. **The whole screen is read once**, by the system's way, before any window of Glaukopis shows.
2. **That picture is shown still**, over the whole screen, and a rectangle is marked on it with the pointer. So what is marked is cut from the very picture it was marked on: a menu that was open is still open in it, and nothing moves under the pointer.
3. **The part marked is kept and nothing else.** The picture of the whole screen is held in memory until the cut is made, and the file a system wrote it to is deleted as soon as it is read. Nothing is sent anywhere.
4. **The part goes to the inbox**, as a part of a page does, and is an image snippet in the folder that receives.
5. **The same part again** reads the screen and cuts the rectangle remembered, with no window, each cut of one part into one stack: for the pages of a book turned in any viewer.

Marking in a window of Glaukopis' own, and not in each system's, is what makes the fifth possible: no system says where its own marking was. It is also the same on every system, to learn once.

## Stage 1 — trying

Nothing of this stage is kept in the application: a small program of its own, `scripts/try-screen/`, that asks a system for its screen and writes down what came, and a page of what was found, added to this plan. The stage after is not begun before the owner has read that page.

What it asks and writes down, of each system: whether the screen is given without a window of the system's; what the user is asked, when, and whether again; how large the picture is, against the monitors as Tauri names them (one monitor, two, two of different scale); whether the pointer is in it; where the file is written and whether it is Glaukopis' to delete; how long it takes.

Where it is run:

- **X11**: here, in the Xvfb the e2e scripts use. No one's screen.
- **GNOME and KDE on Wayland**: in a virtual machine each, off-screen (QEMU is on the owner's computer; a live image of each is fetched, a few gigabytes, and removed after). Where a question of the desktop cannot be answered from outside the machine, the one command is run by the owner or by a tester on such a desktop.
- **Hyprland**: on the owner's computer, which **asks first** twice: `xdg-desktop-portal-hyprland` installed by the owner, and the trial run there, which reads the owner's screen. It writes down sizes and times and keeps no picture.
- **Windows and macOS**: in a workflow of GitHub's made for the trial on a branch of its own, started by hand, which **asks first**, since a branch is pushed. Its runners have a screen. What a runner cannot show (the question macOS asks a person) is tried by a tester with the one command.

*To find in the stage*, and what the later stages wait for:

1. On GNOME, whether a cut started with no window in front is given the screen once the question was answered from a window of Glaukopis, and under which name the answer is kept (the registry of the portal, or the unit).
2. Whether the picture of several monitors can be laid on them exactly: whether its size is that of the monitors together, in their own pixels, on each desktop.
3. On macOS, what the system asks and how often, when `screencapture` is started by Glaukopis.
4. How long it is from the command to the still screen, with the web view to start. If it is over about half a second, whether the window that marks is better drawn without a web view.

### Found

Written 2026-12-01. The trial is `scripts/try-screen/` (`try-screen --report <file> [--interactive] [--way portal|grim|x11]`); its reports are in `scripts/try-screen/reports/`, and the scripts that made them beside it (`run-kde.sh`, `run-gnome.sh`, `set-monitors.py`). The workflow `.github/workflows/try-screen.yml` runs it on Windows, macOS (Apple silicon and Intel), GNOME and X11 when the branch `try-screen` is pushed. KDE was tried here, off-screen, in a KWin of its own (`kwin_wayland --virtual`, 1920×1080) with the portal and KDE's piece of it on a bus of their own, not in a virtual machine: it is the same KDE (KWin 6.8.3, portal 1.22.1, KDE's piece 6.8.3) and needs no image fetched. No one's screen was read.

**X11** (Xvfb; reports `x11-one-screen`, `x11-two-monitors`):

- The screen is given at once, with nothing asked: 1920×1080 read in 4.4 ms; 3200×1080 in 6.7 ms (in a build for trying, not optimised).
- Two monitors (1920×1080 and 1280×1024 side by side, set as RandR monitors, as `xrandr --setmonitor` sets them) are told by RandR with their places (beside Xvfb's own monitor of the whole screen, which a real display does not have), and the picture is the whole of them, 3200×1080, in the same pixels: each monitor lies in it at its own place, exactly (*To find* 2: yes, on X11). The part below the smaller monitor is in the picture too, black. X has no scale of its own; a scale on X11 is a toolkit's.
- The pointer is not in the picture: X draws it apart.
- No file is written; nothing to delete.
- The windows are told, with their titles, programs and places (`"Iliad.pdf - Okular"`, `xterm`, at 101,101, 484×316). Here without a window manager, from the tree of windows; the workflow's X11 job has one, and the list it keeps (`_NET_CLIENT_LIST_STACKING`), as a desktop has.

**KDE on Wayland** (reports `kde-*`):

- The door is there: `org.freedesktop.portal.Screenshot`, version 2, with no `AvailableTargets` (0), so no area can be asked for outright. `GlobalShortcuts` is there too.
- **Asked plainly, the portal asks the user** whether the program may take screenshots (its own question, shown by KDE's piece); no one answered it here, and after 20 s the trial gave up. Allowed beforehand in the portal's store of permissions, the portal does not ask, and hands the asking to KDE's piece at once.
- **Allowed, KDE's piece answered that it failed** (response 2), in about 225 ms, with nothing in its log or KWin's but that it was to take the screen without a window (`take non interactive`). KWin's own door for it (`org.kde.KWin.ScreenShot2`) is there. Whether this is the virtual output of a KWin started alone or a refusal could not be told apart off-screen: it is to be seen on a real Plasma, by a tester with the one command.
- **Asked interactively, KDE shows its own window**, and the trial waited the 20 s for an answer no one gave.
- **Who the portal takes the trial for.** The registry of the portal (`org.freedesktop.host.portal.Registry`) is there, but it refuses an id for which no desktop file is installed (*App info not found for 'org.glaukopis.Glaukopis'*); with the desktop file it takes it. Without the registry the portal takes the id from the systemd unit the program runs in (`app-org.glaukopis.Glaukopis-….scope`), again only where the desktop file is there. Otherwise the program is the empty id, and a permission given to the empty id holds for every program outside a sandbox. So the answer is kept under `org.glaukopis.Glaukopis` once the desktop file is installed, which every package does, whether by the registry or the unit; *X-KDE-DBUS-Restricted-Interfaces* in it changes nothing, since it is KDE's piece, not the program, that reads the screen (*To find* 1, for KDE).
- The windows are not told, and the monitors are not read without a connection of the program's own to the compositor.
- **`grim`** (`--way grim`) fails at once on KDE, as expected: exit 1 in 10 ms, *compositor doesn't support the screen capture protocol*, nothing on its output. KWin offers none of wlroots' protocols for the screen.

**GNOME on Wayland** (the workflow's job `gnome`: Ubuntu 24.04, `gnome-shell --headless`, the portal 1.18; reports `gnome-*`):

- The door is there, version 2, with no `AvailableTargets`; no registry (it came with the portals of 2025), no `GlobalShortcuts` (GNOME 48).
- **Asked plainly, the portal asks the user**: *Allow Applications to Take Screenshots? An application wants to be able to take screenshots at any time.* It names no program, since the trial had no name of its own; no one answered, and after 20 s the trial gave up. **The question stays on the screen after the program has given up**: it was still there in the next picture.
- **Allowed in the store to `org.glaukopis.Glaukopis`**: refused at once (response 2 in 2 ms): the portal took the trial for the empty id (*No permissions stored for: screenshot screenshot, app* with nothing after it), since it was started in no unit of that name.
- **Allowed to the empty id**: the screen given, 1920×1080, in 0.6 s. The file was written in the program's own temporary folder and was its to delete.
- **Asked interactively**: GNOME's own window shown, and no answer in 20 s.

**Windows** (job `windows`, Windows Server on GitHub's runner; report `windows`):

- The screen is given at once with nothing asked: 1024×768 by BitBlt of the virtual screen in 17.6 ms; one monitor, with its place and scale (1.0), aware of scale and not alike.
- The windows are told, the one in front first, each with its title, class and program (*Untitled - Notepad*, `notepad.exe`, at 104,104), in 0.7 ms; windows that are hidden from the user (*cloaked*) are told as such.
- The pointer is not in the picture.

**macOS** (jobs `macos`, Apple silicon and Intel; reports `macos-*`):

- `screencapture -x` gave the screen on both, at once, with exit 0: in one file, in a file for each display (one display here), and by `-D 1`, in 0.14 to 0.39 s; 1024×768 on Apple silicon, 1920×1080 on Intel, in points and pixels alike (no runner has a screen of Retina).
- The windows are told with their titles and programs (*Calculator*, the Dock, the menu bar), the one in front first.
- **GitHub's runners allow *Screen Recording* beforehand**, so the system's question to a person the first time, and what `screencapture` says where it is refused, could not be seen. It is for a tester on a Mac, with the one command.

**Hyprland** (the owner's computer, 2026-12-01: three monitors side by side, 1920×1080, 1920×1080 and 1920×1200, at 0, 1920 and 5760; `xdg-desktop-portal-hyprland` 1.5.0, installed that day; reports `hyprland-*`; no picture kept):

- The door is there, version 2, no `AvailableTargets`; the registry and `GlobalShortcuts` are there too.
- **The registry refused `org.glaukopis.Glaukopis`**: *App info not found*, since the desktop file the packages install is `org.glaukopis.app.desktop`.
- **Asked plainly, the portal asked the owner**, by GTK's piece of the portal, in a window on the screen, under the empty id; the trial gave up after 20 s, the owner allowed it after, and the *yes* was stored for the empty id, which every program outside a sandbox shares. Asked again, **the screen was given in 0.5 s**: one picture of 7680×1200, the three monitors in their places in their own pixels (with the stretch between 3840 and 5760 where no monitor is), as a file in `/run/user/1000/hypr/`, deleted by the trial. The *yes* was removed after, on the owner's word.
- **`grim -`** gave the same picture, 7680×1200, in 0.65 s, with nothing asked and no file.

**What follows for the stages after**

1. **Every Wayland desktop asks once**, by the portal's own question, before it gives a program its screen without a window of its own; Windows and X11 never; macOS once, by the system. Glaukopis waits for the answer as long as it stands, with no time limit (a cut is begun by the writer, who is there to answer), and shows nothing of its own until it is answered. Where it is refused, the *no* is stored and holds; the cut then asks the portal interactively (stage 2, 4), and the guide says where the *no* is taken back.
2. **Glaukopis is to be known to the portal by its own name**, so that the question names it and the answer is its alone: it says who it is at the portal's registry by the name of its desktop file (`org.glaukopis.app`), where the registry is there; where it is not (the portals before 2025, as Ubuntu 24.04's), it is known by the unit it was started in, which a launcher of the desktop file names after the desktop file. Started from a terminal it is the empty id, and says so to no one. *Proposed*: the name the packages install the desktop file under is left as it is, and the registry is told that name.
3. **The picture of several monitors lies on them exactly**, on X11 (RandR places), Windows (the virtual screen and each monitor's place) and Hyprland (one picture, the monitors in their places); the window that marks can lay each monitor's part on it (stage 2, 3). Where monitors are of different scale this is still to be seen; none of the trials had one.
4. **`grim` is the second way, where the portal has no piece for the screen**, as the owner said: it gives the same picture, asks nothing, and fails at once and plainly where the compositor does not offer its protocol (KDE).
5. **KDE asks, and then failed headless** (*Found*, KDE): one run on a real Plasma is wanted before stage 2 counts on it, by a tester with the one command.
6. **The program a cut is taken from** is told on Windows, macOS and X11, with titles and programs, the one in front first, as stage 4 needs; on Wayland never.

## Stage 2 — the cut

1. **`glaukopis --cut`**, a role of the application as `--snippet` is one (`src-tauri/src/main.rs`; a file of its own, `src-tauri/src/cut.rs`, beside `note_window.rs`), started whether Glaukopis runs or not. In the Linux packages the command `glaukopis-cut` too, as `glaukopis-snippet` is there: left to stage 5, with the packages' other parts.
2. **Reading the screen**, one function with four doors behind `cfg` and one question of the session, in the shell where the bus already is (`src-tauri/src/screen/`): Windows by GDI (`windows-sys`, with the parts of it that draw); macOS by `screencapture -x` in a child; Linux on X11 through X (`x11-dl`); Linux on Wayland through the portal (`zbus`), plainly first, wherever the desktop has its piece for the screen; and where it has none, through `grim` as an installed program, as Pandoc and Tesseract are, which reads the screen by the protocol of the wlroots compositors and their kin (Hyprland, Sway, river, labwc), the very desktops whose piece of the portal may be missing (*the owner's word*, 2026-12-01: "We use the portal for all the programs having that. For the rest, the program needed should be added to optional dependencies, telling what it is needed for. If the program is there, it works, if not, it does not."). `grim -` writes the picture to its output, so no file is left. The one asked first is the portal; `grim` is not asked where the portal answers. It gives the picture and, where the system says them, the monitors' places in it. The core gets what is not the system's: the part cut out of the picture and written as a PNG (`image`), the part remembered, the item for the inbox (`crates/core/src/notebook/cut.rs`).
3. **The window that marks**: over each monitor a window without a frame, filling it, showing that monitor's part of the picture, one pixel of the picture to one of the screen, so that the screen seems to have stopped. The pointer is a cross; a rectangle is drawn by pressing and dragging, its size said beside it in pixels; letting go makes the cut. **Esc gives it up**, and so does a press of the other button. Nothing else is in it: no row of tools, no words but the size.
   - *Where the picture cannot be laid on the monitors exactly* (stage 1, 2): one window, on the monitor it opens on, with the whole picture fitted in it, marked the same way. With one monitor the two are the same thing.
4. **Where a system gives the screen only through its own window** (the portal refusing the plain asking, as GNOME may before its question was answered): the portal is asked again with `interactive`, the desktop's own window is shown, and what the user chose there is the picture; it is shown fitted, to be marked or taken whole by Enter. The cut is made; *the same part again* is not offered for it, since where it was is not known.
5. **Where a system gives no screen at all** (a Wayland session with neither a piece of the portal for the screen nor `grim`): a small window says so in a sentence, and names what is missing (`core-cut-no-way`): the portal's piece for the screen of the desktop in use, or `grim`. Nothing else is tried.
6. **Into the inbox**: an item of a kind of its own, `screen`, with the picture as its file, when it was cut, and its series (stage 3); the application takes it in as it takes a part of a page (`notebook/inbox.ts`, the `region` there): an image snippet in the folder that receives, named by its time, *About* saying that it was cut from the screen (a way of its own, `screen`, beside `area`, in `project/model/sources.ts`) and on which device. No source is made: a screen is no page.
7. ~~From the application too~~: **not from the application** (*the owner's word*, 2026-12-01: "We do not want to start a cut from inside Glaukopis, since we have the stand alone program to do that. I did not ask for it, and did not notice it in the plan."). The command is the one way, started by a key of the system. It was built first as *A part of the screen…* beside *New snippet*, which this plan had proposed, and taken out the same day.
8. **No key is taken by Glaukopis**, and no process runs in wait for one: the keys are the system's own (*Asked*, 3), set up by the installer of Windows and by the writer elsewhere, as the guide says.

What is tried: unit tests of the cutting and the remembered part; the X door in Xvfb, which is where the e2e scripts run, so a script of its own drives the whole thing off-screen (`e2e/cut.mjs`: a known picture as the screen's background, a rectangle marked with the pointer, the snippet that comes compared pixel by pixel; Esc; two monitors by a second screen of Xvfb); the portal by a test that plays the door on a bus of its own; Windows and macOS in the workflow of stage 1, kept for it.

### Built

Built 2026-12-01 as written above, with what follows; record 0164 says what was chosen.

- **The windows over the monitors.** Tauri places a window filling a chosen monitor by its place and size, and asks for it to be fullscreen on the monitor its place lies on (`Fullscreen::Borderless(Some(monitor))` in tao, which is GTK's fullscreen on that monitor: on Wayland the one thing a program can ask, `xdg_toplevel.set_fullscreen` on an output). On X11 in Xvfb, with no window manager, the place and size placed each window exactly over its monitor (two monitors of RandR, 1920×1080 and 1280×1024); on Wayland it is untried. The picture lies on the monitors where the system said their places in it (X11, Windows, macOS) and each is one of Tauri's; on Wayland, where neither the portal nor `grim` says them, where the monitors Tauri names are of one scale and the picture is the whole of them, as on the owner's Hyprland; else one window, on the monitor of the pointer, with the whole fitted (`cut::lay`, tested as a function). A monitor that wholly holds another is none: Xvfb names its whole screen beside its parts.
- **The time to the still screen**, from the start of the process to the window showing the picture (the log's `the still screen is shown`), at 1920×1080 in Xvfb with a build for trying (not optimised): 409 to 531 ms over nine runs, and 659 ms once, the first run after a fresh build, with nothing in the disk's cache (the script holds it under 800 ms). Of it, the screen read through X is about 60 ms (75 ms with the picture made four bytes a pixel), Tauri and its window 30 to 100 ms, and the web view, the page and the picture drawn the rest, about 300 ms. A build for the packages is to be quicker; it was not measured. The picture goes to the page as raw pixels (Tauri's answer of bytes, 8 MB at 1920×1080, put on a canvas), not encoded. One thing cost five seconds at first: a page waiting for a frame before drawing, which a hidden window never has, until `main.ts` showed it.
- **Packages, keys, the windows' programs, the same part again**: not in this stage (stages 3 to 5).

## Stage 3 — the same part again

1. **`glaukopis --cut-again`** (`glaukopis-cut-again` in the packages): the screen is read and the rectangle of the last marking is cut from it, with no window.
2. **What is remembered**, in a file of the data folder that stays on the computer (`cut.json`): the rectangle in the pixels of the picture, the size of the picture and the monitors it was made of, and the series. A new marking begins a new series.
3. **Each cut of one part in one stack**, by the series, exactly as the plugin's (`notebook/series.ts`): the first lies alone; the second makes a stack where the first lay; each later one goes to its end, in the order they were cut. The pages of a book are then one stack, to be read (`pictures/reading.svelte.ts`) or made a PDF (`book.svelte.ts`) as any stack of pictures.
4. **Where the screen is no longer what it was marked on** (another size, other monitors): nothing is cut, and the window that marks opens, as by `--cut`.
5. **That it was done is seen, not heard**: for a quarter of a second a thin frame is drawn where the part is, in a window that takes no press and no focus. *To find in the stage*: whether such a window can be had on each system without taking the focus from the viewer whose pages are turned; where it cannot, nothing is shown, since a window that takes the focus would break the turning of pages.
6. ~~From the application~~: not from the application, as the cut is not (stage 2, 7).

What is tried: `e2e/cut.mjs` goes on: the background changed, the same part cut twice more, one stack of three in their order; the screen made another size, the marking asked for anew.

### Built

Built 2026-12-01 as written above; record 0165 says what was chosen.

- **The frame** (5, *To find*): on X11 in Xvfb, with no window manager, it lay over the part exactly, an `xterm` that had the focus kept it, and the window tells a window manager that it takes no input. It is asked of the system on every one (`focused(false)` and `focusable(false)` in Tauri, the pointer ignored once it is shown); under a window manager, on Windows and on macOS it is untried. On Wayland no frame is shown. It shows the part as it was cut with a frame drawn round it, not a frame seen through, which would need a compositor.
- **A cut does not read another's frame**: `cut.lock` in the data folder is held while the screen is read, and by the same part again until its frame is gone.
- **The screen made another size** is the monitors changed by RandR in the script: Xvfb is not resized.
- `e2e/cut.mjs`: 44 checks, the frame among them, seen in a picture of the display (`cut-2-the-frame-<n>.png`).

## Stage 4 — the program the cut was taken from

*The owner's word*: "whether it is possible to record which program(s) the cut is taken from."

It is possible **where the system tells a program what windows there are**, and not where it does not:

| The system | What it says | |
| --- | --- | --- |
| Windows | Every window: its place, which lies over which, its title, its program. | Recorded. |
| macOS | The same; the titles once *Screen Recording* is allowed, which the cut needs anyway. | Recorded. |
| Linux on X11 | The same, from the window manager. | Recorded. |
| Linux on Wayland | **Nothing.** A program is not told what other windows there are, on any desktop: it is how Wayland keeps programs from watching one another, and the portal that gives the picture says nothing of what is in it. | Not recorded. |

So on GNOME, KDE and Hyprland alike a cut says that it is of the screen and no more. Some desktops have ways of their own to ask (Hyprland's own socket, a script inside KDE's window manager; a protocol that Sway, Hyprland and a few others share names the window in front, and GNOME does not have it). *Proposed*: none of them, by the owner's own reasoning. Each is a thing made for one desktop, and the largest of them, GNOME, has none.

Where it is recorded:

1. **What is recorded**: the windows that show in the rectangle, the one in front first: of each the program's name and the window's title as the system gives them (*Okular*, *Iliad.pdf – Okular*). Read at the moment the screen is read, since the still window is Glaukopis' own.
2. **Where it is kept**: in the item, and in the snippet's *About*, which has a place for the program already (`app`, of a thing shared on a phone) and gets one for the title of the window. As everything in *About*, it stays on this computer and goes to no one unless the writer sends where things came from (record 0148).
3. **What is shown**: under *About* of the snippet, *From the screen* and under it the program and the title. A stack of cuts of one part is named by the title of the window in front, where there is one, as the plugin names its by the title of the page; else by its time.
4. **Nothing is made of it**: no source, no reference, no link back into the program. A title is what a window called itself.

What is tried: on X11 in the e2e script (a window of a known title under the rectangle, another beside it); Windows and macOS in the workflow.

### Built

Built 2026-12-01 as written above; record 0166 says what was chosen.

- **Read with the screen** by each reader: X11 from the window manager's list, else the windows of the root (the desktop's and docks' left out); Windows by `EnumWindows` (hidden, put away and cloaked windows, the desktop and the taskbar left out); macOS by `CGWindowListCopyWindowInfo`, the ordinary windows only. Each is laid where it lies in the picture, and the part is told those that show in it, a window wholly covered there not.
- **Shown** under *About*, a row *Window* under *Came* for each, its title and its program in brackets.
- `e2e/cut.mjs` (47 checks): an `xterm` of a known title over the part is told, as `XTerm`, and those beside it are not; it is under *About* of the snippet. Windows and macOS are compiled in the workflow `try-screen`; what they tell is untried by a person.

## Stage 5 — the packages, the guide, the other languages

1. **Linux**: the commands `glaukopis-cut` and `glaukopis-cut-again` (`packaging/linux/`), and the two as actions of the desktop file, so that a launcher offers them with *New snippet*. `grim` is an optional dependency of every Linux package, saying what it is for (*for cutting a part of the screen on Wayland desktops without a screenshot portal*): `optdepends` of the Arch package, `Suggests` of the deb, `Suggests` of the rpm.
2. **Windows**: the three shortcuts of the Start menu with their keys (*Asked*, 3), in the NSIS installer's and the MSI's own templates of Tauri, and removed with the program. **macOS**: nothing installed; the guide's steps for *Shortcuts*.
3. **The guide**: a part under Snippets: what it does; that the picture of the whole screen is not kept; how the two commands are given keys on Windows, macOS, GNOME, KDE and, in a sentence, anything else; what each system asks the first time; that on Wayland the program is not said, and why in one sentence.
4. **The words** in English and Bokmål with each stage; the other languages in their round.

### Built

Built 2026-12-01; record 0167 says what was chosen.

- **Linux** as written, the deb and the rpm given the actions by a desktop template of their own (they had had none, so *New snippet* comes to them too). `grim` is optional in the Arch packages only: Tauri's deb and rpm can say no *Suggests*, and a *Recommends* would be installed on every GNOME and KDE.
- **Windows**: the keys are **Ctrl+Alt+F7**, **F8** and **F9** (*To find* of *Asked* 3): Ctrl+Alt with a letter is AltGr with it on most European keyboards, which a shortcut's key would take from writing. The three lie in a folder *Glaukopis* of the Start menu in both installers (NSIS by its hooks, the MSI by a fragment).
- **Tried**: a deb built here holds the commands and the actions. The installers for Windows are built only by the workflow *Installers*, on a tag; the Arch recipes were checked, not built.

## What it costs to keep

Four ways to read a screen and three to list windows, each small, each behind one function, and each able to break when its system changes: the portal's question on GNOME and the permission of macOS have both changed in the last years. The e2e script holds the X door, which is the only one that runs here; the others are held by the workflow of stage 1, which is why it is kept, and by whoever uses those systems. This is more than any other part of Glaukopis leans on the systems, and it is the reason for stage 1.

## Asked

Answered by the owner, 2026-12-01.

1. **The four ways and no desktop's own**, the portal for every Wayland desktop: **yes**, "as long as it works". Stage 1 is where it is seen to work; what does not work there is put to the owner before stage 2.
2. **Trying on the owner's computer** (stage 1), with `xdg-desktop-portal-hyprland` installed by the owner, and **a workflow on a branch**, pushed, for Windows and macOS: **yes**.
3. **A key of Glaukopis' own?** **No** (*the owner's word*: "One point of the stand alone program is that it can open a snippet window without having to open the full program […] If shortcut keys can be made for all systems, we should not need to autostart a process"). A key a program holds works only while it runs, so the keys are **the system's own**, which start `glaukopis --cut`, `--cut-again` and `--snippet` whether Glaukopis runs or not, and no process is started with the system:
   - **Windows**: the installer puts *New snippet*, *A part of the screen* and *The same part again* in the Start menu, each a shortcut that starts the command, with a key of its own set (Ctrl+Alt+a letter; *To find*: which letters are free of Windows' own and of the common programs'), changed in the shortcut's properties. Both installers, NSIS and MSI.
   - **macOS**: the system's *Shortcuts* app, a shortcut that runs the command, given a key there; Glaukopis cannot set one up itself, and the guide shows how, step by step.
   - **Linux**: the desktop's own settings of keys, which run a command; the guide says how on GNOME and KDE, and in a sentence for any other (Hyprland's `bind` among them). The launcher's actions of the desktop file stay.
4. **The program recorded where the system says it**, and not on Wayland: **yes**, "Record it where possible".
5. **The window's title as the name of a stack** of cuts: **yes**.
