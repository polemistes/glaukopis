# What is done to a text

All that the editor and those that work on a text need, without the editor itself.

| File | What it does |
| --- | --- |
| `commands.ts` | What can be done to a text |
| `in-paragraph.ts` | What needs a paragraph to be done in, where the cursor is beside an image and in none: one is made first |
| `begins.ts` | What a paragraph begins with that is given a kind, as the document says it at the kind, or of a caption for what that stands at, and that goes where it is given another |
| `captions.ts` | The captions of what stands in a text: given and taken away, and brought along where that is moved, copied or deleted |
| `kinds.ts`, `shape.ts`, `keys.ts` | The kinds of paragraph and of words, a text as paragraphs and lines, and the keys in it |
| `ui.svelte.ts` | What an editor asks of the window around it, and what each editor was handed (`EditorHooks`) |
| `selected.ts` | What is selected in the editor that has the cursor, told to the tools for writing: of a text, a name and a note |
| `references.svelte.ts` | The works that are cited: what a citation says, the project whose texts are written, and the copies of the works that a project keeps, which are as the library has them now for as long as it has them |
| `numberings-parted.ts` | Which part of a paragraph that is parted has the starts and the stops of numberings that were said at it |
| `places.ts` | A place in a text, as the pages know it, found in an editor |
| `changes.ts` | What a change touched |
| `field-marks.ts` | The marks of what stands among words and is none, a field, a citation, a formula, held alike in the editor and in the shared document, which keeps marks of words alone |
| `targets.ts` | Words that are made the target of a cross-reference, and that a copy of them is none |
| `dragged.ts`, `language-menu.ts` | What is dragged within a text, or from one element into the text of another, and the menu of languages |

## What must be kept

- A command says whether it can be done without doing it (`dispatch` missing), as ProseMirror has
  it.
- What is copied, dragged or dropped is found in the text by itself, with its captions (`groupOf` of
  `captions.ts`), and never by what is selected: an image is dragged without being selected.
- What a kind is, the document of a text says. Here it is called by its name (`kindName`), and is set where one writes
  (`kindsCss`): the cues for that go by the ids that kinds have in the types that come with the program, and are the last that does.
  What the design of the document says is laid over that (`kindsShownCss`): italic, bold, capitals, a colour, and what stands about
  the words of a kind, which are no part of the text. So all words of a kind that stand together must be one element, with every
  other mark inside it: `kind` comes before those in the schema, and `figures/html.ts` draws them so.
- `ui.svelte.ts` is state and requests. The windows it asks for are shown by
  `editor/EditorHost.svelte`.
- Nothing here goes through a whole text at a keystroke.

Tests beside the files. Scripts: those of `editor/`.
