# The numberings of a text

Numbers along a text: of its paragraphs, lines, the lines of its pages, or places in it, or of whole stretches of it. An element
has as many numberings as the writer wants, and each is made of the same settings (`api/numberings.ts`). None is named for a
kind of text.

A numbering is on from where it is started to where it is stopped. A *stretch* is the text from a start to the next stop, or to the
end of the element that the numbering belongs to. *Passages* under *Number* has the stretches themselves numbered.

| File | What it does |
| --- | --- |
| `counted.svelte.ts` | The numbers of all texts of a document, counted as one writes |
| `unprinted.svelte.ts` | Which names of elements the design does not print, handed in from what the core tells: these are not counted |
| `names.ts` | What a numbering is called, and several where two have the same name |
| `patterns.ts` | *Text* and *In cross-references*, shown with the names of other numberings and kept with their ids |
| `settings.ts` | Which settings a numbering has, what each can be, and what is changed with another |
| `look.ts` | *Format*: how the numbers look, over the style that the design has for them |
| `NumberingSettings.svelte` | The settings of one numbering, as rows of a form; `PatternField.svelte`, `KindsField.svelte`, `LookRows.svelte`, `SaidField.svelte` and `lengths.ts` are of it |
| `asking.svelte.ts`, `NumberingHost.svelte` | The settings asked for from anywhere (`askNumbering`, `askNewNumbering`), in `NumberingDialog.svelte` and `NewNumbering.svelte` |
| `NumberingList.svelte`, `listed.ts` | *Numbering* in Document properties: those of an element, those from over it, and those of the document type |
| `changing.ts` | One changed where it is, in its element or in what the document says of its type, as one step of undo |
| `of-type.ts` | Those of the document type: `numberings/<id>/<setting>` in the design, said otherwise by the document and let go of again |
| `sets.ts`, `saved-menu.ts`, `SetNaming.svelte` | *Saved numberings*: kept, called something else, replaced, deleted, and given to an element |
| `places.ts` | What a number at a place shows where one writes, in an editor and in a drawn text alike |
| `putting.svelte.ts` | *Number*, which puts the next number at a place, and *Place numbers*, in which each press in the text puts one |
| `typed.ts`, `making.ts` | Numbers that were typed in the text: what is like one that is selected, which of those follow each other, and all of them made numbers |
| `like.svelte.ts`, `LikeThisDialog.svelte` | *Make numbers of all like this…* |
| `standing.ts`, `aside.ts` | Where they stand beside a text and in it: a room in the margin for each numbering, and, once the text is laid out, the numbers of places beside the lines that these fall in |
| `drawn.svelte.ts` | The numbers put into a text that is drawn without an editor. In an editor `editor/numbered.ts` does it |
| `pressing.ts` | What a press on a number does, in both: the field, a drag, the menu. On the pages it is `pages/numberings/` that has them pressed, with the same field, drag and menu |
| `menu.ts` | The menu of a number, or of the lines that are selected; and *Numbering* in the menu of some paragraphs, where numberings are started and stopped, with the way to the list of the element whose text it is, where the window has its properties |
| `field.svelte.ts`, `dragging.svelte.ts`, `NumberField.svelte` | The field in which another number is typed, and the sign of where one that is dragged would land. `NumberField` is once in each window |
| `moving.ts` | What a drag to another line does |
| `numbers.ts` | A number and the text it is in: which numbering it is of, what is counted before it, and which numbers the menu of some lines is about |

What a numbering is and how it counts lies in `project/model/`, under this: `numberings.ts` has the rule, `numberings-reach.ts`
which of them hold in an element, `numberings-turned.ts` what to say so that one is on or off for some paragraphs,
`numberings-read.ts` what is kept of them, `numberings-kept.ts` how an element keeps each by itself, and
`changing/numberings.ts` all that changes them.

## What must be kept

- **The count is the same here and on the pages.** `project/model/numberings.ts` and `crates/document/src/numberings.rs` are
  held to `tests/numberings.json`. What is new in one is put into that list, and then into both.
- **A numbering is on from each start to the next stop.** One added in the list of an element is started at the top of that
  element; one that is made in the text (`chosen`) is on only from where the writer starts it. Starts and stops are said of
  paragraphs (`NumberingsTurned`), and go with them. No kind of paragraph begins or ends a stretch, and a start where the numbering is
  on already begins another.
- **A stretch goes on from the text of one element into that of the next.** How each numbering stands is carried with the count from
  text to text (`Stands`), and is a part of what the units of a text are found by: who asks for these gives the count before the
  text (`countedBefore`, `onBeforeText`).
- **Where a numbering is on is one thing, and what it counts there another.** The first is what *Numbering* in the menu of the text
  ticks and changes. The second the ticks of its kinds say, and *Tables* of what stands in a table (`countsFor`): what is not
  counted is passed over, and ends nothing. Nothing is counted whose kind is not ticked but a line that this is said of by hand.
  Such a line has no number to press before that; the menu of the text finds it (`numbersMeant`), where no other line that is
  selected has a number of that numbering.
