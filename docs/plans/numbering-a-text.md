# Numbering a text

A plan, written 2026-12-27 from what the owner said. **It is built, on their word of the same day**, on the branch `modular`, and
waits for them to try it. How it is now is said by the `README.md` of each part and by the guide, and where they differ from this
file, they hold.

**One part is made anew** (the owner, 2026-12-29): *Started and stopped by hand*, below, in the place of passages that were found
by the kinds of paragraphs. It is built, on their word of the same day, and waits for them to try it.

It was made from the beginning, without regard to how lines are numbered in the program today, and takes the place of that. Afterwards the two
were compared, and what was to be kept of the old is in here.

An element can have numbers along its text. Three things hold for all of it:

- **The program does not foresee what will be numbered.** No setting is named for a kind of text or made for one. Each
  setting is the same for every numbering, and they can be put together in any way.
- **What is simple stays simple.** One adds a numbering, chooses what is numbered, and it is there. Everything else has a value
  that works, and lies under *More*. What has nothing to say is not there: *Belongs to* where no element is over this one, *At each “…”*
  where there is no other numbering.
- **Everything the program numbers can be changed**, at the number itself.

## A numbering

- **An element has as many numberings as one wants.** They stand as a list, *Numbering*, among the settings of the
  element. One is added, taken away and changed without any effect on the others. Two may number the same thing, such as
  two of lines that count differently and look different.
- **A numbering holds for the element and all that is under it** in the tree, and the count goes on from one element to
  the next. In an element under it, it can be turned off for that element and what is under that.
- **It can be on for some of the text alone:** it is started and stopped at any paragraph. See *Started and stopped by hand*.
- **A document type can have numberings**, as an element can. They hold for the whole document, are seen in the list of its topmost
  element as those of the document type, and are changed or turned off there as other things of the type are. *Mind*, *PLOS ONE* and
  *Nature* have one, which numbers the lines on the page as they do today.

What is seen at once:

| Setting | What can be chosen | At first |
| --- | --- | --- |
| *Number* | *Passages*, *Paragraphs*, *Lines*, *Lines on the page*, *Places* | *Lines* |
| *Show every* | Any number | 5 for both kinds of lines, 1 for the others |
| *Position* | *Left margin*, *Right margin*, *Inner margin*, *Outer margin*, *In the text*, *Above* | *Left margin*; for *Places*, *In the text* |

Under *More*:

| Setting | What can be chosen | At first |
| --- | --- | --- |
| *Name* | Any | What it numbers |
| *Belongs to* | The element, or one of those over it | The element |
| *Kinds of paragraph* | Which kinds are counted, each ticked or not | All but headings, captions, notes and what is in tables |
| *Count empty lines* | Ticked or not | Not ticked |
| *Form* | 1, a, A, i, I, and any other that numbers elsewhere in the program can have | 1 |
| *Text* | What is printed, with `%n` where the number stands: `[%n]`, `Stanza %n`, `%n.` | `%n` |
| *In cross-references* | The same, for a cross-reference to the number | `%n` |
| *Begin with* | Any number | 1 |
| *Step* | How much each number is raised by | 1 |
| *Begin again* | *Never*, *On each page*, *In each element*, *At each start*, *At each “…”* | *Never*; *At each start* in one that is started in the text |
| *First number* | *As the others*, *Always shown*, *Never shown* | *As the others* |
| *Distance* | The space between the number and the text, *From the column* or *From the paragraph*, which differ where a paragraph is set in | Enough to be clear of the text, *From the column* |
| *Format* | Font, size, colour, raised and the rest, as for other characters | As the text, a little smaller |

What each choice of *Number* numbers:

- **Passages:** each stretch from where the numbering is started to where it is stopped, as a whole, at its first line, however many
  paragraphs it has. See *Started and stopped by hand*. *Begin again* has no *At each start* here.
- **Paragraphs:** each paragraph, at its first line.
- **Lines:** each line as the writer has broken it. It ends at a line break or where the paragraph ends. One that is too
  long for the page and goes on below is still one line, and has its number where it begins.
- **Lines on the page:** each line as it falls on the finished page. These numbers move when the text or the page changes.
- **Places:** the places in the text where the writer puts a number, also in the middle of a line.

Headers and footers cannot be counted, as they come again on each page.

**Two texts side by side** are counted each by itself, and the text around them by itself. The count of a side goes on from the
same side of the two before it. A numbering can be stopped, or started, for one side.

