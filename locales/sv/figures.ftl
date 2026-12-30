# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Bild
figures-width = Bredd
figures-width-third = En tredjedel
figures-width-half = Hälften
figures-width-three-quarters = Tre fjärdedelar
figures-width-whole = Hela
figures-shows = Beskrivning
figures-shows-placeholder = Beskriv bilden
figures-another-picture = En annan bild…
figures-remove = Ta bort bilden
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Bildtext
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Kort bildtext
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Välj en bild
# What the files that can be chosen there are called.
figures-picture-files = Bilder

## The images of the library, as the text reads them.

figures-picture-not-taken = Bilden kunde inte läggas till
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = En bild kan inte stå här
figures-picture-not-kept = Bildtexten kunde inte sparas

## Where a figure, a table or an equation stands.

figures-stands = Står
figures-stands-in-row = bredvid andra, i en rad
figures-stands-alone = För sig själv igen
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Placering
    }
figures-side-format = Som dokumenttypen
figures-side-left = Vänster
figures-side-middle = Mitten
figures-side-right = Höger
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Dokumenttypen har { $kind ->
        [figure] bilder
        [table] tabeller
       *[equation] ekvationer
    } { $side ->
        [left] till vänster
        [right] till höger
       *[center] i mitten
    }{ $flow ->
        [around] , med texten flytande runt dem
        [apart] , åtskilda från texten
       *[none] {""}
    }.
figures-text = Text
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Figursättning
    }
figures-flow-format = Som dokumenttypen
figures-flow-around = Flyter runt den
figures-flow-apart = Står för sig
figures-beside = Ställ den bredvid den föregående

## A formula in the line, and an equation on a line of its own.

figures-formula = Formel
figures-equation = Ekvation
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = En ekvation kan inte stå här
figures-formula-field = Formel (TeX)
figures-formula-empty = Det som skrivs visas här som det kommer att stå.
figures-formula-hint = Skrivs som i TeX. Retur när du är klar, Esc för att lämna den som den var.
figures-equation-hint = Skrivs som i TeX. Retur när du är klar, Skift+Retur för ny rad, Esc för att lämna den som den var.
figures-formula-unread = Formeln kunde inte läsas.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formler kan inte visas: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formel
figures-equation-blank = En ekvation

## What can be put into a formula by pressing.

figures-sign-raised = Upphöjt
figures-sign-lowered = Nedsänkt
figures-sign-fraction = Bråk
figures-sign-root = Rot
figures-sign-sum = Summa
figures-sign-integral = Integral
figures-sign-brackets = Stora parenteser
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Mindre än eller lika med
figures-sign-greater-or-equal = Större än eller lika med
figures-sign-not-equal = Inte lika med
figures-sign-nearly-equal = Ungefär lika med
figures-sign-times = Gånger
figures-sign-plus-or-minus = Plus eller minus
figures-sign-arrow = Pil
figures-sign-infinity = Oändlighet
figures-sign-words = Text
figures-may-break = Får brytas här
figures-may-break-not-here = En formel kan inte brytas inuti ett bråk, klammer eller parenteser som växer.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Visas som
figures-form-full = Ordet och numret
figures-form-number = Bara numret
figures-form-equation = Numret som det står vid ekvationen
figures-form-its-number = Dess nummer
figures-form-its-name = Dess namn
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Dess sidnummer
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = sidan med { $what }
# The same of words in a text that are made a target.
figures-page-of-words = sidan med ”{ $words }”
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } vid ”{ $words }”
figures-go-to = Gå till det den hänvisar till
figures-pointed-gone = Det den här hänvisar till finns inte längre i dokumentet
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Det som det här hänvisar till har inget nummer
figures-point-elsewhere = Hänvisa till något annat…

## Choosing what a cross-reference refers to.

figures-targets = Välj vad som ska hänvisas till
figures-targets-placeholder = Bild, tabell, ekvation, del eller ställe i texten
figures-targets-search = Sök bland det som kan hänvisas till
figures-targets-results = Träffar
figures-targets-figures = Bilder
figures-targets-tables = Tabeller
figures-targets-equations = Ekvationer
figures-targets-parts = Delar av dokumentet
figures-targets-words = Ställen i texten
figures-targets-figure-unsaid = En bild utan bildtext
figures-targets-table-unsaid = En tabell utan tabelltext
figures-targets-no-match = Inga träffar
figures-targets-none = Det finns inget att hänvisa till än: ingen bild, ingen tabell, ingen numrerad ekvation, ingen del med namn, inga ord som gjorts till mål.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Med dess sidnummer

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Sidnummer
figures-field-pages = Antal sidor
figures-field-title = Titel
figures-field-subtitle = Undertitel
figures-field-author = Författare
figures-field-date = Datum
figures-field-place = Ort
figures-field-affiliation = Tillhörighet
figures-field-email = E-post
figures-field-publisher = Förlag
figures-field-edition = Upplaga
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Sidan med nästa ruta
figures-field-previous = Sidan med föregående ruta
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Noternas sidor
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Löpnummer
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }, namn
figures-field-level-number = { $level }, nummer
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Nivå { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Namn
figures-field-number = Nummer
# Over how a count can be written: 1, i, a.
figures-field-written = Skrivs som
# Which field it is, in the menu of a field in the text.
figures-field-shows = Visar
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Före och efter…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Före och efter { $field }
figures-field-before = Före
figures-field-after = Efter

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Bilden finns inte på den här enheten
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Bilden kunde inte läsas: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versioner
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