- **No kind says whether it is counted.** Every kind is ticked that a numbering says nothing of, but a caption, which belongs to
  what it stands at; and what is not printed is never counted (`countsKind`). A kind of the writer's own that nothing is said of
  is as the one that it is based on. In the settings `false` is said of a kind that is unticked, and nothing any more once it is
  ticked again (`kindsSaid`).
- **With paragraphs selected, a numbering is turned on or off for exactly those**, and all others are as they were: what is said within
  them is said no more, and the paragraph that follows them says how it goes on. **With the cursor alone it is from its paragraph on**:
  one start, or one stop (`turnedFor`).
- **A stop stands after a paragraph only where none follows it in what holds them**, as at the end of a text or before a table: so it
  holds for the elements that come after, whatever is written in them.
- **One of two texts side by side is a part of the text that it stands in.** It begins as that stands where the two are, and what is
  started or stopped in it holds to its end and no further. The two are counted each by itself all the same.
- **Nothing is decided by the name of a kind.** What is asked of one the kind says of itself, in the list of the kinds of its
  document and then in the catalogue (`project/model/families.ts`, and `crates/document/src/kinds.rs`, which are held alike):
  whether it is not printed.
- **Each text is counted by the kinds that the pages of the document read it by** (`kindsOn` in
  `project/model/document-kinds.ts`): those of the document, and in a chapter within it that is typeset by itself those besides
  that only the chapter has. Where a box shows such a chapter, it is counted by its own kinds alone, with all that is under it.
  Whoever asks how a text is counted asks by that document and the element, and never by the document alone. So the count is the
  same here and on the pages. The ticks of a numbering are of the kinds of the document of the
  element that it belongs to. What is kept of a text goes by what is said of its kinds that a count asks: what each is based
  on, and whether it is printed.
- **A number that was typed alone on a line** is given to what comes right after it, and goes past what the numbering does not
  count: a paragraph of a kind that is not ticked, and what is not printed (`whichHas` in `typed.ts`).
- **What only the pages know is not told in the text**: the lines of the page, and a count that begins again on each page.
- **One way to change a number.** The text, the pages and the lists all call the same methods of `Project`, with a place in the
  text (`Spot`). `menu.ts`, `field.svelte.ts`, `dragging.svelte.ts` and `moving.ts` know nothing of an editor.
- **What is done is one step of undo**, however many numbers it is done with, and what comes to be as it would be without anything
  said by hand is said no more (`usually` of a number).
- **A letter written counts nothing anew but the text it is in.** Which texts a document has, and which numberings hold in each, is
  kept until something is said that may change it. The numbers of a text are the same object for as long as none of
  them is another, or stands elsewhere: who shows them does nothing then.
- **A text that is drawn is not made anew for its numbers**: with each line that is written in one, those of all texts after it are others.
- A number is an empty element, whose words the style sheet writes (`data-n`): so what reads the text in the page passes over it.
- **A numbering has one name in an element**, that by which the list there has it: where several are called the same, the later have
  a number after it. Who names one asks `namesAt` (`changing.ts`), and never tells some of them apart by themselves.
- A numbering is known by its id, and the nearest over a text is meant: so a copy of an element keeps what is said in its
  text, and is counted by its own.
- What is said by hand of a paragraph stands at its first line, and of a stretch at the first line in it that is counted.
- **Settings of a numbering that is there hold as they are changed**, each as a step of undo. A new one asked for by *New…* is
  nowhere before it is added, and is started for the paragraphs that it was asked for in the same step. It has *At each start* at
  *Begin again*, and *Never* where the stretches themselves are numbered, for as long as the writer has not chosen it (`againOfNew`).
  It has every kind ticked but the captions, and *Tables* where it was asked for in a table (`startedDraft`).
- A numbering of the document type is changed in the element that is typeset alone, and turned off in any. What is nothing where the
  type says something is said to be nothing (`null`, or `false`), or the type's would hold.
- **What has nothing to say is not among the settings**, and what is as it would be without a word is not said: `settings.ts` has both,
  so that a numbering that is to number something else is as one of that from the start.
- Saved numberings are a setting of the writer's (`savedNumberings`), and follow them to their other computers. What is added from
  a set has ids of its own, by which its numberings name each other.
- **What a cross-reference says of a place is part of the rule** (`refersAt`): that of the line, the paragraph or the stretch which
  the letter is in, and of places the last before it, also in an element before. `asked` in the list holds it.
- **A number at a place is no part of the words.** It is an element with nothing in it, and what it shows is drawn by the style
  sheet, so that spelling, search, the count of words and what reads the page pass over it by themselves.
- *Place numbers* knows a place as a `Spot` and nothing of where it was pressed. An editor asks it by `pressToPut`
  (`editor/place-numbers.svelte.ts`), also where the press has only now given the text its editor. Which number it says comes
  next is told by the count, as if one more stood right after the last (`labelAfter`), and reckoned out nowhere else.
- A number that was typed is said by hand only where the count comes to another by itself, so that what is written before it
  later moves it along; and that the line had another number, or was part of the one before, is then said no more. `countText`
  tells which (`Wanted`). It goes out of the text only where something has the number (`becomingOf`).

## Tests

Beside the files. `testing.ts` makes projects with texts and tells the numbers of their lines. Scripts: `line-numbers`, `places`,
`brackets`, `runs`, `verse`.
