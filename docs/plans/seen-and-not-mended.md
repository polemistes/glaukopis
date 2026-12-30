# Seen and not mended

Faults and rough places that were seen while other things were mended, 2026-12-28 and 29, and left as they were, and those that
the code was read for on 2026-12-29, by readers who ran nothing. **The owner decides about each, and nothing of it is mended
before.** Where it is known, it says whether the thing was tried in the program or only read in the code. What is mended is
taken out of this file in the same commit.

What is not done or not certain about the pages as a whole is in `docs/plans/page-engine-doubts.md`, as before.

## The pages

- **Three or more lines on end can end in a hyphen at the right of an image.** Two divided words in a row are the most that is
  let through, but the count begins anew at the first part of every line that an image parts. Read in the code.
- **With two texts kept in step, a change in one paragraph makes all the pages anew.** Measured with 307 pages. It was so before
  the tie that cannot hold was mended.
- **A table in an element is set as narrow as the narrowest box of its text, from the beginning.** Since a row that is divided
  is set anew for the narrower box, that is no longer needed. Read in the code.
- **In text from right to left, a letter with a mark that no font has is printed twice, with boxes.**
- **The triangle names twelve of the letters that a font lacks**, in the order of their codes, so the capitals come first and
  the small letters, which are what one sees in the text, are cut off. Tried.
- ***Lines more or fewer* is offered for a note at the foot and for a caption**, where it does nothing. Read in the code.
- **A paragraph with a note in it loses its line more or fewer when the note gets another number**, since the words are taken
  as they are printed. The same holds for a single line. Read in the code.
- **In scripts written without spaces between the words**, as Chinese, Thai or Lao, each letter is a word by the rule of
  Unicode. A font with only some of the letters is still mixed with another there.
- **The panel names the font of the style at a word that is set in another font**, borrowed or the font of its script.
- **The guide says that all fonts of Glaukopis but Courier Prime have Greek and Cyrillic.** New Computer Modern Math has 2 of
  the 64 basic Cyrillic letters.
- **One throw of the dice takes nearly three minutes** (the twenty-fourth of the fifth design). The program was as slow there
  before.
- **A page that is white for a moment when the wheel is thrown** cannot be seen as the scripts run the program, and waits for
  the owner's own eyes.
- **A line that an image parts in two is counted as two lines of the page.** Where text goes round an image or a box with room
  at both its sides, each half has a number of *Lines on the page*, both at one spot, and the count after it is too high
  (`put_asides` in `set/putting.rs`, `Fell::of` in `set/along.rs`). The lines of the cells of one row of a table may do the
  same, which was not followed to the end. Read in the code.
- **A number over the first line of a paragraph with large first letters has no room**, and is drawn over the last line of what
  stands before it: the room is kept only where a line begins at or before the letter that the number stands with, and that
  line begins after the large letters (`Paragraph::above` in `set/blocks.rs`). Read in the code.
- **A number in the margin of a paragraph that begins with a citation, or with words that point to an element by its name,
  stands beside the second line** where that thing goes over the end of the first: every place within it is one letter, so
  the first line has none (`letters_of` and `here` in `set/along.rs`). It was mended for the lines of the page alone. Read in
  the code.
- **With *Count empty lines*, an empty paragraph between two others takes a number that no page shows**, since the pages leave
  such a paragraph out: 1, 2, 3 where one writes, 1 and 3 in the margin of the page. With *Begin again: On each page* the same
  paragraph is not counted. Read in the code.
- **A numbering that begins again on each page and stands *Above*** takes the room of a number over every line that it counts,
  also with *Show every* 5: the room is settled before the pages are made, and which lines have a number is known only after.
  The description of the engine says that the room of a number over a line is kept whatever it says. Read in the code.

## Boxes, in the panel beside the pages

- **With several unlike boxes selected, − or + at the line at one side** gives all of them the least thickness and a step, not
  each its own. Read in the code.
- ***Text wrap* with *All boxes*** also gives every box the *Distance* of the selected one. Read in the code.
- **A box on its side whose height is not said:** switching *As high as its text* off says the height that it has lying. Read
  in the code.
- **− does nothing where one of the boxes cannot go lower**, so − at *Distance* does nothing if one box has 0. It is so at
  *Width* too, and was left so; the owner may see it otherwise.
- **A text given to a box that has no room for it goes into whatever box is selected a moment later.** *Contains* with
  *Applies to* all pages waits for the pages, and where the text has no room it is given again, to the box that is selected
  then: a click on another box while the pages are made is enough (`Adjusting.contain`, whose second wait is not guarded as
  its first is). Read in the code.
- **An image, a table or an equation pasted into a text on the pages leaves an empty element *Boxes*** in a document that had
  none: the place for new elements is made before it is known that none is needed (`pasteInto` in `pages/doing/copying.ts`).
  Read in the code.

