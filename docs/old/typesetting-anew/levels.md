# Levels, and the writer deciding

Written 2026-12-16, after the owner had tried the typesetting. It is step 29 of `steps.md`. **Not to be built before the
owner says so.** What it looks like is in `sketches/`, 29 to 36; where this and a sketch disagree, the sketch
is right for what is seen and this for what it does.

## Why

The owner: *The system seems to have an exagerated eagerness to make decisions on the behalf of the user.* The engine
worked out what is a part, a chapter or a section from a list of names, where an element stands, whether it has a name,
and the word of its label in the language of the document. So a book marked *Del* came out otherwise when its language
was changed, a word typed by the writer was turned into another language's, and an element stopped being a section when
the pages of its label were said. What a chapter does was said in some ten places, and shown in none.

**The measure for everything here**: a default is good where it is seen and changed at the thing. Not good is what
recognises a word or a meaning; what comes out otherwise because something that has nothing to do with it was changed; what
changes or leaves out what the writer wrote; and a rule with no way out. Where this plan does not say what to do, that
decides, and the plainer way is the right one.

**And nothing is for one document type.** What one type can do, every type can, through the window. No type has a means
of its own in the engine, the window or its file.

## What it is

### Levels

1. **An element's level is how deep it stands in the tree, and nothing else.** An element without a name is as deep as
   any other. Elements deeper than the last level have the last level.
