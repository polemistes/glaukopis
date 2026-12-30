# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Imagine
figures-width = Lățime
figures-width-third = O treime
figures-width-half = Jumătate
figures-width-three-quarters = Trei sferturi
figures-width-whole = Întreagă
figures-shows = Descriere
figures-shows-placeholder = Descrieți imaginea
figures-another-picture = Altă imagine…
figures-remove = Scoate imaginea
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Legendă
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Legendă scurtă
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Alegeți o imagine
# What the files that can be chosen there are called.
figures-picture-files = Imagini

## The images of the library, as the text reads them.

figures-picture-not-taken = Imaginea nu s-a putut adăuga
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = O imagine nu poate sta aici
figures-picture-not-kept = Legenda nu s-a putut păstra

## Where a figure, a table or an equation stands.

figures-stands = Stă
figures-stands-in-row = alături de altele, într-un rând
figures-stands-alone = Din nou singură
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Poziție
    }
figures-side-format = Ca tipul de document
figures-side-left = La stânga
figures-side-middle = La mijloc
figures-side-right = La dreapta
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Tipul de document așază { $kind ->
        [figure] imaginile
        [table] tabelele
       *[equation] ecuațiile
    } { $side ->
        [left] la stânga
        [right] la dreapta
       *[center] la mijloc
    }{ $flow ->
        [around] , cu textul curgând în jurul lor
        [apart] , despărțite de text
       *[none] {""}
    }.
figures-text = Text
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Încadrarea textului
    }
figures-flow-format = Ca tipul de document
figures-flow-around = Curge în jur
figures-flow-apart = Stă despărțit
figures-beside = Pune-o alături de cea dinainte

## A formula in the line, and an equation on a line of its own.

figures-formula = Formulă
figures-equation = Ecuație
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = O ecuație nu poate sta aici
figures-formula-field = Formulă (TeX)
figures-formula-empty = Ce se scrie se arată aici așa cum va sta.
figures-formula-hint = Scrisă ca în TeX. Enter când e gata, Esc ca să rămână cum era.
figures-equation-hint = Scrisă ca în TeX. Enter când e gata, Shift+Enter pentru un rând nou, Esc ca să rămână cum era.
figures-formula-unread = Formula nu s-a putut citi.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formulele nu se pot arăta: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formulă
figures-equation-blank = O ecuație

## What can be put into a formula by pressing.

figures-sign-raised = Exponent
figures-sign-lowered = Indice
figures-sign-fraction = Fracție
figures-sign-root = Radical
figures-sign-sum = Sumă
figures-sign-integral = Integrală
figures-sign-brackets = Paranteze mari
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gama
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Mai mic sau egal
figures-sign-greater-or-equal = Mai mare sau egal
figures-sign-not-equal = Diferit
figures-sign-nearly-equal = Aproximativ egal
figures-sign-times = Înmulțit
figures-sign-plus-or-minus = Plus sau minus
figures-sign-arrow = Săgeată
figures-sign-infinity = Infinit
figures-sign-words = Text
figures-may-break = Se poate întrerupe aici
figures-may-break-not-here = O formulă nu se poate întrerupe într-o fracție, între acolade sau între paranteze care cresc.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Arătată ca
figures-form-full = Cuvântul și numărul
figures-form-number = Numărul singur
figures-form-equation = Numărul așa cum stă lângă ecuație
figures-form-its-number = Numărul ei
figures-form-its-name = Numele ei
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Numărul paginii ei
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = pagina cu { $what }
# The same of words in a text that are made a target.
figures-page-of-words = pagina cu „{ $words }”
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } la „{ $words }”
figures-go-to = Mergi la ținta trimiterii
figures-pointed-gone = Ceea la ce se referă nu mai este în document
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Ceea la ce se referă nu are număr
figures-point-elsewhere = Fă trimitere la altceva…

## Choosing what a cross-reference refers to.

figures-targets = Alegeți la ce să se refere
figures-targets-placeholder = Imagine, tabel, ecuație, parte sau loc din text
figures-targets-search = Caută la ce se poate face trimitere
figures-targets-results = Rezultate
figures-targets-figures = Imagini
figures-targets-tables = Tabele
figures-targets-equations = Ecuații
figures-targets-parts = Părți ale documentului
figures-targets-words = Locuri din text
figures-targets-figure-unsaid = O imagine fără legendă
figures-targets-table-unsaid = Un tabel fără legendă
figures-targets-no-match = Nicio potrivire
figures-targets-none = Nu este încă nimic la care să se facă trimitere: nicio imagine, niciun tabel, nicio ecuație numerotată, nicio parte cu nume, niciun cuvânt făcut țintă.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Prin numărul paginii

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Numărul paginii
figures-field-pages = Numărul de pagini
figures-field-title = Titlu
figures-field-subtitle = Subtitlu
figures-field-author = Autor
figures-field-date = Dată
figures-field-place = Loc
figures-field-affiliation = Afiliere
figures-field-email = E-mail
figures-field-publisher = Editură
figures-field-edition = Ediție
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Pagina casetei următoare
figures-field-previous = Pagina casetei precedente
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Paginile notelor
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Număr de ordine
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }: nume
figures-field-level-number = { $level }: număr
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Nivelul { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Nume
figures-field-number = Număr
# Over how a count can be written: 1, i, a.
figures-field-written = Scris ca
# Which field it is, in the menu of a field in the text.
figures-field-shows = Arată
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Înainte și după…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Înainte și după { $field }
figures-field-before = Înainte
figures-field-after = După

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Imaginea nu este pe acest dispozitiv
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Imaginea nu s-a putut citi: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versiuni
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
