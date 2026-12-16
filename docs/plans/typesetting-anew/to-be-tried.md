# To be tried

Written 2026-12-13, when the twelve steps were done, again the same day with everything about one thing, on 2026-12-14 with
what is printed, and on 2026-12-16 for the package made as the change-over was begun. For the owner: what there is to try, how to
try it without touching one's own documents, and what is known not to work or not to be there yet.

## How

The package is `packaging/arch/glaukopis-0.3.3-8-x86_64.pkg.tar.zst`, made of the branch `typesetting` on 2026-12-16, when
steps 13 to 27f were done. Everything below is in it.

**Beside the Glaukopis you work in, on a copy of your documents.** Close Glaukopis first, so that the copy
is whole:

```
mkdir -p ~/glaukopis-try
bsdtar -xf ~/koding/glaukopis/packaging/arch/glaukopis-0.3.3-8-x86_64.pkg.tar.zst -C ~/glaukopis-try
rsync -a --exclude=/sync ~/.local/share/glaukopis/ ~/glaukopis-try/data/
GLAUKOPIS_DATA_DIR=~/glaukopis-try/data ~/glaukopis-try/usr/bin/glaukopis
```

Nothing is installed, and the last line alone starts it again. The copy is not synchronized with your
other computers, as what is needed for that is left out. **Do not open a document there that you share
with others**: that would go to them.

**In place of the one you have**, with `sudo pacman -U` and the file. Then copy
`~/.local/share/glaukopis` somewhere first: looks and document types of your own are let go of as a
document is opened, and what was written on a sheet of rich text becomes ordinary text. An earlier Glaukopis
does not bring them back.

**What the next package does better with documents of an earlier version** (made after this one, in step 28): a
document whose type is one of your own gets the type that comes with Glaukopis that yours was based on, and keeps
the reference style your type gave it; one whose type comes with Glaukopis keeps its reference style too, and gets
the pages of that type as they are now. At its first start it asks before it converts, and keeps each document as it
was among its earlier versions. Still lost then: your own types themselves (their names, what they require, the
parts they suggest), your changes to the plain document, as a reference style you had made the usual one, and the
look of everything, as the plan says. A computer that never had your own types gives documents that name them the
plain document.

## What to try

From 11 on, all is new since the package of 2026-12-13.

1. Open a real document, and choose **Novel**, **Textbook** or **Journal article** in *Document properties* ›
   *Document type*. If it has that type already, its pages are those of the type at once.
2. **Ctrl+T**, or the third of the three buttons at the left of the bar, shows the pages.
3. Click something, and again to go further in. Ask for more and less; drag a margin; change where it holds;
   let go; undo.
4. A novel or a textbook in parts: say which elements are by **Part** in their menu.
5. **In a window of its own**, in the bar over the pages. Write in the one and see it in the other; double-click a
   word on the pages.
6. **The three dots** in the bar, at a paragraph. Open a group, change something, let it go by the arrow at its name.
7. Write in **Find a setting**: *widow*, *leading*, *bleed*, or a word of your own for something you look for. What it does
   not find that it should is worth knowing.
8. Click a note, and have all notes stand in the margin; a heading, and have its text begin on the same line; an image,
   and print it in grey; a word, and say where it may be divided.
9. Click in a table, go out to the cell by the path, and choose between *Only here*, *The row* and *The column*.
10. Click beside the pages with the panel open: it is then of the whole document. Change a colour there, and see
    all that has it follow.

11. **Export…** a document as PDF (**Ctrl+E**), after something was adjusted on its pages, and lay it beside **Pages**: they are to be the
    same, page for page. Open it in the reader you use, and see its bookmarks: the elements of the document, by number and name.
12. **Print…** (**Ctrl+P**) some pages of it on your printer.
13. **Export…** the same document as Word or OpenDocument, and open it in the word processor you use. The fonts, the sizes, the
    line spacing, the margins and the numbers are to be those of the pages, in one column. Change *Heading 1* or *Body Text* there, and see all that
    has it follow. And choose the type **Manuscript** for something that is to be sent in.
14. Choose a **font** in the bar at a paragraph. Those of Glaukopis stand first: try Literata and Inter, and Courier Prime. Then choose one of your
    own computer, and see its files under **Fonts** in the files of the library. Open the document on your other computer, where the font is not
    installed: its pages are to be the same.

