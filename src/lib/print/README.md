# Printing and exporting a document

`document.ts` prints the document of a side through the system's dialog, and writes it as a PDF. The
other files are the dialogs: `ExportDocument.svelte` with `ExportDialog.svelte` (all kinds of file),
`PdfFor.svelte` (for a screen, a printing press or an archive), `FileChoices.svelte` (what of the pages
goes into a file for Word or Writer), `BookletDialog.svelte` (a booklet)
and `ShortDialog.svelte` (what is said before a document is printed in which a box does not show all
its text). `choices.ts` reads what was chosen of a file for Word or Writer, and the sets of it that the writer saved.

## What must be kept

- **What is seen is what is printed.** The pages are asked for by the same request as those that are
  shown (`pagesRequest` of `pages/index.ts`), and made out of sight.
- What was asked is kept with the document to be asked the same the next time (`keepPrint`), and is no step of undo.
- **A document keeps its choices for Word and Writer by the keys of its numberings, a set by their names** (`asSet`,
  `ofSet`), since a set is for every document. The sets are a setting of the program, and stay on the computer.
- A row is there only where the document has the thing. What it has is told by the core (`documentOffered`).
- **The pages are made for a file of Word or Writer only where something is chosen that they alone know** (`asksPages`), as
  they are for a PDF, and their key goes with the request: any other file is made without them.
- What is lacking for a press is told, and nothing is refused.
- **Web pages, e-books, LaTeX and Markdown are not offered for now**: one switch (`kinds-of-file.svelte.ts`), and nothing removed.
  A document type that makes those alone is made as what is offered.
- The words of a kind of file, and what it can hold, come from the core.

## Tests

Beside the files. Scripts: `print`, `export`, `export-choices`, `export-for-print`, `booklet`, `as-shown`,
`pages-box-short`. A dialog of the system cannot be driven: the scripts use the hooks of
`shell/testing.ts`.
