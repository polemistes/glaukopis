# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Billede
figures-width = Bredde
figures-width-third = En tredjedel
figures-width-half = Halv
figures-width-three-quarters = Tre fjerdedele
figures-width-whole = Hel
figures-shows = Beskrivelse
figures-shows-placeholder = Beskriv billedet
figures-another-picture = Et andet billede…
figures-remove = Fjern billedet
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Billedtekst
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Kort billedtekst
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Vælg et billede
# What the files that can be chosen there are called.
figures-picture-files = Billeder

## The images of the library, as the text reads them.

figures-picture-not-taken = Billedet kunne ikke tilføjes
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Et billede kan ikke stå her
figures-picture-not-kept = Billedteksten kunne ikke gemmes

## Where a figure, a table or an equation stands.

figures-stands = Står
figures-stands-in-row = ved siden af andre, i en række
figures-stands-alone = For sig selv igen
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Placering
    }
figures-side-format = Som dokumenttypen
figures-side-left = Venstre
figures-side-middle = Midten
figures-side-right = Højre
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Dokumenttypen har { $kind ->
        [figure] billeder
        [table] tabeller
       *[equation] ligninger
    } { $side ->
        [left] til venstre
        [right] til højre
       *[center] i midten
    }{ $flow ->
        [around] , med teksten løbende omkring dem
        [apart] , adskilt fra teksten
       *[none] {""}
    }.
figures-text = Tekst
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Tekstombrydning
    }
figures-flow-format = Som dokumenttypen
figures-flow-around = Løber omkring
figures-flow-apart = Står for sig
figures-beside = Sæt den ved siden af den foregående

## A formula in the line, and an equation on a line of its own.

figures-formula = Formel
figures-equation = Ligning
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = En ligning kan ikke stå her
figures-formula-field = Formel (TeX)
figures-formula-empty = Det, der skrives, vises her, som det kommer til at stå.
figures-formula-hint = Skrives som i TeX. Enter, når du er færdig, Esc for at lade den stå, som den var.
figures-equation-hint = Skrives som i TeX. Enter, når du er færdig, Skift+Enter for en ny linje, Esc for at lade den stå, som den var.
figures-formula-unread = Formlen kunne ikke læses.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formler kan ikke vises: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formel
figures-equation-blank = En ligning

## What can be put into a formula by pressing.

figures-sign-raised = Hævet skrift
figures-sign-lowered = Sænket skrift
figures-sign-fraction = Brøk
figures-sign-root = Rod
figures-sign-sum = Sum
figures-sign-integral = Integral
figures-sign-brackets = Store parenteser
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Mindre end eller lig med
figures-sign-greater-or-equal = Større end eller lig med
figures-sign-not-equal = Ikke lig med
figures-sign-nearly-equal = Omtrent lig med
figures-sign-times = Gange
figures-sign-plus-or-minus = Plus eller minus
figures-sign-arrow = Pil
figures-sign-infinity = Uendelig
figures-sign-words = Tekst
figures-may-break = Må deles her
figures-may-break-not-here = En formel kan ikke deles inden i en brøk, i krøllede parenteser eller i parenteser, der vokser.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Vises som
figures-form-full = Ordet og tallet
figures-form-number = Tallet alene
figures-form-equation = Tallet, som det står ved ligningen
figures-form-its-number = Nummeret
figures-form-its-name = Navnet
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Sidetallet
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = siden med { $what }
# The same of words in a text that are made a target.
figures-page-of-words = siden med »{ $words }«
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } ved »{ $words }«
figures-go-to = Gå til det, den henviser til
figures-pointed-gone = Det, denne henviser til, er ikke længere i dokumentet
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Det, denne henviser til, har intet nummer
figures-point-elsewhere = Henvis til noget andet…

## Choosing what a cross-reference refers to.

figures-targets = Vælg, hvad der skal henvises til
figures-targets-placeholder = Billede, tabel, ligning, del eller sted i teksten
figures-targets-search = Søg i det, der kan henvises til
figures-targets-results = Resultater
figures-targets-figures = Billeder
figures-targets-tables = Tabeller
figures-targets-equations = Ligninger
figures-targets-parts = Dele af dokumentet
figures-targets-words = Steder i teksten
figures-targets-figure-unsaid = Et billede uden billedtekst
figures-targets-table-unsaid = En tabel uden tabeltekst
figures-targets-no-match = Intet fundet
figures-targets-none = Der er intet at henvise til endnu: intet billede, ingen tabel, ingen nummereret ligning, ingen del med et navn, ingen ord gjort til mål.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Med sidetallet

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Sidetal
figures-field-pages = Antal sider
figures-field-title = Titel
figures-field-subtitle = Undertitel
figures-field-author = Forfatter
figures-field-date = Dato
figures-field-place = Sted
figures-field-affiliation = Tilhørsforhold
figures-field-email = E-mail
figures-field-publisher = Forlag
figures-field-edition = Udgave
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Siden med næste boks
figures-field-previous = Siden med forrige boks
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Noternes sider
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Løbenummer
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }, navn
figures-field-level-number = { $level }, nummer
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Niveau { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Navn
figures-field-number = Nummer
# Over how a count can be written: 1, i, a.
figures-field-written = Skrevet som
# Which field it is, in the menu of a field in the text.
figures-field-shows = Viser
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Før og efter…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Før og efter { $field }
figures-field-before = Før
figures-field-after = Efter

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Billedet er ikke på denne enhed
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Billedet kunne ikke læses: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versioner
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