15. In a table on the pages, make a **column** wider and give a cell a ground of its own. Then put in a column before it in the text, move
    nothing back, and see that the same column is the wide one; take a row out, and undo it.

16. **Add** a **Box** at the end of the bar of the pages, and draw it on a page beside the text. Press **Contains** in its bar and
    choose an element of the document, or drag one from the list at the left onto the box: it moves out of the text into the box, and the list says
    on which page it stands. Turn **Heading** off, choose a **text style**, drag the box larger and elsewhere, and bring the text nearer to it.
    Then make a **poster**: a document of a few short elements, each given to a box of its own on one page.
17. Take a **picture** in the text and drag it to the foot of its page; write something before it, and see it go along. Draw a
    **Line** and a **Shape**, and **Add** a picture from a file.
18. Give the same element to a second box on a later page, and take one of them: both are numbered, and **Box 1 of 2** lets you
    say another order. Choose **All boxes of** the element where something is to hold, and give them a ground.

19. Choose **All pages** in the menu of the size (or **Ctrl+Shift+A**). In the menu of a page, **Add a page before it**:
    the page is empty and the text goes on after it. Draw boxes on it and give them elements, then **Copy its boxes to a new page** and give
    those boxes others. Drag a page to another place, and take one away. Make a magazine of two pages that face each other, three texts
    beginning on them and going on on a later page.
20. Take a page by **Page** in the path, and press its **Design**: point at the small pages, and choose one for this page or for
    every page like it. On a page laid by hand, give its design a name with **Make the design**, and choose it for another page: its boxes wait
    as dashed frames for what they contain.
21. Make a box too small for what it contains: press the triangle at it, and try each way of mending it. Place a picture so
    that something on its page no longer fits. Adjust some lines on a page, take the page, and press its three dots: what was adjusted there
    is listed first.
22. Give two elements each a box, on two pages that face each other, as a text and its translation. Take a word in one,
    press **Tie**, and press the word that belongs with it in the other: the two words now stand on those two pages, and the text that ran
    ahead ends early and waits. Take the tie by its mark, and say that the words are to stand on the same page. Take a box of one of them and
    press **In step with**: choose the other, and one of the three ways, after reading what each found. Take a line and say **The page ends
    here**.

23. In *Document properties* › *Document type*, press **See them on the pages**: every type is a page of your own text.
    Take one, try its choices at the right, and press **Use this**.
24. Choose **Manuscript**, change its pages as a journal asks, and press **Save as a type of your own…**. Give another
    document that type. In the type's menu (the three dots at it), **Save as a file…**, and on your other computer **Take in a type…** under
    the list; or just see it there, since your own types follow you.
25. Give a box in a **Textbook** document a text, and choose its style under **Of the type**, as *Standfirst*.
26. Choose for a document of your own, on the pages, **Non-fiction**, **Academic book**, **Poems**, **Play**,
    **Screenplay**, **Paper**, **Thesis**, **Report** and **Letter**, and look at each. A book's pages before the text are numbered i, ii,
    iii: try **Pages before the text** beside *Page numbers* in the three dots of the document. For a letter, fill in your name, address
    under *Affiliation*, e-mail and date in *Document properties*, and make an element whose part is **Recipient**.
27. Choose **Presentation**, **Poster**, **Leaflet**, **Book cover**, **Picture book** and **Magazine** for a document of
    your own and look at each. Give a presentation too much text on one page: it is made smaller there. Mark elements of a poster **When**,
    **Where** and **Details** with **Part**, and of a leaflet **Front**, **Back** and **Flap**. Make a book cover, mark an element **Blurb**,
    and change the pages of the book under **Spine**, in everything about the document: the spine grows, and the cover with it.
28. Take a page, and under **Folds** give it three panels; put a box in the second. Make one panel the spine. Lay a picture
    across two pages that face each other.
29. In everything about a heading or a box, give a colour **Special ink**: a name such as *PANTONE 185 C*, with the colour it
    looks like and an **Amount**. Give a ground a shading from that ink to white. Under **Where it meets other colours**, choose **Printed
    over** and **Cut out**. The pages show each as it looks; a file for a press prints it with that ink.
