# 0163 — A name in the window of a snippet, and one row of tools

Date: 2026-12-01. Status: built the same day; steps 1 and 1a of stage 5 of `docs/plans/snippets-in-the-list-sorting-and-the-file-pane-in-order.md`, from the owner's words of that day ("should it not be possible to write a title into the standalone snippet window?", and, told that the row of tools over the one editor was written three times, "Yes, add it"); what was chosen in building it is not yet confirmed by the owner. Amends 0109 (the window's text has no name; its row of buttons) and 0110 (the row of buttons over the field, decision 1: the row stands over the field still, and is now the one row); and the row over the keyboard of 0123 and 0145.

## Context

- **The window of a snippet** (0109) handed over a text and its files, and no name: Snippets named what it made of it by the time. The inbox knew a name already (`item.title`), which the plugin fills with a page's title.
- **One editor, its row of tools written three times.** Every place a text is written in is `editor/RichText.svelte`. Over it stood three rows: in a side's bar, in the box of an element and beside the page of Snippets `editor/WritingTools.svelte` (the menus *Paragraph kind*, *Words kind* and *Marks*, the highlighter, what the place puts between, spelling and the breaks, *Insert*); in the window of a snippet buttons of its own (bold, italic, underlined, struck, code; list, numbered, to tick; the highlighter; rich text; *Add a file…*, *Clear the snippet*, *To Snippets*); on the phone `phone/ToolRow.svelte` (bold, italic, list, to tick; picture, photograph, undo).

## What was found: is `WritingTools` the one row as it is?

Not as it was, and nearly: it is the one row once it is told what it stands in. As it was it
- assumed the application around it: it loaded the documents' types (calls the window and the phone do not have), and its spelling and its breaks wrote the settings, which the window reads and never writes (0109, decision 9) and the phone does not check spelling by;
- offered in *Insert* what a snippet of the window cannot hold (a citation, a table, a formula: 0109, choice 7, and `window/text.ts`, which leaves them out when the application takes the snippet in);
- was made for a pointer in a bar's room: two menus of 112 pixels each naming the kind, the buttons 26 pixels, a light under a pointer resting on a button, and menus that take the focus, which on a phone takes the keyboard down.

A fourth row beside it would have been a fourth to keep right. So `WritingTools` is the one row, and is told what it stands in.

## Decision