## Captions

- ***Add captions* does not reach images in texts that only boxes show.**
- ***Update captions* keeps words that the program cannot tell from the writer's:** a caption that reads *Photo: Harbour*,
  with no *Count* in it, becomes *Image: Photo: Harbour*.
- **With an empty line, *Update captions* is active** and takes the beginnings away. It could be grey there.
- **The other fields in a line of *Captions***, as *Chapter number*, have no menu there, so the words before and after them
  cannot be changed in that place.

## The list of documents, and the text

- **Elements dragged out of an open document onto the row of another document** are not in the undo of the list. Read in the
  code.
- **In a long document that is unfolded, the arrows in the list may make it jump.** Read in the code.
- **A line that begins where the one before ended** is remembered on the pages for verse alone, in the files for every kind
  but speakers and stage directions, and in the window for every kind. Read in the code.
- **The menu of scripts**, where a font for a script is added, has some 160 lines and fills the height of the window. It has
  no field to search in.
- **A single line of plain text that begins with a hyphen and a space loses them where it is pasted among words:** it is read
  as a lone point of a list, since the lines over and under it, which are not there, count as blank, and only its words go
  into the paragraph. *And then* with `- sa han.` pasted at its end is *And thensa han.* The first of several such lines
  loses its hyphen likewise (`listEnd` and `pastedTextSlice` in `editor/clipboard.ts`). Read in the code.
- **With several cells of a table selected, a kind of paragraph, a kind of words or a language is given to one cell alone**,
  the one where the selection ended, and the button shows the kind of that cell. Bold and italic reach them all
  (`paragraphsIn` in `editor/base/commands.ts` goes by the beginning and the end of the selection). Read in the code.
- **A number at a place is left out of what is copied as plain text**, where a field and a cross-reference are in it, and the
  rich text of the same copy has the number (`wordsSeen` in `editor/clipboard.ts`). The guide says that a copy has the numbers
  that were put in it. It may be meant so. Read in the code.
- **A list pasted as rich text from another program comes as ordinary paragraphs**, with no bullets, numbers or depth, where
  the same list as plain text becomes a list. It was so before 2026-12-27. Read in the code.
- **Elements that are cut and pasted into another document say that they were copied from the first**, from an element that
  is no longer there. Dragged across, they say nothing of the kind. Read in the code.
- **The menu of an element is nearly as high as a window of 900 points**, and is moved up over the pointer to have room there.
  What then lies under the pointer is taken as pointed at, so that the menu *Name as a heading* opened by itself beside it.
  Seen in the running program 2026-12-30.

## Numbering

- **The pages in a window of their own, and the phone, have no *This element…*** in the menu *Numbering*, since neither has a
  window of properties to open.
- **A stop or a start is gone with its paragraph** where that is joined to the one before it, as by Backspace at its first
  letter, or deleted, or made the name of an element. All that comes after a stop that is gone is then numbered, and nothing
  says so. The paragraph after the last of those that a numbering is turned on for is where its stop stands, so that it is
  not unlikely. Search and replace does the same where what it replaces goes over two paragraphs.
- **A paragraph that begins again**, as *Begin a new passage here* had it, has the name of its kind in the margin once more,
  and no way to have it otherwise but in a point of a numbered list. Only what was written before has it elsewhere.
- **Three or more elements joined at once:** the numbering of one of them numbers the texts of those after it too, and one
  that was turned off for it is off for them. All the texts are put in first, and each numbering is then taken to reach from
  where its text begins to the end (`isMoved` in `joinNumberings`, `changing/numberings-moved.ts`). The tests join two
  elements only. Read in the code, by two readers.
- **A numbering that two elements share after a division is lost at the second join.** A poem with numbers is divided in two
  and the first part joined to the element before it, which keeps its numbers; the second part joined to the same has none,
  since a numbering that the other element has already is passed over, though it is stopped there. Read in the code.
- **A numbering of the document type that is turned off for an element numbers its text once the element is joined to
  another:** the joining asks which numberings reach the other element without those of the type. Read in the code.
- **An element whose text begins with two texts side by side, joined to another, loses the numbers of both sides:** the
  numbering is started at the first paragraph of the text itself, and where there is none, nowhere. Read in the code.
- **An element divided in the midst of a stretch that was started by hand:** the lines after the cut have no numbers. The new
  element has the numbering, which is on only where it is started, and nothing starts it there (`shareNumberings`). Read in
  the code.
- **An element deleted with what is under it kept:** the elements under it lose the numbers of a numbering that was its own,
  and what was said by hand in their texts stays and shows nothing. Nothing says what is meant to become of them. Read in the
  code.
- **A number typed in other digits than 0 to 9**, as `١٢`, is taken for something without a number, in the window and in the
  core alike, and the count goes on as if nothing was said. Read in the code.

## Kinds

