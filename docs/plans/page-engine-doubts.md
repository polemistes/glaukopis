# Doubts about the pages

For the owner: what is not done, not right or not certain about the pages, so that
you can say of each what is to become of it. Nothing here is mended before that.

Most of it was said here and there in the notes of how the pages were made, and was
collected on 2026-12-22, when those were put away (`docs/old/typesetting-anew/`).
What the notes said and is done since is left out. The rest was held against the
code by reading it, and a few things were tried. Where nothing is said, it is still
so. **Not tried** means that only the running program can tell.

The numbers are only for speaking of them. *Where* is for whoever mends it: files
without a folder are in `crates/pages/src/`, in the folder of their part (`read/`, `set/` or
`tell/`), and those of the window in `src/lib/pages/`.

## What I would look at first

1. **A formula wider than its box runs out over the margin and off the page, and nothing tells**, where *Make smaller to
   fit* is off. Tried: one of 712 points in a box of 200. (A picture and a table give way by themselves.) Two remarks in
   the code say that what is past the box is not printed, but only what is past its *foot* is taken away.
   Where: `cut` in `filling.rs`; the remarks are in `formula_in` in `flow.rs`, and in `figure.rs`.
2. **Words in a box that lies across the spine are printed on one of the two pages only.** On the page that faces it
   the part that reaches over is not there: a page with only words reaching over is taken for one with nothing on it. A
   picture across the spine comes right. Tried: it is so. Where: `facing` in `running.rs`, and `drawn` in `drawing.rs`,
   which asks `Page::shows_no_words` of a page that has only the boxes that reach over.
3. **Keeping the pages does nothing in a document where two texts are tied to each other**, nor on a page that is made
   shorter to end at the height of the one that faces it. The writer is not told.
   Where: `Maker::kept` in `keeping.rs`.
4. **What was adjusted on the pages within a text is lost** when elements are joined, with *Delete, keep the text*, and
   when an element is made of a part of a text. Where: `src/lib/project/model/changing/texts.ts`.
5. **When another type is chosen, most of what goes is told as *other things***: levels, other parts, page numbers,
   labels and the spine. A word is still there for the divisions, which are gone.
   Where: `told` in the window's `changes-told.ts`.
6. **The folder that a font or a printing press's profile was fetched from is written in the library's record**, and is
   synchronized to your other computers. It has the name of your user in it. (Of the library and not of the pages, but
   it is personal.) Where: `take_in_one` in `crates/core/src/library/fonts.rs`, `library/profiles.rs`, and
   `names_of_record` in `sync/library.rs`.
7. **No printer, and nobody with Acrobat, has looked at a file for a press or an archive.** Until then it is not to be
   promised that they are of the standards. Where: `pdf/standard.rs`.

## Lines and paragraphs

8. **A paragraph set in one step under a numbered point does not stand under the words of the point**: the step is 14
   points and the point's own indent 18. Where: `indentStep` and the style `numbered` in `plain.json`.
9. **A numbered list right within a list with dots begins with *a.* and not *1.***, since both lists are counted as
   steps. Where: `blocks` in `reading.rs`.
10. **A large first letter always has a straight edge beside it**, also an *A* or an *L*. The lines could follow its
    shape. Where: `Initial` in `blocks.rs`.
11. **A page may in rare cases end with a divided word though that is turned off** (one page of 609 when it was
    counted). How often now: not tried. Where: `DIVIDED_WORD` in `down.rs`.
12. **A paragraph that was asked for a line more or fewer keeps that when its text has changed** and the reason is gone.
    What is asked of a line or a space is let go of then. Where: `AskedIn` in `adjusting.rs`.
13. **When one line is asked to be looser, another in the paragraph may come out too open**, and nothing tells. How often:
    not tried. Where: `NOT_AS_ASKED` in `lines.rs`.
14. **Letters themselves cannot be made a little wider or narrower to fill a line**; only the room between words and
    between letters gives. Where: `Look` in `settings.rs`.
15. **A line cannot be ended on the pages, only in the text.** On the pages it can be made tighter or looser.

## Where pages end

16. **A chapter may still end with fewer lines on its last page than was asked for**, where no paragraph before it can
    give a line. A sign beside the page tells it. Where: `end_alone` in `keeping.rs`.
