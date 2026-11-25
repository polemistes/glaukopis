# 0129 — Collecting for Snippets: what a page says of itself, the same area again, a page whole, the images Glaukopis cuts, and catching on the phone

Date: 2026-11-25. Status: stage 5 of the plan `docs/plans/snippets-and-stacks.md`, built from its section *Stage 5, in detail*, which is the specification; its choices beyond the owner's words are not yet confirmed by the owner. Changes 0102 and 0110 (the plugin), 0124 (a thing shared opens the app at its note), and builds on 0127.

## Context

- The owner: a snippet "should collect as much relevant metadata as possible when it is collected"; "a setting for choosing jpg or png, with quality settings, for the images captured by Glaukopis"; "a setting in the phone app about converting photos for snippets"; catching on the phone "intuitive" with "no more key presses than normal", many photographs "with a button saying that one is finished" and a count; a thing shared "kept silently" (the brief, 2026-11-24).

## Decision

1. **The plugin, 1.1.0, *Glaukopis Snippets*,** reads from a page's head its author, when published, its site, its language and a DOI, sent with everything it hands over and kept in *About*; a selection carries the address back to its very words (a text fragment); an image its own address and the caption of its figure.
2. **The same area again** (*Cut the same area again*, **Ctrl+Alt+A**, since Ctrl+Alt+R is Firefox's own for the reader view): the area marked last in a tab cut again without marking; the cuts of one marking lie in one stack, made at the second cut and named by the page; the area is kept per tab (`storage.session`, a permission Firefox does not ask the user about) and forgotten when the tab goes elsewhere.
3. **The page whole** is a stack named by the page: its texts in order, each named by the heading it stands under, with the images the page lets be drawn between them; what cannot be drawn, or would make the message too large, is left out and counted on the button.
4. **The images Glaukopis cuts** (the plugin's areas and images, a page whole's images, a part marked in a file read, and the copy made to be shown of a picture the web view cannot show) are kept as one setting says, *Settings › Snippets*, following the writer: PNG (where nothing is set) or JPEG of a quality (90 where none is set). One place in the core does it, never making a file larger: a cut that would be larger as a JPEG, as text on white often is, stays a PNG. A file that came as a file is never encoded again; a project's figure keeps its copy in PNG.
5. **On the phone**, a row of ways at the foot of the list, *Write*, *Photograph*, *Picture*. *Write* opens an empty text snippet with *Done*, and one left empty is not kept. *Photograph* opens a camera screen of the page's own, where the shutter takes a photograph and stays, with the count and the last one small (pressed, looked at and deleted), *Done* and Back keeping what was taken, one an image snippet and several a stack; the app asks once for the camera. Where the phone gives no camera, or one under 1600 pixels, the system's camera is used as before.
6. **Photographs made smaller**, a setting of the phone that stays there: as they are, or JPEGs of a longest side (3000) and a quality (85), turned upright, never larger, photographs only; what a photograph says of itself is read from the original first.
7. **A thing shared is kept silently**: nothing of Glaukopis opens; Android's short message says *Added to Snippets*, or that only pictures and words can be added. Where no page runs, the core writes the snippets straight into the notebook's document, in the shape the model reads, held to it by a test that reads what the core wrote through the model; a round of the synchronization is asked for, so that it reaches the writer's other devices with the app closed.
8. **What is known**: the app a thing was shared from, where Android says it.

## Chosen in the building, to be told

- What is caught on the phone goes into the box in view, or into the box that receives where all snippets are shown.
- An image of a page whole is named by its file's name on the page.
- A selection of up to eight words is the whole text fragment; a longer one its first and last four words.
- The cuts of one marking make a stack from the second on; the first lies alone until then.
- A share from Android's chooser often says no app.

## Who built what

The detailed design, the merges, the wiring of a page whole's images to the setting, the runs on the computer (the main thread, Opus); the plugin (Opus); the images Glaukopis cuts (Sonnet); the phone, with its runs on the emulator (Opus). Each diff was read before it was merged.

## What was tried

- Beside the code: `pnpm check` clean over 1414 files; `pnpm test` 2883 in 299 files; `cargo test --workspace` and clippy clean; in the core, a PNG kept and made a JPEG of 50 and 95, alpha on white, never larger, the inbox taken with the setting on and off, a page whole taken into the store, a document written by the core read through the model.
- The running application on the computer: `notebook-plugin` 48 (a page's head in *About*, the address back, two cuts of one marking in one stack, a page whole of two texts and a picture, a GIF left out), `notebook-from-file` 33 (a part marked kept as `.jpg` with JPEG of 80 set), `note-window` 58, `notebook-kinds` 33, `phone-collect` 69, `phone-notes` 69, `phone-note` 37, `phone-role` 14, `phone-closed` 11, `phone-sync` 54, `languages` 17.
- On the emulator of Android 16: `collect` 20 (the row, Write with Done, the camera screen counting three, the system's camera where it is set to be too small, pictures chosen; the presses of each way: Write 2, four photographs 6), `share` 29 (kept with nothing opened, in the document before the app is opened), `closed` 11, `page` 15. The emulator's camera gives 1856 × 1392 to the page.
- Not tried: the plugin in a real Firefox (the owner, then signing 1.1.0); the camera screen on a real phone.
