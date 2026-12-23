# The state of the window

| File | What it does |
| --- | --- |
| `settings.svelte.ts` | The settings: their defaults, read with care, and written when one is changed |
| `router.svelte.ts` | Where one is, kept in the address |
| `changes.svelte.ts` | What the core says changed on the disk, and when it is read again |
| `window-place.ts` | The window's size and place |
| `new-version.svelte.ts` | Whether a newer version is out |
| `file-columns.ts`, `emojis.ts` | Two settings that need some reckoning |

- **A window writes only the settings it changed**, so that two windows do not write over each
  other.
- A setting that is not as it should be is given its default, and the others are kept.
- A new setting gets its type in `api/system.ts`, its default here, its place in `settings/`, and is
  entered in one of the core's two lists (`sync/settings.test.ts`).
- What is read again when something changed is handed to `followChanges` by the window
  (`opened/read-again.ts`).

Tests beside the files. Scripts: `settings`, `as-left`, `windows`, `new-version`.
