# The page of the phone

*Glaukopis snippets*, the app that collects and holds the Inbox. It is mounted where the window is
labelled `phone`: on Android, and by `glaukopis --phone` on a computer.

| File | What it does |
| --- | --- |
| `mount.ts`, `starting.ts`, `PhonePage.svelte` | The page, and what it knows before it is drawn |
| `places.svelte.ts` | The places and the steps in them. It answers Android's *Back* |
| `InboxPlace.svelte`, `inbox.svelte.ts` | The first place: folders, documents, what is not on the server yet. Chosen by a long press (`press.ts`, `choosing.ts`), moved (`MoveSheet.svelte`), named (`naming.svelte.ts`) |
| `DocumentPlace.svelte`, `pictures.ts` | A document opened: its pictures, or its text |
| `WritePlace.svelte`, `ToolRow.svelte` | A text written, by the editor and the tools of the computer |
| `CameraPlace.svelte`, `camera.ts`, `turned.ts` | The camera. It is let go while the page is hidden |
| `asked.ts`, `taking.ts`, `making.ts` | What Android asks of the page, files sent to the core in pieces, and what was collected made documents |

## What must be kept

- What is collected goes into a queue on the phone alone, and is made documents by the same code as
  on a computer (`notebook/of-inbox.ts`). It lies in the queue until it is made.
- Nothing is shown only under a pointer: there is none. `hover.test.ts` holds every file the page
  draws to that, so a style with `:hover` stands inside `@media (hover: hover)`.
- A dialog that opens tells it (`ui/over.ts`), so that *Back* closes it.
- It never shows pages, and must not come to load them (`pages/door.test.ts`).

## Tests

Beside the files. Scripts: `phone-collect`, `phone-inbox`, `phone-role`, `phone-sync`,
`phone-closed`, and `e2e/android/` on the emulator.
