# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Obrázek
figures-width = Šířka
figures-width-third = Třetina
figures-width-half = Polovina
figures-width-three-quarters = Tři čtvrtiny
figures-width-whole = Celá
figures-shows = Popis
figures-shows-placeholder = Popište obrázek
figures-another-picture = Jiný obrázek…
figures-remove = Odstranit obrázek
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Popisek
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Krátký popisek
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Vyberte obrázek
# What the files that can be chosen there are called.
figures-picture-files = Obrázky

## The images of the library, as the text reads them.

figures-picture-not-taken = Obrázek nelze přidat
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Obrázek zde stát nemůže
figures-picture-not-kept = Popisek nelze uchovat

## Where a figure, a table or an equation stands.

figures-stands = Stojí
figures-stands-in-row = vedle jiných, v řadě
figures-stands-alone = Opět samostatně
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Poloha
    }
figures-side-format = Podle typu dokumentu
figures-side-left = Vlevo
figures-side-middle = Uprostřed
figures-side-right = Vpravo
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Typ dokumentu má { $kind ->
        [figure] obrázky
        [table] tabulky
       *[equation] rovnice
    } { $side ->
        [left] vlevo
        [right] vpravo
       *[center] uprostřed
    }{ $flow ->
        [around] , text je obtéká
        [apart] , oddělené od textu
       *[none] {""}
    }.
figures-text = Text
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Obtékání textu
    }
figures-flow-format = Podle typu dokumentu
figures-flow-around = Obtéká
figures-flow-apart = Stojí odděleně
figures-beside = Postavit vedle předchozího

## A formula in the line, and an equation on a line of its own.

figures-formula = Vzorec
figures-equation = Rovnice
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Rovnice zde stát nemůže
figures-formula-field = Vzorec (TeX)
figures-formula-empty = Co je napsáno, se zde zobrazí tak, jak bude stát.
figures-formula-hint = Zapsáno jako v TeXu. Enter po dokončení, Esc ponechá vše, jak bylo.
figures-equation-hint = Zapsáno jako v TeXu. Enter po dokončení, Shift+Enter pro nový řádek, Esc ponechá vše, jak bylo.
figures-formula-unread = Vzorec nelze přečíst.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Vzorce nelze zobrazit: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = vzorec
figures-equation-blank = Rovnice

## What can be put into a formula by pressing.

figures-sign-raised = Horní index
figures-sign-lowered = Dolní index
figures-sign-fraction = Zlomek
figures-sign-root = Odmocnina
figures-sign-sum = Suma
figures-sign-integral = Integrál
figures-sign-brackets = Velké závorky
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gama
figures-sign-lambda = lambda
figures-sign-pi = pí
figures-sign-sigma = sigma
figures-sign-less-or-equal = Menší nebo rovno
figures-sign-greater-or-equal = Větší nebo rovno
figures-sign-not-equal = Nerovná se
figures-sign-nearly-equal = Přibližně rovno
figures-sign-times = Krát
figures-sign-plus-or-minus = Plus minus
figures-sign-arrow = Šipka
figures-sign-infinity = Nekonečno
figures-sign-words = Text
figures-may-break = Zde lze zalomit
figures-may-break-not-here = Vzorec nelze zalomit uvnitř zlomku, složených závorek ani rostoucích závorek.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Zobrazeno jako
figures-form-full = Slovo a číslo
figures-form-number = Jen číslo
figures-form-equation = Číslo, jak stojí u rovnice
figures-form-its-number = Jeho číslo
figures-form-its-name = Jeho název
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Číslo stránky
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = stránka, kde je { $what }
# The same of words in a text that are made a target.
figures-page-of-words = stránka, kde je „{ $words }“
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } u „{ $words }“
figures-go-to = Přejít na to, nač odkazuje
figures-pointed-gone = Nač tento odkaz míří, už v dokumentu není
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = To, na co se zde odkazuje, nemá číslo
figures-point-elsewhere = Odkázat na něco jiného…

## Choosing what a cross-reference refers to.

figures-targets = Vyberte, nač odkázat
figures-targets-placeholder = Obrázek, tabulka, rovnice, součást nebo místo v textu
figures-targets-search = Hledat, nač lze odkázat
figures-targets-results = Výsledky
figures-targets-figures = Obrázky
figures-targets-tables = Tabulky
figures-targets-equations = Rovnice
figures-targets-parts = Součásti dokumentu
figures-targets-words = Místa v textu
figures-targets-figure-unsaid = Obrázek bez popisku
figures-targets-table-unsaid = Tabulka bez popisku
figures-targets-no-match = Nic neodpovídá
figures-targets-none = Zatím není na co odkazovat: žádný obrázek, žádná tabulka, žádná číslovaná rovnice, žádná součást s názvem, žádná slova označená jako cíl.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Číslem stránky

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Číslo stránky
figures-field-pages = Počet stránek
figures-field-title = Název
figures-field-subtitle = Podnázev
figures-field-author = Autor
figures-field-date = Datum
figures-field-place = Místo
figures-field-affiliation = Pracoviště
figures-field-email = E-mail
figures-field-publisher = Nakladatel
figures-field-edition = Vydání
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Stránka dalšího rámečku
figures-field-previous = Stránka předchozího rámečku
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Stránky poznámek
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Pořadové číslo
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }: název
figures-field-level-number = { $level }: číslo
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Úroveň { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Název
figures-field-number = Číslo
# Over how a count can be written: 1, i, a.
figures-field-written = Psáno jako
# Which field it is, in the menu of a field in the text.
figures-field-shows = Zobrazuje
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Před a za…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Před polem a za ním: { $field }
figures-field-before = Před
figures-field-after = Za

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Obrázek není na tomto zařízení
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Obrázek nelze přečíst: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Verze
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
