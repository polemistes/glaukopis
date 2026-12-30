# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Afbeelding
figures-width = Breedte
figures-width-third = Een derde
figures-width-half = De helft
figures-width-three-quarters = Driekwart
figures-width-whole = Volledig
figures-shows = Beschrijving
figures-shows-placeholder = Beschrijf de afbeelding
figures-another-picture = Een andere afbeelding…
figures-remove = De afbeelding verwijderen
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Bijschrift
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Kort bijschrift
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Een afbeelding kiezen
# What the files that can be chosen there are called.
figures-picture-files = Afbeeldingen

## The images of the library, as the text reads them.

figures-picture-not-taken = De afbeelding kon niet worden toegevoegd
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Een afbeelding kan hier niet staan
figures-picture-not-kept = Het bijschrift kon niet worden bewaard

## Where a figure, a table or an equation stands.

figures-stands = Staat
figures-stands-in-row = naast andere, in een rij
figures-stands-alone = Weer op zichzelf
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Positie
    }
figures-side-format = Zoals het documenttype
figures-side-left = Links
figures-side-middle = Midden
figures-side-right = Rechts
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Het documenttype heeft { $kind ->
        [figure] afbeeldingen
        [table] tabellen
       *[equation] vergelijkingen
    } { $side ->
        [left] links
        [right] rechts
       *[center] in het midden
    }{ $flow ->
        [around] , met de tekst eromheen
        [apart] , los van de tekst
       *[none] {""}
    }.
figures-text = Tekst
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Tekstomloop
    }
figures-flow-format = Zoals het documenttype
figures-flow-around = Loopt eromheen
figures-flow-apart = Staat los
figures-beside = Naast de vorige zetten

## A formula in the line, and an equation on a line of its own.

figures-formula = Formule
figures-equation = Vergelijking
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Een vergelijking kan hier niet staan
figures-formula-field = Formule (TeX)
figures-formula-empty = Wat wordt geschreven, wordt hier getoond zoals het komt te staan.
figures-formula-hint = Geschreven als in TeX. Enter als het klaar is, Esc om het te laten zoals het was.
figures-equation-hint = Geschreven als in TeX. Enter als het klaar is, Shift+Enter voor een nieuwe regel, Esc om het te laten zoals het was.
figures-formula-unread = De formule kon niet worden gelezen.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formules kunnen niet worden getoond: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formule
figures-equation-blank = Een vergelijking

## What can be put into a formula by pressing.

figures-sign-raised = Superscript
figures-sign-lowered = Subscript
figures-sign-fraction = Breuk
figures-sign-root = Wortel
figures-sign-sum = Som
figures-sign-integral = Integraal
figures-sign-brackets = Grote haakjes
figures-sign-alpha = alfa
figures-sign-beta = bèta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Kleiner dan of gelijk aan
figures-sign-greater-or-equal = Groter dan of gelijk aan
figures-sign-not-equal = Ongelijk aan
figures-sign-nearly-equal = Ongeveer gelijk aan
figures-sign-times = Maal
figures-sign-plus-or-minus = Plus of min
figures-sign-arrow = Pijl
figures-sign-infinity = Oneindig
figures-sign-words = Tekst
figures-may-break = Mag hier worden afgebroken
figures-may-break-not-here = Een formule kan niet worden afgebroken binnen een breuk, accolades of meegroeiende haakjes.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Getoond als
figures-form-full = Het woord en het nummer
figures-form-number = Alleen het nummer
figures-form-equation = Het nummer zoals het bij de vergelijking staat
figures-form-its-number = Zijn nummer
figures-form-its-name = Zijn naam
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Het paginanummer
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = pagina van { $what }
# The same of words in a text that are made a target.
figures-page-of-words = pagina van ‘{ $words }’
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } bij ‘{ $words }’
figures-go-to = Ga naar waar ze naar verwijst
figures-pointed-gone = Waar deze naar verwijst, staat niet meer in het document
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Waar dit naar verwijst, heeft geen nummer
figures-point-elsewhere = Naar iets anders verwijzen…

## Choosing what a cross-reference refers to.

figures-targets = Kies waarnaar wordt verwezen
figures-targets-placeholder = Afbeelding, tabel, vergelijking, onderdeel of plaats in de tekst
figures-targets-search = Zoeken waarnaar kan worden verwezen
figures-targets-results = Resultaten
figures-targets-figures = Afbeeldingen
figures-targets-tables = Tabellen
figures-targets-equations = Vergelijkingen
figures-targets-parts = Delen van het document
figures-targets-words = Plaatsen in de tekst
figures-targets-figure-unsaid = Een afbeelding zonder bijschrift
figures-targets-table-unsaid = Een tabel zonder bijschrift
figures-targets-no-match = Niets gevonden
figures-targets-none = Er is nog niets om naar te verwijzen: geen afbeelding, geen tabel, geen genummerde vergelijking, geen onderdeel met een naam, geen woorden die tot doel zijn gemaakt.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Met het paginanummer

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Paginanummer
figures-field-pages = Aantal pagina's
figures-field-title = Titel
figures-field-subtitle = Ondertitel
figures-field-author = Auteur
figures-field-date = Datum
figures-field-place = Plaats
figures-field-affiliation = Instelling
figures-field-email = E-mail
figures-field-publisher = Uitgever
figures-field-edition = Druk
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Pagina van het volgende kader
figures-field-previous = Pagina van het vorige kader
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Pagina's van de noten
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Volgnummer
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = Naam van { $level }
figures-field-level-number = Nummer van { $level }
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Niveau { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Naam
figures-field-number = Nummer
# Over how a count can be written: 1, i, a.
figures-field-written = Geschreven als
# Which field it is, in the menu of a field in the text.
figures-field-shows = Toont
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Ervoor en erna…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Voor en na { $field }
figures-field-before = Ervoor
figures-field-after = Erna

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = De afbeelding staat niet op dit apparaat
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = De afbeelding kon niet worden gelezen: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versies
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
