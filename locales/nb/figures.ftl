# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Bilde
figures-width = Bredde
figures-width-third = En tredel
figures-width-half = Halv
figures-width-three-quarters = Tre firedeler
figures-width-whole = Hel
figures-shows = Beskrivelse
figures-shows-placeholder = Beskriv bildet
figures-another-picture = Et annet bilde …
figures-remove = Fjern bildet
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Bildetekst
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Kort bildetekst
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Velg et bilde
# What the files that can be chosen there are called.
figures-picture-files = Bilder

## The images of the library, as the text reads them.

figures-picture-not-taken = Bildet kunne ikke legges til
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Et bilde kan ikke stå her
figures-picture-not-kept = Bildeteksten kunne ikke lagres

## Where a figure, a table or an equation stands.

figures-stands = Står
figures-stands-in-row = ved siden av andre, i en rad
figures-stands-alone = For seg selv igjen
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Plassering
    }
figures-side-format = Som dokumenttypen
figures-side-left = Venstre
figures-side-middle = Midten
figures-side-right = Høyre
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Dokumenttypen har { $kind ->
        [figure] bilder
        [table] tabeller
       *[equation] ligninger
    } { $side ->
        [left] til venstre
        [right] til høyre
       *[center] i midten
    }{ $flow ->
        [around] , med teksten rundt seg
        [apart] , atskilt fra teksten
       *[none] {""}
    }.
figures-text = Tekst
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Tekstbryting
    }
figures-flow-format = Som dokumenttypen
figures-flow-around = Flyter rundt
figures-flow-apart = Står for seg
figures-beside = Sett den ved siden av den foran

## A formula in the line, and an equation on a line of its own.

figures-formula = Formel
figures-equation = Ligning
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = En ligning kan ikke stå her
figures-formula-field = Formel (TeX)
figures-formula-empty = Det som skrives, vises her slik det vil stå.
figures-formula-hint = Skrives som i TeX. Enter når du er ferdig, Escape for å la den være som den var.
figures-equation-hint = Skrives som i TeX. Enter når du er ferdig, Shift+Enter for ny linje, Escape for å la den være som den var.
figures-formula-unread = Formelen kunne ikke leses.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formler kan ikke vises: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formel
figures-equation-blank = En ligning

## What can be put into a formula by pressing.

figures-sign-raised = Hevet skrift
figures-sign-lowered = Senket skrift
figures-sign-fraction = Brøk
figures-sign-root = Rot
figures-sign-sum = Sum
figures-sign-integral = Integral
figures-sign-brackets = Store parenteser
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Mindre enn eller lik
figures-sign-greater-or-equal = Større enn eller lik
figures-sign-not-equal = Ikke lik
figures-sign-nearly-equal = Omtrent lik
figures-sign-times = Ganger
figures-sign-plus-or-minus = Pluss eller minus
figures-sign-arrow = Pil
figures-sign-infinity = Uendelig
figures-sign-words = Tekst
figures-may-break = Kan brytes her
figures-may-break-not-here = En formel kan ikke brytes inne i en brøk, klammer eller parenteser som vokser.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Vises som
figures-form-full = Ordet og nummeret
figures-form-number = Bare nummeret
figures-form-equation = Nummeret slik det står ved ligningen
figures-form-its-number = Nummeret
figures-form-its-name = Navnet
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Sidetallet
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = siden til { $what }
# The same of words in a text that are made a target.
figures-page-of-words = siden til «{ $words }»
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } ved «{ $words }»
figures-go-to = Gå til det den viser til
figures-pointed-gone = Det denne viser til, er ikke lenger i dokumentet
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Det denne viser til, har ikke noe nummer
figures-point-elsewhere = Vis til noe annet …

## Choosing what a cross-reference refers to.

figures-targets = Velg hva det skal vises til
figures-targets-placeholder = Bilde, tabell, ligning, del eller sted i teksten
figures-targets-search = Søk i det som kan vises til
figures-targets-results = Resultater
figures-targets-figures = Bilder
figures-targets-tables = Tabeller
figures-targets-equations = Ligninger
figures-targets-parts = Deler av dokumentet
figures-targets-words = Steder i teksten
figures-targets-figure-unsaid = Et bilde uten bildetekst
figures-targets-table-unsaid = En tabell uten tabelltekst
figures-targets-no-match = Ingen treff
figures-targets-none = Det er ingenting å vise til ennå: ikke noe bilde, ingen tabell, ingen nummerert ligning, ingen del med navn, ingen ord som er gjort til mål.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Med sidetallet

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Sidetall
figures-field-pages = Antall sider
figures-field-title = Tittel
figures-field-subtitle = Undertittel
figures-field-author = Forfatter
figures-field-date = Dato
figures-field-place = Sted
figures-field-affiliation = Tilknytning
figures-field-email = E-post
figures-field-publisher = Forlag
figures-field-edition = Utgave
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Siden til neste boks
figures-field-previous = Siden til forrige boks
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Sidene notene hører til
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Løpenummer
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }, navn
figures-field-level-number = { $level }, nummer
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Nivå { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Navn
figures-field-number = Nummer
# Over how a count can be written: 1, i, a.
figures-field-written = Skrives som
# Which field it is, in the menu of a field in the text.
figures-field-shows = Viser
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Foran og etter …
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Foran og etter { $field }
figures-field-before = Foran
figures-field-after = Etter

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Bildet finnes ikke på denne enheten
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Bildet kunne ikke leses: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versjoner
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