17. **A page with nothing but notes is not mended.** It comes where the last note of a chapter goes on, and where a note
    is longer than a page. Where: `end_alone` in `keeping.rs`, `notes_alone` in `feet.rs`.
18. **Two facing pages that are to end at one height do not always**: three cases in ten when it was counted. No
    paragraph is set longer or shorter for it, and there is no way to ask for that. Where: `evened` in `paging.rs`.
19. **Where the pages are kept, it is told which lines were given and which pages moved**, but not what was written that
    moved them. Where: the window's `keeping/kept.ts`.
20. **A page that begins in a contents, or in anything else the program makes, is not kept.** Where: `begins` in
    `told.rs`.
21. **What no longer fits is looked for in the running text only**, not in texts in boxes: too few lines, a heading
    alone, a picture put off. Where: `on_pages.rs`.

## Notes and numbers

22. **Notes cannot be counted from 1 again on every page**, only by an element or a level. Where: `Notes` in
    `design.rs`.
23. **The numbers of printed lines begin from 1 on every page**, and cannot go on through a chapter. Where: `LineNumbers`
    in `design.rs`.
24. ***Number every line* holds for the whole document**, not for one element, as one poem in a book. Where: `asides` in
    `reading.rs`.
25. **A reference style that says *see note 5* counts the notes from 1 under each bibliography**, whatever the design
    says of their numbers. Not tried. Where: `asking.rs`.
26. **For the form of the number before a caption, *None* is still offered**, and gives an empty sign rather than taking
    the label away. Not tried. Where: the window's `everything/Row.svelte`.

## Contents, and words that the design puts in

27. **An entry of a contents cannot have the authors of a chapter**, as a collection of articles wants. Where: `Entry` in
    `made.rs`.
28. **A list of figures always has the whole caption.** An element can have a shorter name for such places, a figure
    not. Where: `made.rs`.
29. **The head of the page over the notes at the end cannot say which pages they are to**, *Notes to pages 12–30*. Where:
    the fields in `running.rs`.
30. **In the words of a box, what stands between two fields is printed though one is empty**: *Anna Berg, , Oslo*. All
    lines of such a box have one look, and it takes no text style. Where: `Words` in `running.rs`.
31. **The title over the notes at the end is made larger twice** where a design bases it on the style of a chapter's
    name. Where: `over_notes` in `ends.rs`.

## Boxes

32. **A box cannot be told to stand in the middle of the page**; its place must be measured. Where: `BoxDesign::place` in
    `sheet.rs`.
33. **Text in a box touches its edges** unless room within it is said among everything about it. Where: `inset` in
    `sheet.rs`, and the window's `adding/adding.ts`.
34. **Text cannot be set within a circle or another shape.** The shape cuts the ground or the picture, and the text
    stands in the square about it. Where: `sheet.rs`.
35. **Text cannot follow the outline of a large chapter number**, which is a box. It was left out on purpose. Where:
    `Around` in `shapes.rs`.
36. **A page break written in a text that stands in a box does nothing**, and in boxes lines are not numbered and notes do
    not go into the box for notes. *Begins a new page* and *The page ends here* do work. Where: `flow.rs`, `filling.rs`.
37. **The box of the running text cannot be as high as what is in it, nor have a text style.** So the band of words in the
    picture book is of one height, and is there where there are no words. Where: the window's `everything/groups.ts`.
38. **The lines about a paragraph or a box are all alike**: not thick over it and thin under it. And a line cannot end in
    an arrow. Where: `settings.rs`, `sheet.rs`.
39. **A ground is a colour or a shading, never an image** (which another box behind can give). Where: `colour.rs`.
102. **The words of a box, as a number or a name at the head, may look otherwise in Word than on the pages**, where their
     style is based on a kind of paragraph of your own that is itself based on another: the pages do not see what that
     other says. Not tried. Where: `Words::new` in `running.rs`, which gives no kinds to `Design::words_in`.

## Pictures, tables and formulas

40. **A picture in a cell, or in a row beside others, cannot be taken out into a box of its own.** Where: `blocks` in
    `reading.rs`.
41. **A picture on a white ground has that ground for its outline**, so that text goes round the whole square. Only a
    picture that can be seen through has an outline of its own. Where: `picture.rs`.
42. **A picture cannot be made partly see-through.** Where: `Standing` in `figure.rs`.
43. **The width of letters cannot be said of a cell**, since *Width* is the column's there. Where: `Celled` in
    `cells.rs`.
