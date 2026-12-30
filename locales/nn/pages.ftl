# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Sider
# A page, as it is told to those who cannot see it.
pages-page = Side { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = av { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Gå til ei side
pages-not-made = Sidene kunne ikkje lagast

## How the pages are shown.

pages-zoom = Forstørring
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Zoom inn
pages-smaller = Zoom ut
pages-fit-width = Tilpass breidda
# As large as a page can be with all of it seen.
pages-whole = Heile sida
# One page under another, against two beside each other as in an open book.
pages-one = Éi side
pages-two = To sider
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Vis kantane til alle boksar

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Opne i nytt vindauge
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Tilbake til hovudvindauget
# The title of that window, $name the name of the document.
pages-window-title = Sider · { $name }
pages-window-failed = Sidene kunne ikkje visast i eit eige vindauge

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } merknad
   *[other] { $count } merknader
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Side { $page }: biletet «{ $name }» finst ikkje
# The same, of a picture that has no name.
pages-picture-gone-nameless = Side { $page }: fila til eit bilete finst ikkje
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Side { $page }: meir enn det er plass til i «{ $box }»
# The same, of a box that has no name.
pages-too-much-nameless = Side { $page }: meir enn det er plass til i ein boks
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Side { $page }: teksten har ingen boks herifrå, og resten blir ikkje skriven ut
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Skrifta «{ $font }» finst ikkje: { $instead } blir brukt i staden
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = «{ $font }» har ikkje { $letters }: dei blir sette i { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Skrift for { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Den som har laga «{ $font }», har merkt den slik at den ikkje skal givast vidare. Blir den lagd i dokumentet, får alle som får dokumentet, òg skriftfila; det kan vere at du har lov til det.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Den som har laga «{ $font }», har merkt den slik at den ikkje skal givast vidare: den er lagd i dokumentet, slik du har valt
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = «{ $font }» er ikkje lagd i dokumentet: der skrifta ikkje er installert, blir ei anna brukt
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = «{ $font }» er { $size } MB: lagd i dokumentet gjer den dokumentet så mykje større
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = «{ $font }» er { $size } MB, og { $host } tek ikkje imot filer større enn { $most } MB: dei andre får den ikkje
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Ta vare på den
pages-font-leave-out = Utelat den
pages-works-gone = { $count ->
    [one] { $count } verk det er vist til, vart ikkje funne, verken blant referansane dine eller i dokumentet.
   *[other] { $count } verk det er vist til, vart ikkje funne, verken blant referansane dine eller i dokumentet.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Venstre marg
pages-margin-right = Høgre marg
# The part of a page that the running text stands in.
pages-box-text = Tekstboks
pages-box-image = Biletboks
# One that waits for an element of the document.
pages-box-element = Elementboks
# One with nothing in it.
pages-box = Boks
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Knyting
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Trykk på eit ord i ein annan tekst
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Ikkje knyt
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Gjeld
pages-tie-same = På same side
pages-tie-facing = På motståande sider
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Gjeld ikkje
pages-tie-unheld-box = Den andre teksten har ingen boks på desse sidene.
pages-tie-unheld-ties = Ei anna knyting ber om noko som ikkje kan gjelde samtidig.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Sidene { $first } og { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Sida sluttar her
    .also = sideskift, ny side, neste side
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Slag avsnitt
    .also = stil, sitat, vers, liste
pages-thing-paragraph = Avsnitt
pages-thing-heading = Overskrift
pages-thing-note = Note
pages-thing-picture = Bilete
pages-thing-formula = Likning
pages-thing-table = Tabell
# One of the fields of a table, with what is in it.
pages-cell = Celle
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, nummer
pages-level-name = { $level }, namn
pages-level-after = { $level }, første avsnitt
pages-level-text = { $level }, tekst
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Alle namn
pages-level-entry = { $level }, oppføring i innhaldslista
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Margnotat
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Oppføring i innhaldslista
# one of the list of figures, and of that of tables;
pages-made-figure = Figur i lista
pages-made-table = Tabell i lista
# a book or an article as it stands in the bibliography;
pages-made-work = Verk i litteraturlista
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Tittel
pages-made-subtitle = Undertittel
pages-made-authors = Forfattarar
pages-made-affiliation = Tilknyting
pages-made-roles = Redaktørar og omsetjarar
pages-made-date = Dato
pages-made-half-title = Smusstittel
pages-made-keywords = Nøkkelord
# A line of a paragraph.
pages-line = Linje
pages-word = Ord
# The space between two words.
pages-space = Mellomrom

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Skrift
# How large the letters, a page, a box or an image is.
pages-size = Storleik
pages-line-spacing = Linjeavstand
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Krympa til
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Nummer
# It has no number.
pages-number-none = Utan
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Dra nummeret laust frå namnet
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Tilbake til namnet
    .also = nummer, saman
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Breidd
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Mellomrom
pages-tight = Tronge
pages-normal = Normale
pages-open = Opne
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Inneheld
pages-carries-text = Tekst
pages-carries-notes = Notar
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Namn
pages-carries-number = Sidetal
pages-carries-nothing = Ingenting

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Hovudtekst
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Ny tekst
# The same with an image, which is asked for.
pages-contains-new-image = Nytt bilete …
pages-contains-find = Finn eit element
pages-contains-none-found = Ikkje noko slikt element
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = s. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = s. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Legg til sider
    .also = gjenta, igjen, kvar, fleire sider, tekstside
pages-add-pages-off = Av
pages-add-pages-one = Denne sida
pages-add-pages-two = Begge sidene
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Side
    .also = følgje, fast, flytte, bli, tekst
pages-page-follows = Følgjer teksten
pages-page-stays = Alltid denne sida
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Eigne sider
    .also = opning, første, kapittel, avsnitt
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, første side
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Nye tekstar i
    .also = stad, element, tre, under, boksar
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Ikkje valt
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Nytt element
pages-new-texts-name = Namn på det nye elementet
pages-loose-elements = Lause element
# To put a box in the middle of its page.
pages-centre = Midtstill på sida
    .also = midten, sentrer, vassrett, loddrett, juster
pages-centre-across = Vassrett
pages-centre-down = Loddrett
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Dra eit bilete hit
pages-waits-element = Dra eit element hit
pages-style-new = Ny stil …
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Vanleg avsnitt
    .also = standard, normal, brødtekst
pages-style-new-name = Namnet på den nye stilen
pages-style-of-type = Stilar frå dokumenttypen
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, nummer
pages-style-bullet = { $style }, punkt
pages-style-after = { $style } etter { $after }
pages-style-depth = { $style }, nivå { $depth }
pages-style-lead = Første ord
pages-style-endnote = Sluttnote
pages-style-notes-title = Overskrift over notane
pages-style-notes-name = Overskrift blant notane
pages-style-running = Topp- og botntekst
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Framhald
pages-style-note-call = Notenummer i teksten
pages-style-todo-done = Gjeremål, ferdig
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Nummer i margen
pages-style-number-text = Nummer i teksten
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Forfattarar i innhaldslista

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Mindre
pages-larger-it = Større
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Trongare
pages-looser = Lausare

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fest
pages-fixed = Festa
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Tilbakestill

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Gå til side { $number }
# The same, where it is on the page one is at.
pages-go-there = Gå dit

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } frå venstre, { $down } frå toppen
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Posisjon
    .also = flytte, plass, anker, fast, nedst
pages-position-line = I linja
pages-position-top = Øvst
pages-position-foot = Nedst
pages-position-free = Fri
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = På sida til
pages-text-before = Teksten før
pages-text-after = Teksten etter
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Rundt den
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Blir trykt over den
pages-text-under = Blir gøymd av den

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Berre her
pages-only-this-page = Denne sida
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Herifrå og vidare
# In an element and all that stands in it, $name: In “The tides”.
pages-in = I «{ $name }»
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Alle av slaget { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = All tekst
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Alle av slaget { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Alle ord i { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = { $level }, alle overskrifter
pages-every-number = { $level }, alle nummer
pages-every-entry = { $level }, alle oppføringar i innhaldslista
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Alle overskrifter
pages-every-any-heading-depth = Alle overskrifter på nivå { $depth }
pages-every-heading-number = Alle overskriftsnummer
pages-every-heading-number-depth = Alle overskriftsnummer på nivå { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Etter { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = { $level }, etter overskrifta
pages-after-any-heading = Etter ei overskrift
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Alle bilete
pages-all-tables = Alle tabellar
pages-all-formulas = Alle likningar
pages-all-pages = Alle sider
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Alle sider med utforminga «{ $design }»
pages-every-page = Alle sider som denne
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Rada
pages-column-of-it = Kolonnen
# What is said of the document itself.
pages-whole-document = Heile dokumentet
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Gjeld for: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Velje { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Det du har justert for heile dokumentet, forsvinn med dokumenttypen du går frå:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Valet { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Det du har justert i eitt element eller på éin stad, blir.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Det du har justert i desse elementa, blir ståande, men gjer ingenting i dokumenttypen du vel:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = sett som { $part }
pages-type-rest-stays = Resten av det du har justert i eitt element eller på éin stad, blir ståande.
pages-type-choose = Vel
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Ta vare på
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Andre endringar

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Legg til
pages-add-box = Tekstboks
pages-add-picture = Bilete
# A line drawn on a page, whichever way.
pages-add-line = Linje
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Form
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Frihandsform
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Biletboks
pages-add-element-frame = Elementboks
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Side
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Vel eit bilete

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Boks { $number } av { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Rekkjefølgje
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Førre
pages-box-next = Neste
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Linje mellom boksane
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Trykk på ein boks, eller teikn ein ny
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Trykk på ein farge i biletet

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Byrjar her
    .also = første, start, frå denne sida
pages-ends-here = Sluttar her
    .also = siste, stopp, til denne sida
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Ikkje herifrå og vidare
pages-told-out-here = Ikkje på denne sida
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Set tilbake
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Alle boksar med «{ $name }»
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Trykk på boksane i rekkjefølgje
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Rekkjefølgja til sidene

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = I takt med
    .also = parallell, side om side, motståande tekstar
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = I takt med { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } og { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Andre tekstar
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Ingen annan tekst har ein boks.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Der begge har same nummer
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Avsnitt for avsnitt
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Jamt mellom knytingane
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Ingen nummer i begge
    [one] Eitt nummer i begge
   *[other] { $count } nummer i begge
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Eitt avsnitt
   *[other] { $one } avsnitt
  } og { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Ingen knytingar gjorde for hand
    [one] Éi knyting gjord for hand
   *[other] { $count } knytingar gjorde for hand
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = same nummer
pages-in-step-short-paragraphs = avsnitt for avsnitt
pages-in-step-short-evenly = jamt mellom knytingane
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Alle sider
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Side eller tekst
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } av { $count }
pages-all-not-found = Ikkje funne
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Sette opp for hand
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Ikkje plassert enno
# Beside "Laid by hand": which pages they are.
pages-all-page = side { $page }
pages-all-from-to = sidene { $first } til { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Alle
pages-all-adjusted = Justert for hand
pages-all-look = Å sjekke
pages-all-none-adjusted = Inga side er justert for hand.
pages-all-none-look = Det er ingenting å sjå på.
# The three dots at a page, which open its menu.
pages-all-menu = Meir
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Utforming …

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Utforming
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Eigendefinert
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Ny utforming
# The small pages, told to those who cannot see them.
pages-design-all = Utformingar
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Gjeld for
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Første side i { $division ->
        [kapittel] kvart
        [avsnitt] kvart
        [stykke] kvart
        [dikt] kvart
        [brev] kvart
        [bilag] kvart
        [vedlegg] kvart
        [innlegg] kvart
        [nummer] kvart
        [hefte] kvart
        [band] kvart
       *[other] kvar
    } { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Namn på utforminga
pages-design-make = Lag utforminga
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Vel eit element

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Side
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: «{ $words }»
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Teikna på denne sida
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Plassert på denne sida
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: meir
pages-told-less = { $setting }: mindre
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Festa til { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Justert for hand
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Ikkje i bruk no
# Why one does nothing now.
pages-told-asleep-words = Orda er endra sidan.
pages-told-asleep-font = Skrifta er endra sidan.
pages-told-asleep-size = Skriftstorleiken er endra sidan.
pages-told-asleep-width = Linja har ei anna breidd no.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Heile dokumentet: { $count } på { $pages ->
    [one] éi side
   *[other] { $pages } sider
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Denne sida
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Denne boksen er full. { $count ->
    [one] Éi linje av «{ $name }» er til overs og blir ikkje skriven ut.
   *[other] { $count } linjer av «{ $name }» er til overs og blir ikkje skrivne ut.
}
pages-told-full-lines-plain = Denne boksen er full. { $count ->
    [one] Éi linje er til overs og blir ikkje skriven ut.
   *[other] { $count } linjer er til overs og blir ikkje skrivne ut.
}
pages-told-full-others = Denne boksen er full: { $count ->
    [one] eit bilete eller ein tabell i den har ikkje plass og blir ikkje skrive ut.
   *[other] { $count } bilete eller tabellar i den har ikkje plass og blir ikkje skrivne ut.
}
pages-told-full-wide = Denne boksen er full: eit ord i den er breiare enn linja.
pages-told-full = Denne boksen er full.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Teksten har ingen boks herifrå. Resten blir ikkje skriven ut.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 linje til overs
   *[other] { $count } linjer til overs
}
pages-left-over-others = { $count ->
    [one] 1 bilete eller tabell til overs
   *[other] { $count } bilete eller tabellar til overs
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Gjer boksen større
pages-told-smaller-text = Gjer teksten mindre
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Avvis
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Overskrifta «{ $name }» står no åleine, med teksten sin på neste side.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Dette skal stå saman med det som følgjer, men det som følgjer, er no på neste side.
pages-told-foot = For få linjer av dette avsnittet står nedst på sida, resten på den neste.
pages-told-head = For få linjer av dette avsnittet står øvst på sida, resten på sida før.
pages-told-divided = Dette avsnittet skal haldast samla, men er no delt mellom to sider.
pages-told-later = Eit bilete eller ein tabell som er skriven her, hadde ikkje plass, og står på ei seinare side.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = For få linjer står åleine på denne sida, den siste før ei ny side.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Denne tabellen
    [picture] Dette biletet
    [formula] Denne likninga
   *[text] Denne teksten
} har ikkje plass på noka side, og står nedanfor botnen av sida.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Denne tabellen er lagd på tvers, og hovudet og den første rada er til saman høgare enn sida er brei. Dei går ut over kanten av sida.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Denne likninga er breiare enn boksen sin, og går ut over kanten av den.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Biletet på side { $page } går over falsen og inn på denne teksten.
# The ways to mend what no longer fits.
pages-told-heading-too = Flytt overskrifta òg
pages-told-line-too = Flytt linja òg
pages-told-all-next = Flytt alt til neste side
pages-told-picture-lower = Gjer biletet lågare
pages-told-picture-smaller = Gjer biletet mindre

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Hald på sideskift
# The title of that list.
pages-kept-since = Etter at sideskifta vart haldne fast
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Side { $page }: eit avsnitt sett ørlite tettare, éi linje mindre
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Side { $page }: eit avsnitt sett ørlite lausare, éi linje meir
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Side { $page }: eit avsnitt sett ørlite tettare, éi linje mindre, så inga siste side har for få linjer
pages-kept-wider-end = Side { $page }: eit avsnitt sett ørlite lausare, éi linje meir, så inga siste side har for få linjer
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Side { $page }: eit avsnitt sett ørlite tettare, éi linje mindre, så dei motståande sidene sluttar i same høgd
pages-kept-wider-even = Side { $page }: eit avsnitt sett ørlite lausare, éi linje meir, så dei motståande sidene sluttar i same høgd
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Sidene { $first } til { $last } har flytta seg
pages-kept-moved-one = Side { $page } har flytta seg
pages-kept-still = Inga side har flytta seg

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Sidetal
# In the menu of an element.
pages-numbers-of = Sidetal …
# Over what is said from an element.
pages-numbers-from-element = Sidetal frå «{ $name }»
pages-numbers-shown = Blir viste
pages-numbers-counted = Blir talde
# The number of the page that is taken.
pages-numbers-this-page = Denne sida er
# Of an element.
pages-numbers-first-page = Første side er
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Første sidetal
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Format
pages-numbers-own = Eige …
pages-numbers-holds = Gjeld for
pages-numbers-hold-page = Denne sida
pages-numbers-hold-on = Herifrå og vidare
pages-numbers-hold-in = I «{ $name }»
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = { $part ->
        [kapittel] Kvart
        [Kapittel] Kvart
        [avsnitt] Kvart
        [Avsnitt] Kvart
        [stykke] Kvart
        [Stykke] Kvart
        [dikt] Kvart
        [Dikt] Kvart
        [brev] Kvart
        [Brev] Kvart
        [bilag] Kvart
        [Bilag] Kvart
        [vedlegg] Kvart
        [Vedlegg] Kvart
        [innlegg] Kvart
        [Innlegg] Kvart
        [nummer] Kvart
        [Nummer] Kvart
        [hefte] Kvart
        [Hefte] Kvart
        [band] Kvart
        [Band] Kvart
       *[other] Kvar
    } { $part }
pages-numbers-hold-levels = Frå der nivåa byrjar
pages-numbers-hold-all = Alle sider
pages-numbers-in-document = I dette dokumentet
# A place in the list of what is said: a page by its number.
pages-numbers-page = Side { $page }
pages-numbers-not-shown = blir ikkje viste
pages-numbers-not-counted = blir ikkje talde
pages-numbers-from = frå { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, frå { $from }
