# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Seiten
# A page, as it is told to those who cannot see it.
pages-page = Seite { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = von { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Zu Seite gehen
pages-not-made = Die Seiten konnten nicht erzeugt werden

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Vergrößern
pages-smaller = Verkleinern
pages-fit-width = An Breite anpassen
# As large as a page can be with all of it seen.
pages-whole = Ganze Seite
# One page under another, against two beside each other as in an open book.
pages-one = Eine Seite
pages-two = Zwei Seiten
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Umrandung aller Rahmen zeigen

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = In neuem Fenster öffnen
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Zurück ins Hauptfenster
# The title of that window, $name the name of the document.
pages-window-title = Seiten · { $name }
pages-window-failed = Die Seiten konnten nicht in einem eigenen Fenster gezeigt werden

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } Hinweis
   *[other] { $count } Hinweise
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Seite { $page }: Das Bild „{ $name }“ ist nicht da
# The same, of a picture that has no name.
pages-picture-gone-nameless = Seite { $page }: Die Datei eines Bildes ist nicht da
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Seite { $page }: mehr, als in „{ $box }“ Platz hat
# The same, of a box that has no name.
pages-too-much-nameless = Seite { $page }: mehr, als in einem Rahmen Platz hat
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Seite { $page }: Ab hier hat der Text keinen Rahmen, und der Rest wird nicht gedruckt
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Die Schrift „{ $font }“ ist nicht da: Stattdessen wird { $instead } verwendet
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = „{ $font }“ hat { $letters } nicht: gesetzt in { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Schrift für { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Wer die Schrift „{ $font }“ gemacht hat, hat vermerkt, dass sie nicht weitergegeben werden darf. Wird sie in diesem Dokument aufbewahrt, geht ihre Datei an alle, die es bekommen; vielleicht haben Sie die Erlaubnis dazu.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Wer die Schrift „{ $font }“ gemacht hat, hat vermerkt, dass sie nicht weitergegeben werden darf: Sie wird in diesem Dokument aufbewahrt, wie Sie es gesagt haben
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = Die Schrift „{ $font }“ wird nicht in diesem Dokument aufbewahrt: Wo sie nicht installiert ist, wird eine andere verwendet
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = Die Schrift „{ $font }“ hat { $size } MB: In diesem Dokument aufbewahrt, macht sie es um so viel größer
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = Die Schrift „{ $font }“ hat { $size } MB, und { $host } nimmt keine Datei über { $most } MB an: Die anderen bekommen sie nicht
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Aufbewahren
pages-font-leave-out = Weglassen
pages-works-gone = { $count ->
    [one] { $count } zitiertes Werk wurde nicht gefunden, weder unter Ihren Quellen noch im Dokument.
   *[other] { $count } zitierte Werke wurden nicht gefunden, weder unter Ihren Quellen noch im Dokument.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Linker Rand
pages-margin-right = Rechter Rand
# The part of a page that the running text stands in.
pages-box-text = Textrahmen
pages-box-image = Bildrahmen
# One that waits for an element of the document.
pages-box-element = Elementrahmen
# One with nothing in it.
pages-box = Rahmen
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Kopplung
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Klicken Sie auf ein Wort in einem anderen Text
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Nicht koppeln
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Hält
pages-tie-same = Auf derselben Seite
pages-tie-facing = Auf einer Doppelseite
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Hält nicht
pages-tie-unheld-box = Der andere Text hat auf diesen Seiten keinen Rahmen.
pages-tie-unheld-ties = Eine andere Kopplung verlangt etwas, das nicht zugleich sein kann.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Seiten { $first } und { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Seite endet hier
    .also = Seitenumbruch, Seitenwechsel, neue Seite, nächste Seite
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Art
    .also = Stil, Zitat, Vers, Liste
pages-thing-paragraph = Absatz
pages-thing-heading = Überschrift
pages-thing-note = Anmerkung
pages-thing-picture = Bild
pages-thing-formula = Gleichung
pages-thing-table = Tabelle
# One of the fields of a table, with what is in it.
pages-cell = Zelle
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, Nummer
pages-level-name = { $level }, Name
pages-level-after = { $level }, erster Absatz
pages-level-text = { $level }, Text
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Alle Namen
pages-level-entry = { $level }, Eintrag im Inhaltsverzeichnis
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Randbemerkung
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Eintrag im Inhaltsverzeichnis
# one of the list of figures, and of that of tables;
pages-made-figure = Abbildung im Verzeichnis
pages-made-table = Tabelle im Verzeichnis
# a book or an article as it stands in the bibliography;
pages-made-work = Werk im Literaturverzeichnis
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Titel
pages-made-subtitle = Untertitel
pages-made-authors = Autoren
pages-made-affiliation = Institution
pages-made-roles = Herausgeber und Übersetzer
pages-made-date = Datum
pages-made-half-title = Schmutztitel
pages-made-keywords = Schlüsselwörter
# A line of a paragraph.
pages-line = Zeile
pages-word = Wort
# The space between two words.
pages-space = Wortzwischenraum

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Schrift
# How large the letters, a page, a box or an image is.
pages-size = Größe
pages-line-spacing = Zeilenabstand
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Verkleinert auf
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Nummer
# It has no number.
pages-number-none = Keine
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Die Nummer vom Namen wegziehen
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Zurück zum Namen
    .also = Nummer, zusammen
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Breite
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Wortzwischenräume
pages-tight = Eng
pages-normal = Normal
pages-open = Weit
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Enthält
pages-carries-text = Text
pages-carries-notes = Anmerkungen
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Name
pages-carries-number = Seitenzahl
pages-carries-nothing = Nichts

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Haupttext
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Neuer Text
# The same with an image, which is asked for.
pages-contains-new-image = Neues Bild…
pages-contains-find = Element finden
pages-contains-none-found = Kein solches Element
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = S. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = S. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Seiten hinzufügen
    .also = wiederholen, wieder, jede, mehr Seiten, Textseite
pages-add-pages-off = Aus
pages-add-pages-one = Diese Seite
pages-add-pages-two = Beide Seiten
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Seite
    .also = folgen, fest, verschieben, bleiben, Text
pages-page-follows = Folgt dem Text
pages-page-stays = Immer diese Seite
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Eigene Seiten
    .also = Anfang, erste, Kapitel, Abschnitt
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, erste Seite
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Neue Texte in
    .also = Ort, Elemente, Baum, unter, Rahmen
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Nicht gewählt
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Neues Element
pages-new-texts-name = Name des neuen Elements
pages-loose-elements = Lose Elemente
# To put a box in the middle of its page.
pages-centre = Auf der Seite zentrieren
    .also = Mitte, waagerecht, senkrecht, horizontal, vertikal, ausrichten
pages-centre-across = Horizontal
pages-centre-down = Vertikal
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Bild hierher ziehen
pages-waits-element = Element hierher ziehen
pages-style-new = Neuer Stil…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Gewöhnlicher Absatz
    .also = Standard, normal, Grundtext
pages-style-new-name = Name des neuen Stils
pages-style-of-type = Stile des Dokumenttyps
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, Nummer
pages-style-bullet = { $style }, Aufzählungszeichen
pages-style-after = { $style } nach { $after }
pages-style-depth = { $style }, Ebene { $depth }
pages-style-lead = Erste Wörter
pages-style-endnote = Endnote
pages-style-notes-title = Überschrift über den Anmerkungen
pages-style-notes-name = Überschrift unter den Anmerkungen
pages-style-running = Kopf- und Fußzeile
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Fortsetzung
pages-style-note-call = Anmerkungsnummer im Text
pages-style-todo-done = Aufgabe, erledigt
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Nummer am Rand
pages-style-number-text = Nummer im Text
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Autoren im Inhaltsverzeichnis

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Kleiner
pages-larger-it = Größer
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Enger
pages-looser = Weiter

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fixieren
pages-fixed = Fixiert
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Zurücksetzen

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Zu Seite { $number } gehen
# The same, where it is on the page one is at.
pages-go-there = Dorthin gehen

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } von links, { $down } von oben
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Position
    .also = verschieben, Ort, Verankerung, fest, Fuß
pages-position-line = In der Zeile
pages-position-top = Oben
pages-position-foot = Unten
pages-position-free = Frei
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Auf der Seite von
pages-text-before = Text davor
pages-text-after = Text danach
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Fließt darum herum
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Wird darüber gedruckt
pages-text-under = Wird davon verdeckt

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Nur hier
pages-only-this-page = Diese Seite
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Ab hier
# In an element and all that stands in it, $name: In “The tides”.
pages-in = In „{ $name }“
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Alle „{ $style }“
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Aller Text
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Alle „{ $style }“
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Alle Wörter in { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Alle Überschriften „{ $level }“
pages-every-number = Alle Nummern „{ $level }“
pages-every-entry = Alle Einträge „{ $level }“ im Inhaltsverzeichnis
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Alle Überschriften
pages-every-any-heading-depth = Alle Überschriften der Ebene { $depth }
pages-every-heading-number = Alle Nummern der Überschriften
pages-every-heading-number-depth = Alle Nummern der Überschriften der Ebene { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Nach „{ $style }“
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Nach der Überschrift „{ $level }“
pages-after-any-heading = Nach einer Überschrift
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Alle Bilder
pages-all-tables = Alle Tabellen
pages-all-formulas = Alle Gleichungen
pages-all-pages = Alle Seiten
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Alle Seiten mit „{ $design }“
pages-every-page = Alle Seiten wie diese
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Die Zeile
pages-column-of-it = Die Spalte
# What is said of the document itself.
pages-whole-document = Das ganze Dokument
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Gilt für: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = { $name } wählen?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Was Sie für das ganze Dokument angepasst haben, entfällt mit dem Dokumenttyp, den Sie verlassen:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Die Wahl { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Was Sie in einem Element oder an einer Stelle angepasst haben, bleibt.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Was Sie in diesen Elementen angepasst haben, bleibt bei ihnen, bewirkt aber nichts in dem Dokumenttyp, den Sie wählen:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = gesetzt als { $part }
pages-type-rest-stays = Alles Übrige, was Sie in einem Element oder an einer Stelle angepasst haben, bleibt.
pages-type-choose = Wählen
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Behalten
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Andere Änderungen

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Hinzufügen
pages-add-box = Textrahmen
pages-add-picture = Bild
# A line drawn on a page, whichever way.
pages-add-line = Linie
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Form
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Freiform
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Bildrahmen
pages-add-element-frame = Elementrahmen
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Seite
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Ein Bild wählen

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Rahmen { $number } von { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Reihenfolge
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Voriger
pages-box-next = Nächster
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Linie zwischen den Rahmen
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Klicken Sie auf einen Rahmen, oder zeichnen Sie einen neuen
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Klicken Sie auf eine Farbe im Bild

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Beginnt hier
    .also = erste, Anfang, ab dieser Seite
pages-ends-here = Endet hier
    .also = letzte, Ende, bis zu dieser Seite
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Ab hier nicht mehr
pages-told-out-here = Nicht auf dieser Seite
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Wieder einsetzen
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Alle Rahmen von „{ $name }“
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Klicken Sie die Rahmen der Reihe nach an
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Reihenfolge der Seiten

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Im Gleichlauf mit
    .also = parallel, nebeneinander, gegenüber, zweisprachig, Paralleltext
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Im Gleichlauf mit { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } und { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Andere Texte
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Kein anderer Text hat einen Rahmen.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Wo beide dieselbe Nummer haben
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Absatz für Absatz
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Gleichmäßig zwischen den Kopplungen
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Keine Nummern in beiden
    [one] Eine Nummer in beiden
   *[other] { $count } Nummern in beiden
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Ein Absatz
   *[other] { $one } Absätze
  } und { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Keine Kopplungen von Hand
    [one] Eine Kopplung von Hand
   *[other] { $count } Kopplungen von Hand
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = dieselben Nummern
pages-in-step-short-paragraphs = Absatz für Absatz
pages-in-step-short-evenly = gleichmäßig zwischen den Kopplungen
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Alle Seiten
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Seite oder Text
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } von { $count }
pages-all-not-found = Nicht gefunden
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Von Hand angelegt
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Noch nicht platziert
# Beside "Laid by hand": which pages they are.
pages-all-page = Seite { $page }
pages-all-from-to = Seiten { $first } bis { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Alle
pages-all-adjusted = Von Hand angepasst
pages-all-look = Zu prüfen
pages-all-none-adjusted = Keine Seite wurde von Hand angepasst.
pages-all-none-look = Es gibt nichts zu prüfen.
# The three dots at a page, which open its menu.
pages-all-menu = Mehr
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Design…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Design
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Eigenes
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Neues Design
# The small pages, told to those who cannot see them.
pages-design-all = Designs
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Gilt für
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Die erste Seite { $division ->
    [Kapitel] jedes Kapitels
    [Abschnitt] jedes Abschnitts
    [Unterabschnitt] jedes Unterabschnitts
    [Unterunterabschnitt] jedes Unterunterabschnitts
    [Teil] jedes Teils
    [Akt] jedes Akts
    [Szene] jeder Szene
    [Gedicht] jedes Gedichts
    [Artikel] jedes Artikels
    [Folie] jeder Folie
    [Anhang] jedes Anhangs
    [Vorwort] jedes Vorworts
    [Geleitwort] jedes Geleitworts
    [Nachwort] jedes Nachworts
    [Zusammenfassung] jeder Zusammenfassung
    [Widmung] jeder Widmung
    [Danksagung] jeder Danksagung
    [Glossar] jedes Glossars
    [Doppelseite] jeder Doppelseite
   *[other] jedes Elements „{ $division }“
}
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Name des Designs
pages-design-make = Design anlegen
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Element wählen

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Seite
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: „{ $words }“
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Auf dieser Seite gezeichnet
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Auf dieser Seite platziert
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: mehr
pages-told-less = { $setting }: weniger
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fixiert auf { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Von Hand angepasst
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Derzeit ohne Wirkung
# Why one does nothing now.
pages-told-asleep-words = Die Wörter haben sich seitdem geändert.
pages-told-asleep-font = Die Schrift hat sich seitdem geändert.
pages-told-asleep-size = Die Schriftgröße hat sich seitdem geändert.
pages-told-asleep-width = Die Zeile hat jetzt eine andere Breite.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Das ganze Dokument: { $count } auf { $pages ->
    [one] einer Seite
   *[other] { $pages } Seiten
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Diese Seite
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Dieser Rahmen ist voll. { $count ->
    [one] Eine Zeile von „{ $name }“ bleibt übrig und wird nicht gedruckt.
   *[other] { $count } Zeilen von „{ $name }“ bleiben übrig und werden nicht gedruckt.
}
pages-told-full-lines-plain = Dieser Rahmen ist voll. { $count ->
    [one] Eine Zeile bleibt übrig und wird nicht gedruckt.
   *[other] { $count } Zeilen bleiben übrig und werden nicht gedruckt.
}
pages-told-full-others = Dieser Rahmen ist voll: { $count ->
    [one] Ein Bild oder eine Tabelle darin hat keinen Platz und wird nicht gedruckt.
   *[other] { $count } Bilder oder Tabellen darin haben keinen Platz und werden nicht gedruckt.
}
pages-told-full-wide = Dieser Rahmen ist voll: Ein Wort darin ist breiter als seine Zeile.
pages-told-full = Dieser Rahmen ist voll.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Ab hier hat der Text keinen Rahmen. Der Rest wird nicht gedruckt.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 Zeile bleibt übrig
   *[other] { $count } Zeilen bleiben übrig
}
pages-left-over-others = { $count ->
    [one] 1 Bild oder Tabelle bleibt übrig
   *[other] { $count } Bilder oder Tabellen bleiben übrig
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Rahmen vergrößern
pages-told-smaller-text = Text verkleinern
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Ausblenden
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Die Überschrift „{ $name }“ steht jetzt allein, ihr Text auf der nächsten Seite.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Dies soll mit dem zusammenstehen, was folgt, und steht jetzt allein, das Folgende auf der nächsten Seite.
pages-told-foot = Zu wenige Zeilen dieses Absatzes stehen am Fuß der Seite, die übrigen auf der nächsten.
pages-told-head = Zu wenige Zeilen dieses Absatzes stehen am Kopf der Seite, die übrigen auf der Seite davor.
pages-told-divided = Dieser Absatz soll zusammengehalten werden und ist jetzt auf zwei Seiten verteilt.
pages-told-later = Ein Bild oder eine Tabelle, die hier geschrieben ist, hatte keinen Platz und steht auf einer späteren Seite.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Zu wenige Zeilen stehen allein auf dieser Seite, der letzten vor einer neuen Seite.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Diese Tabelle
    [picture] Dieses Bild
    [formula] Diese Gleichung
   *[text] Dieser Text
} hat auf keiner Seite Platz und ragt über den Fuß der Seite hinaus.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Der Kopf und die erste Zeile dieser gedrehten Tabelle sind höher, als die Seite breit ist, und ragen seitlich über sie hinaus.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Diese Gleichung ist breiter als ihr Rahmen und ragt seitlich über ihn hinaus.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Das Bild auf Seite { $page } reicht über den Bund auf diesen Text.
# The ways to mend what no longer fits.
pages-told-heading-too = Auch die Überschrift verschieben
pages-told-line-too = Auch die Zeile verschieben
pages-told-all-next = Alles auf die nächste Seite verschieben
pages-told-picture-lower = Bild niedriger machen
pages-told-picture-smaller = Bild verkleinern

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Umbrüche beibehalten
# The title of that list.
pages-kept-since = Seit die Seiten beibehalten werden
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Seite { $page }: ein Absatz kaum merklich enger gesetzt, eine Zeile weniger
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Seite { $page }: ein Absatz kaum merklich weiter gesetzt, eine Zeile mehr
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Seite { $page }: ein Absatz kaum merklich enger gesetzt, eine Zeile weniger, damit keine letzte Seite zu wenige Zeilen hat
pages-kept-wider-end = Seite { $page }: ein Absatz kaum merklich weiter gesetzt, eine Zeile mehr, damit keine letzte Seite zu wenige Zeilen hat
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Seite { $page }: ein Absatz kaum merklich enger gesetzt, eine Zeile weniger, damit gegenüberliegende Seiten auf gleicher Höhe enden
pages-kept-wider-even = Seite { $page }: ein Absatz kaum merklich weiter gesetzt, eine Zeile mehr, damit gegenüberliegende Seiten auf gleicher Höhe enden
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Die Seiten { $first } bis { $last } haben sich verschoben
pages-kept-moved-one = Seite { $page } hat sich verschoben
pages-kept-still = Keine Seite hat sich verschoben

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Seitenzahlen
# In the menu of an element.
pages-numbers-of = Seitenzahlen…
# Over what is said from an element.
pages-numbers-from-element = Seitenzahlen ab „{ $name }“
pages-numbers-shown = Gezeigt
pages-numbers-counted = Gezählt
# The number of the page that is taken.
pages-numbers-this-page = Diese Seite ist
# Of an element.
pages-numbers-first-page = Die erste Seite ist
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Erste Zahl
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Format
pages-numbers-own = Eigenes…
pages-numbers-holds = Gilt für
pages-numbers-hold-page = Diese Seite
pages-numbers-hold-on = Ab hier
pages-numbers-hold-in = In „{ $name }“
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Alle „{ $part }“
pages-numbers-hold-levels = Ab dem Beginn der Ebenen
pages-numbers-hold-all = Alle Seiten
pages-numbers-in-document = In diesem Dokument
# A place in the list of what is said: a page by its number.
pages-numbers-page = Seite { $page }
pages-numbers-not-shown = nicht gezeigt
pages-numbers-not-counted = nicht gezählt
pages-numbers-from = ab { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, ab { $from }
