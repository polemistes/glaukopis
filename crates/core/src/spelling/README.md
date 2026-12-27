# Spelling

The words of a text checked against Hunspell's dictionaries, which the crate `spellbook` reads.

- `mod.rs`: `Spelling`: which dictionaries there are, words checked, suggestions.
- `found.rs`: where dictionaries lie, and which is used for a language. In this order: the
  writer's own folder, the languages that were imported (`languages.rs`), those of the
  application, those of the system.
- `own.rs`: the writer's own words, a list for each language.
- `words.rs`: what is a word to be checked, and what is not.

The shell uses `Spelling`, and `sync/` the lists of own words, of which it tells `Spelling` what
came or went (`own_changed`). `ocr/` is handed a function that
knows words, and does not know this.

## What must be kept

- A dictionary is read when a text in its language is first checked, since Norwegian takes a
  moment, and once however many ask at the time.
- Case is the dictionary's to say, unless the writer says otherwise (`Case::Any`).
- English without a country is right where either the American or the British dictionary has
  the word. Norwegian without more is Bokmål.
- A suggestion is only a suggestion: nothing in a text is changed.

## Tests

`cargo test -p glaukopis-core --lib spelling::`, with small dictionaries of their own.
