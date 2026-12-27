# What the window stands in

The keys, the system, and which window this is. All of the window may use it, and it uses only the
calls and the words.

| File | What it does |
| --- | --- |
| `keys.svelte.ts` | **Every key**, in one table: what it does and where it holds |
| `windows/` | Whether this window is the phone's, a snippet's, one of pages, or one that marks the screen |
| `platform.svelte.ts`, `web-view.ts` | The system, and what is needed of its web view |
| `settings-ui.svelte.ts`, `help-ui.svelte.ts` | Whether the settings or Help are open |
| `paste.ts` | Pasting on Linux, by the core |
| `as-drawn.ts` | What the page believes of its own size, written in the log |
| `testing.ts` | The hooks of the scripts |
| `Mark.svelte` | The owl |

## What must be kept

- A key is written in the table and nowhere else, with its name in `keys.ftl`. `keys.test.ts` fails
  where two clash. Menus and tooltips take theirs by `keysFor`.
- While a dialog is open, only the keys that hold everywhere are done (`behindDialog`): what the
  others act on lies behind it. A listener of its own for such a key asks the same.
- WebKitGTK ends the program when it pastes from an empty clipboard: a paste there goes through
  `paste.ts`.
- What a script cannot reach, as a dialog of the system, gets a hook by `testHook`, never a stub.
  Hooks are there only when the harness asks.
- The owl is the owner's own drawing. It is only cropped and scaled.

Tests beside the files. Scripts: `keys`, `paste`, `window-as-drawn`.