## Numberings that belong together

Where an element has more than one numbering, one can lean on another. This is offered only then.

- ***Begin again: At each “…”*** has the names of the other numberings. The count begins again at each number of the one chosen.
- ***Text* and *In cross-references*** can hold the number of another numbering as well: `%{Chapter}:%n`. A button beside the
  field puts it in by its name, so that nobody has to know the signs, and it follows when the numbering is given another name.
- Where two have a number at the same place, they stand in the order of the list, and one that begins again at the other
  counts from after it.

## Started and stopped by hand

**Built 2026-12-29**, and waits for the owner to try it. It is in the place of numbered passages, which were found by the kinds of
paragraphs: the paragraphs of one kind that stood together. The owner (2026-12-29): a passage can be of any text, the ordinary kind
too, and nothing ends one but the writer; and since only numbering needs passages, a numbering is started at any place and stopped
at any place.

- **A numbering is on from where it is started to where it is stopped.** A stretch is the text from a start to the next stop,
  or to the end of the element that the numbering belongs to. No rule finds a stretch by the kinds of its paragraphs.
- **Added in the list of an element**, a numbering is started at the top of that element, as now.
- **Numbering**, in the right-click menu of the text, has the numberings of the element and of those over it, each ticked
  where it is on. With paragraphs selected, choosing one turns it on, or off, for exactly those. With the cursor alone, it
  turns it on, or off, from that paragraph on.
- **New…**, in the same place, adds a numbering that is started so: for the paragraphs selected, or from the paragraph the
  cursor is in.
- ***Holds* is no setting any more.** A numbering is on from each start to the next stop.
- ***Begin again*** has *Never*, *On each page*, *In each element* and *At each start*, which is in the place of *In each
  passage*. A numbering made with *New…* has *At each start*, and one added in a list *Never*.
- **Begin again here**, in the menu of a number, is ticked at each start where *Begin again* is *At each start*, and wherever
  else the count begins again. Unticked at a start, the count goes on from the stretch before, with or without text that is
  not numbered between them. At any other line it can be ticked, and the count begins again there.
- **Which paragraphs of a stretch are counted**, *Kinds of paragraph* says, and *Tables* of what stands in a table. Those that
  are not counted are passed over, and end nothing.
- **The stretches themselves have numbers** with *Passages* under *Number*, such as `Listing %n`: each stretch of such a
  numbering, from a start to a stop, is one, numbered at its first line. Lines in them can begin again at each “Listing”, and
  be called *Listing 3, line 12* in cross-references. With *Part of the one before* at a start, a stretch is counted as the same
  one as that before it.
- **What is written within a stretch is numbered**, and what is written after its stop is not. A start and a stop belong to
  their paragraphs, and go with them when they are moved, copied or cut. A paragraph that is moved into a stretch is numbered
  with it, and one that is moved out is not.
- **A start and a stop are seen in the text** while formatting marks are shown, in the margin at their lines, each with the
  name of its numbering, in the manner of the names of the kinds there.
- **Off for an element further down**, with all under it, is said in its *Properties…*, as now.

**What goes:** passages found by kinds, with the bracket that plain text got where a numbering was turned on for it alone;
*Begin a new passage here* and *Join with the passage before*; *Holds*; *In each passage*.

**A numbered list that begins again.** *Begin a new passage here* also had a numbered list begin again at 1, where two lists
follow each other. That stays, as a thing of the list: *Begin again here* in the right-click menu of the point.

**What is lost:** one numbering no longer numbers every stretch of one kind in a document from 1 with nothing marked. Each
stretch is started by hand, unless each is an element of its own, where *In each element* does it.

## Saved numberings

- **The numberings of an element can be saved as a set**, under a name the writer gives it, with all their settings and how they
  lean on each other. What was changed at single lines is not part of it.
- **A saved set is added** from the same place as a new numbering, to any element in any project. What it adds is the element's own
  from then on: a change there does not change the set, nor the other way.
- A set can be given another name, replaced and deleted. The program comes with none.

## Changing the numbers

This is the same for every numbering, whatever it numbers, and is done at the number itself, in the text and on the pages.

- **A number is pressed, and another is typed.** The count goes on from there.
- **A line that shows no number** shows it in grey when one points at the margin beside it, and that one is pressed in the
  same way.
- **Anything can be typed**, and it is printed as it was typed, inside what *Text* says:

