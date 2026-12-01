# 0167 — The cut in the packages, and keys of the system

Date: 2026-12-01. Status: built the same day; stage 5 of `docs/plans/a-part-of-the-screen-cut.md`, from the owner's answer under *Asked* 3 of that plan (no key held by Glaukopis, no process started with the system: the keys are the system's own); what was chosen in building it is not yet confirmed by the owner. Builds on 0164 to 0166, and 0109 (the window of a snippet, `glaukopis-snippet`).

## Decision

1. **Linux**: the commands `glaukopis-cut` and `glaukopis-cut-again` (`packaging/linux/`), in every package, beside `glaukopis-snippet`; and *A part of the screen* and *The same part again* as actions of the desktop file, beside *New snippet*, so that a launcher offers all three. The deb and the rpm get the actions by a desktop template of their own (`packaging/linux/desktop-template`), which they had not had, so that *New snippet* is offered there too from now on.
2. **`grim`** is an optional dependency of the Arch packages, saying what it is for (*for cutting a part of the screen on Wayland desktops without a screenshot portal*). The deb and the rpm do not name it: Tauri lets them say what they depend on and what they recommend, not what they suggest, and a recommendation is installed by default, which on GNOME and KDE, whose portals have the piece, would install a program never used. The guide names it.
3. **Windows**: both installers put *New snippet*, *A part of the screen* and *The same part again* in a folder *Glaukopis* of the Start menu, each a shortcut that starts the program in its role, with a key: **Ctrl+Alt+F7**, **Ctrl+Alt+F8**, **Ctrl+Alt+F9**, changed in the shortcut's properties; they are removed with the program (NSIS by its hooks after installing and after uninstalling, `packaging/windows/shortcuts.nsh`, not on an update; the MSI by a component of its own in a fragment, `packaging/windows/shortcuts.wxs`, in the folder of the program's own shortcut).
4. **macOS**: nothing installed; the guide shows the steps in the system's *Shortcuts*.
5. **The guide** has a part *Keys of your own*, for Windows, macOS, GNOME, KDE, and in a sentence any other desktop.
6. **The words** of this stage are in the desktop file, the installers and the guide, in English and Bokmål where the file holds languages (the desktop file); the other languages of the interface have no new words of it.

## Chosen in building this, not asked about

- **Function keys, not letters**, on Windows (the plan's *To find*: which letters are free): a key of a shortcut is Ctrl+Alt and a key, and Ctrl+Alt with a letter is AltGr with it on most European keyboards (AltGr+E the euro sign, AltGr+2 the at sign in Norwegian, AltGr with nine letters in Polish), which the shortcut would take from writing. Ctrl+Alt with a function key writes nothing.
- The shortcuts of the NSIS installer lie in a folder *Glaukopis* of the Start menu, though the program's own lies outside one there, so that they lie as the MSI puts them and their names need no *Glaukopis* in them.

## What was found in building it

- A deb built here (debug) holds `glaukopis-cut` and `glaukopis-cut-again` in `/usr/bin` and the desktop file with the three actions. Its desktop file is `Glaukopis.desktop`, not `org.glaukopis.app.desktop` as the Arch package's: on a deb the portal's registry refuses the name Glaukopis gives (0164, 3), and the portal knows it by the unit a launcher started it in, as on the portals before 2025.
- The installers for Windows are not built here; they are built by the workflow *Installers* on a tag. The Arch recipes were not built (a release build); their syntax was checked.