30. Export a document as PDF, and choose **A printing press**: choose the press, or press **Add a profile…** and give it a
    profile that a printer has sent, which the document then carries. Look at what it says the document lacks, and press a line to be taken
    to the place. Give a page of a poster or a leaflet **Printed past the edge** on the pages, and export it again with **Marks for cutting**
    and **Marks for folding**: open the file and look at the marks and at what goes past the edge. Choose **An archive** too.
31. Print a document of small pages, as a **Novel** or **Poems**, from **More** › **Print as a booklet…** on your own
    printer, on both sides turned on the short edge (or, where the printer prints on one side, the fronts, then the pile turned over and
    **Print the backs…**). Fold the sheets together and staple them through the fold: the pages should follow each other. Try **Move the
    inner pages towards the fold** on a thicker booklet that you cut after stapling. A document of A4 pages is made smaller to fit. Export
    one as a PDF, choosing **A booklet**.

32. Copy some text with a list in it, a citation and a note, and paste it into a plain text editor and into a word
    processor: the first should have the words as you see them, with bullets and numbers and no signs, the second the lists as lists.
    Paste it into another text in Glaukopis too: it should be as it was. Then drag over words on the pages, across the end of a page,
    and copy them with **Ctrl+C**: a word divided at the end of a line or a page should come whole. **Escape** lets go.

33. Make a box too small for its text: nothing stands past its foot, and the sign at it says how many lines are left over and
    not printed. Draw a box beside the text in the middle of a page, then write a long paragraph on the page before: the box goes with the
    page that has most of the text it was drawn beside. Lay a page by hand with nothing but a title on it: the title is printed.

34. Put a few images into a text: none has *Figure* before its caption. In the panel of one choose **Figure**, and of
    another **New label…** and write *Map*: each is counted by itself, and words that point to them say so. Give a table **Table** in the
    menu of a cell. On the pages take an image, choose a label and let it hold for **All images**; then take one and give it **No label**
    there alone. Export to Word and open the list of figures. Put three images beside each other and make the middle one wider in its
    panel, and on the pages: the others give way.
35. In an **Academic book**, write who wrote one chapter in that chapter's own *Document properties*: the names stand
    under its name, and the other chapters have none, though they show the book's in grey. Take the names on the pages and, in the three
    dots, say **Authors** over the name or nowhere. Export it for Word too. Try the same with an article of a **Magazine**.
36. Make a book of songs, some with titles and some without, and two contents in it. Take an entry of the second and,
    in the three dots, let it hold in that contents alone: **Lists** *First words*, **Order** *Alphabetical*. The first lists the
    titles still. In Norwegian, æ, ø and å come last. Try **Only** with a division too, and export it for Word and Writer.