| Typed | What comes next |
| --- | --- |
| 312 | 313 |
| 45a | 46 |
| 1094a1 | 1094a2 |
| 0567 | 0568 |
| 4-6 | 7 |
| 10b-12 | 13 |
| -3 | -2, and then -1, 0 and 1 |
| Something without a number, such as \* | The count goes on as if this line was not there |

- **A number is dragged** to another line, paragraph or passage, and the count goes on from there. Moved down, what it passes has no
  number. Moved up, the numbers that it passes are skipped. So no number comes twice.
- **The menu of a number, or of a line,** has these, and each can be done for all that is selected at once:
  - *Part of the one before*: the line is counted together with the line before it, as one, and so with a paragraph or a passage. It is not
    there for *Lines on the page*. With a range typed at the first, several lines stand for the numbers 4-6 together.
  - *Numbered*: ticked. Unticked, it has no number and is not counted. A line of a kind that is not counted can be ticked.
  - *Shown*: whether this number is printed, whatever *Show every* says. A number that was typed is shown until this is
    unticked.
  - *Position*: for this number alone.
  - *Begin again here*: see *Started and stopped by hand*.
  - *As counted*: what was changed here is taken away.
  - *Settings…*: the settings of the numbering.
- **What was changed is seen** as a thin grey line under the number, shown and hidden with the ¶ signs, and never printed.
- **What was changed belongs to the line**, and goes with it when text is written before it, or the line is cut and
  pasted elsewhere. A copy of the line is counted as any other. In *Lines on the page* it belongs to the word that the line
  began with, and the number is that of the line where this word now falls. Where two fall in one line, the last holds.

## Places

The program cannot know where these numbers are to stand. What it does is make it quick to put them there, and count.

- **Insert › Number** puts the next number at the cursor, and has a key. Where the element has more than one numbering of
  *Places*, one chooses by the name.
- **Place numbers** is turned on for one numbering. While it is on, each press in the text puts the next number there, and what one
  then types takes its place if it was wrong. *Esc* ends it. So one goes through a text with an edition beside it.
- **The next number** is counted as above, but one that ends with a letter has the letter raised: 17b after 17a.
- **Numbers that are typed in the text already** are made into numbers. One is selected, with the signs around it that belong to
  it, and *Insert › Number* makes that one into a number. **Make numbers of all like this…** makes all of them:
  - The selected one says what is looked for: the same signs around a number, and the same formatting. If there is no number in
    what is selected, such as a stroke or a star, each one found gets the next number.
  - A list shows all that were found in the element, each with some words before and after, and which number it becomes. Those
    that do not follow in order are marked and are not ticked. The writer ticks and unticks, and chooses the numbering.
  - In a numbering of *Places* they become numbers where they stand. In another, the line or paragraph they stand in gets the
    number, as if it was typed there.
  - What was typed goes out of the text, and all of it is undone at once.
- A number at a place is changed, dragged and taken away as others are, and can also be deleted as a character is. A copy of
  text has the numbers that were put in it.

## On the page

- In a margin the number stands on the baseline of its line. Where the page has columns, the margin is the space beside the
  column.
- *In the text* it stands where it belongs in the line, takes the space it needs, and is never parted from the word after it at
  the end of a line. Before a large first letter (*Drop cap*) it stands as small as before any word: the letter that is
  made large is the first of the text, and never the number.
- *Above* it stands on a line of its own over the line, paragraph or passage it belongs to, on the same page as that. Where on the line, and the
  space under it, are among the *Format*. A number of *Places* cannot stand there where it is in the middle of a line, and stands
  over the line it is in.
- Several numbers at the same line in the same margin stand beside each other: those of one numbering in the order of the
  text, those of different ones by the *Distance* of each. Where no distance is said, the number of the later in the list stands outside
  that of the first, and never on it.
- In the text, outside the pages, *Passages*, *Paragraphs*, *Lines* and *Places* are seen and changed as on the pages. *Lines on the page*
  is seen on the pages alone, as it is not known elsewhere.

## Cross-references

- A cross-reference to a place in the text can give the number that the place has in a numbering, as well as its page.
  **Cross-reference…** offers this for each numbering that holds there, by its name.
- It is the number of the line, paragraph or passage that the words begin in, also where that number is not shown. In a numbering of
  *Places* it is the last number before the words, or at them. Where the number is a range, it is the whole range.
