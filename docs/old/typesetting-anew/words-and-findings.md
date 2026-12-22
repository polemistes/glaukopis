# The typesetting of Glaukopis, made anew

Conversations of 2026-12-12 between the owner and the assistant, with the
results of the trial of the engine last. Written before anything was built; the
plan made of it is `plan.md`, and how far the building has come `progress.md`.
The sketches are in `sketches/`, named in `plan.md`.

## What the owner said

### First

> We will only be brainstorming and planning here. Do not touch files, don't even make any planning files or briefs. Perhaps if we come to something we want to use, I will ask you to record it. I think we have gotten the typesetting system wrong, and now I think I know what the problem is. First, what is sort of correct, is that the user can choose from document types and quite easily get a well typeset document based on standards. Now, this is one thing we want. Another thing we want is a full flexible typesetting system, able to do most of the things one need for professional publishing. We are not making InDesign, but we should aim at that kind of flexibility and functionality, but its design should start from how Glaukopis works. Please tell me what you think about this assessment, and how should we go about coming back on track. In some ways I am considering starting from scratch, since using only models for programming has one serious drawback: It is really difficult to make a model make a total reconsideration of how things should be built and take the consequences of it, and take out a lot of the things that have been made, and rebuilding something very different.

### Of the assessment, and of three questions

Asked which pages it should be able to make, whether one page can be adjusted
by hand, and whether Word and Writer can stop trying to look like the PDF:

> I think you are describing something that might work. If we have the set document types, that give most people ready made forms of documents that need no or little tweeking to work for most kinds of documents, but if someone needs advanced and flexible typesetting, that is offered on top (or underneath) the set standards, with a easy to use and flexible and powerful interface. 1. We should not limit what types of pages the user can make. It should be able to make anything that people may want to print or have as a pdf. It should support professional print standards, like CMYK (which is always mentioned when talking of this). 2. We should have powerful tools for designs and rules as well as the possibility to adjust single pages by hand. 3. Word and Writer can never look like anything remotely professional typesetting wise, and that was one of many motivations to make Glaukopis. So, yes, we should not want Word and Writer to look like the pdf. But we still want to be able to export our documents to these formats, and they should be layed out in a sensible way.

### Of three more

Asked whether a finished edition can be fixed, whether the PDF made by LaTeX
can go, and whether the nine pages to test against are the right ones:

> 1. I am not sure what you mean. Do mean that the text and all elements of the document is fixed, so we can set everything and it stays as we have set it? Or that we fix a page so it stays the same even if we write or delete text before it? In any case, what I think is that the fine and detailed work of typesetting will always have to be done when the text is finished or at least as good as finished. That said, Galukopis should aim for making it as trouble free as possible to add and delete things after the typeset is finished, so there is as little work as possible to set things right again. 2. Yes, we do not need the pdf made by LaTeX. 3. Perhaps a presentation? It is not normally counted as typesetting, but perhaps making typeset presentations should be a thing?

### And last

Asked whether Glaukopis is to show a presentation itself, and whether the
trial is to be run and the conversation written down:

> Write down our conversation, but make it so we can remove everything without a trace, also everything from the tests. No presentation mode. Just a pdf.

### Of the print standard

Told that CMYK for pictures and gradients, and the print standard, would have
to be made by Glaukopis:

> Are you sure there are no libraries we can use for the CMYK for pictures and gradients? And also for the PDF standard?

There are; see *Print* below.

### Of the interface

Asked how the writer says that an element is a translation or a margin note,
how dragging something is understood as a wish and not a fixed place, and how
much Glaukopis adjusts unasked:

> Interface questions: Could we do it like this: Different parts belong to an element, and the boxes on the page knows which element they belong to. Translations is a narrow case, which you have chosen because you know I work with classics. We are not making this for me specifically, so we are not tailoringi it for specific needs, but making it flexible so that such specific needs as I have, and whatever needs others have, can be accomomdated in f a streamlined, easy to use and intuitive way. For the dragging, I think it must be possible to place things fixed. Then a warning will be given if it is impossible or something else is made bad because of the placement. I would suspect that most pages will stay unfixed until the content is ready to be layed out on pages, and even then we should strive for a flow of content that needs little adjustment. Wishes and restraints should exist, such as keep this content together on the same page, or this text should not have this or that number of lines printed alone at the bottom or top of the page. I am sure there are many such settings we could have. Such settings should be easy to find, but should not clutter the interface when not needed. Some adjustments should be context dependent, such as deciding that the space between words gets to small in a line. Then one either adds a line break before the last word and asks the typesetting engine to set the text again with that line break, or perhaps better, we can mark the line as too tightly set, and the typesetting engine sets the text again. trying to make more air at that place. The engine should remember that this exact phrase was too tight in case later changes move them together in the same way again, but the context must be the same for it to apply. If the margins or the font size has changed, it does not make sense anymore. Users should normally not need to care or be involved in the decisions of what is remembered, but there should be a list available of the adjustments made manually to a page. About the CMYK etc., yes correct what gets changed by my responses and your investigations.

Then asked three things, each with a suggestion: whether a box knows what to
carry by the name of the part; whether a fixed picture keeps its place on the
page but goes with its element to another page; and whether Glaukopis may
change spacing very slightly by itself, so that a late change disturbs fewer
pages:

> 1. Yes by the part's name. 2. Yes. 3. Is not this what Typst does by default, which makes the typesetting look nice? What I said about adjusting spaces was just one example of what could be adjusted by the user. Anyting on the page should be adjustable. If the space between two words only is to small or big, you should be able to ask it to make it bigger or smaller, but also to fix it. But this goes for everything, from the margins, paddings between boxes on the pages, and all kinds of details. You understand I can only come up with examples, but I mean everything should be adjustable. And what I said earlier should be a working principle, that any adjustment is easily reachable, in a simple to use and intuitive way, but out of the way when not needed, so it does not clutter the interface.

Told what Typst does and does not do, and that Glaukopis could win a line back
nearby by itself, unseen; and asked whether sketches should be made:

> Yes, Glaukopis should try to make things not move if something has been fixed, but not compromising the look of the text. It should also not be used before something actually has been fixed. It would be strange to start adjusting spaces between words in order to not get a new page, when the document is new. The same goes for most documents until it is finished. I guess this should be a function the user turns on if something needs to be changes after beginning to adjust things in a text that she thought was finished. Do you agree? Other than that, make sketches.

The assistant agreed, and made the sketches. Asked whether the small bar is
simple enough and right for everything, and whether number 7, everything about
one thing, still feels like a form:

> 1. yes. 2. It looks good, I think. There are settings missing for paragraphs, though. For example justification, but probably a lot more too.

Justification was there, but called *Edges: Even on both sides*. So: **the words
people know**, *Alignment*, *Justification*, *Hyphenation*. Number 7 was drawn
anew, with 7a and 7b. Offered next: the same lists for all else
that can be clicked, the four sketches still missing, and then the plan:

> Yes, do both.

### Of chapters

When the pages were being brought into the window, and before anything was made of
the bar:

> I see a lot of references to chapters as one level for which an adjustment should pertain, like paragraph for example. This makes me worried that chapters are hard coded into the interface as a level that should exist in any type of publication. This is of course not the case. Most books, not all, have chapters, but other types of publications have other types of divisions, and perhaps they usually are analogue to chapter, but they are not chapters. Also, some publications will have more levels than book and chapter. Of cours, a document type that have chapters should be built around them, but other document types will be built around other types of divisions. If this is going to be a general typesetting tool, it is important that we are not hard coding things that only pertain to some types of documents.

The assistant found that the engine knows no chapter and goes by how deep an element
stands, or by the part it is; that the bar and the menus of the sketches did have the
chapter built in; and that depth alone does not say what a division is, as where an
introduction stands beside parts with chapters in them. It proposed the four things that
are now under *Divisions* in `steps.md`, and the owner had them written into the plan.

### Of numbers, and of another document type

On 2026-12-13, when adjusting was made. Asked whether what was changed of a whole design is to
go when another document type is chosen, and whether a chapter without a name is to print its
number alone:

> 1. The user should be told which parts of her work will go. 2.Chapter is just a type of elements, and any element should be numbered according to what the document type says, and it should be easy to change.