37. Write a **Screenplay** with a long speech: where it goes on over a page, *(MORE)* stands under it and the name with
    *(CONT'D)* over what goes on (in Norwegian *(MER)* and *(FORTS.)*: say whether those are the words you would use). A sentence is
    not parted, and a transition does not begin a page.

38. Take a paragraph on the pages and drag its left or right margin, or say it among everything about the element:
    no new page is begun, and the text of that element alone is narrower or wider, from where it begins to where it ends, with its
    notes and images. Do it in an element that goes on over the spine, and look at the inner margin on both pages.
39. Find the last page of a chapter with one or two lines on it, and look at the page before: it is set a little
    closer, or a little wider so that more lines come over. Say *Least lines on a last page* under *Keep together* for the text (1 lets a
    line stand alone). Where it could not be done, there is a sign beside the lines.
40. In a formula too wide for its line, put the cursor between two of its parts and press **May break here** (the button with the broken
    line) in its panel; then make the column narrow. Try it inside a fraction too: the panel should say no.
41. Put a long word, an address or a long number into a narrow cell of a table, and into a narrow box: it should be
    divided as its language divides, or broken at the side, and never stand past it.
42. Make a column of a table wide and a cell coloured on the pages, then drag the table elsewhere in the text, cut it
    and paste it into another document, and undo: what you said of it goes with it each time. Do the same with an image whose width you
    said on the pages. A copy that you paste while the first is still there has nothing said of it.
43. Export a document for a press by a profile a printer sent you, and look at the profile among the files of the
    library: it says which documents use it. Copy the document into another project with its settings: that one carries it too.
44. Open a long book in Pages and look at what Glaukopis takes in memory: some 410 MB for a book of five hundred
    pages, where it was 520.

What is worth most to know: whether what you look for is where you look for it, whether the names are the words you would use,
and whether anything in the panel is in the way.

## What is not there yet

By the plan, for the stages after this, as they were put on 2026-12-13 (`plan.md`, *What remains*):

- The news article and the blog post have plain pages. Those of the journals and the publishers are as the manuscript, on A4. (those of
  the journals and the publishers wait)
- A file for a press or for an archive has not been checked by a printer or with Acrobat. That is no part of the plan.

## What is known not to be right

What you said of this list on 2026-12-15 is in the plan (`steps.md`, 27a to 27f), and what you found to be as it should is taken out.

Found in step 28 (2026-12-16), by every script run against this package:

- *Change a kind of your own…* still offers a font, colour, size, spacing, keeping with what follows and a new page. They change
  only how the kind is shown where you write: on the pages and in the files it is set as the kind it is based on, until you
  adjust it on the pages with **Everywhere like this**.
- The pages in a window of their own, when the first window opens another document, begin at the page where the first
  document was read, and then stop following. Being mended for the next package.
- A reference that was added a moment before was not selected when the library was opened at it. Mended for the next package.

- A heading is rarely left alone at the foot of a page: the pages end a little early before one instead. So the warning that something no
  longer fits is said mostly of a heading that begins its page, where moving it changes nothing.
- Pointing at a design makes all the pages again out of sight, once for each design: in a long book that takes a while the first time.

- A box that contains nothing and has no ground is not seen once it is let go, but for the room the text leaves.
- A picture that is placed is numbered, *Figure 1.*, also where nothing is said of it, as the document numbers its figures.
- Text in a box touches its sides, unless room within it is said among everything about the box.
- Letters that the font you chose does not have are set in another, which is said; where that is a font of your computer, the document does
  not carry it until you choose it for those words.
- A document does not carry a font whose maker has said in it that it may not be handed on, nor one larger than 50 MB. Both are said.
- Figures and tables cannot be gathered at the end of a manuscript.
- What was adjusted at one place, or in one element only, is on the pages and in the PDF, and not in Word and the other files.
- An SVG image in a LaTeX file needs Inkscape where that is set, as before.
- A chapter may end with fewer lines on a page of their own than you said, where nothing on the page before can give a line or take
  one; the sign beside them says so. A page with nothing but notes is not mended. A paragraph of more than 24 lines is not asked to give
  or take one, and with three lines (where nothing is said) the pages of a long book take some time more to make than with one.
- The top and foot margins said in one element hold only on the pages that begin in it, not on one where it begins lower down.
- Things set beside each other, as a table beside a picture, are never divided between pages: where they are higher than a page,
  as where long words in narrow cells take many lines, they stand past it.
- A table turned a quarter on a page of its own, whose head and first row are higher than the page is wide, as where a long word in a
  very narrow cell is broken into a line for each letter, stands past the page, as an upright one stands past the foot.
- Where the pages are kept, what was written is not told, only what was given; a page that begins in a contents or anything else
  the program makes is not held.
- What is asked of the width of one image among several beside each other does nothing.
- A caption that begins at the edge of a picture printed past the edge of the page begins past where it is cut, in the magazine's
  picture page, and is not said among what a document lacks for a press, which says nothing of letters.
- A file for a press has no links in it, as its standard asks.
- What lies across a spread can be taken on the page it was placed on, and not on the other.
- In a Writer file the contents gives the numbers of the pages before the text as 5, 10 where the pages say v, x.
- With a throw of the wheel through many pages at once a page may be white for a moment.
- A tie holds only where both texts have a box on the pages seen together: on a first page that faces none, with a box for one
  text alone, it is let be.
- That the window of the pages comes to the front when it is asked for, and where it stands on the screen, has not
  been tried: the scripts have no desktop. Nor has anything been tried on Windows or macOS.
- A full stop after an abbreviation, as in *Mr. Tully*, is taken for the end of a sentence where a speech may be parted.
