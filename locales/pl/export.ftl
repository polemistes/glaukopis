# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Eksportuj
export-kind = Typ pliku
export-pdf-about = Tak, jak się drukuje
export-docx-about = To, o co prosi większość wydawców i czasopism
export-odt-about = Dla LibreOffice Writer i innych
export-latex-about = Do złożenia przez LuaLaTeX lub XeLaTeX
export-markdown-about = Zwykły tekst, z cytowaniami jako kluczami
export-html = Strona internetowa
export-html-about = Jeden plik, do czytania w przeglądarce
export-epub = E-book
export-epub-about = EPUB, dla czytników i aplikacji, które je czytają; tekst składa czytnik
export-biblatex = Zachowaj cytowania jako polecenia BibLaTeX
export-biblatex-hint = Pozycje są zapisywane do pliku .bib obok eksportowanego pliku. Stylem cytowania jest wtedy ten styl BibLaTeX, który jest najbliższy wybranemu.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Wygląd
export-as-design = Jak na stronach dokumentu
# Every style by its name, and nothing said of how it looks.
export-plain = Prosty
export-page = Rozmiar strony i marginesy
export-as-pages = Jak na stronach
export-not-said = Bez podania
export-edges = Nagłówek i stopka
export-none = Brak
export-breaks = Podziały stron
export-columns = Kolumny
export-columns-one = Jedna
export-fields = Pola
export-as-fields = Jako pola
export-as-words = Jako słowa
export-notes = Przypisy na marginesie
export-as-footnotes = Jako przypisy dolne
export-in-frames = W polach tekstowych
# What boxes show on the pages that the text does not hold.
export-boxes = Ramki
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Przy tekście
# Each as paragraphs of the text.
export-boxes-text = W tekście
export-annotations = Adnotacje
export-left-out = Pominięte
export-in-line = W wierszu
# The lines are counted by the program that opens the file.
export-counted-word = Numery wierszy Worda
export-counted-writer = Numery wierszy Writera
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Miejsce w wierszu
export-before = Przed
export-after = Po
export-set-off = Oddzielenie
export-tab = Tabulator
export-spaces = { $count ->
    [one] 1 spacja
    [few] { $count } spacje
    [many] { $count } spacji
   *[other] { $count } spacji
}
# The choices saved under a name, one for each who receives files.
export-set = Zestaw opcji
export-set-none = Zestawy
export-set-save = Zapisz jako…
export-set-name = Nazwa

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Eksportuj jako { $kind }
export-run = Eksportuj…
export-working = Tworzenie pliku…
export-failed = Nie udało się utworzyć pliku.
export-stop = Zatrzymaj
export-stopped = Tworzenie zatrzymano. Nie zapisano żadnego pliku.
# Under the name of the file that was made: another file made with it.
export-also = z { $file }
export-missing = { $count ->
    [one] Nie znaleziono jednego cytowanego dzieła; jest oznaczone w tekście.
    [few] Nie znaleziono { $count } cytowanych dzieł; są oznaczone w tekście.
    [many] Nie znaleziono { $count } cytowanych dzieł; są oznaczone w tekście.
   *[other] Nie znaleziono { $count } cytowanych dzieł; są oznaczone w tekście.
}
export-show-in-folder = Pokaż w folderze
export-open-failed = Nie udało się otworzyć pliku
export-folder-failed = Nie udało się otworzyć folderu
export-another = Eksportuj kolejny
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Przygotowywanie jednej strony do druku…
    [few] Przygotowywanie { $count } stron do druku…
    [many] Przygotowywanie { $count } stron do druku…
   *[other] Przygotowywanie { $count } stron do druku…
}
export-print-failed = Nie udało się wydrukować stron

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Przeznaczenie
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Ekran
# to be printed on a printing press, in its inks;
export-pdf-press = Drukarnia
# to be kept in an archive, unchanged for years.
export-pdf-archive = Archiwum
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Warunki druku
# Offset on coated paper, the usual in Europe.
export-press-coated = Papier powlekany
export-press-coated-older = Papier powlekany, starszy standard
export-press-uncoated = Papier niepowlekany
export-press-uncoated-older = Papier niepowlekany, starszy standard
export-press-yellowish = Papier niepowlekany żółtawy
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Offset rolowy, papier powlekany
export-press-lightweight = Offset rolowy, lekki papier powlekany
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Rotograwiura, papier na czasopisma
export-press-newsprint = Papier gazetowy
export-press-newsprint-america = Papier gazetowy, Ameryka Północna
export-press-coated-america = Papier powlekany, Ameryka Północna
export-press-web-america = Offset rolowy, Ameryka Północna
export-press-web-america-lower = Offset rolowy, niższa klasa, Ameryka Północna
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Dołączone do Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Dodane
# A profile is the file in which a printer says how their press prints.
export-press-add = Dodaj profil…
export-press-add-title = Dodaj profil drukarni
# The kind of file in the dialog that asks for one.
export-press-filter = Profile kolorów
export-press-add-failed = Nie udało się dodać profilu.
export-marks-cut = Znaczniki cięcia
export-marks-folds = Znaczniki zagięcia
export-black-over = Nadruk czerni
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Spad: { $mm } mm
export-past-none = Bez spadu
export-lacks-looking = Przeglądanie stron…
export-lacks-failed = Nie udało się przejrzeć stron.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Strona { $pages }
    [few] Strony { $pages }
    [many] Strony { $pages }
   *[other] Strony { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: obraz { $name } ma rozdzielczość { $dots } dpi, a drukarnia wymaga { $asked }.
export-lack-not-sharp-nameless = { $pages }: obraz ma rozdzielczość { $dots } dpi, a drukarnia wymaga { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: coś sięga krawędzi strony ({ $sides }), a nie ma tam spadu.
export-lack-edge-nowhere = { $pages }: coś sięga krawędzi strony ({ $sides }), a strony nie mają spadu.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: słowa są bliżej niż { $mm } mm od krawędzi strony ({ $sides }), wzdłuż której się ją obcina, i mogą zostać obcięte.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Strona { $page }: ramka elementu „{ $name }” nie pokazuje całego jego tekstu.
export-short-element-things = Strona { $page }: ramka elementu „{ $name }” nie pokazuje wszystkiego, co w nim jest.
# $kind: what the box has: table, formula or picture.
export-short-figure = Strona { $page }: { $kind ->
    [table] tabela
    [formula] wzór
   *[picture] obraz
} w elemencie „{ $name }” nie mieści się w swojej ramce.
export-short-figure-nameless = Strona { $page }: { $kind ->
    [table] tabela
    [formula] wzór
   *[picture] obraz
} nie mieści się w swojej ramce.
export-short-box = Strona { $page }: ramka nie pokazuje wszystkiego, co w niej jest.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Strona { $page }: { $kind ->
    [table] tabela
    [formula] wzór
    [picture] obraz
   *[text] tekst
} w elemencie „{ $name }” wychodzi poza dolną krawędź strony.
export-short-past-nameless = Strona { $page }: { $kind ->
    [table] tabela
    [formula] wzór
    [picture] obraz
   *[text] tekst
} wychodzi poza dolną krawędź strony.
export-short-past-turned = Strona { $page }: obrócona tabela w elemencie „{ $name }” wychodzi poza boczną krawędź strony.
export-short-past-turned-nameless = Strona { $page }: obrócona tabela wychodzi poza boczną krawędź strony.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Strona { $page }: równanie w elemencie „{ $name }” jest szersze niż jego ramka i wychodzi poza jej bok.
export-short-past-wide-nameless = Strona { $page }: równanie jest szersze niż jego ramka i wychodzi poza jej bok.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Nie wszystko zostanie wydrukowane
export-short-print = Drukuj mimo to
export-side-top = górna
export-side-foot = dolna
export-side-left = lewa
export-side-right = prawa
# The edge away from the spine, of a page that faces another.
export-side-outer = zewnętrzna

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Broszura
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Drukuj ją dwustronnie, z obrotem wzdłuż krótkiej krawędzi.
export-booklet-title = Drukuj jako broszurę
export-booklet-paper = Papier
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Przesuń wewnętrzne strony ku zagięciu
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Dla broszury, którą obcina się po zszyciu.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Podaj jako
export-booklet-weight = Gramatura
export-booklet-thickness = Grubość
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Składanie stron…
export-booklet-failed = Nie udało się złożyć stron.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Jedna strona na jednym arkuszu
        [few] { $pages } strony na jednym arkuszu
        [many] { $pages } stron na jednym arkuszu
       *[other] { $pages } stron na jednym arkuszu
    }
    [few] { $pages ->
        [one] { $pages } strona na { $sheets } arkuszach
        [few] { $pages } strony na { $sheets } arkuszach
        [many] { $pages } stron na { $sheets } arkuszach
       *[other] { $pages } stron na { $sheets } arkuszach
    }
    [many] { $pages ->
        [one] { $pages } strona na { $sheets } arkuszach
        [few] { $pages } strony na { $sheets } arkuszach
        [many] { $pages } stron na { $sheets } arkuszach
       *[other] { $pages } stron na { $sheets } arkuszach
    }
   *[other] { $pages ->
        [one] { $pages } strona na { $sheets } arkuszach
        [few] { $pages } strony na { $sheets } arkuszach
        [many] { $pages } stron na { $sheets } arkuszach
       *[other] { $pages } stron na { $sheets } arkuszach
    }
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Strony są zmniejszone do { $percent }% swojego rozmiaru, by zmieściły się na połowie arkusza.
export-booklet-empty = { $count ->
    [one] Na końcu jedna pusta strona.
    [few] Na końcu { $count } puste strony.
    [many] Na końcu { $count } pustych stron.
   *[other] Na końcu { $count } pustych stron.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Najbardziej wewnętrzne strony są przesunięte o { $mm } mm ku zagięciu.
export-booklet-printer = Drukarka drukuje
export-booklet-printer-both = Dwustronnie
export-booklet-printer-one = Jednostronnie
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = W oknie drukarki wybierz druk dwustronny, z obrotem wzdłuż krótkiej krawędzi.
export-booklet-fronts-first = Najpierw drukuje się przody arkuszy, potem ich tyły.
export-booklet-print = Drukuj…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Przody są wydrukowane. Odwróć stos i włóż go z powrotem do drukarki.
export-booklet-print-backs = Drukuj tyły…
