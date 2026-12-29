# The editor of a text

ProseMirror, bound to the shared document by y-prosemirror. The text of an element, its name, a
caption, a note and the text of a snippet are all written in it.

| File | What it does |
| --- | --- |
| `RichText.svelte`, `plugins.ts` | An editor, and how it behaves |
| `views.svelte.ts` | How citations and notes stand in the text. Figures, formulas and tables have theirs in `figures/` and `tables/` |
| `WritingTools.svelte` | The row of tools over the text |
| `ParagraphKind.svelte`, `kind-menu.ts` | The kind of a paragraph, and the menu in which it is given another, in that row and beside the pages; and the menu of the kinds of words. Each has the kinds of the document, and under them those of the other types, which are brought into it as they are chosen |
| `kinds-shown.svelte.ts` | How the kinds that the types bring stand on screen in the texts that are in no document. Those of a document `frame/ProjectView.svelte` sets |
| `EditorHost.svelte` | The windows that an editor opens, once in the window: a work to cite, a citation, something to point to, the words that go with a field, all that is like a number that was typed; and what is said while numbers are placed |
| `holder.ts` | What an editor asks of whatever holds its text. It knows nothing else of where the text is kept |
| `project-holder.ts`, `things-moved.ts` | A project as what holds the texts of its elements; what was said on the pages of a thing that moves in them |
| `clipboard.ts`, `copied-looks.ts` | What is copied and pasted, and how what is copied looks to other programs |
| `copied-texts.ts` | The texts of a project read for a copy that no editor makes |
| `point-numbers.ts` | What stands before the points of lists, as the design of the document has it for their kind (`project/model/points.ts`); and a numbered list that begins again at a point, *Begin again here* |
| `numbered.ts` | The numbers along a text (`numberings/`), as they stand where one writes, and which of them and which paragraphs are selected |
| `annotations.ts`, `AnnotationDialog.svelte` | The words beside a line in the margin |
| `lines-shown.ts` | What of the design of the document its lines are drawn with, here and where the text is drawn without an editor |
| `place-numbers.svelte.ts`, `numbers-put.ts` | The numbers at places in the text; and *Number*, *Place numbers* and *Make numbers of all like this…*, as items of a menu and a key |
| `brackets.ts`, `kinds-named.ts` | The names of the kinds in the left margin, seen with the formatting marks, and the menu of each: in an editor, and in a text that is drawn without one |
| `numbering-turns.ts` | Where numberings are started and stopped by hand, seen in the same margin with the formatting marks, in both |
| `continues.ts`, `parallel.ts`, `ticking.ts`, `ground.ts`, `spaces.ts` | One thing each that a text can have |
| `continued.ts` | The lines that begin where the one before ended, in a text drawn without an editor |
| `undo.ts` | Undo by the project's own history: a step remembers where the cursor was before it and after it, and it is put there again. And where the cursor is when what was selected is taken away |

Commands, kinds and keys are under it, in `editor/base/`. What a text may hold is
`project/model/schema.ts`.

## What must be kept

- **Nothing works in proportion to the whole text at a keystroke.** A plugin that draws over the
  text maps what it drew, and looks only at the paragraph that was changed
  (`editor/base/changes.ts`). `large` measures it.
- **The numbers along a text are told to the editor** (`followNumbers`), as they are counted for the whole document. After a change that may
  have taken some of them with it that is done before anything is seen; else where they come out as others.
- A copy of a line has nothing with it of what was said by hand of its number, and one that is cut has.
- Where a numbering is started or stopped at a paragraph that is parted, by Enter or as an element is made of a line of it, that
  stands at one of the two and never at both: what is said from the paragraph on goes with its first letter, and what is said for
  after it with its last (`editor/base/numberings-parted.ts`). Nothing ends a stretch but the writer: a list, a verse or a dialogue
  that is left by Enter leaves the numberings on.
- A start and a stop in the margin are told by the name of their numbering, and only those of the numberings that reach the text
  are there. Those of a paragraph are one element that is as high as it, so that none stands on another or on the name of the
  kind: a start, and a stop from the paragraph on, at its first line, under the name of the kind; one that is said for after
  it at its last. They are only seen.
- **Every stretch of paragraphs of one kind has its name in the margin**, whichever kind it is, and a paragraph of any other kind
  ends it. The name stands at the first of them, and nothing is said of it at the others: a mark on each paragraph of a text
  would be moved at every keystroke.
- **The line before one that begins where that ended** is the last before it that has words in it and stands in a paragraph of its
  own kind, whatever stands between the two. An editor and a text that is drawn find it by the same rule (`lineBefore` in
  `continues.ts`, `endBefore` in `continued.ts`).
- The cursor stands after the mark of a line, so that what is selected from there has not the mark in it. The mark goes with
  a line that is copied, cut or taken away whole all the same, and stays with one that something is left of, and with the words
  of one that others are pasted or dropped before (`withLineMarks` and `lineMarks` in `editor/base/keys.ts`).
- The holder answers for what is outside the text. Two hold texts now: a project
  (`project-holder.ts`) and the window *Quick document* (`notebook/window/holder.ts`).
- **What a kind is in a text goes by the document that the text is of** (`kindsOf` of the holder, `kindsAt` in
  `project/model/document-kinds.ts` where a text is drawn or copied without an editor), also where it is seen as part of
  another, whose design says how it looks. The list is the same object until something of it is another, and the names in the
  margin and the signs of points are drawn anew by that alone: it is handed on as it is, never copied or filtered.
- What the cursor passes on its way is selected and not opened (`passing` in
  `editor/base/ui.svelte.ts`).
- What is opened of a thing in a line, a panel or a menu, leaves the cursor right after it when it is closed (`goOnAfter`
  in `editor/base/commands.ts`): never with it selected, since the next letter would take its place. A text that is
  come to by the keys opens nothing: `edgeOf` puts the cursor beside an image or an equation that stands at its edge.
- An editor may stand where its text is not seen, as when one writes on the pages. What is opened at
  a place in the text asks where that is by `anchorOf` and `standing` (`editor/base/ui.svelte.ts`), and never the DOM itself: they ask
  `seenAt` of the editor where it was given one.
- What is pasted or dropped into a cell of a table, or into one of two texts side by side, and has something in it that cannot stand
  there is not put in at all, and it is said (`staysWhole` in `parallel.ts`): the editor would make two tables or two pairs, with that
  between. A drop is tried before what is dragged is taken out of where it stood, so that it still stands there.
- A paste on Linux comes from the core and not from WebKit (`shell/paste.ts`).
- What is copied goes to the clipboard through the core as well on Linux: WebKit writes the HTML of a copy anew, and
  LibreOffice then loses its bold and italics.
- How a copy looks to others is never read back: a style that would be a mark stands in a `span[data-look]`, and what is no part of the
  text has `data-for-others` (the rules at `em` in `project/model/schema.ts`).
- A sign that is typed at the start of a paragraph makes a point of a list of it, and no sign makes any other kind. In a kind that
  is kept as written, as code, nothing is made of what is typed or pasted, and no search opens at `@`.
- No sign in pasted text is read: it is not taken for Org or Markdown. Only its lists are found, by a rule of
  `clipboard.ts` alone.
- A new block or mark in the schema raises `FORM` in `project/model/form.ts`.

## Tests

Beside the files. `testing.ts` writes a text in one line for each block. Scripts: `enter-key`,
`verse`, `line-numbers`, `brackets`, `runs`, `kinds-of-passage`, `highlight`, `language-of-passage`,
`todo`, `dragging`, `paste`, `places`, `pointers`, `notes-placed`, `copied-as-seen`, `large`.
