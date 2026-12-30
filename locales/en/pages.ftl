# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Pages
# A page, as it is told to those who cannot see it.
pages-page = Page { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = of { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Go to a page
pages-not-made = The pages could not be made

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Zoom in
pages-smaller = Zoom out
pages-fit-width = Fit the width
# As large as a page can be with all of it seen.
pages-whole = Whole page
# One page under another, against two beside each other as in an open book.
pages-one = One page
pages-two = Two pages
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Show the borders of all boxes

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Open in new window
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Return to main window
# The title of that window, $name the name of the document.
pages-window-title = Pages · { $name }
pages-window-failed = The pages could not be shown in a window of their own

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } remark
   *[other] { $count } remarks
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Page { $page }: the image “{ $name }” is not there
# The same, of a picture that has no name.
pages-picture-gone-nameless = Page { $page }: the file of an image is not there
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Page { $page }: more than there is room for in “{ $box }”
# The same, of a box that has no name.
pages-too-much-nameless = Page { $page }: more than there is room for in a box
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Page { $page }: the text has no box from here on, and the rest is not printed
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = The font “{ $font }” is not there: { $instead } is used instead
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = “{ $font }” does not have { $letters }: they are set in { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Font for { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = The maker of “{ $font }” has marked it as not to be handed on. Kept in this document, its file goes to everyone who is given the document; you may have leave for that.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = The maker of “{ $font }” has marked it as not to be handed on: it is kept in this document, as you said
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = “{ $font }” is not kept in this document: where it is not installed, another is used
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = “{ $font }” is { $size } MB: kept in this document, it makes the document that much larger
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = “{ $font }” is { $size } MB, and { $host } takes no file larger than { $most } MB: the others do not get it
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Keep it
pages-font-leave-out = Leave it out
pages-works-gone = { $count ->
    [one] { $count } work cited was not found, neither among your references nor in the document.
   *[other] { $count } works cited were not found, neither among your references nor in the document.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Left margin
pages-margin-right = Right margin
# The part of a page that the running text stands in.
pages-box-text = Text box
pages-box-image = Image box
# One that waits for an element of the document.
pages-box-element = Element box
# One with nothing in it.
pages-box = Box
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Tie
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Press a word in another text
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Do not tie
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Holds
pages-tie-same = On the same page
pages-tie-facing = On pages that face each other
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Does not hold
pages-tie-unheld-box = The other text has no box on these pages.
pages-tie-unheld-ties = Another tie asks for what cannot be at the same time.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Pages { $first } and { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Page ends here
    .also = page break, new page, next page
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Kind
    .also = style, quotation, verse, list
pages-thing-paragraph = Paragraph
pages-thing-heading = Heading
pages-thing-note = Note
pages-thing-picture = Image
pages-thing-formula = Equation
pages-thing-table = Table
# One of the fields of a table, with what is in it.
pages-cell = Cell
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, number
pages-level-name = { $level }, name
pages-level-after = { $level }, first paragraph
pages-level-text = { $level }, text
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = All names
pages-level-entry = { $level }, entry in the contents
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Margin note
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Entry in the contents
# one of the list of figures, and of that of tables;
pages-made-figure = Figure in the list
pages-made-table = Table in the list
# a book or an article as it stands in the bibliography;
pages-made-work = Work in the bibliography
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Title
pages-made-subtitle = Subtitle
pages-made-authors = Authors
pages-made-affiliation = Affiliation
pages-made-roles = Editors and translators
pages-made-date = Date
pages-made-half-title = Half title
pages-made-keywords = Keywords
# A line of a paragraph.
pages-line = Line
pages-word = Word
# The space between two words.
pages-space = Space

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Font
# How large the letters, a page, a box or an image is.
pages-size = Size
pages-line-spacing = Line spacing
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Shrunk to
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Number
# It has no number.
pages-number-none = None
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Drag the number off the name
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Back to the name
    .also = number, together
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Width
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Spaces
pages-tight = Tight
pages-normal = Normal
pages-open = Open
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Contains
pages-carries-text = Text
pages-carries-notes = Notes
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Name
pages-carries-number = Page number
pages-carries-nothing = Nothing

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Main text
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = New text
# The same with an image, which is asked for.
pages-contains-new-image = New image…
pages-contains-find = Find an element
pages-contains-none-found = No such element
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = p. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = p. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Add pages
    .also = repeat, again, every, more pages, text page
pages-add-pages-off = Off
pages-add-pages-one = This page
pages-add-pages-two = Both pages
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Page
    .also = follow, fixed, move, stay, text
pages-page-follows = Follows the text
pages-page-stays = Always this page
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Pages of its own
    .also = opening, first, chapter, section
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, first page
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = New texts in
    .also = place, elements, tree, under, boxes
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Not chosen
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = New element
pages-new-texts-name = Name of the new element
pages-loose-elements = Loose elements
# To put a box in the middle of its page.
pages-centre = Centre on page
    .also = middle, horizontally, vertically, align
pages-centre-across = Horizontally
pages-centre-down = Vertically
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Drag an image here
pages-waits-element = Drag an element here
pages-style-new = New style…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Ordinary paragraph
    .also = default, normal, body
pages-style-new-name = Name of the new style
pages-style-of-type = Document type styles
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, number
pages-style-bullet = { $style }, bullet
pages-style-after = { $style } after { $after }
pages-style-depth = { $style }, level { $depth }
pages-style-lead = First words
pages-style-endnote = Endnote
pages-style-notes-title = Heading over the notes
pages-style-notes-name = Heading among the notes
pages-style-running = Header and footer
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Continued
pages-style-note-call = Note number in the text
pages-style-todo-done = To do, done
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Number in the margin
pages-style-number-text = Number in the text
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Authors in the contents

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Smaller
pages-larger-it = Larger
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Tighter
pages-looser = Looser

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fix
pages-fixed = Fixed
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Reset

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Go to page { $number }
# The same, where it is on the page one is at.
pages-go-there = Go there

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } from the left, { $down } from the top
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Position
    .also = move, place, anchor, fixed, foot
pages-position-line = In line
pages-position-top = Top
pages-position-foot = Bottom
pages-position-free = Free
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = On the page of
pages-text-before = Text before
pages-text-after = Text after
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Around it
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Is printed over it
pages-text-under = Is hidden by it

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Only here
pages-only-this-page = This page
# Of a box: on this page and on all like it that come after.
pages-from-here-on = From here on
# In an element and all that stands in it, $name: In “The tides”.
pages-in = In “{ $name }”
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Every { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = All text
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = All { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = All words in { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Every { $level } heading
pages-every-number = Every { $level } number
pages-every-entry = Every { $level } entry in the contents
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Every heading
pages-every-any-heading-depth = Every heading of level { $depth }
pages-every-heading-number = Every heading number
pages-every-heading-number-depth = Every heading number of level { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = After { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = After { $level } heading
pages-after-any-heading = After a heading
# Of an image, a table and a formula: all of them in the document.
pages-all-images = All images
pages-all-tables = All tables
pages-all-formulas = All equations
pages-all-pages = All pages
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Every page of “{ $design }”
pages-every-page = Every page like this
# Of a cell of a table: for its row, or its column.
pages-row-of-it = The row
pages-column-of-it = The column
# What is said of the document itself.
pages-whole-document = The whole document
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Applies to: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Choose { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = What you have adjusted for the whole document goes with the document type you leave:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = The choice { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = What you have adjusted in one element or at one place stays.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = What you have adjusted in these elements stays with them, but does nothing in the document type you choose:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = set as { $part }
pages-type-rest-stays = The rest of what you have adjusted in one element or at one place stays.
pages-type-choose = Choose
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Keep
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Other changes

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Add
pages-add-box = Text box
pages-add-picture = Image
# A line drawn on a page, whichever way.
pages-add-line = Line
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Shape
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Freeform
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Image box
pages-add-element-frame = Element box
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Page
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Choose an image
# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Box { $number } of { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Order
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Previous
pages-box-next = Next
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Line between boxes
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Press a box, or draw a new one
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Press a colour in the image

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Begins here
    .also = first, start, from this page
pages-ends-here = Ends here
    .also = last, stop, until this page
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Not from here on
pages-told-out-here = Not on this page
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Put back
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = All boxes of “{ $name }”
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Press the boxes in order
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Order of the pages

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = In step with
    .also = parallel, side by side, facing texts
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = In step with { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } and { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Other texts
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = No other text has a box.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Where both have the same number
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Paragraph by paragraph
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Evenly between the ties
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] No numbers in both
    [one] One number in both
   *[other] { $count } numbers in both
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] One paragraph
   *[other] { $one } paragraphs
  } and { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] No ties made by hand
    [one] One tie made by hand
   *[other] { $count } ties made by hand
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = same numbers
pages-in-step-short-paragraphs = paragraph by paragraph
pages-in-step-short-evenly = evenly between the ties
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = All pages
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Page or text
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } of { $count }
pages-all-not-found = Not found
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Laid by hand
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Not placed yet
# Beside "Laid by hand": which pages they are.
pages-all-page = page { $page }
pages-all-from-to = pages { $first } to { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = All
pages-all-adjusted = Adjusted by hand
pages-all-look = To check
pages-all-none-adjusted = No page was adjusted by hand.
pages-all-none-look = There is nothing to look at.
# The three dots at a page, which open its menu.
pages-all-menu = More
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Design…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Design
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Custom
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = New design
# The small pages, told to those who cannot see them.
pages-design-all = Designs
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Applies to
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = The first page of every { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Design name
pages-design-make = Make the design
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Choose an element

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Page
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: “{ $words }”
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Drawn on this page
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Placed on this page
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: more
pages-told-less = { $setting }: less
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fixed at { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Adjusted by hand
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Not in use now
# Why one does nothing now.
pages-told-asleep-words = The words have changed since.
pages-told-asleep-font = The font has changed since.
pages-told-asleep-size = The font size has changed since.
pages-told-asleep-width = The line is of another width now.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = The whole document: { $count } on { $pages ->
    [one] one page
   *[other] { $pages } pages
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = This page
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = This box is full. { $count ->
    [one] One line of “{ $name }” is left over and not printed.
   *[other] { $count } lines of “{ $name }” are left over and not printed.
}
pages-told-full-lines-plain = This box is full. { $count ->
    [one] One line is left over and not printed.
   *[other] { $count } lines are left over and not printed.
}
pages-told-full-others = This box is full: { $count ->
    [one] an image or a table in it has no room and is not printed.
   *[other] { $count } images or tables in it have no room and are not printed.
}
pages-told-full-wide = This box is full: a word in it is wider than its line.
pages-told-full = This box is full.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = The text has no box from here on. The rest is not printed.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 line left over
   *[other] { $count } lines left over
}
pages-left-over-others = { $count ->
    [one] 1 image or table left over
   *[other] { $count } images or tables left over
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Make the box larger
pages-told-smaller-text = Make the text smaller
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Dismiss
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = The heading “{ $name }” now stands alone, with its text on the next page.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = This is to stand with what follows it, and now stands alone, with that on the next page.
pages-told-foot = Too few lines of this paragraph stand at the foot of the page, the rest on the next.
pages-told-head = Too few lines of this paragraph stand at the head of the page, the rest on the page before.
pages-told-divided = This paragraph is to be kept together, and is now divided between two pages.
pages-told-later = An image or a table written here had no room, and stands on a later page.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Too few lines stand alone on this page, the last before a new page.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] This table
    [picture] This image
    [formula] This equation
   *[text] This text
} has no room on any page, and stands past the foot of the page.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = The head and the first row of this table, turned on its side, are higher than the page is wide, and stand past its side.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = This equation is wider than its box, and stands past its side.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = The image on page { $page } reaches over the fold onto this text.
# The ways to mend what no longer fits.
pages-told-heading-too = Move the heading too
pages-told-line-too = Move the line too
pages-told-all-next = Move all of it to the next page
pages-told-picture-lower = Make the image lower
pages-told-picture-smaller = Make the image smaller

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Keep page breaks
# The title of that list.
pages-kept-since = Since the pages were kept
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Page { $page }: a paragraph set very slightly closer, one line less
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Page { $page }: a paragraph set very slightly wider, one line more
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Page { $page }: a paragraph set very slightly closer, one line less, so that no last page has too few lines
pages-kept-wider-end = Page { $page }: a paragraph set very slightly wider, one line more, so that no last page has too few lines
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Page { $page }: a paragraph set very slightly closer, one line less, so that the facing pages end at one height
pages-kept-wider-even = Page { $page }: a paragraph set very slightly wider, one line more, so that the facing pages end at one height
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Pages { $first } to { $last } have moved
pages-kept-moved-one = Page { $page } has moved
pages-kept-still = No page has moved

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Page numbers
# In the menu of an element.
pages-numbers-of = Page numbers…
# Over what is said from an element.
pages-numbers-from-element = Page numbers from “{ $name }”
pages-numbers-shown = Shown
pages-numbers-counted = Counted
# The number of the page that is taken.
pages-numbers-this-page = This page is
# Of an element.
pages-numbers-first-page = Its first page is
# The number that the first page has, among what goes with a document type.
pages-numbers-first = First number
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Format
pages-numbers-own = Your own…
pages-numbers-holds = Applies to
pages-numbers-hold-page = This page
pages-numbers-hold-on = From here on
pages-numbers-hold-in = In “{ $name }”
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Every { $part }
pages-numbers-hold-levels = From where the levels begin
pages-numbers-hold-all = All pages
pages-numbers-in-document = In this document
# A place in the list of what is said: a page by its number.
pages-numbers-page = Page { $page }
pages-numbers-not-shown = not shown
pages-numbers-not-counted = not counted
pages-numbers-from = from { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, from { $from }
