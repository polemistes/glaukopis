# Words

Every word the writer sees, from the Fluent files in `locales/`. `t('part-name', { … })` in the
language of the interface, `documentWord` and `term` in the language of a text. `i18n.svelte.ts`
holds the languages, and `fluent.ts` reads the files.

## What must be kept

- `t` is called in the markup or in `$derived`, so that what it says follows the language. Called
  once at the top of a script, it says it once.
- A message is written in English and Bokmål together. The others are translated in rounds, and say
  what they lack in English.
- A message is a whole sentence with its variables. Sentences are never put together from pieces
  (`ui/pieces.ts` for markup among words).
- The name of a message stands written out in the code, so that the tests find it: `i18n.test.ts`
  fails on one that is missing, on one that English has not, and on variables that differ between
  languages. `scripts/prune-locales.mjs`
  takes from the other languages what English no longer has.
- English is in the program, and the others are loaded when they are asked for.

Script: `languages`, which looks through every view in Norwegian for English that was left.
