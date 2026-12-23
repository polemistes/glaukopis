# The settings

The window *Settings*, laid over whatever view is open. `SettingsDialog.svelte` is its door,
`SettingsView.svelte` all its sections. Some sections stand with what they are about:
`spelling/SpellingSettings.svelte`, `ocr/OcrSettings.svelte`, `sync/SyncSettings.svelte`,
`words/WordsSettings.svelte`, `notebook/FirefoxSettings.svelte`.

## What must be kept

- A setting is kept in `state/settings.svelte.ts`, which has its default and its type. Here it is
  only shown.
- A new setting is entered in one of the core's two lists, of those that follow the writer to their
  other computers and those that stay (`sync/settings.test.ts` fails where it is in none).
- Whether the window is open is in `shell/settings-ui.svelte.ts`, so that anyone can open it. Help
  and the settings are never open at once.
- The names of what Glaukopis is made with are in `credits.ts`, and are not translated.

Scripts: `settings`, `data-folder`, `new-version`, `languages`.