Both were built the same day: the question before another type is chosen says what goes; a
type says how each division is numbered, also those without a name; and the number is changed
in the bar at a heading.

## What the owner wants

- **Document types** that give most people a finished form needing little or
  no change.
- **Full, flexible typesetting** for those who need it, aiming at the
  flexibility and the functions of InDesign, its design starting from how
  Glaukopis works; powerful, and easy to use.
- **No limit on what pages can be made**: anything people may want to print
  or have as a PDF.
- **Professional print standards**, CMYK among them.
- **Powerful designs and rules, and single pages adjusted by hand.**
- **As little as possible to set right** when something is added or deleted
  after the typesetting is finished, though the fine work is done when the
  text is as good as finished.
- **Nothing tailored to one need**, the owner's own work with classics least of
  all: flexible, so that any such need can be met, and easy and intuitive.
- **No kind of division is built in.** A document type that has chapters is built
  around them, and others around theirs, of as many levels as they have.
- **Any element is numbered as the document type says**, whatever it is called and whether it
  has a name, and that is easy to change.
- **Told before it is lost**: where something chosen takes away what the writer has done, she is
  told which parts of it.
- **Everything on the page is adjustable**, from the margins and the room
  between boxes to the space between two words. Each can be *asked* to be bigger
  or smaller, and each can be *fixed*. What is named here and above are
  examples, never the list.
- **The working principle: any adjustment is easy to reach, simple and
  intuitive, and out of the way when it is not needed.**
- **Parts belong to an element, and a box on the page knows which element it
  belongs to.** In a design used for many elements, it knows what to carry by
  the name of the part.
- **Things can be placed fixed**, with a warning where that is impossible or
  makes something else bad. A thing placed fixed keeps its place on the page and
  goes with its element where that comes to another page.
- **A flow that needs little adjustment**: most pages stay unfixed until the
  content is ready.
- **Wishes and restraints**, such as content kept together on one page, or how
  many lines may stand alone at the head or foot of a page. Easy to find, and
  not in the way when not needed.
- **A line marked as too tight** is set again with more air. That these words
  were too tight is remembered, and holds only where the context is the same.
- **Keeping the pages as they are is turned on by the writer**, when a text
  thought to be finished must be changed. Never before, and never so that the
  text looks worse for it.
- **What is remembered is the engine's business**, not the writer's; but there
  is a list of the adjustments made by hand to a page.
- **Word and Writer do not try to look like the PDF**, and are still exported
  to, laid out in a sensible way.
- **The PDF made by LaTeX goes.**
- **Typeset presentations, as a PDF.** No presentation mode.

## What the assistant found

- **There is no page to design.** Look is a form of well over a hundred fixed
  settings beside a preview, and only what has a row can be changed. Margins
  are left and right, not inner and outer: the novel is A5 with 2.2 cm on
  both sides. No bleed, letter spacing, choice of ligatures or figure styles,
  or drop capitals, though Typst can do most of it.
- **Frames came later, as one more setting of the form.** They take the next
  thing of the tree in turn, as a slide does. A frame cannot be said to carry
  the main text, the notes or one picture, and text runs from frame to frame
  only as columns.
- **Every look was meant for Word, Writer, LaTeX, the web and the PDF
  alike**, which holds the typesetting down to about what Word can do.
- **The document types came first**: the form was made for the requirements of
  journals and publishers, and has been added to since.
- **The size of it**: the typesetting and the export are about 54,000 of
  420,000 lines. The tree, the editor, the library, the synchronization and
  the reading of scans do not have the fault.

Of the engine, Typst 0.15.1, read in its source:

- It has inner and outer margins, bleed with the trim box in the PDF, letter
  spacing, OpenType features, and CMYK and spot colours.
- **It cannot run text through frames of different widths or around a
  shape**: the regions it lays a text out in all have one width
  (`layout/regions.rs` says so). No baseline grid was found.
- **Pictures in colour and gradients become RGB** in the PDF, in the step of
  Typst that hands them to the library that writes the PDF; that library
  itself takes CMYK. There is no PDF/X, and no control of overprinting was
  found. See *Print* below.

## What the assistant proposed

