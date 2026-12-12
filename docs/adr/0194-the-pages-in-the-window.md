# 0194 — The pages in the window

Date: 2026-12-12. Status: built the same day on the branch `typesetting`, as step 8 of `docs/plans/typesetting-anew/steps.md`. The owner's words are in `words-and-findings.md` and the answers at the end of `plan.md` beside it: the pages are a third view beside Diagram and Text, also beside the text; one does not write on them, and a double click opens the text beside the page at that word.

## Context

Glaukopis makes pages itself (steps 1 to 6), and the old pane is out of the window (0193). The pages are now to be read in the window, to follow what is written, and to lead to the text and back; and a document is to keep what will be said of its pages, before anything can be said.

## Decision

1. **Pages is a view of a side**, as Diagram, Text and Timeline are, kept and opened as they are. What is shown are the pages of the side's document: the element marked as the document, else the one in view. Ctrl+T turns a side from its text to its pages and back.
2. **Nothing stands in the view but the pages.** What is chosen of them, the page gone to, the zoom, one page or two, is in the bar of the side, where the tools for writing else are. What the writer is to know of, a picture whose file is gone, a box with more in it than it has room for, a work that is cited and not known, is a small sign there, with a list that leads to the page.
3. **The pages are made and kept by a child of the core** while they are shown, one for each side that shows some (`pages/served.rs`), begun, asked and let go of as the child that sets a document for printing is (0087; what the two share is `children.rs`). The whole document is handed to it at every change, and it makes only the pages that must be. The window is told how many there are, how large, and a stamp for each, made of all that is drawn on it: a page with the same stamp is not drawn again, also where it has moved. Only pages in view and near it are there, each drawn once on a canvas at the size it is shown: straight from what the core wrote, since as an image the web view of Linux takes a tenth of a second to read its letters; as an image where there is more on it than letters and shapes in one colour.
4. **A page has a map** of what stands where on it and of which letter of the writer's text each word came from. The window finds in it what is under the pointer; the picture of a page is a picture alone.
5. **From a page to the text**: a double click selects the word in the text of the side beside, where that shows the same document; where nothing stands beside, the text is opened there; where something else does, the side of the pages turns to its text, so that a file one reads is not put away. A word of a note is selected in the note, and a citation, a formula or a picture as a whole.
6. **From the text to a page**: *Show on the page* in the menu of a paragraph, in the pages beside or by turning the side; the place is lit for a moment. A side that is turned between the two opens where one was reading.
7. **What a document keeps of its pages** stands with the element whose document type it is: the design as the type gave it, in what the type is held as (0184); and what the document says otherwise, **each change by its path in the design** (`styles/text/size`) as a value of the element's own. What is adjusted at one place is kept **by the element it is made in, each by itself**, its place following the letters it was made at as that of a comment does. So what two writers change at once does not collide, undo takes back one change and nothing else, and all of it goes with an element wherever it is copied or moved, and into the readable copy.
8. **Undo of what is said of pages is whole**, also in an element where another has written since: what holds back the undoing of an element's making (0053) is not meant for a value that stands alone.

## What is not here

- Nothing can be changed on the pages yet (steps 9 and 10), and no document type has a design of its own (step 12): all documents have the plain one.
- **What is printed and exported is still made the old way**, and looks otherwise than the pages shown. That is for stage 10 of the plan.
- **The pages in a window of their own**, which the owner asked for, wait until the pages can be adjusted: what is clicked there is to change the document in the other window, and the two are best made to speak of that once.

## Why not otherwise

- *The document sent to the child in parts, only what was changed*: reading a whole book takes less than the pause after which it is sent, and a child that has been ended can be begun again from the one file.
- *All changes of a design as one record*: the last writer would have undone what another had changed beside it.
- *Adjustments kept in one place for the whole project*: they would have stayed behind when their element was moved.