2. **A document has a list of levels, and a list of other parts** (title block, contents, preface, appendix, and the
   writer's own, as *Interlude*). Both have the same lines, below. A type is these filled in, with its looks and its
   pages.
3. **Each is known by an id that is never shown and never read as a word.** Those of the types that come with Glaukopis
   are `part`, `chapter`, `section`, so that another type chosen finds them again; one that a writer adds has an id that is
   made up. What it is called is the writer's, and only for showing.
4. **Set as**, in the menu of an element, makes it another level or one of the other parts. What stands under it goes on
   from there: under one set as a chapter come sections. *As it stands* takes it back. It is kept with the element as
   `as`, an id. Where the type in use has no such id it does nothing, and that is told where what does nothing under
   another type is told now.
5. **An other part is like a level** (line *Like*): it has that level's looks, pages and beginning where it says nothing of
   its own, and what stands under it goes on from there. So a preface like a chapter has sections under it. This is in
   place of the front section, the back section and the page of its own that parts were based on.
6. **The writer's own labels** (*Character*, *Idea*) have a menu of their own, **Label**, and never change anything that is
   printed. An element may have both.
7. **As many of a part as the writer has are printed.** The rule that a document has one abstract goes, with its sign, its
   remark in the checklist and *doubled* in the words.

### The lines of a level

| Line | What it can be | Where it is said in the design |
| --- | --- | --- |
| Called | the writer's words, or none | `parts/<id>/called` |
| Like (other parts alone) | a level | `parts/<id>/like` |
| Begins | where it comes, the next page, a right-hand page, a left-hand page | `uses/<id>/begins` |
| First page | a design of pages | `uses/<id>/page`, and those after it `then` |
| Number | as it is to be printed: `Chapter 1`, `§ 1.1`, `A` | `styles/heading-<id>/sign` |
| Number shown | always, where there is a name, where there is no name, never | `parts/<id>/numbered` |
| From 1 again | never, or in each of a level over it, by its name | `parts/<id>/again`, an id |
| Name shown | yes or no | `parts/<id>/named` |
| Set together | number before, over or under the name; no, each by itself | `parts/<id>/together` |
| After the heading | the text goes on; new page | `parts/<id>/after` |
| In the contents | yes or no | `contents/has/<id>` |
| Look | Number, Name, First paragraph: each opens everything about it | `styles/heading-<id>-sign`, `styles/heading-<id>`, `styles/text-after-heading-<id>` |

- **Where an element begins is said by its own level alone**, never by the one before it (the owner found this). So a part
  stands alone on its page where the chapter after it begins on a new one. *After the heading*: *New page* ends the page
  of the heading, whatever comes next, the element's own text or another element. Where a heading begins a page is said
  in `uses` and no more in its style as well.
- **Every level and every other part has these three styles of its own, also where nobody has said anything of them**: the
  core tells their path, based on that of what it is like, and `heading-<id>` of a level on `heading`. So everything in
  the panel can be said of a level that was made a moment ago.
- **A number is counted with those of its level.** *From 1 again* in a level that it does not stand in counts those beside
  each other on. One that shows no number where others do is not counted. Other parts are counted each kind by itself.
- **Of several numbers in an example the last is its own**, and those before are of what it stands in. Where that is an
  other part with a number, that is written as it is there: `A.1`. Where what it stands in has none, nothing is written.
- **Images, tables, formulas and notes have *From 1 again* too**, among everything about them, with the same choices, and a
  label by itself. It is no more worked out from which of the levels the type has.
- **A contents has the same switches**, one for each level and each other part; said within one contents they hold for
  that alone. *How deep* goes. What it lists, in which order and *Only* stay.
- **`-nameless` goes**: it is *Number shown*, *where there is no name*, with the look of the number.

### The number and the name each by itself

`together: apart` takes the heading out of the text, and the number and the name each stand in a box on the first page of
the level: `carries: "number"`, new, and `carries: "name"`, which is there. The level is first given a page design of its
own, made on the one it had, as a page laid by hand is, so that nothing else with that design is changed. On the pages the
number is dragged off the name, which says the same; *Back to the name* undoes it. Each is then a box as any other: placed,
sized, coloured, over or under. Said of one element alone it holds there alone, as everything does. In Word, Writer, LaTeX
and the web the number stands before or over the name, as it did.

### Page numbers

There is no one place for them. **Click the number of a page**, or choose **Page numbers…** in the menu of an element, and
say: whether it is *shown*; whether the page is *counted*; *this page is*, a number; and how it is written, `1`, `i`, `I`,
`a`, `A` or an example of one's own, `A-1`. What is not said goes on as before it. It holds on *only this page*, *from here
on* until something later says otherwise, in an element, in every one of a level or an other part, or on all pages.

- It is kept as other adjustments are, with the first letter of the page or with the element, as `on: 'numbers'`; of a
  level, of an other part and of all pages it is said in the design, `numbering/<id>` and `numbering/all`.
- **A type says it beforehand** as `numbering/levels`: from where the levels begin, the first element that is a level and
  no other part. That is one choice more of where it holds, so that a writer can say it of a type of their own.
- Where numbers are shown nowhere on a page, the box with the number prints nothing. A page that is not counted has no
  number, and the contents and words that point to it show none.
- In *Page numbers…* stands each place in the document where something is said of them, and pressed it leads there.
- `front`, *Pages before the text* and *First page number* go: this is in their place. No empty page is put in for it.
- Word, Writer and LaTeX have what they can: how it is written, from which number, and none shown. A page that is not
  counted they count; it is told at the export.

### Made smaller to fit

Two switches and no other rule. **Shrink to fit**, on every box, the one of the running text too: all that is in it made
smaller alike, down to a size that is said (`shrink`, as now; off is 1). **Make smaller to fit**, on an image, a table or a
formula (`fits`): it alone, to the room where it stands; here alone or for all images, tables or formulas. It is on from the start for
images and formulas, and off for tables. Off, the thing has its own size, what is past its box is not printed, and the
sign says so. Of a table that is too wide, on, its letters are made smaller with it; off, its columns give way as now.

### Boxes

- **Words stand where their box puts them.** The rule that moves them in from the edge of the page goes; *Room inside* is the
  writer's. The types that need it say it. The warning at the export for a press stays.
- **No picture is put into a box by itself.** `carries: "picture"`, the first picture of an element, goes. A box for an image
  that has none, and one for an element that has none, are dashed frames with *Drag an image here* and *Drag an element here*; they
  print nothing and no text goes round them.
- **Every box is easy to take away**, also an empty one and one that the type gave: by Delete or Backspace while it is taken, as now, and
  by **Delete the box**, last in the menu of where it holds, which today has *Back into the text* alone and nothing for an empty box. It goes where
  that menu says: from this page alone, which a box of the type cannot now, or from all pages like it. One step of undo.
- **The box of the running text goes as any other** (the owner found this). Gone from one page, the text goes on in the next page that has one.
  Gone from all pages, what stands in no box is not printed, and no page is made for it; that is told as a box that is full is, on the pages
  and before they are printed. The engine puts such a box in by itself today where the last of the pages has none (`paging.rs`): that goes.
  **The text gets as many pages as it needs, as now**: the last design of the pages comes again until the text has ended, also after pages
  laid by hand. Only where that design itself has no box for the text is there none.
  So the box deleted from the last page gives a page after it for the text that stood there, and the page it was deleted from stays (the owner:
  *that is as it should be*). It cannot be kept as what is said of one page is, with a letter of its text, since the text is gone from it: the page
  becomes one laid by hand, with a design of its own (`laying.rs`), and *Take the page away* removes it. Where a page cannot be laid by hand today, this makes it so or says why not.
- **A box may contain an other part** by its id, as it did by its label: every chapter's *Key terms*. A label puts nothing in a box.
- The poster, the leaflet and the book cover have empty boxes, and the letter one for whom it goes to. *When*, *Where*, *Details*, *Front*, *Back*,
  *Flap*, *Recipient* and *Blurb* go from the catalogue.

### What is brought in, and what is typed

- **Leave out the numbers** is one check, of the numbers written into names and of those before captions, and **off** until it
  is checked. Off, a caption keeps *Figure 1:* as its words and has no label.
- **What the writer types is printed as it was typed.** `signSaid` reads no word back to a name. The words that come
  with a type (`@chapter`) follow the language of the document until the writer writes in that field.

### A type of one's own

The dialog that saves it lists the levels, and the other parts that the document has, each with a check, in the order they stand; those that
the type has and the document has not are there unchecked. Who chooses the type has them under *Other parts* with **Add**. Nothing is asked of
requirements: those are in the types of journals, publishers and style guides, and what a document says of its own is in its Checklist.

*What the document has of its type* under *Document type* goes: there is the button **Levels and parts…**, which leads to the panel.

## How it is built

**One session builds all of it**, on Opus, with helpers on Opus by name, at most four at a time. So that its context holds:

- The session does the ground itself, hands out the rest, reads what comes back as a diff, and puts it together. It does not read
  through code that a helper is to change.
- Each helper gets a brief in `.claude/briefs/`: this plan, its part, its files, and the sketches that are its own. Its
  report is **at most thirty lines**: what it built, where it did otherwise than the plan and why, what it found that it did
  not mend. What is more goes into its progress note.
- After each wave the session writes what stands, what was decided and what is next into `progress.md`, commits and pushes. If its
  context is summarized, or it ends, it goes on from there and from this plan, and begins nothing anew.

### How much is tested

The owner, 2026-12-16: *make it so it will work, but not with endless building and testing. You make sketches, and the agents build after them. I can
decide if they look good or not. You can decide if they work by looking at the code, not by running millions of random views.*

- **The session reads every diff** against the sketch and this plan, and judges by that whether it works.
- **A rule that goes takes its tests with it**: none is rewritten to hold what is no more.
- **New tests are small and few**: the table of examples below, and one for a rule that cannot be read off the code. No new random tests, and none
  is thrown on the computer. GitHub runs those that are there; what it finds is mended where it is plain, and else written down for the owner.
- **One script**, `e2e/levels.mjs`, clicks through the sketches once and leaves a picture of each. An older script that drives what is gone is taken out
  or changed, and run only then.
- Rust is type-checked by the helpers and its tests are run once, by the session, at the end of a wave, for the modules it changed (*How much is checked in a step* in `steps.md`).
- What the pages look like is the owner's to judge.

**How often it is built** (the owner asked, 2026-12-16). Building is what takes the time here, and one heavy build runs at a time. So:

- The test program of the core is built **once for the ground**, which writes the contract that the window's helpers type-check against, and **once at the end of the first and of the
  second wave**; again only for a fault that is being mended. The window's program is built once at the end of the second wave and once at the end.
- **Only A, B, E and F touch Rust**, and they type-check alone. C, D and I build nothing in Rust: what C needs there, `captions.rs` and `numbered.rs`, is B's.
  E goes on in the worktree of A and F in that of B, brought up to date, so that what is compiled there is not compiled anew.
- **G and H build nothing.** The types are read from `resources/templates/` when a program runs and are no part of it: the test program of the second wave, copied into
  `target/copies/`, makes the pages of a type from its file as it is (`GLAUKOPIS_PAGES`), as often as they like. It reads the folder of the tree it was built in, so both work there, in the
  main folder and in no worktree, each on its own files, and commit them by name.
  Before that program is built, the tests of the types (`types_*_tests.rs`) let go of what they hold of sizes and places, and keep the documents they try a type on and what writes their pages.
  What the window cannot say is gathered from both, and the Rust for it is written and built once, after them.
- The package is built once, last.
- On the first computer `/disk` is the owner's leave for builds (2026-12-16): 54 GB, as fast as the rest. What the helpers compile goes there
  (`CARGO_TARGET_DIR=/disk/<the helper>`), and is taken away when the plan is built. What the main folder has compiled stays where it is.

**The examples**, with the levels Part (`Part I`, begins right), Chapter (`1`, from 1 again never), Section (`1.1`, in each Chapter) and the parts Preface (like Chapter, no number) and Appendix (like Chapter, `A`):

| The tree | Set as | What it is, and its number |
| --- | --- | --- |
| Before all | Preface | Preface, none |
| · Who helped | | Section, none, since what it stands in has none |
| Introduction | Chapter | Chapter 1 |
| · Why | | Section 1.1 |
| Northern waters | | Part I |
| · The tides | | Chapter 2 |
| · · High water | | Section 2.1 |
| · *(no name)* | | Chapter: 3 where its number is shown always or where there is no name; else none, and the next is 3 |
| Southern waters | | Part II |
| · The shores | | Chapter 3, where the one without a name has none; 1 where chapters begin at 1 again in each Part |
| In the end | Chapter | Chapter 4; 2 where they begin at 1 again in each Part, after the Introduction |
| Winds by name | Appendix | Appendix A |
| · In the north | | Section A.1 |

The same tree with its language changed, with the levels renamed, and with a label on any of them: nothing is otherwise.

### The ground: the session

One commit that builds, before any helper.

1. **The shapes**, in the core and the contract (`pages/design.rs`, `sheet.rs`, `settings.rs`, `document/mod.rs`, `api/design.ts`, `api/pages.ts`, `api/documents.ts`,
   `api/templates.ts`): `levels` and `others`, the lists of ids in their order, in place of `divisions`; the lines of `parts/<id>`; `numbering`; `contents/has`;
   `fits`; `carries: "number"`. A section of a document has `as`, and neither a kind nor what it is called.
2. **What an element is** (`pages/order.rs`) **and its numbers** (`counting.rs`, and `count` in `reading.rs`), with the examples as their test. `word_of`,
   `speaks_of`, `apart`, `said`, `through`, `nameless`, `doubled` and the bases of the catalogue go.
3. **The types' files** put into the new shape by a script, as they are, so that all goes on while the rest is built. They are made anew in the third wave.
4. `as` on an element of the project (`project/model/types.ts`, `project.svelte.ts`), with undo and between writers as any value.

### The first wave: three helpers side by side

**A. What hangs on the levels, in the engine and the files.** `made.rs`, `ends.rs`, `carried.rs`, `running.rs` (the names and numbers at the top of
pages, by id), `everything.rs` and `map.rs` (the paths of the three styles; a level is asked about as a kind of paragraph is, though nothing is of it),
`export/form/`, Word, Writer, LaTeX, the web, `export/made.rs`. *From 1 again* of images, tables, formulas and notes. The heading of a level in Word is
its place among the levels. *After the heading*.

**B. Boxes and what has no room, in the engine.** `sheet.rs` (`pad_on` goes), `filling.rs`, `figure.rs`, `formula.rs`, `table.rs`, `carried.rs` only where it finds pictures: the two
switches, the first picture out, boxes that are empty; and the check of what is brought in (`import/document/captions.rs`, `numbered.rs`). In the window their switches in the bar and the panel (`everything/settings.ts`, `groups.ts`, `TakenBar.svelte`) and the
empty frames that an image can be dragged to.

**C. The window's own model.** **Set as** and **Label** (`project/elements.ts`, `parts.ts`, `KindsDialog.svelte`, `KindDialog.svelte`, `PartWord.svelte`, the list, the outline, the diagram and the text), what each row says it is;
what was written before converted as a document is opened: a part of the catalogue, also one a label was based on, becomes `as`, and a label by the name of a level of its
type becomes that level; Org written and read, elements carried between documents, imported, joined and cloned; the checklist; *Insert* › *Part*; what is brought in (`documents/`); `signSaid`. Old design of a document's held type: the type is taken anew by its id, and what was said by paths that are no more is let go.

### The second wave: three helpers side by side, when the first is put together

**D. The panel of levels** (sketches 29 to 29b, 31, 36): `src/lib/pages/levels/`, beside the pages as everything about a thing is and in its place, the button in the bar of the pages, *Levels and parts…* under *Document type*; the
switches of a contents; the dialog that saves a type. `DivisionsField.svelte`, `InDocument.svelte`, `comes-to.ts`, `divisions.ts` go.

**E. Page numbers** (32, 32a): the core's `running.rs`, `adjusting.rs`, `paging.rs` where a page begins, the numbers that the text and the contents show, the other files; the bar and *Page numbers…* in the window.

**F. The number and the name apart** (29c): `reading.rs`, `filling.rs`, `sheet.rs`, the dragging of the number (`src/lib/pages/moving/`), *Back to the name*, the other files.

### The third wave: the types, the words, and all of it looked at

**G and H. The general types made anew from the plain type.** G those of books and of what is handed in; H the single sheets, the magazine, the picture book, the
presentation, the screenplay, the play, the poems and the letter. The owner: *why not just build the document types from the plain type. If they work, I am happy. They do not need to look identical, just look good.*

- A type's file has **only what the window can say**, in the paths that it writes, over the plain type and over nothing else; so it is the same as a type that a
  writer saves. The file there is now is read for its sizes.
- **What cannot be said through the window goes on a list, and is not put into the file.** The session decides of each whether a writer should be able to do it. Where they should, it is
  made possible in the window for every type; where it is much, or in doubt, the owner is asked; else the type does without.
- The academic book is made once in the window itself, by `levels.mjs`, from a plain document to a saved type.
- Each is looked at as whole pages, once, in English and in Norwegian. The few choices that a type offers when it is chosen stay as they are; a type of one's own keeps those of what it was made from.

**I. The words.** The guide whole where it speaks of parts, divisions, figures counted, page numbers, boxes, what is brought in; the words in English and Bokmål, and those that are used no more out;
a record of what was decided here, and which it supersedes; `CLAUDE.md`, its map; `steps.md`, *Divisions*.

**The session, last**: `levels.mjs` and its pictures; one long book of those that the trial has; `to-be-tried.md`; a package, since the owner is to try it.

*Done when* the sketches can be done in the program; the examples hold; a book comes out the same when its language is changed and its levels are renamed; every general type is made of the plain one with
nothing the window cannot say, or the owner has said what to do; and GitHub's tests pass.

## Not in this

- The pages that journals and publishers ask for, which wait as before.
- Choices of a type's own making for those who choose it.
- Text that follows the outline of a large number: the name is a box over it.
- The part *Cover*, which stays what it is: the cover of an e-book, and on no page, as whoever sets an element as it is told.

## Asked of the owner, and answered

The owner said yes to all three (2026-12-16), and of the third that the boxes are to be easy to remove:

1. **Like** (*Levels*, 5): each other part says which level it is like.
2. ***Number shown* has a fourth choice, *where there is a name***. In a book whose sections are numbered, an element without a name, as a piece of text one writes apart, would else print a bare *2.3*.
3. **The letter and the book cover get empty boxes too**, as the poster does.

Nothing is asked of the owner now.
