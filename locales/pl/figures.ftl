# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Obraz
figures-width = Szerokość
figures-width-third = Jedna trzecia
figures-width-half = Połowa
figures-width-three-quarters = Trzy czwarte
figures-width-whole = Cała
figures-shows = Opis
figures-shows-placeholder = Opisz obraz
figures-another-picture = Inny obraz…
figures-remove = Usuń obraz
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Podpis
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Krótki podpis
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Wybierz obraz
# What the files that can be chosen there are called.
figures-picture-files = Obrazy

## The images of the library, as the text reads them.

figures-picture-not-taken = Nie udało się dodać obrazu
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Nie można tu umieścić obrazu
figures-picture-not-kept = Nie udało się zachować podpisu

## Where a figure, a table or an equation stands.

figures-stands = Stoi
figures-stands-in-row = obok innych, w rzędzie
figures-stands-alone = Znów osobno
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Położenie
    }
figures-side-format = Jak w typie dokumentu
figures-side-left = Z lewej
figures-side-middle = Pośrodku
figures-side-right = Z prawej
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Typ dokumentu ustawia { $kind ->
        [figure] obrazy
        [table] tabele
       *[equation] równania
    } { $side ->
        [left] z lewej
        [right] z prawej
       *[center] pośrodku
    }{ $flow ->
        [around] , z tekstem, który je opływa
        [apart] , osobno od tekstu
       *[none] {""}
    }.
figures-text = Tekst
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Oblewanie tekstem
    }
figures-flow-format = Jak w typie dokumentu
figures-flow-around = Opływa
figures-flow-apart = Stoi osobno
figures-beside = Postaw obok poprzedniego

## A formula in the line, and an equation on a line of its own.

figures-formula = Wzór
figures-equation = Równanie
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Nie można tu umieścić równania
figures-formula-field = Wzór (TeX)
figures-formula-empty = To, co napiszesz, pokaże się tu tak, jak będzie stało.
figures-formula-hint = Pisany jak w TeX-u. Enter, gdy gotowe; Esc zostawia, jak było.
figures-equation-hint = Pisane jak w TeX-u. Enter, gdy gotowe; Shift+Enter zaczyna nowy wiersz; Esc zostawia, jak było.
figures-formula-unread = Nie udało się odczytać wzoru.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Nie da się pokazać wzorów: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = wzór
figures-equation-blank = Równanie

## What can be put into a formula by pressing.

figures-sign-raised = Indeks górny
figures-sign-lowered = Indeks dolny
figures-sign-fraction = Ułamek
figures-sign-root = Pierwiastek
figures-sign-sum = Suma
figures-sign-integral = Całka
figures-sign-brackets = Duże nawiasy
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Mniejsze lub równe
figures-sign-greater-or-equal = Większe lub równe
figures-sign-not-equal = Różne
figures-sign-nearly-equal = W przybliżeniu równe
figures-sign-times = Razy
figures-sign-plus-or-minus = Plus minus
figures-sign-arrow = Strzałka
figures-sign-infinity = Nieskończoność
figures-sign-words = Tekst
figures-may-break = Można tu podzielić
figures-may-break-not-here = Wzoru nie da się podzielić wewnątrz ułamka, klamer ani rosnących nawiasów.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Pokazany jako
figures-form-full = Słowo i numer
figures-form-number = Sam numer
figures-form-equation = Numer, jak stoi przy równaniu
figures-form-its-number = Jego numer
figures-form-its-name = Jego nazwa
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Numer jego strony
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = strona: { $what }
# The same of words in a text that are made a target.
figures-page-of-words = strona: „{ $words }”
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } przy „{ $words }”
figures-go-to = Przejdź do tego, na co wskazuje
figures-pointed-gone = Tego, na co wskazuje, nie ma już w dokumencie
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = To, na co wskazuje, nie ma numeru
figures-point-elsewhere = Wskaż coś innego…

## Choosing what a cross-reference refers to.

figures-targets = Wybierz, na co wskazać
figures-targets-placeholder = Obraz, tabela, równanie, część lub miejsce w tekście
figures-targets-search = Szukaj tego, na co można wskazać
figures-targets-results = Wyniki
figures-targets-figures = Obrazy
figures-targets-tables = Tabele
figures-targets-equations = Równania
figures-targets-parts = Części dokumentu
figures-targets-words = Miejsca w tekście
figures-targets-figure-unsaid = Obraz bez podpisu
figures-targets-table-unsaid = Tabela bez podpisu
figures-targets-no-match = Nic nie pasuje
figures-targets-none = Nie ma jeszcze na co wskazać: żadnego obrazu, tabeli, numerowanego równania, części z nazwą ani słów oznaczonych jako cel.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Przez numer jego strony

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Numer strony
figures-field-pages = Liczba stron
figures-field-title = Tytuł
figures-field-subtitle = Podtytuł
figures-field-author = Autor
figures-field-date = Data
figures-field-place = Miejsce
figures-field-affiliation = Afiliacja
figures-field-email = E-mail
figures-field-publisher = Wydawca
figures-field-edition = Wydanie
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Strona następnej ramki
figures-field-previous = Strona poprzedniej ramki
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Strony przypisów
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Licznik
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }: nazwa
figures-field-level-number = { $level }: numer
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Poziom { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Nazwa
figures-field-number = Numer
# Over how a count can be written: 1, i, a.
figures-field-written = Zapis
# Which field it is, in the menu of a field in the text.
figures-field-shows = Pokazuje
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Przed i po…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Przed polem i po nim: { $field }
figures-field-before = Przed
figures-field-after = Po

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Obrazu nie ma na tym urządzeniu
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Nie udało się odczytać obrazu: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Wersje
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
