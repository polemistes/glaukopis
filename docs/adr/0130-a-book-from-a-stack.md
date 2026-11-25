# 0130 — A book from a stack: the text of many images read, made text, and a PDF of a stack

Date: 2026-11-25. Status: stage 6 of the plan `docs/plans/snippets-and-stacks.md`, built from its section *Stage 6, in detail*, which is the specification; its choices beyond the owner's words are not yet confirmed by the owner. Builds on 0018 (text read from pictures) and 0127.

## Context

- The owner: "I would like to be able to cut out all the pages of a book, either photographing them with my phone or using the firefox plugin. Then I would like to be able to make a document of all these images, ocred, and generate a pdf of the book." How well a phone's photographs are read is no concern now, and nothing is straightened (the brief, 2026-11-24).

## Decision

1. **Read the text** on a stack, or on images selected, reads every image at every depth, one after another, with the reading's line and Stop at the foot of the window; the words are kept with each image as before.
2. **Make text of it** puts, after each image that has words, a text snippet of them, named as the image with *(text)*, with the image's sources, after it in its stack or beside its card; images not yet read are read first; one step of undo.
3. **Make a PDF** of a stack: its images at every depth in order, each a page of its own size, at the density the image says (300 dots to the inch where it says none); a JPEG laid in as it is, without being compressed again; any other image as its pixels, compressed without loss; turned as the photograph says by the page, never by changing the image; the words laid unseen under each page by Tesseract's page of text, so that the PDF is found by its words. Without Tesseract the PDF is made without words, and the message says so. Made in the core (`ocr/book.rs`) with `lopdf`, which is there; no new dependency.
4. **The file goes to Files**, named as the stack, and to the reference where every image has that one source; the message says how many pages, with *Show*.

## Chosen in the building, to be told

- A density under 100 or over 4800 dots to the inch is taken for none (a camera says 72, which would make a page of a photograph more than a metre wide), and 300 is used.
- The PDF is built in the application's memory, about three times the size of the images together: a stack of photographs made smaller on the phone is well within it; hundreds of full-size photographs have not been tried.
- A 16-bit image goes into the PDF at 8 bits a colour.
- The text made of an image is named by the image snippet's name, which is usually its time.

## Who built what

The detailed design, the merge and the record (the main thread, Opus); the building and its runs (Opus). The diff was read before it was merged.

## What was tried

- Beside the code: `pnpm check` clean over 1417 files; `pnpm test` 2895 in 300 files; `cargo test --workspace` clean, among them the PDF's tests (pages of 144 × 108 and 144 × 72 points of a JPEG and a PNG, the JPEG's bytes in the file, all eight turnings, an unreadable image left out, printed words found in the PDF's text, Stop).
- The running application: `snippets-book` 25 (three images of printed words taken in, stacked, read, made text with undo and redo, made a PDF of three pages of the right sizes, the JPEG's bytes in it, each page's words found), `notebook-finding` 35, `notebook-stacks` 26, `languages` 17.
