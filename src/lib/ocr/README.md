# Text read from scans

The windows in which a PDF or a picture is read. Tesseract, which reads, is run by the core.

| File | What it does |
| --- | --- |
| `ReadStep.svelte` | The step of reading within the window *Import a document* (`documents/`) |
| `Workbench.svelte` | The workbench: a strip of pages (`PageStrip.svelte`, `strip.ts`, `select.ts`), and the page in view in three panes: its picture, the text the PDF has, and what Tesseract reads |
| `plan.ts`, `how.ts`, `trials.ts`, `ReadSettings.svelte` | Which page takes which text, how it is read, and what was tried |
| `MadeOf.svelte`, `Outline.svelte`, `StylesFound.svelte`, `styles.ts` | After the reading: what becomes elements, and what the other styles on the pages are |
| `PictureTextDialog.svelte`, `SearchableDialog.svelte` | The text of one picture, and a PDF made searchable |
| `reader.svelte.ts` | What there is to read with |
| `OcrSettings.svelte`, `OcrLanguageSettings.svelte` | In the settings |

## What must be kept

- A reading that is stopped or fails comes back to the workbench as it was, with its trials.
- Leaving the window stops the reading, by its button, its cross or Escape. A press beside a window in
  which a scan is being read, or has been read, does nothing.
- In what is read, old forms of letters stand for the letters: ſ is s, and ff, fi, ſt come out as
  two.

Tests beside the files. Scripts: `ocr`, `language-packages`.
