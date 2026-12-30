# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Immagine
figures-width = Larghezza
figures-width-third = Un terzo
figures-width-half = Metà
figures-width-three-quarters = Tre quarti
figures-width-whole = Intera
figures-shows = Descrizione
figures-shows-placeholder = Descrivi l'immagine
figures-another-picture = Un'altra immagine…
figures-remove = Togli l'immagine
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Didascalia
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Didascalia breve
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Scegli un'immagine
# What the files that can be chosen there are called.
figures-picture-files = Immagini

## The images of the library, as the text reads them.

figures-picture-not-taken = L'immagine non si è potuta aggiungere
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Un'immagine non può stare qui
figures-picture-not-kept = La didascalia non si è potuta conservare

## Where a figure, a table or an equation stands.

figures-stands = Sta
figures-stands-in-row = accanto ad altre, in fila
figures-stands-alone = Di nuovo da sola
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Posizione
    }
figures-side-format = Come il tipo di documento
figures-side-left = A sinistra
figures-side-middle = In mezzo
figures-side-right = A destra
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Il tipo di documento mette { $kind ->
        [figure] le immagini
        [table] le tabelle
       *[equation] le equazioni
    } { $side ->
        [left] a sinistra
        [right] a destra
       *[center] al centro
    }{ $flow ->
        [around] , con il testo che scorre loro intorno
        [apart] , separate dal testo
       *[none] {""}
    }.
figures-text = Testo
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Testo intorno
    }
figures-flow-format = Come il tipo di documento
figures-flow-around = Scorre intorno
figures-flow-apart = Sta staccato
figures-beside = Mettila accanto alla precedente

## A formula in the line, and an equation on a line of its own.

figures-formula = Formula
figures-equation = Equazione
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Un'equazione non può stare qui
figures-formula-field = Formula (TeX)
figures-formula-empty = Ciò che si scrive è mostrato qui come apparirà.
figures-formula-hint = Scritta come in TeX. Invio quando è pronta, Esc per lasciarla com'era.
figures-equation-hint = Scritta come in TeX. Invio quando è pronta, Maiusc+Invio per andare a capo, Esc per lasciarla com'era.
figures-formula-unread = La formula non si è potuta leggere.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Le formule non si possono mostrare: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formula
figures-equation-blank = Un'equazione

## What can be put into a formula by pressing.

figures-sign-raised = Apice
figures-sign-lowered = Pedice
figures-sign-fraction = Frazione
figures-sign-root = Radice
figures-sign-sum = Sommatoria
figures-sign-integral = Integrale
figures-sign-brackets = Parentesi grandi
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi greco
figures-sign-sigma = sigma
figures-sign-less-or-equal = Minore o uguale
figures-sign-greater-or-equal = Maggiore o uguale
figures-sign-not-equal = Diverso
figures-sign-nearly-equal = Circa uguale
figures-sign-times = Per
figures-sign-plus-or-minus = Più o meno
figures-sign-arrow = Freccia
figures-sign-infinity = Infinito
figures-sign-words = Testo
figures-may-break = Può andare a capo qui
figures-may-break-not-here = Una formula non può andare a capo dentro una frazione, né dentro graffe o parentesi che si allungano.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Mostrato come
figures-form-full = La parola e il numero
figures-form-number = Solo il numero
figures-form-equation = Il numero come sta accanto all'equazione
figures-form-its-number = Il suo numero
figures-form-its-name = Il suo nome
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Il suo numero di pagina
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = pagina di { $what }
# The same of words in a text that are made a target.
figures-page-of-words = pagina di «{ $words }»
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } a «{ $words }»
figures-go-to = Vai a ciò a cui rimanda
figures-pointed-gone = Ciò a cui rimanda non è più nel documento
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Ciò a cui questo rimanda non ha un numero
figures-point-elsewhere = Rimanda ad altro…

## Choosing what a cross-reference refers to.

figures-targets = Scegli a che cosa rimandare
figures-targets-placeholder = Immagine, tabella, equazione, parte o punto del testo
figures-targets-search = Cerca a che cosa si può rimandare
figures-targets-results = Risultati
figures-targets-figures = Immagini
figures-targets-tables = Tabelle
figures-targets-equations = Equazioni
figures-targets-parts = Parti del documento
figures-targets-words = Punti del testo
figures-targets-figure-unsaid = Un'immagine senza didascalia
figures-targets-table-unsaid = Una tabella senza didascalia
figures-targets-no-match = Nessun risultato
figures-targets-none = Non c'è ancora nulla a cui rimandare: nessuna immagine, nessuna tabella, nessuna equazione numerata, nessuna parte con un nome, nessuna parola resa destinazione.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Con il suo numero di pagina

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Numero di pagina
figures-field-pages = Totale delle pagine
figures-field-title = Titolo
figures-field-subtitle = Sottotitolo
figures-field-author = Autore
figures-field-date = Data
figures-field-place = Luogo
figures-field-affiliation = Affiliazione
figures-field-email = E-mail
figures-field-publisher = Editore
figures-field-edition = Edizione
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Pagina della cornice successiva
figures-field-previous = Pagina della cornice precedente
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Pagine delle note
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Numero progressivo
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = Nome { $level }
figures-field-level-number = Numero { $level }
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Livello { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Nome
figures-field-number = Numero
# Over how a count can be written: 1, i, a.
figures-field-written = Scritto come
# Which field it is, in the menu of a field in the text.
figures-field-shows = Mostra
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Prima e dopo…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Prima e dopo: { $field }
figures-field-before = Prima
figures-field-after = Dopo

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = L'immagine non è su questo dispositivo
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = L'immagine non si è potuta leggere: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versioni
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