44. **The font of formulas cannot be chosen**, and they are not bold in a heading. Where: `formula.rs`.
45. **A text that goes on into a narrower box, with a table made for the wider one**, might stand past the narrower.
    The code seems written for it, but no test has boxes of two widths. Not tried. Where: `narrowest` in `filling.rs`.

## Texts beside each other

46. **Two texts that are kept in step by their numbers, by paragraphs or evenly say nothing where that was not
    possible**, and are not in the list of adjustments. Ties made by hand are, and do. Where: `untied` in `ties.rs`.
47. **Words in a note or in a table cannot be tied** to a place in another text. Where: `ties.rs`.
48. **A text told to end early for a tie, with no box on any later page**: not tried. Where: `tied` in `ties.rs`.

## The PDF and print

49. **A PDF for a press is several times larger than one for a screen**, since photographs in inks are written without
    JPEG (3 MB became 27). A library, `jpeg-encoder`, could write them. It would be a new dependency, so it is for you to
    say. Where: `pdf/pictures.rs`.
50. **A printer's own profile may have a way of its own for photographs, which is not used.** Where: `pdf/press.rs`.
51. **One special ink can be shown in two colours on the screen**, where a design gives its name to two. Where:
    `colour.rs`, `pdf/press.rs`.
52. **The PDF has more in it than it needs of the numbers of pages**: some kilobytes, harmless. Where:
    `crates/krilla/src/page.rs`.

## The types of document

53. **The types were made before you could say a size as a part of the text's, and none says it so.** Whoever makes the
    text of the novel larger must make its names, quotations, notes and captions larger by hand. The plain document does
    follow. Where: `resources/templates/`.
54. **A chapter at the top of a book without parts is listed in a contents in the bold that is meant for a part**, since
    the types say it by depth. Where: the styles `contents-1` to `contents-3` there.
55. **The look of small signs has no place in the window**: the number of a note, *Figure 1.1* before a caption, the sign
    of a list, the first words of a paragraph. The textbook, the report and the magazine use them, so they have looks
    that a writer can neither make nor change. Where: `note-sign`, `caption-sign` and `lead` in the designs.
56. **How a paragraph looks after one of a certain kind cannot be said in the window**, so the magazine has no large first
    letter after its standfirst. You were asked, and have not answered. Where: `after` in `reading.rs` does it.
57. **Where poems go on after each other, one without a title has no more room before it than a stanza has**, and a stanza
    that ends at the foot of a page cannot be told from one that goes on. Where: `resources/templates/poems.json`.
58. ***Blog post* and *News article* have plain pages.**
59. **The words *(MER)* and *(FORTS.)*** in a Norwegian screenplay: no source was found for them, and you were asked.

## The window's side

60. **Where a page cannot be laid by hand, nothing says why.** It is so for the pages of an element whose page design was
    changed for that element alone: the menu and *Page design* are just not there. Where: `run_of` in `laying.rs`.
61. **The remark that a box is too full calls a drawn box by a name like `b1a2b3c4`.** The message before printing names
    it by what is in it. Where: `remarks.ts`.
62. ***Not placed yet* in *All pages* passes over an element with text of its own** when something under it has a box.
    Where: `all/grouped.ts`.
63. **The small pages in *All pages* show no folds.** Where: `PagesView.svelte` alone has them.
64. **Shift and a click do not make a selection of words longer.** Where: `PagesView.svelte`.
65. **Whether the printer prints on both sides is forgotten** when the program is closed. Where:
    `src/lib/print/booklet.svelte.ts`.
66. **A shape of one's own is shown among the shapes, but cannot be drawn or changed.** Where: `fields/shapes.ts`.
67. **A picture in the text that comes from another computer is seen only when something else is changed.** Where:
    `follow` in `pages.svelte.ts`.
68. **An element set as a part and then *Not printed* does not count as there**: *Add* makes another. Where:
    `src/lib/document/stands.ts`.
69. **Where a document is brought in from a file, its type is chosen from a plain list** of some fifty, not seen on pages.
    Where: `src/lib/documents/TypeField.svelte`.
70. **Chapters without a name are all *Untitled* in the list and the diagram.** Where:
    `src/lib/project/text/Outline.svelte`.
