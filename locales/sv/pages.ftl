# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Sidor
# A page, as it is told to those who cannot see it.
pages-page = Sida { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = av { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Gå till en sida
pages-not-made = Sidorna kunde inte skapas

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Zooma in
pages-smaller = Zooma ut
pages-fit-width = Anpassa till bredden
# As large as a page can be with all of it seen.
pages-whole = Hela sidan
# One page under another, against two beside each other as in an open book.
pages-one = En sida
pages-two = Två sidor
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Visa alla rutors kanter

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Öppna i ett nytt fönster
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Tillbaka till huvudfönstret
# The title of that window, $name the name of the document.
pages-window-title = Sidor · { $name }
pages-window-failed = Sidorna kunde inte visas i ett eget fönster

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } påpekande
   *[other] { $count } påpekanden
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Sida { $page }: bilden ”{ $name }” finns inte
# The same, of a picture that has no name.
pages-picture-gone-nameless = Sida { $page }: filen till en bild finns inte
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Sida { $page }: mer än det finns plats för i ”{ $box }”
# The same, of a box that has no name.
pages-too-much-nameless = Sida { $page }: mer än det finns plats för i en ruta
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Sida { $page }: texten har ingen ruta härifrån, och resten skrivs inte ut
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Typsnittet ”{ $font }” finns inte: { $instead } används i stället
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = ”{ $font }” har inte { $letters }: de sätts i { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Typsnitt för { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Den som har gjort ”{ $font }” har angett att det inte får lämnas vidare. Sparas det i det här dokumentet följer filen med till alla som får dokumentet; du kanske har tillstånd till det.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Den som har gjort ”{ $font }” har angett att det inte får lämnas vidare: det sparas i det här dokumentet, som du har valt
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = ”{ $font }” sparas inte i det här dokumentet: där det inte är installerat används ett annat
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = ”{ $font }” är { $size } MB: sparat i det här dokumentet gör det dokumentet så mycket större
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = ”{ $font }” är { $size } MB, och { $host } tar inte emot filer större än { $most } MB: de andra får det inte
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Behåll det
pages-font-leave-out = Utelämna det
pages-works-gone = { $count ->
    [one] { $count } verk som det hänvisas till hittades inte, varken bland dina referenser eller i dokumentet.
   *[other] { $count } verk som det hänvisas till hittades inte, varken bland dina referenser eller i dokumentet.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Vänstermarginal
pages-margin-right = Högermarginal
# The part of a page that the running text stands in.
pages-box-text = Textruta
pages-box-image = Bildruta
# One that waits for an element of the document.
pages-box-element = Elementruta
# One with nothing in it.
pages-box = Ruta
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Koppling
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Klicka på ett ord i en annan text
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Koppla inte
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Gäller
pages-tie-same = På samma sida
pages-tie-facing = På motstående sidor
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Uppfylls inte
pages-tie-unheld-box = Den andra texten har ingen ruta på de här sidorna.
pages-tie-unheld-ties = En annan koppling kräver något som inte kan gälla samtidigt.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Sidorna { $first } och { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Sidan slutar här
    .also = sidbrytning, ny sida, nästa sida
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Slag
    .also = stil, citat, vers, lista
pages-thing-paragraph = Stycke
pages-thing-heading = Rubrik
pages-thing-note = Not
pages-thing-picture = Bild
pages-thing-formula = Ekvation
pages-thing-table = Tabell
# One of the fields of a table, with what is in it.
pages-cell = Cell
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, nummer
pages-level-name = { $level }, namn
pages-level-after = { $level }, första stycket
pages-level-text = { $level }, text
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Alla namn
pages-level-entry = { $level }, post i innehållsförteckningen
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Marginalanteckning
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Post i innehållsförteckningen
# one of the list of figures, and of that of tables;
pages-made-figure = Figur i förteckningen
pages-made-table = Tabell i förteckningen
# a book or an article as it stands in the bibliography;
pages-made-work = Verk i litteraturförteckningen
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Titel
pages-made-subtitle = Undertitel
pages-made-authors = Författare
pages-made-affiliation = Affiliering
pages-made-roles = Redaktörer och översättare
pages-made-date = Datum
pages-made-half-title = Smutstitel
pages-made-keywords = Nyckelord
# A line of a paragraph.
pages-line = Rad
pages-word = Ord
# The space between two words.
pages-space = Mellanrum

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Typsnitt
# How large the letters, a page, a box or an image is.
pages-size = Storlek
pages-line-spacing = Radavstånd
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Krympt till
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Nummer
# It has no number.
pages-number-none = Inget
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Dra loss numret från namnet
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Tillbaka till namnet
    .also = nummer, tillsammans
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Bredd
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Mellanrum
pages-tight = Täta
pages-normal = Normala
pages-open = Glesa
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Innehåller
pages-carries-text = Text
pages-carries-notes = Noter
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Namn
pages-carries-number = Sidnummer
pages-carries-nothing = Ingenting

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Huvudtext
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Ny text
# The same with an image, which is asked for.
pages-contains-new-image = Ny bild…
pages-contains-find = Hitta ett element
pages-contains-none-found = Inget sådant element
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = s. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = s. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Lägg till sidor
    .also = upprepa, igen, varje, fler sidor, textsida
pages-add-pages-off = Av
pages-add-pages-one = Den här sidan
pages-add-pages-two = Båda sidorna
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Sida
    .also = följa, fast, flytta, stanna, text
pages-page-follows = Följer texten
pages-page-stays = Alltid den här sidan
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Egna sidor
    .also = öppning, första, kapitel, avsnitt
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, första sidan
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Nya texter i
    .also = plats, element, träd, under, rutor
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Inte valt
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Nytt element
pages-new-texts-name = Det nya elementets namn
pages-loose-elements = Lösa element
# To put a box in the middle of its page.
pages-centre = Centrera på sidan
    .also = mitten, vågrätt, lodrätt, justera
pages-centre-across = Vågrätt
pages-centre-down = Lodrätt
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Dra en bild hit
pages-waits-element = Dra ett element hit
pages-style-new = Ny stil…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Vanligt stycke
    .also = förvalt, normal, brödtext
pages-style-new-name = Den nya stilens namn
pages-style-of-type = Dokumenttypens stilar
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, nummer
pages-style-bullet = { $style }, punkt
pages-style-after = { $style } efter { $after }
pages-style-depth = { $style }, nivå { $depth }
pages-style-lead = Första orden
pages-style-endnote = Slutnot
pages-style-notes-title = Rubrik över noterna
pages-style-notes-name = Rubrik bland noterna
pages-style-running = Sidhuvud och sidfot
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Fortsättning
pages-style-note-call = Notnummer i texten
pages-style-todo-done = Att göra, klart
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Nummer i marginalen
pages-style-number-text = Nummer i texten
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Författare i innehållsförteckningen

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Mindre
pages-larger-it = Större
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Tätare
pages-looser = Glesare

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fixera
pages-fixed = Fixerad
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Återställ

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Gå till sida { $number }
# The same, where it is on the page one is at.
pages-go-there = Gå dit

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } från vänster, { $down } uppifrån
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Placering
    .also = flytta, plats, förankra, fast, längst ner
pages-position-line = I raden
pages-position-top = Överst
pages-position-foot = Längst ner
pages-position-free = Fri
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = På sidan med
pages-text-before = Texten före
pages-text-after = Texten efter
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Runt den
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Trycks ovanpå den
pages-text-under = Döljs av den

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Bara här
pages-only-this-page = Den här sidan
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Härifrån och framåt
# In an element and all that stands in it, $name: In “The tides”.
pages-in = I ”{ $name }”
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Varje { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = All text
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Alla { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Alla ord i { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = { $level }, alla rubriker
pages-every-number = { $level }, alla nummer
pages-every-entry = { $level }, alla poster i innehållsförteckningen
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Alla rubriker
pages-every-any-heading-depth = Alla rubriker på nivå { $depth }
pages-every-heading-number = Alla rubriknummer
pages-every-heading-number-depth = Alla rubriknummer på nivå { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Efter { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = { $level }, efter rubriken
pages-after-any-heading = Efter en rubrik
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Alla bilder
pages-all-tables = Alla tabeller
pages-all-formulas = Alla ekvationer
pages-all-pages = Alla sidor
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Alla sidor med ”{ $design }”
pages-every-page = Alla sidor som den här
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Raden
pages-column-of-it = Kolumnen
# What is said of the document itself.
pages-whole-document = Hela dokumentet
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Gäller för: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Välja { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Det du har justerat för hela dokumentet försvinner med dokumenttypen du lämnar:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Valet { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Det du har justerat i ett element eller på ett ställe blir kvar.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Det du har justerat i de här elementen följer med dem, men har ingen verkan i dokumenttypen du väljer:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = satt som { $part }
pages-type-rest-stays = Resten av det du har justerat i ett element eller på ett ställe blir kvar.
pages-type-choose = Välj
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Behåll
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Andra ändringar

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Lägg till
pages-add-box = Textruta
pages-add-picture = Bild
# A line drawn on a page, whichever way.
pages-add-line = Linje
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Form
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Frihandsform
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Bildruta
pages-add-element-frame = Elementruta
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Sida
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Välj en bild

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Ruta { $number } av { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Ordning
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Föregående
pages-box-next = Nästa
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Linje mellan rutorna
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Klicka på en ruta, eller rita en ny
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Klicka på en färg i bilden

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Börjar här
    .also = första, start, från den här sidan
pages-ends-here = Slutar här
    .also = sista, stopp, till den här sidan
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Inte härifrån och framåt
pages-told-out-here = Inte på den här sidan
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Sätt tillbaka
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Alla rutor med ”{ $name }”
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Klicka på rutorna i ordning
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Sidornas ordning

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = I takt med
    .also = parallell, sida vid sida, motstående texter
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = I takt med { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } och { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Andra texter
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Ingen annan text har en ruta.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Där båda har samma nummer
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Stycke för stycke
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Jämnt mellan kopplingarna
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Inga gemensamma nummer
    [one] Ett gemensamt nummer
   *[other] { $count } gemensamma nummer
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Ett stycke
   *[other] { $one } stycken
  } och { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Inga kopplingar gjorda för hand
    [one] En koppling gjord för hand
   *[other] { $count } kopplingar gjorda för hand
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = samma nummer
pages-in-step-short-paragraphs = stycke för stycke
pages-in-step-short-evenly = jämnt mellan kopplingarna
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Alla sidor
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Sida eller text
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } av { $count }
pages-all-not-found = Hittades inte
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Ordnade för hand
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Inte placerat än
# Beside "Laid by hand": which pages they are.
pages-all-page = sida { $page }
pages-all-from-to = sidorna { $first } till { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Alla
pages-all-adjusted = Justerade för hand
pages-all-look = Att kontrollera
pages-all-none-adjusted = Ingen sida är justerad för hand.
pages-all-none-look = Det finns inget att titta på.
# The three dots at a page, which open its menu.
pages-all-menu = Mer
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Utformning…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Utformning
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Egen
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Ny utformning
# The small pages, told to those who cannot see them.
pages-design-all = Utformningar
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Gäller för
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Första sidan i varje { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Utformningens namn
pages-design-make = Skapa utformningen
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Välj ett element

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Sida
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: ”{ $words }”
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Ritad på den här sidan
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Placerad på den här sidan
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: mer
pages-told-less = { $setting }: mindre
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fixerat till { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Justerat för hand
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Används inte nu
# Why one does nothing now.
pages-told-asleep-words = Orden har ändrats sedan dess.
pages-told-asleep-font = Typsnittet har ändrats sedan dess.
pages-told-asleep-size = Teckenstorleken har ändrats sedan dess.
pages-told-asleep-width = Raden har en annan bredd nu.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Hela dokumentet: { $count } på { $pages ->
    [one] en sida
   *[other] { $pages } sidor
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Den här sidan
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Den här rutan är full. { $count ->
    [one] En rad av ”{ $name }” blir över och skrivs inte ut.
   *[other] { $count } rader av ”{ $name }” blir över och skrivs inte ut.
}
pages-told-full-lines-plain = Den här rutan är full. { $count ->
    [one] En rad blir över och skrivs inte ut.
   *[other] { $count } rader blir över och skrivs inte ut.
}
pages-told-full-others = Den här rutan är full: { $count ->
    [one] en bild eller en tabell i den får inte plats och skrivs inte ut.
   *[other] { $count } bilder eller tabeller i den får inte plats och skrivs inte ut.
}
pages-told-full-wide = Den här rutan är full: ett ord i den är bredare än sin rad.
pages-told-full = Den här rutan är full.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Texten har ingen ruta härifrån. Resten skrivs inte ut.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 rad över
   *[other] { $count } rader över
}
pages-left-over-others = { $count ->
    [one] 1 bild eller tabell över
   *[other] { $count } bilder eller tabeller över
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Gör rutan större
pages-told-smaller-text = Gör texten mindre
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Avfärda
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Rubriken ”{ $name }” står nu ensam, med sin text på nästa sida.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Det här ska stå ihop med det som följer, och står nu ensamt, med det på nästa sida.
pages-told-foot = För få rader av det här stycket står längst ner på sidan, resten på nästa.
pages-told-head = För få rader av det här stycket står överst på sidan, resten på sidan före.
pages-told-divided = Det här stycket ska hållas ihop, och är nu delat mellan två sidor.
pages-told-later = En bild eller en tabell som skrivits här fick inte plats, och står på en senare sida.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = För få rader står ensamma på den här sidan, den sista före en ny sida.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Den här tabellen
    [picture] Den här bilden
    [formula] Den här ekvationen
   *[text] Den här texten
} får inte plats på någon sida, och sticker ut nedanför sidans nederkant.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Rubrikraden och den första raden i den här tabellen, som är roterad 90°, är tillsammans högre än sidan är bred, och går utanför dess kant.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Den här ekvationen är bredare än sin ruta, och går utanför dess kant.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Bilden på sida { $page } når över falsen in på den här texten.
# The ways to mend what no longer fits.
pages-told-heading-too = Flytta rubriken också
pages-told-line-too = Flytta raden också
pages-told-all-next = Flytta allt till nästa sida
pages-told-picture-lower = Gör bilden lägre
pages-told-picture-smaller = Gör bilden mindre

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Behåll sidbrytningarna
# The title of that list.
pages-kept-since = Sedan ”Behåll sidbrytningarna” slogs på
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Sida { $page }: ett stycke satt en aning tätare, en rad mindre
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Sida { $page }: ett stycke satt en aning glesare, en rad mer
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Sida { $page }: ett stycke satt en aning tätare, en rad mindre, så att ingen sista sida får för få rader
pages-kept-wider-end = Sida { $page }: ett stycke satt en aning glesare, en rad mer, så att ingen sista sida får för få rader
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Sida { $page }: ett stycke satt en aning tätare, en rad mindre, så att de motstående sidorna slutar på samma höjd
pages-kept-wider-even = Sida { $page }: ett stycke satt en aning glesare, en rad mer, så att de motstående sidorna slutar på samma höjd
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Sidorna { $first } till { $last } har flyttats
pages-kept-moved-one = Sida { $page } har flyttats
pages-kept-still = Ingen sida har flyttats

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Sidnummer
# In the menu of an element.
pages-numbers-of = Sidnummer…
# Over what is said from an element.
pages-numbers-from-element = Sidnummer från ”{ $name }”
pages-numbers-shown = Visas
pages-numbers-counted = Räknas
# The number of the page that is taken.
pages-numbers-this-page = Den här sidan är
# Of an element.
pages-numbers-first-page = Dess första sida är
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Första numret
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Talformat
pages-numbers-own = Eget…
pages-numbers-holds = Gäller för
pages-numbers-hold-page = Den här sidan
pages-numbers-hold-on = Härifrån och framåt
pages-numbers-hold-in = I ”{ $name }”
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Varje { $part }
pages-numbers-hold-levels = Från nivåernas början
pages-numbers-hold-all = Alla sidor
pages-numbers-in-document = I det här dokumentet
# A place in the list of what is said: a page by its number.
pages-numbers-page = Sida { $page }
pages-numbers-not-shown = visas inte
pages-numbers-not-counted = räknas inte
pages-numbers-from = från { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, från { $from }
