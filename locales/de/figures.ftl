# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Bild
figures-width = Breite
figures-width-third = Ein Drittel
figures-width-half = Die Hälfte
figures-width-three-quarters = Drei Viertel
figures-width-whole = Ganz
figures-shows = Beschreibung
figures-shows-placeholder = Beschreiben Sie das Bild
figures-another-picture = Ein anderes Bild…
figures-remove = Bild entfernen
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Beschriftung
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Kurze Beschriftung
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Ein Bild wählen
# What the files that can be chosen there are called.
figures-picture-files = Bilder

## The images of the library, as the text reads them.

figures-picture-not-taken = Das Bild konnte nicht hinzugefügt werden
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Hier kann kein Bild stehen
figures-picture-not-kept = Die Beschriftung konnte nicht gespeichert werden

## Where a figure, a table or an equation stands.

figures-stands = Steht
figures-stands-in-row = neben anderen, in einer Reihe
figures-stands-alone = Wieder für sich
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Position
    }
figures-side-format = Wie der Dokumenttyp
figures-side-left = Links
figures-side-middle = Mitte
figures-side-right = Rechts
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Im Dokumenttyp stehen { $kind ->
        [figure] Bilder
        [table] Tabellen
       *[equation] Gleichungen
    } { $side ->
        [left] links
        [right] rechts
       *[center] in der Mitte
    }{ $flow ->
        [around] , vom Text umflossen
        [apart] , vom Text abgesetzt
       *[none] {""}
    }.
figures-text = Text
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Textumfluss
    }
figures-flow-format = Wie der Dokumenttyp
figures-flow-around = Umfließt sie
figures-flow-apart = Steht abgesetzt
figures-beside = Neben die vorige stellen

## A formula in the line, and an equation on a line of its own.

figures-formula = Formel
figures-equation = Gleichung
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Hier kann keine Gleichung stehen
figures-formula-field = Formel (TeX)
figures-formula-empty = Was geschrieben wird, erscheint hier so, wie es stehen wird.
figures-formula-hint = Geschrieben wie in TeX. Eingabe, wenn fertig; Esc lässt es, wie es war.
figures-equation-hint = Geschrieben wie in TeX. Eingabe, wenn fertig; Umschalt+Eingabe für eine neue Zeile; Esc lässt es, wie es war.
figures-formula-unread = Die Formel konnte nicht gelesen werden.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formeln können nicht gezeigt werden: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = Formel
figures-equation-blank = Eine Gleichung

## What can be put into a formula by pressing.

figures-sign-raised = Hochgestellt
figures-sign-lowered = Tiefgestellt
figures-sign-fraction = Bruch
figures-sign-root = Wurzel
figures-sign-sum = Summe
figures-sign-integral = Integral
figures-sign-brackets = Große Klammern
figures-sign-alpha = Alpha
figures-sign-beta = Beta
figures-sign-gamma = Gamma
figures-sign-lambda = Lambda
figures-sign-pi = Pi
figures-sign-sigma = Sigma
figures-sign-less-or-equal = Kleiner oder gleich
figures-sign-greater-or-equal = Größer oder gleich
figures-sign-not-equal = Ungleich
figures-sign-nearly-equal = Ungefähr gleich
figures-sign-times = Mal
figures-sign-plus-or-minus = Plus oder minus
figures-sign-arrow = Pfeil
figures-sign-infinity = Unendlich
figures-sign-words = Text
figures-may-break = Darf hier umbrechen
figures-may-break-not-here = In einem Bruch, in geschweiften Klammern und in mitwachsenden Klammern kann eine Formel nicht umbrechen.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Gezeigt als
figures-form-full = Das Wort und die Nummer
figures-form-number = Die Nummer allein
figures-form-equation = Die Nummer, wie sie bei der Gleichung steht
figures-form-its-number = Seine Nummer
figures-form-its-name = Sein Name
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Die Seitenzahl
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = Seite von { $what }
# The same of words in a text that are made a target.
figures-page-of-words = Seite von „{ $words }“
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } bei „{ $words }“
figures-go-to = Zu dem gehen, worauf er verweist
figures-pointed-gone = Worauf dies verweist, ist nicht mehr im Dokument
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Worauf dies verweist, hat keine Nummer
figures-point-elsewhere = Auf etwas anderes verweisen…

## Choosing what a cross-reference refers to.

figures-targets = Wählen, worauf verwiesen wird
figures-targets-placeholder = Bild, Tabelle, Gleichung, Teil oder Stelle im Text
figures-targets-search = Durchsuchen, worauf verwiesen werden kann
figures-targets-results = Ergebnisse
figures-targets-figures = Bilder
figures-targets-tables = Tabellen
figures-targets-equations = Gleichungen
figures-targets-parts = Teile des Dokuments
figures-targets-words = Stellen im Text
figures-targets-figure-unsaid = Ein Bild ohne Beschriftung
figures-targets-table-unsaid = Eine Tabelle ohne Beschriftung
figures-targets-no-match = Keine Treffer
figures-targets-none = Es gibt noch nichts, worauf verwiesen werden könnte: kein Bild, keine Tabelle, keine nummerierte Gleichung, keinen Teil mit Namen, keine Wörter, die zum Ziel gemacht sind.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Anhand der Seitenzahl

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Seitenzahl
figures-field-pages = Anzahl der Seiten
figures-field-title = Titel
figures-field-subtitle = Untertitel
figures-field-author = Autor
figures-field-date = Datum
figures-field-place = Ort
figures-field-affiliation = Institution
figures-field-email = E-Mail
figures-field-publisher = Verlag
figures-field-edition = Auflage
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Seite des nächsten Rahmens
figures-field-previous = Seite des vorigen Rahmens
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Seiten der Anmerkungen
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Laufende Nummer
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }, Name
figures-field-level-number = { $level }, Nummer
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Ebene { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Name
figures-field-number = Nummer
# Over how a count can be written: 1, i, a.
figures-field-written = Geschrieben als
# Which field it is, in the menu of a field in the text.
figures-field-shows = Zeigt
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Davor und danach…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Vor und nach { $field }
figures-field-before = Davor
figures-field-after = Danach

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Das Bild ist nicht auf diesem Gerät
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Das Bild konnte nicht gelesen werden: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Fassungen
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