Four faults that were seen while the kinds were gone through are named in `docs/plans/kinds-with-the-document.md`, which takes
them away. These it does not name:

- **A line that begins where the one before it ended is measured as one line**, however long. Where the line before runs over
  several lines of the page, the next is set in by its whole length, which can be more than the column. It was so for verse,
  and text of any kind meets it more often. Read in the code of the pages.
- **The files that are made** have a rule of their own for such a line: it goes on from the line before of every kind but
  speakers and stage directions, where the window and the pages go by the last line of its own kind. Read in the code.
- **A caption of a kind of the writer's own**, one that is based on *Caption*, is not set where the captions of the program
  are on screen, since the style sheets go by the two names; and a change of one is told in the history as that of a plain
  paragraph. Read in the code.
- **In the Org form a settings line before a point of a list** stands at the left edge, which ends the list for Org itself, so
  that Emacs shows several lists. It was so for a language or a numbering, and is so now for every point of a kind of the
  writer's own, which has such a line. What the program reads is as it was written.
- **A Word file that is brought in** knows the styles of the program alone: a paragraph in the style of a kind of the writer's
  own, and words in *Speaker Char*, come back as plain. Read in the code.
- **The files of other kinds are handed the kinds of the whole alone.** A kind that only a chapter with a type of its own
  has is written there as ordinary text, where the pages have it as the chapter says it: also one that the chapter says is
  not printed, so a note to oneself in such a chapter comes out in the Word file of the whole, where the whole has no such kind.
  Read in the code.
- **A work that is cited only in a paragraph which the whole does not print**, but a chapter with a type of its own does, is
  not carried with the document, so the citation gets no answer and the work is not listed as missing (`Document::cited`):
  what is carried is found by the kinds of the whole alone. Read in the code, and not tried.
- **A chapter within a chapter that a box shows** is read by the kinds of the outer one alone there, where the outer one seen
  by itself has the inner one's kinds for what it lacks. Read in the code.
- **A note that waits to be taken in** does not bring its kinds when an older one is converted; and a project of 0.3.3 that is
  first opened on a phone is marked as converted without its documents having said their kinds, so a computer then finds
  nothing to do. Read in the code.
- **Where one sees what a design says** (`designReader`), a value that a document says for a whole style is laid over what
  the type has for it, where the pages take it in the place of that. It can differ only where a new type says something of
  the style of a kind that it lacks. Read in the code.
- **What a type of the writer's own carries of a kind** has a field for a look that nothing reads (`KindOfOwn.look`).
- **The sign after the words of a paragraph that ends in a line break** stands on a line of its own on the pages, and is not
  drawn where one writes. The same is so there after a citation or a formula that ends the paragraph. Read in the code.
- **In the files that are made, an element whose text has a style of its own**, as an abstract, has the signs about its
  paragraphs that the ordinary kind has, and not those of that style. Read in the code.
- **An element that is typeset by itself and has another ordinary kind** than the whole is set by that of the whole where it is
  seen in it: a paragraph without a kind there is as the whole has it. Read in the code.

## Files brought in

- **A readable folder (`project.org`) that is opened** takes its images into the library before the question about its
  references, and *Cancel* leaves them there. It is the fault that a project file had, which is mended. Read in the code.
- **In Markdown with notes by reference, a note within a note is dropped** by Pandoc itself, before the program sees it.
- **An image in a note that becomes an element of its own** loses the width and the side that it had.

## Files that are made

- **A file of references beside the file that is made is written over without a question.** Markdown with citations, and LaTeX
  with the citations kept as commands of BibLaTeX, write the references to a file of the same name ending in `.bib`, where the
  dialog asked about the `.md` or `.tex` alone, and before Pandoc is started, so also where the making fails or is stopped
  (`beside_bib` in `crates/core/src/export/mod.rs`). It was so before 2026-12-27. Read in the code.
- **A kind that is named as Pandoc names its ordinary paragraphs loses its style:** *Body Text* and *First Paragraph* in Word,
  *Text body* and *First paragraph* in Writer. They are not among the names that are taken (`TAKEN` in `export/form/read.rs`),
  and its paragraphs become ordinary ones as the file is set right. More mildly by the same cause: a kind of paragraph called
  *Heading* or *Annotation*, a kind of words called *Definition*, a kind named as the text of a part, and two kinds whose names
  differ by a space alone. Read in the code.
- **The sets of choices.** The set that is shown as chosen is the first that says the same for this document, not the one
  that was picked, so *Delete* may take another; and a set that is saved again from a document without the numberings that it
  names forgets what it said of them (`setOf` and `asSet` in `print/choices.ts`). Read in the code.
- **The name of a style is cut into pieces** where the name of the kind has signs that are no letters by themselves, as the
  marks of Thai and the virama of Devanagari: every such sign becomes a space (`style_name` in `crates/core/src/written/kinds.rs`).
  The text is as it should be. Read in the code.