The owner said of the first of this that it "might work", and has agreed with
the direction. Nothing here is confirmed point by point.

### One system

The document types are made of the advanced typesetting; it lies underneath
them and is no second system beside them.

1. **The content** as it is: the tree, and the kinds of paragraph and words.
2. **Text styles**, one for each kind, with full typographic control.
3. **Page designs**, drawn on the page itself: single pages or spreads, with
   margins, columns, frames, lines, colours and pictures. Headers and footers
   are ordinary frames.
4. **Boxes that know their element** (the owner's answer, in place of the
   *streams* first proposed): a box belongs to an element and carries something
   of it: its text, its notes, its pictures, or a part under it. The tree fills
   the boxes. The writer never cuts up or pours in text.
5. **Rules** for which design is used where: chapter openings, left and right
   pages, a part, an element.

### What the writer meets

- **Choosing a type** gives a finished design and the few choices that make
  sense for it.
- **Opening the design** makes the pages the place to work: margins dragged,
  frames drawn, text clicked to set its style.
- **Adjusting one page** is done in the same place with the same tools, saying
  whether it holds for the page or for the design: another design, a frame
  moved or resized, or something placed freely. What is placed by hand is
  fixed, and a warning is given where it cannot be or spoils something else.

### What a paragraph can be given

The assistant's list, for number 7. What is used most is open at the top; the
rest is in groups that are closed, each saying what it is set to; and the search
finds each by its own name and by the trade's (*widow*, *orphan*, *kerning*). It
is a beginning and not the limit, and the same is done for all else in
`what-can-be-adjusted.md`.

- **At the top**: font, size, line spacing, alignment, first-line indent, space
  before and after.
- **Letters**: weight, italic, width, colour; small capitals and capitals;
  figures (old-style or lining, of one width or not); ligatures; kerning; the
  other forms a font has; space between letters; raised or lowered.
- **Justification**: alignment, and that of the last line; word spacing and
  letter spacing, each least, best and most; the shortest last line; punctuation
  outside the edge.
- **Hyphenation**: on or off; the shortest word; letters before and after the
  hyphen; hyphens in a row; words with a capital letter; the last word of a page.
- **Indents**: first line, left, right, hanging.
- **Keep together**: least lines at the top and at the foot of a page; the whole
  paragraph on one page; on the same page as the next; begins on a new column,
  page or right page.
- **Drop cap**: how many lines and letters, its font and colour, the words after
  it in small capitals.
- **Ground and border**: colour, lines at any side, corners, the room inside.
- **Bullets and numbers**, **tabs**, **language**; also across all columns, and on
  the lines of the page's grid.

Typst has most of it. Not there, and for Glaukopis to do: letters before and
after the hyphen, hyphens in a row, tabs, the grid, the last word of a page.

### Changes after the typesetting is finished

