# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Kuva
figures-width = Leveys
figures-width-third = Kolmasosa
figures-width-half = Puolet
figures-width-three-quarters = Kolme neljäsosaa
figures-width-whole = Koko
figures-shows = Kuvaus
figures-shows-placeholder = Kuvaile kuvaa
figures-another-picture = Toinen kuva…
figures-remove = Poista kuva
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Kuvateksti
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Lyhyt kuvateksti
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Valitse kuva
# What the files that can be chosen there are called.
figures-picture-files = Kuvat

## The images of the library, as the text reads them.

figures-picture-not-taken = Kuvaa ei voitu lisätä
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Kuva ei voi olla tässä
figures-picture-not-kept = Kuvatekstiä ei voitu säilyttää

## Where a figure, a table or an equation stands.

figures-stands = Paikka
figures-stands-in-row = muiden vieressä, rivissä
figures-stands-alone = Taas yksinään
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Sijainti
    }
figures-side-format = Kuten asiakirjatyypissä
figures-side-left = Vasemmalla
figures-side-middle = Keskellä
figures-side-right = Oikealla
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Asiakirjatyypissä { $kind ->
        [figure] kuvat
        [table] taulukot
       *[equation] yhtälöt
    } ovat { $side ->
        [left] vasemmalla
        [right] oikealla
       *[center] keskellä
    }{ $flow ->
        [around] , ja teksti kiertää ne
        [apart] , erillään tekstistä
       *[none] {""}
    }.
figures-text = Teksti
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Tekstin kierto
    }
figures-flow-format = Kuten asiakirjatyypissä
figures-flow-around = Kiertää sen
figures-flow-apart = On erillään
figures-beside = Pane se edellisen viereen

## A formula in the line, and an equation on a line of its own.

figures-formula = Kaava
figures-equation = Yhtälö
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Yhtälö ei voi olla tässä
figures-formula-field = Kaava (TeX)
figures-formula-empty = Kirjoitettu näkyy tässä sellaisena kuin siitä tulee.
figures-formula-hint = Kirjoitetaan kuten TeXissä. Enter, kun valmis; Esc jättää ennalleen.
figures-equation-hint = Kirjoitetaan kuten TeXissä. Enter, kun valmis; Vaihto+Enter tekee uuden rivin; Esc jättää ennalleen.
figures-formula-unread = Kaavaa ei voitu lukea.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Kaavoja ei voi näyttää: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = kaava
figures-equation-blank = Yhtälö

## What can be put into a formula by pressing.

figures-sign-raised = Yläindeksi
figures-sign-lowered = Alaindeksi
figures-sign-fraction = Murtoluku
figures-sign-root = Juuri
figures-sign-sum = Summa
figures-sign-integral = Integraali
figures-sign-brackets = Suuret sulkeet
figures-sign-alpha = alfa
figures-sign-beta = beeta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pii
figures-sign-sigma = sigma
figures-sign-less-or-equal = Pienempi tai yhtä suuri
figures-sign-greater-or-equal = Suurempi tai yhtä suuri
figures-sign-not-equal = Erisuuri
figures-sign-nearly-equal = Likimain yhtä suuri
figures-sign-times = Kertomerkki
figures-sign-plus-or-minus = Plusmiinus
figures-sign-arrow = Nuoli
figures-sign-infinity = Ääretön
figures-sign-words = Teksti
figures-may-break = Voi katketa tästä
figures-may-break-not-here = Kaava ei voi katketa murtoluvun, aaltosulkeiden eikä kasvavien sulkeiden sisällä.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Näytetään
figures-form-full = Sana ja numero
figures-form-number = Pelkkä numero
figures-form-equation = Numero niin kuin se on yhtälön vieressä
figures-form-its-number = Sen numero
figures-form-its-name = Sen nimi
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Sen sivunumero
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = sivu: { $what }
# The same of words in a text that are made a target.
figures-page-of-words = sivu: ”{ $words }”
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name }: ”{ $words }”
figures-go-to = Siirry viittauksen kohteeseen
figures-pointed-gone = Viittauksen kohde ei ole enää asiakirjassa
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Viittauksen kohteella ei ole numeroa
figures-point-elsewhere = Viittaa johonkin muuhun…

## Choosing what a cross-reference refers to.

figures-targets = Valitse viittauksen kohde
figures-targets-placeholder = Kuva, taulukko, yhtälö, osa tai tekstin kohta
figures-targets-search = Etsi viittauksen kohteista
figures-targets-results = Tulokset
figures-targets-figures = Kuvat
figures-targets-tables = Taulukot
figures-targets-equations = Yhtälöt
figures-targets-parts = Asiakirjan osat
figures-targets-words = Tekstin kohdat
figures-targets-figure-unsaid = Kuva ilman kuvatekstiä
figures-targets-table-unsaid = Taulukko ilman taulukkotekstiä
figures-targets-no-match = Ei osumia
figures-targets-none = Vielä ei ole mitään, mihin viitata: ei kuvaa, taulukkoa, numeroitua yhtälöä, nimettyä osaa eikä kohteeksi tehtyjä sanoja.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Sivunumerolla

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Sivunumero
figures-field-pages = Sivumäärä
figures-field-title = Pääotsikko
figures-field-subtitle = Alaotsikko
figures-field-author = Kirjoittaja
figures-field-date = Päiväys
figures-field-place = Paikka
figures-field-affiliation = Taustaorganisaatio
figures-field-email = Sähköposti
figures-field-publisher = Kustantaja
figures-field-edition = Painos
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Seuraavan kehyksen sivu
figures-field-previous = Edellisen kehyksen sivu
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Viitteiden sivut
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Juokseva numero
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }: nimi
figures-field-level-number = { $level }: numero
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Taso { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Nimi
figures-field-number = Numero
# Over how a count can be written: 1, i, a.
figures-field-written = Kirjoitetaan
# Which field it is, in the menu of a field in the text.
figures-field-shows = Näyttää
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Edellä ja jäljessä…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Edellä ja jäljessä: { $field }
figures-field-before = Edellä
figures-field-after = Jäljessä

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Kuva ei ole tällä laitteella
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Kuvaa ei voitu lukea: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versiot
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