71. **To be looked at in the running program**: a page that is white for a moment when the wheel is thrown; text beside a
    round picture in narrow pieces; what is taken by a click where two notes, or a heading and its text, stand on one line;
    text a little past the right edge of a box without room at its sides, which may be signs that hang; Greek in the font
    Andika, some of whose letters are another font's.

## Memory

72. **The pages of a long book take some 400 MB**, by the notes, and are kept for ten minutes after they were last asked
    for. Each large photograph is some 36 MB of it. Where: `letters.rs`, `picture.rs`, `IDLE` in `served.rs`.
73. **A new version of Typst may break the pages**: they use a way into it that it does not promise to keep. The test that
    compares every page would show it. Where: `lay_in` in `letters.rs`.

## Put off until you say so

74. The pages that each journal and publisher asks for. Now they have the general manuscript's, on A4, the American ones
    too.
75. A PDF that can be read aloud, and the kind of archive file that asks for the same.
76. An index, and a way to make it.
77. Text along a curve, and from top to bottom as in Japanese.
78. Choices in a type of one's own, as *Page size* and *Font* are in those that come with Glaukopis.

## Never tried, for want of what it takes

79. A booklet printed and folded, also on a printer that prints on one side.
80. A file opened in Word itself, and an e-book in a reader of e-books. Only LibreOffice was used.
81. The pages on Windows and macOS.
82. Designs and types of one's own between two computers, and with someone a document is shared with.
83. The 61 points of `docs/old/typesetting-anew/to-be-tried.md`. It is not written down which of them you have tried.

## Of other parts of the program

Found in the same notes. They are here only so as not to be lost.

84. **In Word, Writer and LaTeX, notes that begin again in each chapter are counted through the whole document**, and
    notes at the end are ordinary text there. Where: `export/word/margins.rs`, `export/writer/styles.rs` in
    `crates/core/src/`; `resources/pandoc/notes.lua`.
85. **Word, Writer and LaTeX count a page that is not to be counted.** It is told at the export.
86. **A name that is run into its text is in no contents in Word and Writer.** Not tried.
87. **In LaTeX** a caption stands at the left margin, a title page has the margins of the text, and old-style figures are
    missing. Not looked at closely.
88. **LaTeX, web pages and e-books have none of a design's own pictures**; Word and Writer have those at the head and foot
    of the page.
89. **What is adjusted at one place, or within one element, is not in Word and the other files.**
90. **A numbering that begins again at a number was never tried in LibreOffice.**
91. **The search through all documents shows no chapter numbers.** Where: `src/lib/search/everything.ts`.
92. **Undo does not take back a state or a kind given to an element that had none**, where someone else has written in it
    since. Where: `src/lib/project/model/changing/elements.ts`.
93. **Ctrl+Z in the list, after an element was moved with Alt and the arrows**, may undo something else. Not tried.
94. **Several elements can be chosen in the diagram, not in the list.**
95. **A reference style that comes alone from another computer is not seen in open windows.** Where:
    `crates/core/src/sync/engine.rs`.
96. **An illustrator cannot be named** among those who made a document. Where: `Role` in
    `crates/document/src/lib.rs`.
97. **Danish, German, French, Italian, Japanese and Swedish each lack some 1,340 of the window's 5,710 words**, and the
    other languages more.
98. **A check mark in two windows, and a box in the import of notes, may have the look of a citation found in a text**,
    since they share its name in the code. Not looked at. Where: `found` in `src/app.css`.
99. **The guide**: Help is turned off, and its script asks for a chapter that is gone. Where: `e2e/help.mjs`.
100. **One test failed once beside others and passes alone**: that of which bibliographies are asked for again. Where:
     `made_tests.rs`.
101. **Some 65 comments outside the engine still name the sketches or plans of the old notes.** `grep -rnE
     "levels\.md|sketch [0-9]" crates src e2e` finds them.
102. ***A part of your own…* in the menu *Set as* does nothing.** Its window was written with the menu, but is shown
     nowhere. Tried in the program: the menu closes, and no more comes. So `e2e/pages-contains.mjs` stops at its second
     check, and nothing after that is tried. Where: `src/lib/project/OwnPartDialog.svelte`, which no other file takes in.
103. **The script of the authors of a chapter finds none on the pages.** Elements put straight under an academic book are
     printed there as parts, *Part I*, and not as chapters, and it looks as if the script is older than that and nothing
     is wrong with the pages. Not looked at closely. Where: `e2e/pages-authors.mjs`.
