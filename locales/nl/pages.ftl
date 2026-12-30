# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Pagina's
# A page, as it is told to those who cannot see it.
pages-page = Pagina { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = van { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Naar een pagina gaan
pages-not-made = De pagina's konden niet worden gemaakt

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent }%
pages-larger = Inzoomen
pages-smaller = Uitzoomen
pages-fit-width = Aan de breedte aanpassen
# As large as a page can be with all of it seen.
pages-whole = Hele pagina
# One page under another, against two beside each other as in an open book.
pages-one = Eén pagina
pages-two = Twee pagina's
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = De randen van alle kaders tonen

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = In nieuw venster openen
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Terug naar het hoofdvenster
# The title of that window, $name the name of the document.
pages-window-title = Pagina's · { $name }
pages-window-failed = De pagina's konden niet in een eigen venster worden getoond

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } melding
   *[other] { $count } meldingen
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Pagina { $page }: de afbeelding ‘{ $name }’ is er niet
# The same, of a picture that has no name.
pages-picture-gone-nameless = Pagina { $page }: het bestand van een afbeelding is er niet
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Pagina { $page }: meer dan er plaats is in ‘{ $box }’
# The same, of a box that has no name.
pages-too-much-nameless = Pagina { $page }: meer dan er plaats is in een kader
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Pagina { $page }: vanaf hier heeft de tekst geen kader, en de rest wordt niet afgedrukt
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Het lettertype ‘{ $font }’ is er niet: in plaats daarvan wordt { $instead } gebruikt
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = ‘{ $font }’ heeft { $letters } niet: ze worden gezet in { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Lettertype voor { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = De maker van ‘{ $font }’ heeft aangegeven dat het niet mag worden doorgegeven. Als het in dit document wordt bewaard, gaat het bestand mee naar iedereen die het document krijgt; misschien heb je daar toestemming voor.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = De maker van ‘{ $font }’ heeft aangegeven dat het niet mag worden doorgegeven: het wordt in dit document bewaard, zoals je hebt gezegd
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = ‘{ $font }’ wordt niet in dit document bewaard: waar het niet is geïnstalleerd, wordt een ander gebruikt
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = ‘{ $font }’ is { $size } MB: als het in dit document wordt bewaard, wordt het document zoveel groter
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = ‘{ $font }’ is { $size } MB, en { $host } neemt geen bestand aan dat groter is dan { $most } MB: de anderen krijgen het niet
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Bewaren
pages-font-leave-out = Weglaten
pages-works-gone = { $count ->
    [one] { $count } geciteerd werk is niet gevonden, niet tussen je referenties en ook niet in het document.
   *[other] { $count } geciteerde werken zijn niet gevonden, niet tussen je referenties en ook niet in het document.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Linkermarge
pages-margin-right = Rechtermarge
# The part of a page that the running text stands in.
pages-box-text = Tekstkader
pages-box-image = Afbeeldingskader
# One that waits for an element of the document.
pages-box-element = Elementkader
# One with nothing in it.
pages-box = Kader
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Koppeling
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Druk op een woord in een andere tekst
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Niet koppelen
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Houdt samen
pages-tie-same = Op dezelfde pagina
pages-tie-facing = Op tegenoverliggende pagina's
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Houdt niet samen
pages-tie-unheld-box = De andere tekst heeft geen kader op deze pagina's.
pages-tie-unheld-ties = Een andere koppeling vraagt iets wat niet tegelijk kan.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Pagina's { $first } en { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Pagina eindigt hier
    .also = pagina-einde, nieuwe pagina, volgende pagina
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Soort
    .also = stijl, citaat, vers, lijst
pages-thing-paragraph = Alinea
pages-thing-heading = Kop
pages-thing-note = Noot
pages-thing-picture = Afbeelding
pages-thing-formula = Vergelijking
pages-thing-table = Tabel
# One of the fields of a table, with what is in it.
pages-cell = Cel
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, nummer
pages-level-name = { $level }, naam
pages-level-after = { $level }, eerste alinea
pages-level-text = { $level }, tekst
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Alle namen
pages-level-entry = { $level }, regel in de inhoudsopgave
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Margenoot
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Regel in de inhoudsopgave
# one of the list of figures, and of that of tables;
pages-made-figure = Figuur in de lijst
pages-made-table = Tabel in de lijst
# a book or an article as it stands in the bibliography;
pages-made-work = Werk in de bibliografie
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Titel
pages-made-subtitle = Ondertitel
pages-made-authors = Auteurs
pages-made-affiliation = Instelling
pages-made-roles = Redacteurs en vertalers
pages-made-date = Datum
pages-made-half-title = Franse titel
pages-made-keywords = Trefwoorden
# A line of a paragraph.
pages-line = Regel
pages-word = Woord
# The space between two words.
pages-space = Spatie

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Lettertype
# How large the letters, a page, a box or an image is.
pages-size = Grootte
pages-line-spacing = Regelafstand
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Verkleind tot
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Nummer
# It has no number.
pages-number-none = Geen
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Sleep het nummer van de naam af
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Terug naar de naam
    .also = nummer, samen
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Breedte
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Spaties
pages-tight = Nauw
pages-normal = Normaal
pages-open = Ruim
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Bevat
pages-carries-text = Tekst
pages-carries-notes = Noten
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Naam
pages-carries-number = Paginanummer
pages-carries-nothing = Niets

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Hoofdtekst
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Nieuwe tekst
# The same with an image, which is asked for.
pages-contains-new-image = Nieuwe afbeelding…
pages-contains-find = Een element zoeken
pages-contains-none-found = Geen element gevonden
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = p. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = p. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Pagina's toevoegen
    .also = herhalen, opnieuw, elke, meer pagina's, tekstpagina
pages-add-pages-off = Uit
pages-add-pages-one = Deze pagina
pages-add-pages-two = Beide pagina's
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Pagina
    .also = volgen, vast, verplaatsen, blijven, tekst
pages-page-follows = Volgt de tekst
pages-page-stays = Altijd deze pagina
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Eigen pagina's
    .also = opening, eerste, hoofdstuk, paragraaf
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, eerste pagina
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Nieuwe teksten in
    .also = plaats, elementen, boom, onder, kaders
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Niet gekozen
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Nieuw element
pages-new-texts-name = Naam van het nieuwe element
pages-loose-elements = Losse elementen
# To put a box in the middle of its page.
pages-centre = Op de pagina centreren
    .also = midden, horizontaal, verticaal, uitlijnen
pages-centre-across = Horizontaal
pages-centre-down = Verticaal
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Sleep hier een afbeelding heen
pages-waits-element = Sleep hier een element heen
pages-style-new = Nieuwe stijl…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Gewone alinea
    .also = standaard, normaal, hoofdtekst
pages-style-new-name = Naam van de nieuwe stijl
pages-style-of-type = Stijlen van het documenttype
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, nummer
pages-style-bullet = { $style }, opsommingsteken
pages-style-after = { $style } na { $after }
pages-style-depth = { $style }, niveau { $depth }
pages-style-lead = Eerste woorden
pages-style-endnote = Eindnoot
pages-style-notes-title = Kop boven de noten
pages-style-notes-name = Kop tussen de noten
pages-style-running = Koptekst en voettekst
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Vervolg
pages-style-note-call = Nootnummer in de tekst
pages-style-todo-done = Te doen, gedaan
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Nummer in de marge
pages-style-number-text = Nummer in de tekst
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Auteurs in de inhoudsopgave

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Kleiner
pages-larger-it = Groter
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Nauwer
pages-looser = Ruimer

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Vastzetten
pages-fixed = Vastgezet
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Terugzetten

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Naar pagina { $number } gaan
# The same, where it is on the page one is at.
pages-go-there = Erheen gaan

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } van links, { $down } van boven
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Positie
    .also = verplaatsen, plaats, anker, vast, onderaan
pages-position-line = In de regel
pages-position-top = Bovenaan
pages-position-foot = Onderaan
pages-position-free = Vrij
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Op de pagina van
pages-text-before = De tekst ervoor
pages-text-after = De tekst erna
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Eromheen
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Wordt eroverheen afgedrukt
pages-text-under = Wordt erdoor verborgen

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Alleen hier
pages-only-this-page = Deze pagina
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Vanaf hier
# In an element and all that stands in it, $name: In “The tides”.
pages-in = In ‘{ $name }’
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Overal: { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Alle tekst
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Overal: { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Alle woorden in { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Elke kop van { $level }
pages-every-number = Elk nummer van { $level }
pages-every-entry = Elke regel van { $level } in de inhoudsopgave
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Elke kop
pages-every-any-heading-depth = Elke kop van niveau { $depth }
pages-every-heading-number = Elk kopnummer
pages-every-heading-number-depth = Elk kopnummer van niveau { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Na { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Na een kop van { $level }
pages-after-any-heading = Na een kop
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Alle afbeeldingen
pages-all-tables = Alle tabellen
pages-all-formulas = Alle vergelijkingen
pages-all-pages = Alle pagina's
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Elke pagina met ‘{ $design }’
pages-every-page = Elke pagina zoals deze
# Of a cell of a table: for its row, or its column.
pages-row-of-it = De rij
pages-column-of-it = De kolom
# What is said of the document itself.
pages-whole-document = Het hele document
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Geldt voor: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = { $name } kiezen?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Wat je voor het hele document hebt aangepast, verdwijnt met het documenttype dat je verlaat:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = De keuze { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Wat je in één element of op één plaats hebt aangepast, blijft.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Wat je in deze elementen hebt aangepast, blijft erbij, maar doet niets in het documenttype dat je kiest:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = opgemaakt als { $part }
pages-type-rest-stays = Wat je verder in één element of op één plaats hebt aangepast, blijft.
pages-type-choose = Kiezen
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Behouden
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Andere wijzigingen

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Toevoegen
pages-add-box = Tekstkader
pages-add-picture = Afbeelding
# A line drawn on a page, whichever way.
pages-add-line = Lijn
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Vorm
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Vrije vorm
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Afbeeldingskader
pages-add-element-frame = Elementkader
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Pagina
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Een afbeelding kiezen

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Kader { $number } van { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Volgorde
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Vorige
pages-box-next = Volgende
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Lijn tussen kaders
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Druk op een kader, of teken een nieuw
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Druk op een kleur in de afbeelding

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Begint hier
    .also = eerste, begin, vanaf deze pagina
pages-ends-here = Eindigt hier
    .also = laatste, stop, tot en met deze pagina
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Niet vanaf hier
pages-told-out-here = Niet op deze pagina
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Terugplaatsen
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Alle kaders van ‘{ $name }’
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Druk op de kaders in de goede volgorde
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Volgorde van de pagina's

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Gelijk met
    .also = parallel, naast elkaar, tegenover elkaar
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Gelijk met { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } en { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Andere teksten
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Geen andere tekst heeft een kader.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Waar beide hetzelfde nummer hebben
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Alinea voor alinea
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Gelijkmatig tussen de koppelingen
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Geen nummers in beide
    [one] Eén nummer in beide
   *[other] { $count } nummers in beide
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Eén alinea
   *[other] { $one } alinea's
  } en { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Geen met de hand gemaakte koppelingen
    [one] Eén met de hand gemaakte koppeling
   *[other] { $count } met de hand gemaakte koppelingen
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = dezelfde nummers
pages-in-step-short-paragraphs = alinea voor alinea
pages-in-step-short-evenly = gelijkmatig tussen de koppelingen
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Alle pagina's
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Pagina of tekst
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } van { $count }
pages-all-not-found = Niet gevonden
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Met de hand ingedeeld
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Nog niet geplaatst
# Beside "Laid by hand": which pages they are.
pages-all-page = pagina { $page }
pages-all-from-to = pagina's { $first } tot en met { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Alle
pages-all-adjusted = Met de hand aangepast
pages-all-look = Te controleren
pages-all-none-adjusted = Er is geen pagina met de hand aangepast.
pages-all-none-look = Er is niets om te bekijken.
# The three dots at a page, which open its menu.
pages-all-menu = Meer
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Ontwerp…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Ontwerp
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Eigen
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Nieuw ontwerp
# The small pages, told to those who cannot see them.
pages-design-all = Ontwerpen
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Geldt voor
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = De eerste pagina van elk onderdeel ‘{ $division }’
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Naam van het ontwerp
pages-design-make = Het ontwerp maken
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Kies een element

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Pagina
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: ‘{ $words }’
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Op deze pagina getekend
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Op deze pagina geplaatst
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: meer
pages-told-less = { $setting }: minder
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Vastgezet op { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Met de hand aangepast
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Nu niet in gebruik
# Why one does nothing now.
pages-told-asleep-words = De woorden zijn sindsdien veranderd.
pages-told-asleep-font = Het lettertype is sindsdien veranderd.
pages-told-asleep-size = De lettergrootte is sindsdien veranderd.
pages-told-asleep-width = De regel heeft nu een andere breedte.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Het hele document: { $count } op { $pages ->
    [one] één pagina
   *[other] { $pages } pagina's
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Deze pagina
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Dit kader is vol. { $count ->
    [one] Eén regel van ‘{ $name }’ blijft over en wordt niet afgedrukt.
   *[other] { $count } regels van ‘{ $name }’ blijven over en worden niet afgedrukt.
}
pages-told-full-lines-plain = Dit kader is vol. { $count ->
    [one] Eén regel blijft over en wordt niet afgedrukt.
   *[other] { $count } regels blijven over en worden niet afgedrukt.
}
pages-told-full-others = Dit kader is vol: { $count ->
    [one] een afbeelding of tabel erin heeft geen plaats en wordt niet afgedrukt.
   *[other] { $count } afbeeldingen of tabellen erin hebben geen plaats en worden niet afgedrukt.
}
pages-told-full-wide = Dit kader is vol: een woord erin is breder dan de regel.
pages-told-full = Dit kader is vol.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Vanaf hier heeft de tekst geen kader. De rest wordt niet afgedrukt.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 regel over
   *[other] { $count } regels over
}
pages-left-over-others = { $count ->
    [one] 1 afbeelding of tabel over
   *[other] { $count } afbeeldingen of tabellen over
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Het kader groter maken
pages-told-smaller-text = De tekst kleiner maken
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Sluiten
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = De kop ‘{ $name }’ staat nu alleen, met zijn tekst op de volgende pagina.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Dit moet bij het volgende staan, en staat nu alleen, met het volgende op de volgende pagina.
pages-told-foot = Te weinig regels van deze alinea staan onderaan de pagina, de rest op de volgende.
pages-told-head = Te weinig regels van deze alinea staan bovenaan de pagina, de rest op de vorige.
pages-told-divided = Deze alinea moet bijeen worden gehouden, en is nu over twee pagina's verdeeld.
pages-told-later = Een afbeelding of tabel die hier is geschreven, had geen plaats en staat op een latere pagina.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Te weinig regels staan alleen op deze pagina, de laatste voor een nieuwe pagina.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Deze tabel
    [picture] Deze afbeelding
    [formula] Deze vergelijking
   *[text] Deze tekst
} heeft op geen enkele pagina plaats, en steekt onder de pagina uit.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = De kop en de eerste rij van deze gedraaide tabel zijn hoger dan de pagina breed is, en steken opzij uit.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Deze vergelijking is breder dan het kader, en steekt opzij uit.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = De afbeelding op pagina { $page } reikt over de vouw heen tot op deze tekst.
# The ways to mend what no longer fits.
pages-told-heading-too = De kop ook verplaatsen
pages-told-line-too = De regel ook verplaatsen
pages-told-all-next = Alles naar de volgende pagina verplaatsen
pages-told-picture-lower = De afbeelding lager maken
pages-told-picture-smaller = De afbeelding kleiner maken

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Pagina-einden vasthouden
# The title of that list.
pages-kept-since = Sinds de pagina's worden vastgehouden
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Pagina { $page }: een alinea iets nauwer gezet, één regel minder
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Pagina { $page }: een alinea iets ruimer gezet, één regel meer
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Pagina { $page }: een alinea iets nauwer gezet, één regel minder, zodat geen laatste pagina te weinig regels heeft
pages-kept-wider-end = Pagina { $page }: een alinea iets ruimer gezet, één regel meer, zodat geen laatste pagina te weinig regels heeft
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Pagina { $page }: een alinea iets nauwer gezet, één regel minder, zodat de tegenoverliggende pagina's op dezelfde hoogte eindigen
pages-kept-wider-even = Pagina { $page }: een alinea iets ruimer gezet, één regel meer, zodat de tegenoverliggende pagina's op dezelfde hoogte eindigen
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Pagina's { $first } tot en met { $last } zijn verschoven
pages-kept-moved-one = Pagina { $page } is verschoven
pages-kept-still = Er is geen pagina verschoven

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Paginanummers
# In the menu of an element.
pages-numbers-of = Paginanummers…
# Over what is said from an element.
pages-numbers-from-element = Paginanummers vanaf ‘{ $name }’
pages-numbers-shown = Getoond
pages-numbers-counted = Meegeteld
# The number of the page that is taken.
pages-numbers-this-page = Deze pagina is
# Of an element.
pages-numbers-first-page = De eerste pagina is
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Eerste nummer
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Notatie
pages-numbers-own = Eigen…
pages-numbers-holds = Geldt voor
pages-numbers-hold-page = Deze pagina
pages-numbers-hold-on = Vanaf hier
pages-numbers-hold-in = In ‘{ $name }’
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Overal: { $part }
pages-numbers-hold-levels = Vanaf waar de niveaus beginnen
pages-numbers-hold-all = Alle pagina's
pages-numbers-in-document = In dit document
# A place in the list of what is said: a page by its number.
pages-numbers-page = Pagina { $page }
pages-numbers-not-shown = niet getoond
pages-numbers-not-counted = niet meegeteld
pages-numbers-from = vanaf { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, vanaf { $from }
