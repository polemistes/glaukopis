# Spelling

Misspelt words underlined as they are written, in the language of the text. The core checks, with
the dictionaries there are.

`spelling.svelte.ts` knows what each word came to, for every text, and asks in batches. `words.ts`
finds the words. `plugin.ts` marks them in an editor, `drawn.ts` in text that is drawn. `menu.ts` is
the menu of a word, `row-menu.ts` that of the row of tools. `SpellingSettings.svelte` and
`OwnWordsDialog.svelte` are in the settings.

- A word is asked about once in each language, however often it stands.
- The language is that of the passage, else of its document.
- The core finds words by the same rules (`spelling/words.rs`). A change is made in both.

Tests beside the files. Scripts: `spelling`, `language-of-passage`.
