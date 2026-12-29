# Widgets

What the whole window is made with: buttons, fields, dialogs, menus, popovers, messages, tooltips,
drags, a view that pans and zooms, a list that draws only the rows in view.

- **Asked by a function, shown by a host.** `openMenu`, `confirm`, `ask`, `notify`, `startDrag` can
  be called from anywhere. Their hosts stand once in `App.svelte` and in each window that has its
  own page.
- `settings/` is a form of settings as data: rows, each with a field. `ColourSelect.svelte` is the colour in one, also for a form that
  makes its rows itself.
- `FontField.svelte` is a font chosen; `AddFontForScript.svelte` beside it and `FontsForScripts.svelte` under it are
  the fonts for single scripts that are said with it, wherever a font is said.
- `closing.ts` is what is to be done before the window closes: what must not be lost first, then the
  rest.
- **About the window without the pointer**, followed once in each window: `window-parts.ts` goes from part to
  part (F6), and a part is marked where it is drawn with `data-window-part`; `arrows.ts` has the arrows on a button;
  `menu-key.ts` the key for a menu; `ring.ts` shows where they have come to; `rows.ts` is for a list that is gone
  through.
- `field-undo.ts` is Ctrl+Z in a plain field, which the web view on Linux does not have: each field has its own history, and
  the key never goes on to what lies behind. Where a button writes in a field for the writer, `writeAnew` makes it a step.
- `folders.ts`, `tree-menu.ts`, `pieces.ts`, `pages.ts`, `selecting.ts`, `camera.ts` and `zoom.ts`
  are plain functions that several views share.
- **What moves without end moves in steps** (`moving.test.ts`). The web view draws every frame before it comes to
  anything else: on a busy computer a wheel that turned smoothly held up the document it was shown for.

## What must be kept

- Look here before a new widget is made. A widget knows nothing of documents.
- The browser's own drag and drop is not used: it fights with files dropped from the desktop.
- **What is written in a window is not lost by a wrong press.** `Dialog` sees that something was written or chosen in a
  field of it: a press beside it does nothing then, and Escape and the cross ask first. One that keeps what is written as
  it goes, that one finds something in, or that says how a copy, a print or a file is to be made, says `written={false}`.
- **A list to choose from is `Select`**, wherever it stands, on a phone too. What is seen of it is drawn there; the list
  that opens is the system's, by the web view's own chooser under it, which also has the keys. That tells nothing where what is
  chosen was chosen already: `again` has it told, where it goes for others too.
- Escape closes the thing that lies over the others, and that alone. What opens says so (`over.ts`),
  so that *Back* on a phone closes it.
- **The keyboard is never lost.** A dialog, a menu and a popover have it while they are open, Tab goes round in them,
  and what had it before has it again as they are left. Shift+Tab arrives by another name under X: a key is asked by
  `isTab` (`reached.ts`), never by its name. Where a key takes away what has the focus, `focus-kept.ts` gives it back.
- Many fields keep what is written in them as they are left, and the web view tells a field that is taken out of the
  page nothing. What closes by a key, or by a press that takes it away at once, leaves the field first (`util/leave-field.ts`).
- A press beside a menu or a popover closes it and goes on to the text that lies there, where it puts the cursor
  (`press-on.ts`): the web view sends nothing of a press on, once what was pressed is gone.
- What closes over a text gives it the focus again by `focus-again.ts`: WebKitGTK scrolls to the cursor of a text that
  gets the focus, also where it is asked not to.
- Icons come from Lucide. A tooltip that repeats its button is not made.
- Never `display: contents` where there may be thousands: WebKit goes through all of them for each
  one under which something moves.

Tests beside the files. Scripts: `keys`, `window-row`, `sorting`.
