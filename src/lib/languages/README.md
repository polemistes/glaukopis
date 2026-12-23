# Packages of languages

Languages for spelling and for reading text in pictures, fetched from a server when the writer asks:
`LanguagePackages.svelte` offers them, `LanguageRows.svelte` lists those there are, and
`languages.ts` names those of Tesseract. `spelling/` and `ocr/` show these in their sections of the
settings.

The server is the project's own unless another is written, and may be a folder. Nothing is fetched
unasked.

Tests beside the files. Script: `language-packages`.
