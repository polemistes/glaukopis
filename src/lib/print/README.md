# Printing and exporting a document

`document.ts` prints the document of a side through the system's dialog, and writes it as a PDF. The
other files are the dialogs: `ExportDocument.svelte` with `ExportDialog.svelte` (all kinds of file),
`PdfFor.svelte` (for a screen, a printing press or an archive), `BookletDialog.svelte` (a booklet)
and `ShortDialog.svelte` (what is said before a document is printed in which a box does not show all
its text).

## What must be kept

- **What is seen is what is printed.** The pages are asked for by the same request as those that are
  shown (`pagesRequest` of `pages/index.ts`), and made out of sight.
- What was asked is kept with the document to be asked the same the next time (`keepPrint`), and is no step of undo.
- What is lacking for a press is told, and nothing is refused.
- The words of a kind of file, and what it can hold, come from the core.

## Tests

Beside the files. Scripts: `print`, `export`, `export-for-print`, `booklet`, `as-shown`,
`pages-box-short`. A dialog of the system cannot be driven: the scripts use the hooks of
`shell/testing.ts`.
