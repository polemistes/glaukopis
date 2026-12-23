# The words of the interface as a document

The words of a language made a document, so that they can be read through and mended in Glaukopis
itself, and written back as Fluent files: `words.svelte.ts` does it, `project.ts` has the shape of
such a document, `WordsBar.svelte` stands over it and `WordsSettings.svelte` begins it. `own.ts`
reads the writer's own words, which are laid over those built in.

Only what was changed is written back. What was changed in the files meanwhile is not lost: each
element keeps its words as they were when the document was made. How the words are shown everywhere
is `i18n/`.

`words.test.ts` takes every file of every language there and back.
