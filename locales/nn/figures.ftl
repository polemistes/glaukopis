# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Bilete
figures-width = Breidd
figures-width-third = Ein tredel
figures-width-half = Halv
figures-width-three-quarters = Tre firedelar
figures-width-whole = Heil
figures-shows = Skildring
figures-shows-placeholder = Skildre biletet
figures-another-picture = Eit anna bilete …
figures-remove = Fjern biletet
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Bilettekst
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Kort bilettekst
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Vel eit bilete
# What the files that can be chosen there are called.
figures-picture-files = Bilete

## The images of the library, as the text reads them.

figures-picture-not-taken = Biletet kunne ikkje leggjast til
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Eit bilete kan ikkje stå her
figures-picture-not-kept = Biletteksten kunne ikkje lagrast

## Where a figure, a table or an equation stands.

figures-stands = Står
figures-stands-in-row = ved sida av andre, i ei rad
figures-stands-alone = For seg sjølv igjen
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Plassering
    }
figures-side-format = Som dokumenttypen
figures-side-left = Venstre
figures-side-middle = Midten
figures-side-right = Høgre
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Dokumenttypen har { $kind ->
        [figure] bilete
        [table] tabellar
       *[equation] likningar
    } { $side ->
        [left] til venstre
        [right] til høgre
       *[center] i midten
    }{ $flow ->
        [around] , med teksten rundt seg
        [apart] , skilt frå teksten
       *[none] {""}
    }.
figures-text = Tekst
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Tekstbryting
    }
figures-flow-format = Som dokumenttypen
figures-flow-around = Flyt rundt
figures-flow-apart = Står for seg
figures-beside = Set den ved sida av den framfor

## A formula in the line, and an equation on a line of its own.

figures-formula = Formel
figures-equation = Likning
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Ei likning kan ikkje stå her
figures-formula-field = Formel (TeX)
figures-formula-empty = Det som blir skrive, blir vist her slik det vil stå.
figures-formula-hint = Skriv som i TeX. Enter når du er ferdig, Escape for å la den vere som den var.
figures-equation-hint = Skriv som i TeX. Enter når du er ferdig, Shift+Enter for ny linje, Escape for å la den vere som den var.
figures-formula-unread = Formelen kunne ikkje lesast.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formlar kan ikkje visast: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formel
figures-equation-blank = Ei likning

## What can be put into a formula by pressing.

figures-sign-raised = Heva skrift
figures-sign-lowered = Senka skrift
figures-sign-fraction = Brøk
figures-sign-root = Rot
figures-sign-sum = Sum
figures-sign-integral = Integral
figures-sign-brackets = Store parentesar
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Mindre enn eller lik
figures-sign-greater-or-equal = Større enn eller lik
figures-sign-not-equal = Ikkje lik
figures-sign-nearly-equal = Om lag lik
figures-sign-times = Gonger
figures-sign-plus-or-minus = Pluss eller minus
figures-sign-arrow = Pil
figures-sign-infinity = Uendeleg
figures-sign-words = Tekst
figures-may-break = Kan brytast her
figures-may-break-not-here = Ein formel kan ikkje brytast inne i ein brøk, klammer eller parentesar som veks.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Vist som
figures-form-full = Ordet og nummeret
figures-form-number = Berre nummeret
figures-form-equation = Nummeret slik det står ved likninga
figures-form-its-number = Nummeret
figures-form-its-name = Namnet
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Sidetalet
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = sida til { $what }
# The same of words in a text that are made a target.
figures-page-of-words = sida til «{ $words }»
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } ved «{ $words }»
figures-go-to = Gå til det den viser til
figures-pointed-gone = Det denne viste til, er ikkje lenger i dokumentet
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Det denne viser til, har ikkje noko nummer
figures-point-elsewhere = Vis til noko anna …

## Choosing what a cross-reference refers to.

figures-targets = Vel kva det skal visast til
figures-targets-placeholder = Bilete, tabell, likning, del eller stad i teksten
figures-targets-search = Søk i det som kan visast til
figures-targets-results = Resultat
figures-targets-figures = Bilete
figures-targets-tables = Tabellar
figures-targets-equations = Likningar
figures-targets-parts = Delar av dokumentet
figures-targets-words = Stader i teksten
figures-targets-figure-unsaid = Eit bilete utan bilettekst
figures-targets-table-unsaid = Ein tabell utan tabelltekst
figures-targets-no-match = Ingen treff
figures-targets-none = Det er ingenting å vise til enno: ikkje noko bilete, ingen tabell, inga nummerert likning, ingen del med namn, ingen ord som er gjorde til mål.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Med sidetalet

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Sidetal
figures-field-pages = Talet på sider
figures-field-title = Tittel
figures-field-subtitle = Undertittel
figures-field-author = Forfattar
figures-field-date = Dato
figures-field-place = Stad
figures-field-affiliation = Tilknyting
figures-field-email = E-post
figures-field-publisher = Forlag
figures-field-edition = Utgåve
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Sida til neste boks
figures-field-previous = Sida til førre boks
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Sidene notane høyrer til
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Løpenummer
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }, namn
figures-field-level-number = { $level }, nummer
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Nivå { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Namn
figures-field-number = Nummer
# Over how a count can be written: 1, i, a.
figures-field-written = Blir skrive som
# Which field it is, in the menu of a field in the text.
figures-field-shows = Viser
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Framfor og etter …
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Framfor og etter { $field }
figures-field-before = Framfor
figures-field-after = Etter

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Biletet finst ikkje på denne eininga
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Biletet kunne ikkje lesast: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versjonar
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