## The Inbox

- **What arrives at the start goes into the Inbox itself, not the folder that is chosen to receive**, where the program was
  closed with the list at the left hidden and no document shown: the list of folders is not read yet when what waits is taken
  in. A part of the screen that is cut again in a series is made a new document by the same cause, and the series goes on in
  that (`receiving` in `projects/changes/inbox.ts`, `documentOfCuts`). Read in the code.

## The phone

- **Nothing that an older version wrote is converted on the phone.**
- **Where the core itself makes a document of a note**, as on the phone, only the words and the files are kept: tables,
  citations and looks are lost. Its own description says that this is meant so.

## What older versions wrote

- **A computer with the older version that writes into a shared document while it is open here** is not guarded against.
- **In the history of a document that was converted**, taking back a single change from before the conversion may not bring a
  table or an image back as it was.
- **A readable folder** loses no word, but its lines are not numbered, and numbers in the text stand as ordinary text.
- **Some numbers print otherwise:** lines of the page count on through the document, not anew on each page; and a document
  that named no type is taken as plain, so its captions get no number.
- **Looks are not brought over**, beyond the reference style, and document types of the writer's own are read as plain. This
  is as the owner chose: text and structure first.
- **Two computers that are synchronized, one converted before the other.** The conversion moves a caption and a sheet of rich
  text by writing a copy and deleting the part that they stood in. What the second computer, still with the older version,
  wrote in that part after the first was converted goes with the part when the change of the first arrives, and the words are
  then held against the document as it is after that, so nothing is seen to be missing. Where the second converts by itself
  first, the text may stand twice. Which of the two happens is a matter of time, and it was not followed to the end a second
  time. Read in the code.
- **The program started a second time while the first window asks** opens a window that does not ask, and a document that is
  opened there is converted before the writer has answered. *Quit* in the first window then closes that window alone. Read in
  the code.
- **One thing in Snippets that can never be made a document**, as one with an image that the library has no more, has the
  program ask at every start, with *Quit* as the only other answer, and make anew every document made of Snippets that was
  deleted for good since. Read in the code.
- **One document that cannot be converted** has every later start read every document before the window shows anything, and
  the message says how many and not which. Read in the code.

## Document types

- **A document that neither says nor holds a type** is given the usual type when it is opened. If the usual type was one for a
  publication, it now gets the plain document. Whether a document of 0.3.3 can be in that state is not looked at.
- ***See them on the pages*** does not show the own type of a document that has a type for a publication, and marks the first
  of the list. It did so before those types were taken out of what is offered.
- **No test that stands** holds *Default document type* in the settings to what is offered while those types are not.
- **A numbering of the type that is unticked in *Save as type*** is gone from the document, with its numbers: one of an
  element's own that is unticked stays the element's, and one of the type is left out of the new type and made nobody's
  (`saveOwnType`). A test holds this for one that was turned off, and none for one that was on. Read in the code.

- **The window *Choose …?* says of every box that was drawn on one page that it does nothing in the new type**, where it stays on
  its page as it was (`idleUnder` in `src/lib/document/idle.ts` asks whether a design has the box, and no design has one that was
  drawn). Seen in the running program 2026-12-30.

## The scripts, and comments

- **`e2e/languages.mjs` fails until the translations are made:** it looks for English in the Bokmål window, and finds what
  was written in English alone since 2026-12-26. It could count a phrase as left over only where Bokmål has that message.
- **`e2e/cut.mjs` compares pixels**, and fails where four scripts run side by side. Alone it passes.
- **Two comments are out of date:** the head of `src-tauri/src/phone.rs` says that the phone takes nothing of its home, and
  `src/lib/phone/starting.ts` that the places begin at the snippets, where the first is now the Inbox.
- **The head of `src/lib/document/window/checklist.ts`** names a remark that is no longer made, of a second element of a kind
  that a document has one of.
- **Pointers to plans that are history** still stand outside the comments of the code: in `Cargo.toml`,
  `scripts/try-screen/Cargo.toml`, the Android part under `src-phone/gen/android/`, `packaging/windows/shortcuts.nsh` and its
  `.wxs`, `.github/workflows/try-screen.yml`, the name of a test in `src/lib/document/own-types.test.ts`, and the heads of
  `scripts/templates/make_leaflet.py` and `make_poster.py`.

## Asked of the owner, and not answered

- **Whether `CLAUDE-all.md` may go**, once the other computer has the five rules of it in its own instructions.
- **The page with nothing but notes**, which was explained and not decided.
- **What the folder `~/.local/share/org.glaukopis.Glaukopis` is.** Nobody looks into it without the owner's word.
- **Help is turned off**, and its script asks for a chapter that is gone.
- **The plugin for Firefox** is to be given out anew when the owner says so.