- What is printed is what *In cross-references* says. The words about it are the writer's.
- Where there is no such number, since the line is not numbered or the numbering is taken away, it is **?** in red in the text
  and **[?]** on the page, as for other things that are gone.

## Notes called by a number

A note at the foot that has no sign in the text is called by a number of the text, as in a critical apparatus. Today it is always
the number of the line on the page. The setting of the notes is to have the numberings by their names, and one is chosen. What is
printed is what *In cross-references* says of it, for the place that the note is called from. Where that has no number, the note has
its sign, as other notes have.

## Annotations beside a line

What can be said beside a line in the margin across from the numbers, such as a note of the metre, stays as it is. It is a
thing of its own and not a number, and any line can have one, numbered or not. **Annotation…** in the right-click menu of the text
opens it, since the window it stands in today goes away.

## What else uses the numbers

- **Two texts that are kept in step** where both have the same inline number are kept so by the numbers of *Places*. They are
  compared by what *In cross-references* says, so that verse 16 of one chapter is not taken for that of another.
- **Files and scans that are read.** Numbers found in the margin beside lines go into a numbering of *Places* in that margin, each at the
  beginning of its line. Where each page begins is marked, where one asks for it, in another of *Places*. The element that is made
  has these numberings.
- **Spelling, search and the count of words** pass over a number at a place, so that the words on both sides are found as one phrase. What
  is replaced keeps it.

## What it is tried with

These are not named in the program. They are made with the settings above alone, and if one of them cannot be, it is a setting
that is wrong, and not a new function that is lacking.

| What one wants | How it is made |
| --- | --- |
| Every fifth line in the margin | *Lines*, and nothing else |
| A line divided among speakers, counted as one | *Lines*, with *Part of the one before* for the second half |
| A translation where three lines stand for 4-6 | *Lines*, with 4-6 typed at the first and *Part of the one before* for the others |
| “Stanza 1”, with lines counted anew in each | *Paragraphs* with `Stanza %n`, *Above*; *Lines* that begin again at each of these |
| Paragraphs as [1], and those of another kind under them as (a) | Two of *Paragraphs*, each for its kind of paragraph; the second with the form a, `(%n)`, and beginning again at each of the first |
| Chapters and verses, the verse small and raised, referred to as 3:16 | Two of *Places*; the verse begins again at each chapter, its first number is never shown, and it is `%{Chapter}:%n` in cross-references |
| Pages of an old edition with sections a to e, the margin having 17, b, c, and referred to as 17b | Two of *Places*; the section has the form a, begins again at each page, its first number is never shown, and it is `%{Page}%n` in cross-references |
| Pages with columns, 1094a, and every fifth line of the old edition, referred to as 1094a5 | Two of *Places*; the line begins with 5, has the step 5, begins again at each page, and is `%{Page}%n` in cross-references |
| Poems here and there in the prose of a whole book, each from 1 | *Lines* at the topmost element, started for each poem, with *At each start*. Where each poem is an element of its own, *In each element*, for the kind the poems have, and nothing is started by hand |
| Code in many chapters, with every line and also the empty ones numbered | The same for each piece of code, with *Show every* 1 and *Count empty lines* |
| Code that goes on after a paragraph of text | As above, with *Begin again here* unticked at the first line after that paragraph |
| “Listing 3” over each piece of code, and “Listing 3, line 12” in a cross-reference | *Passages* named Listing, with `Listing %n`, *Above*, and *Lines* that begin again at each of these, with `Listing %{Listing}, line %n` in cross-references; both started for each piece of code |
| Poems of several stanzas, numbered as poems | *Passages*, started for each poem |
| Two of ten poems numbered, and the others not | One that is started for these two alone |
| An original and its translation side by side, the original alone numbered | *Lines*, stopped at the first paragraph of the other side |
| Two canonical systems at once | Two numberings of *Places*, one in each margin |

## Settled while it was built

The owner was away, and had said that what did not fit was to be made to fit.

- **What cannot be counted:** notes, as well as headers and footers. A line of a note is no line of the text, and nothing can be said of it
  by hand. What stands in tables is counted where *Tables* is ticked among the kinds, and the names of elements where *Headings* is. The
  number of a heading cannot be changed by hand.
- **Every kind is ticked from the start**, but the captions, and a draft note is never counted: no kind says of itself whether it is
  counted (`kinds-with-the-document.md`).