1. **Anything can be asked or fixed** (the owner's). *Asked*: bigger, smaller,
   looser, tighter, kept together; the engine finds how. *Fixed*: this size or
   this place, which the engine works round, with a warning where it cannot. One
   way of adjusting for everything, not a setting made for each thing; a design
   that needs a list of what can be adjusted has gone wrong again. (First
   proposed: that a drag should be kept as a wish and not as a place. The
   owner's answer replaces that.)
2. **A change stops as early as it can**, as at the end of a chapter that
   begins on a new page; after that only page numbers change.
3. **What was asked is remembered with its context**: for a line, its words, the
   width, the font and its size. Where the same line would come out again, it is
   avoided again; where the context is another, it does nothing. The writer is
   not asked or told about it. What was fixed, as the assistant understands it,
   holds until it is let go; the owner has not said so in words.
4. **The pages are kept only when the writer has turned that on** (*taken up* in
   the trial): they are then held to as they were at that moment, as far as the
   text does not look worse. Otherwise they flow.
5. **A list for each page of the adjustments made by hand** (the owner's), and
   warnings where something fixed no longer fits. Proposed beside it and not
   answered: a list of the pages that came out otherwise.

### Print

First thought to be all for Glaukopis to make; the owner asked whether there
are no libraries, and there are.

- **Pictures and gradients in CMYK** are made with two libraries that
  Glaukopis has already: `moxcms` converts by the profile of the press, and
  `krilla`, which writes Typst's PDF, takes CMYK pictures and gradients. Tried;
  see *Smaller trials*. Only the step in Typst between them (`typst-pdf`)
  must be replaced or changed.
- **PDF/X** is not in `krilla`. It is asked for (LaurenzV/krilla, issue 407) and
  nobody has promised it. A changed copy in another open project
  (storytold/craft-libs, pull request 190, MIT or Apache) is said to have the
  profile of the press, the marks of PDF/X, overprinting and blending in CMYK.
  Its description was read, not its code.
- **Ghostscript** can make a finished PDF into PDF/X-4 in CMYK, but made black
  text of all four inks and gradients into coarse pictures. For comparing, not
  for use.
- **No mature free program that checks PDF/X** was found. A printer, or someone
  with Acrobat Pro, must check a file before it is promised.

### Word and Writer

One column in the order of the tree, with proper styles, real headings and
notes, a working table of contents, page numbers, and pictures near where they
belong. Fonts and sizes from the text styles; frames not imitated. Margins and
double spacing are followed exactly, since publishers and journals ask for
manuscripts in Word. A LaTeX file can still be exported, as plain as Word.

### A new start for the typesetting, not for the program

- The design is written without looking at Look, and the old decisions about
  typesetting are declared void.
- What is deleted is agreed beforehand: Look, the arrangements, the present
  format of document types, the PDF made by LaTeX.
- It is built apart, with no bridge to the old, and the old is removed in one
  go when the new can make the pages below.
- The citations, the writing of text for Typst and the drawing of pages in the
  window are used again only where they earn it.

## The pages to test against

No limit on what can be made, but a measure of whether the design is right:
the same few tools are to make them all, without special cases.

1. A novel, with a chapter opening
2. Two texts that keep pace on facing pages, with notes that name the lines. (A
   Greek edition was the example tried. The owner: a narrow case, not to be
   tailored to; it is here only as one use of boxes that belong to parts.)
3. A textbook with notes and pictures in a wide margin
4. A two-column article with figures across both columns
5. A magazine spread with text around a picture
6. A picture book with pictures to the edge of the page
7. A poster
8. A folded leaflet
9. A book cover with its spine
10. A presentation: each element a page, the text fitted to it

## The order proposed

1. **The trial of the engine**, below: made.
2. **The interface as sketches**, before any code: made, in `sketches/`. The
   owner has said yes to the bar, and that number 7 looks good but lacked much.
3. **The plan**, with what is deleted and what it costs: written, in `plan.md`,
   and not agreed to.

### The trial

Made on 2026-12-12, on the owner's word ("Do the trial."). Throwaway code in
`trial/`, about 600 lines, with Typst 0.15.1 unchanged. Three questions:

1. Can Glaukopis divide the text between frames itself, with Typst setting the
   paragraphs? **Yes.**
2. Is it fast enough to follow the writing in a book of several hundred pages?
   **Yes, and faster after a change than Typst alone.**
3. What happens when text is added in the middle of pages adjusted by hand?
   **Most changes stop after a few pages, and can be made to stop sooner; a
   long chapter is still the hard case.**

To run it again, in `trial/`: `./capped.sh cargo build --release`, then
`./capped.sh ./target/release/trial edition` (or `magazine`, `book`, `typst`).
The pages are in `trial/out/`.

**How it is done.** Typst is asked for a paragraph at a width and gives it back
line by line. Glaukopis puts the lines into the frames. Where the width
changes (the next frame, a picture, a drop capital), the rest of the paragraph
is set again from the word reached, at the new width.

**The Greek edition** (`out/edition.pdf`, 50 pages). Plato's Apology whole, the
Greek at the left, the translation at the right, from Perseus. The two are held
together by the 125 sections: the translation never runs more than 1.2 lines
past the Greek. The apparatus stands at the foot and names the lines by where
they came to stand on the page; the numbers of lines and sections are in the
margins. Set in 0.7 seconds. The readings of the apparatus are made up by a
rule, for the trial, and are no real readings.

**The magazine spread** (`out/magazine.pdf`). One text through five frames of
three widths, round a circle, past words drawn out, and round a drop capital,
with another text in a box. The picture goes 3 mm past the edge, and the edge
to cut at is marked in the PDF. Flat colours are CMYK in the file; **the colours
that shade into each other are not**, for which see *Smaller trials*.

**The long book** (`out/book.pdf`). The first volume of Gibbon: 250,000 words,
1,638 footnotes, about 500 pages, with no line alone at the head or foot of a
page, and notes going on to the next page where they must.

| | Our own | Typst alone |
| --- | --- | --- |
| The whole book, the first time | 1.3 s | 1.3 s |
| After a sentence is put in | 0.01 to 0.02 s, at worst 0.2 s | 0.2 to 1.4 s |

(16 processors, with other builds running beside it.)

**Changes to the finished book.** It was adjusted first: 42 pictures at the top
of the page that mentions them, 60 paragraphs set closer, 19 pages held a line
shorter. Then 200 changes of each kind, one at a time, at random places. How
many pages came out otherwise:

| | Half of the times at most | Nine of ten at most | The most |
| --- | --- | --- | --- |
| A word changed | 2 | 4 | 37 |
| A sentence put in | 8 | 29 | 75 |
| the same, taken up | 3 | 10 | 37 |
| A sentence taken out | 2 | 19 | 63 |
| the same, taken up | 2 | 10 | 36 |
| A paragraph of 80 words put in | 18 | 38 | 75 |
| the same, taken up | 12 | 30 | 38 |

*Taken up*: Glaukopis sets the next few paragraphs very slightly closer or
wider (at most 1.2 % of the size of the letters), so that the lines won or lost
bring the pages back to where they were. A sentence took one or two
paragraphs. No picture was lost: each stood at the top of the page that
mentions it, or now and then of the next. In about one of ten changes all pages
were made again from the start, and were the same as those made only from the
change on.

### Smaller trials

Made the same day, in `trial/small/`.

**CMYK** (`cmyk/`). A picture of 3000 by 2000 converted to the inks of a press
(FOGRA39) in 0.06 seconds, the colours on average 0.3 of 255 from those of
Little CMS and at most 10; then put in a PDF with a gradient in CMYK, with no
RGB left in it. `own.pdf` is the result, `magazine-x4.pdf` is Ghostscript's.

**A line that is too tight** (`tight/`). 58 paragraphs of Gibbon, set 300 pt
wide, each with a line whose spaces were clearly too small (the median 0.73 of
the normal space). Each paragraph was set again in the owner's two ways:

| | A break before the last word | The engine asked for more air |
| --- | --- | --- |
| The tightest space of the paragraph became wider | 40 of 58 | 58 of 58 |
| What it became, the median (it was 0.73) | 0.80 | 0.88 |
| A line with too wide spaces came instead | 13 of 58 | 13 of 58 |

So the second way, which the owner thought perhaps better, is. Typst has what
it takes (`justification-limits`). In about one of five a line too wide came in
exchange, and the engine should see that and try otherwise or say so. The
lines before the marked one may change too, as a paragraph is set as a whole.

**The space between two words** (`gap/`). One space in a line fixed at 9 pt: it
stayed 9 pt, and the other spaces of the line took up the difference. The lines
can break otherwise for it, as when any word is changed.

**What Typst does by itself, and what it does not.** It chooses the breaks of a
paragraph so that the spaces are as even as they can be, between two thirds and
one and a half of the normal; the letters are not spaced unless that is asked
for. It looks at one paragraph at a time. It never sets a paragraph a line
shorter or longer for the sake of the pages, which is what *taken up* above is.

### What the trials did not answer

- Tables, formulas and lists divided between pages, and references to pages
  ("see page 47").
- PDFs that can be read aloud: the marks for it were turned off, and would be
  Glaukopis's own to make.
- Whether a paragraph set closer by hand is still of use after a change, and
  what stands at an exact place.
- Facing pages brought to the same height. In the trial they can end a line
  apart.
- A note can go on to the next page with one line alone.
- The way the lines are got from Typst is not one Typst promises to keep. Each
  new version of Typst must be tried, or a small part of it kept as our own.