1. **A name in the window of a snippet**: a field between the row and the text, saying *Name*, empty from the start; **Enter** or the arrow down goes to the text, the arrow up from the text's first line comes back. It is handed over as `NoteText.title`, which the core writes as the inbox's `title` (`note_window.rs`), and Snippets makes it the snippet's name, or the stack's where the text holds pictures (`notebook/inbox.ts`); the parts of the stack are named by their time. Without one, the snippet is named by its time as before. A name alone is nothing to send. It is kept with the text while it is not sent, and is there when the window opens again. *Clear the snippet* takes it away with the text, and undo brings both back.
2. **One row of tools**, `editor/WritingTools.svelte`, in every place a text is written in: a side's bar, the box of an element, the snippet beside the page of Snippets, the window of a snippet, and the phone's place for writing. It is told
   - **how much room** (`narrow`): in little room the two menus of kinds are the icon of the kind at the cursor, its name in the tooltip;
   - **a finger or a pointer** (`finger`): for a finger the buttons are 40 pixels, the row is one line over the keyboard, moved sideways where it does not fit, and a menu opened from it leaves the focus in the text (`openMenu`'s `keepFocus`: the menu takes no focus, and a press on it takes none), so that the keyboard stays up;
   - **whether the place may change the settings** (`alone`): in the window and on the phone the settings are read and never written, and spelling is not checked, so spelling and the breaks are not in the row;
   - **what the place adds** at its end (`end`, beside `middle`, which was there): in the window *Add a file…*, then at the right *Clear the snippet* and *To Snippets*; on the phone *Picture* and *Photograph*; and whether *Insert* offers a picture (`pictures`), not on the phone, whose picture is at the end.

   What a text can hold its holder says, and *Insert* offers that alone: no *Citation* where the text cites nothing (the hook `cite`, from the holder's `cites`), no table and no formula where the holder says it holds none (`tablesAndFormulas`, new, false for the window's and the phone's holder).
3. **The window's row**: the one row, in little room, with **Undo** and **Redo** between the menus and *Insert* as on the page of Snippets, and at its end what the window adds. Bold, italic and the other marks are under *Marks*, the lists and points to tick under *Paragraph kind*, *Rich text* under *Insert*; the highlighter is its button as before.
4. **The phone's row**: the one row, for a finger, in little room, with **Undo** and **Redo**, and *Picture* and *Photograph* at its end. The page of the phone has the host of menus now.
5. **Points to tick** are among the kinds at hand of a text of no project, a snippet's, beside text, quotation, list and numbered list, since the window and the phone had them at a press.

## Chosen in building this, not asked about

- `WritingTools` the one row, told what it stands in, rather than a row beside it (above).
- On the phone and in the window, bold and italic are two presses, *Marks* and the mark, where they were one; the keys (Ctrl+B, Ctrl+I) are as they were on a computer. The same row everywhere was asked for, and the page of Snippets had them so.
- Undo and Redo as buttons in the window, which had them by the keys alone, so that the window and the phone have what the page of Snippets has between the menus and *Insert*.
- The name kept in the window's Yjs document, beside the text, so that clearing the snippet is one step of undo for both; typing in the name has the field's own undo, as every field has.
- A name alone is not sent, as it names nothing; the window still sends nothing that holds no words and no file.
- The parts of a named stack are named by their time, not after the name.
- In a narrow window the row's own tools wrap as before; on the phone the row scrolls sideways rather than taking a second line over the keyboard.
- *Picture* of the phone stays at its end rather than in *Insert*, since the phone's picker and camera are its own fields of files and not the system's dialog of a computer.
- The word for the field is the page's, *Name* (*Navn*): no new words.

## Not done

- **The phone's place for writing has no name**, though it could carry one with little: the same field over its text, and its `NoteText` sent with the `title` it has already. Not built, unasked.
- The page of Snippets is as it was, its row the one row with nothing told.
- Not tried on a phone or the emulator: the keyboard staying up while a menu of the row is open is held by tests in jsdom (the menu takes no focus and refuses the press) and by what the row of buttons did on the phone before. The scripts of `e2e/android/` were written for the phone's earlier pages, and `e2e/android/marks.mjs` presses the bold button of the earlier row.

## As built

- **The core**: `notebook/note_window.rs`, `NoteText.title`, written as the inbox's `title`; a test that a name is sent and that a name alone is not.
- **The shell**: `contract.rs` gives the note not sent a name; `contract.generated.ts`.
- **The interface**: `editor/WritingTools.svelte` (`narrow`, `finger`, `alone`, `pictures`, `end`; the light under a pointer only where there is one); `editor/holder.ts` and `editor/plugins.ts` (`tablesAndFormulas`), `editor/RichText.svelte`; `ui/menu.svelte.ts`, `MenuHost.svelte`, `MenuList.svelte` (`keepFocus`); `notebook/window/SnippetWindow.svelte` (the name, the one row), `window/holder.ts` (the name in the undo of a clearing, `CLEARED`), `window/text.ts`, `api/notewindow.ts`, `notebook/inbox.ts` (the name given); `phone/ToolRow.svelte` (the one row with the phone's two), `phone/WritePlace.svelte`, `phone/PhonePage.svelte` (the menus' host), `phone/tools.ts` (the two tools of the phone alone).
- **Tests**: `note_window.rs`; `notebook/inbox.test.ts` (a snippet, a stack and an image named in the window); `window/SnippetWindow.svelte.test.ts` (the row, Insert without what the window does not hold, the name sent, kept and cleared with undo, the marks and kinds from the menus); `phone/ToolRow.svelte.test.ts` (the row for a finger, bold from a menu that keeps the focus, a point to tick, no picture in Insert); `phone/hover.test.ts` holds the row and the menus too. The scripts `e2e/note-window.mjs` (the row and the name) and `e2e/phone-collect.mjs` (the row over the keyboard), not run when this was written.
