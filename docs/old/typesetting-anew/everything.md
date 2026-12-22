# Everything about one thing

Begun 2026-12-13, on the owner's word after they had tried the pages (*It looks good. Build the next
step*). It is stage 5 of `plan.md`: the three dots at the bar open everything about what is taken, and
nothing else, with a search. *Done when* sketches 7, 7a and 7b can be done, and a test holds that
everything the engine can do is in the interface.

| Part | Who | Stands |
| --- | --- | --- |
| Ground: the settings named, all of them told, the list of them in the contract | the main thread | done |
| A. Text | an agent | done |
| B. Pictures, tables, formulas | an agent | done |
| C. Grounds, boxes, fonts | an agent | done |
| D. The fields by which things are said | an agent | done |
| E. The panel, its groups, the search, the bar, the script, the guide | the main thread | done |

Done 2026-12-13; how it went, and what is left for later, is in `progress.md`, and what was decided in record 0200.

## How it fits together

**A setting is a name and a value**, as before. `known()` in `everything.rs` lists all there are, by what
they are said of (`text`, `picture`, `table`, `cell`, `page`, `box`, `notes`, …), and the contract test writes them into
`contract.generated.ts` as `pagesKnown`: the interface is held to that by a test. So **a setting
that is added to the engine is added to the panel too**, or the test fails.

**What a thing is like now is told by `pages_look`** (`map.rs`, `everything.rs`): every setting by its name, also what nobody
said, with the path at which the design says it (`paths`, else `path` and the name), and which of them are said by the
name of a colour or a font of the document (`named`). What is asked of one thing alone is in the same, since the pages
are made with it.

**The new settings had their names first** (`settings.rs`, `figure.rs`, `sheet.rs`, `design.rs`), with what they mean in
their comments, so that the panel could be written while A, B and C had them do what they say.

## A. Text

1. `runIn`, `runRoom`: what comes after a heading begins on the last line of it, so far from where that ends. Where what
   comes after is no paragraph of text, or the room left on that line is less than a few words need, it begins under it as
   if nothing were said. The two are never parted.
2. `notes.together`: the notes at the foot after one another, each on the line where the one before it ends. The same means.
3. Of words (`On::Words`): `hyphenate` false, they are not divided; `together`, no line ends between them; `withNext`, none
   ends after them, and they are not parted from the next word; `divided`, the word may be divided at the hyphens in
   what is said, `hy-phen-ation`, and nowhere else, also where its language would not.
4. Of a line (`On::Line`): `before`, so much more room over it, fixed or asked. It goes with the line that has the middle
   of its words, as a wish of it does.
5. `short` (done: what stands for a name at the top of pages) has a test.

## B. Pictures, tables, formulas

1. A picture: `height`, with what is too much of it cut away; `showX`, `showY` and `enlarged`, which part of it is
   seen and how large; `tone` and `ink`, its own colours, grey, or one. In the text and in a box, in the window and in the PDF.
   `dots` in what is told of one: how many dots to an inch it has at the size it stands in, so that the writer is told
   whether it is sharp enough.
2. `sideways`, of a picture and a table: turned a quarter, on a page by itself, its top at the left side of a page that is read upright. What
   is said of it is turned with it.
3. `together` of a table: it is never divided; where no page has room for it, it is made as if nothing were said.
4. Cells. What is said of a table (`On::Table`) may be said of a column, a row or a cell of it, counted from 1: `column-3:ground`,
   `row-2:weight`, `cell-2-3:align`, the cell by its row and its number there as `MapCell.at` has them. One is laid over another in that order. After the colon stands
   any setting of a text, where `ground`, `border…`, `corners` and `inset…` are those of the cell as a whole and not of the
   paragraphs in it; and `stands`, where what is in it stands; `point`, the sign its figures are lined up by, `.` or `,`, with those of the cells over and under
   it that have one too; and `width` of a column (`column-3:width` in place of what is `column-3` now, in the window too: `adjusting.ts`) and the least
   `height` of a row. `known()` has the last four as `cell`.
   All of it is told of a cell: `LookAsked` gets `cell`, the cell that is asked about in a table.
5. `signFirst`: the number of a formula where the line begins.

## C. Grounds, boxes, fonts

1. A ground may be a shading from one colour to another, said as one string where a colour stands: `linear(90, @accent, #ffffff)`, by
   the angle in degrees clockwise from left to right, and `round(#fff, @accent 80%, #000)`, from the middle outwards; two colours or more,
   each with its place where that is said. Of a paragraph, a box, a page, the head and the rows of a table. The names of colours in it are looked up, and told in
   `named` as they were said. How much shows through is said by the colour itself, `#1a2b3c80`. The window draws both on its canvas (`painted.ts`).
2. `insetTop`, `insetBottom`, `insetStart`, `insetEnd` of a box, where they are said, in place of `inset` (of a paragraph it is done).
3. `widths` of the columns of a box, as parts of each other, the line and the room between them as before.
4. `empty`: a box is there, with its ground and its lines, though there is nothing for it.
5. `pages_font`: what a font has (`FontHas` in `api/pages.ts`), so that only what it has is offered.

## D. The fields

In `src/lib/pages/fields/`, each a component that knows nothing of the pages, with its tests and the words `dials-…` in a file of their own in both
languages. They are narrow (the panel is 340 pixels wide), reached by the keyboard, and as plain as those there are.

## E. The panel

In `src/lib/pages/everything/`: at the right of the pages, over them where the view is narrow. Its head has the path outwards, the name of what is taken, where it holds, and
the search. What is used most is open at the top; the rest is in groups that are closed, each saying what it is set to.