- **A draft note is nowhere**, and is of no stretch.
- **A stop stands after a paragraph only where none follows it** in what holds them, as at the end of a text or before a table, so that
  what comes after is as it was. Everywhere else it is the paragraph that follows that says it.
- **One of two texts side by side is a part of the text that it stands in.** It begins as the text stands where the two are, and what
  is started or stopped in it holds to the end of that side and no further.
- **A numbering made with *New…*** counts the kinds as they say themselves, whichever the selected paragraphs are of, and *Tables*
  where they stand in a table.
- **What only lines on the page count, and is no paragraph of the writer's,** has no start or stop of its own. A note at the end of the
  text is counted as its numbering stands at the end of the text that it is called in, and what the program makes of an element as it
  stands where the text of the element begins.
- **What only a box on the pages shows** is a text of its own. The numberings of the elements over it, and of the document type, do
  not reach it, so that no header is given numbers.
- **In the text, a number is small and raised from the start**, as the inline number was, and in a margin as large as the numbers of
  lines were. *Format* is laid over that.
- **Lines on the page stand in a margin alone.** In the text or above, they would change the lines that they count.
- **The document is given the numbering** that *Insert › Number* makes where there is none, so that the numbers go on in the next element.
- **Plain text is counted in a numbering of *Passages*** as any other kind is, and the ticks of a numbering stay as they are when
  another *Number* is chosen.
- **A number at a place has *Remove* in its menu**, and not *Numbered*, since it is there only as it was put.
- **The kinds always decide what is counted**, also where a numbering is started for some paragraphs: a speaker among them is
  counted only where *Speaker* is ticked. A single line of another kind is counted where *Numbered* is ticked at it. It has no number
  to point at before that, and has *Numbered* in the right-click menu of the text, under *This number*, wherever the numbering
  is on. Where lines that are counted are selected with it, those are what is meant.
- **In the right-click menu of the text** what is done with a number is called *This number*, as an element has a *Number* there already.
- **A numbering of a document type** is changed in the element that is typeset, and turned off anywhere under it.
- **The list *Numbering* is a section of its own** in Document properties. What is changed there holds at once, and *Cancel* does not take it back.
- **A numbering that prints or begins again at one that only the pages count** is told by the pages alone as well.
- **What the program makes itself**, as a contents or a bibliography, is counted by lines on the page as text is. The notes at the end of the
  text are, where *Notes at the end* is ticked among the kinds, as *Mind*, *PLOS ONE* and *Nature* have it. What stands in a box has no lines of
  the page but by a numbering of its own.
- **Where a scan or a PDF is read**, the element that is made has a numbering for the pages where each begins, and one for the lines that had a number
  in the margin.
- **Documents with the numbering of before are not opened**, and nothing is written in them.
- **What only the pages know is not shown where one writes:** lines on the page, and a count that begins again on each page.

## How it is built

1. **What there is today** has been compared with this plan, and nothing else of it is to be kept. The mark that holds the number of a
   line also holds other things, which are no part of this and stay as they are: *Begins where the line before ended*, how far a line
   is set in, its annotation, and the numbers that are given to the points of a numbered list.
2. **What a project holds:** the numberings of an element, what is changed at a line, the numbers at places, and their Org form. The
   saved sets lie outside the projects, with what else is kept for all of them.
3. **The counting:** one place that says which number each passage, paragraph, line and place has, for all numberings alike, with what is
   typed, ranges, and numberings that begin again at each other. It counts on only from where something was changed, and keeps
   the sum of each element, so that a large document stays quick. Its tests are the table above.
4. **The engine** (`crates/pages/`): the numbers printed, and lines counted as they fall. The numbering there is today goes out
   here, with its settings, words and tests. Nothing is converted.
5. **The window:** the list and the settings, the saved sets, the numbers in the text, and then pressing, typing, dragging and the menu, in the
   text and on the pages with the same code.
6. **Places:** the command and its key, *Place numbers*, and typed numbers made into numbers.
7. **Cross-references** to the numbers, and what else uses them: notes, texts in step, files and scans that are read.
8. **The guide**, the `README.md` of each part and the words, in English. The guide begins with the first row of the table above
   and nothing else, and has the rest after it. The scripts in `e2e/` for the numbering of today are replaced by one for this.

What other kinds of file than the PDF make of it waits with the rest of these (`the-rest-of-the-program.md`). Word, Writer, LaTeX
and web pages have the numbers of today, and are without numbers from step 4 until their turn comes.
