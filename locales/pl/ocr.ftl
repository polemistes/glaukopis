# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = Pliki PDF i obrazy
ocr-no-tesseract = Tesseract, który czyta tekst na obrazach, nie jest zainstalowany lub nie został znaleziony. Zainstaluj go menedżerem pakietów swojego systemu, razem z danymi języków, które czytasz (w systemie Arch: tesseract oraz tesseract-data-eng, tesseract-data-pol i tak dalej), albo podaj w ustawieniach, gdzie jest.
ocr-failed = Nie udało się odczytać tekstu.
ocr-looking = Oglądanie { $file }…
ocr-about-picture = Tekst jest czytany z obrazu.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Strony są obrazami o { $dpi } punktach na cal: to za mało, by ich litery dało się dobrze odczytać, cokolwiek się wybierze.
ocr-low-resolution-text = Ponowne czytanie nie poprawi tekstu, który ma PDF.

ocr-trying = Czytanie strony { $page }…
ocr-tried-nothing = Na stronie { $label } nie odczytano żadnego tekstu.
ocr-tried-blocks = { $count ->
    [one] Pokaż blok tekstu
    [few] Pokaż { $count } bloki tekstu
    [many] Pokaż { $count } bloków tekstu
   *[other] Pokaż { $count } bloków tekstu
}
ocr-tried-blocks-hint = Bloki tekstu, które znalazł Tesseract, ponumerowane w kolejności, w jakiej je czyta. Dwie kolumny wzięte za jedną albo przypisy włączone do tekstu są czytane w złej kolejności: inny układ może je rozdzielić.

ocr-read = Czytaj tekst
ocr-read-pages = { $count ->
    [one] Czytaj jedną stronę
    [few] Czytaj { $count } strony
    [many] Czytaj { $count } stron
   *[other] Czytaj { $count } stron
}
ocr-read-text-pages = Weź strony, które mają tekst
ocr-take-text = Weź tekst
ocr-reading = Czytanie { $file }…
ocr-reading-pages = Odczytano { $done } z { $total } stron
ocr-reading-hint = Strona zajmuje kilka sekund.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Rozdzielczość (dpi)
ocr-how-layout = Układ strony
ocr-how-layout-auto = Automatyczny
ocr-how-layout-column = Jedna kolumna
ocr-how-layout-block = Jeden blok tekstu
ocr-how-layout-sparse = Rzadki tekst
ocr-how-contrast = Czarno-białe
ocr-how-hint = Czego spróbować, gdy czytanie idzie źle: wyższej rozdzielczości dla drobnego druku, jednej kolumny, gdy kolumny się mieszają, jednego bloku tekstu dla pojedynczego akapitu i czerni i bieli dla druku bladego lub nierównego.

## The languages of the text

ocr-languages = Języki tekstu
ocr-languages-hint = Najbardziej prawdopodobny pierwszy. Każdy kolejny spowalnia czytanie, i nie zawsze je poprawia.
ocr-language-add = Dodaj język…
ocr-language-remove = Usuń { $language }
# A script rather than a language: "Latin script".
ocr-language-script = Pismo: { $script }
ocr-language-fraktur = { $language }, fraktura
ocr-language-old = { $language }, dawny
ocr-language-vertical = { $language }, pionowo

## A PDF of the library made searchable

ocr-searchable-button = Uczyń przeszukiwalnym…
ocr-searchable-title = Uczyń PDF przeszukiwalnym
ocr-searchable-damaged = Nie udało się rozłożyć pliku PDF, by go zmienić: może być uszkodzony. Jego tekst można mimo to wczytać do dokumentu jako elementy.
ocr-searchable-make = Uczyń przeszukiwalnym
ocr-searchable-done = { $count ->
    [one] PDF jest przeszukiwalny: odczytano jedną stronę
    [few] PDF jest przeszukiwalny: odczytano { $count } strony
    [many] PDF jest przeszukiwalny: odczytano { $count } stron
   *[other] PDF jest przeszukiwalny: odczytano { $count } stron
}
ocr-searchable-failed = { $count ->
    [one] Nie udało się odczytać jednej strony.
    [few] Nie udało się odczytać { $count } stron.
    [many] Nie udało się odczytać { $count } stron.
   *[other] Nie udało się odczytać { $count } stron.
}
ocr-searchable-poorly = { $count ->
    [one] Jedna strona została odczytana słabo: { $pages }.
    [few] { $count } strony zostały odczytane słabo: { $pages }.
    [many] { $count } stron zostało odczytanych słabo: { $pages }.
   *[other] { $count } stron zostało odczytanych słabo: { $pages }.
} Wypróbuj na jednej stronie inny język albo model fraktury dla pisma gotyckiego.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Importuj jego tekst
ocr-map-into = Do dokumentu
ocr-map-new-project = Nowy dokument o jego nazwie
ocr-map-make = Importuj
ocr-map-making = Importowanie…
ocr-map-failed = Nie udało się utworzyć elementów.

## The text of a picture of the store

ocr-picture-title = Tekst na obrazie
ocr-picture-empty = Na obrazie nie znaleziono tekstu.
ocr-picture-copy = Kopiuj
ocr-picture-copied = Tekst skopiowano
ocr-picture-copy-failed = Nie udało się skopiować tekstu
ocr-picture-map = Zrób z niego element

## Tesseract in the settings

ocr-settings-looking = Szukanie…
ocr-settings-missing = Nie znaleziono. Potrzebny do czytania tekstu ze skanów i obrazów. Zainstaluj tesseract menedżerem pakietów swojego systemu, razem z danymi języków, które czytasz (w systemie Arch tesseract-data-eng dla angielskiego, tesseract-data-pol dla polskiego, tesseract-data-grc dla starogreckiego…), albo podaj poniżej, gdzie jest.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = Znaleziony Tesseract wymaga systemu macOS { $least } lub nowszego. Jest potrzebny tylko do czytania tekstu ze skanów i obrazów.
ocr-settings-by-itself = Znaleziony automatycznie
ocr-settings-where = Położenie programu Tesseract
ocr-settings-look-failed = Nie udało się poszukać Tesseracta
ocr-settings-title = Optyczne rozpoznawanie znaków (OCR)
ocr-settings-has-none = Nie ma danych żadnego języka: zaimportuj je poniżej albo zainstaluj menedżerem pakietów swojego systemu, na przykład tesseract-data-eng.
ocr-settings-first = Domyślne języki OCR
ocr-settings-how = Domyślne ustawienia OCR
ocr-settings-languages = Języki OCR
ocr-settings-languages-hint = Glaukopis używa do OCR programu Tesseract. Pliki językowe, które tu zaimportujesz, są używane zamiast tych, które mogą być zainstalowane w twoim systemie.
ocr-source-system = System
ocr-source-imported = Zaimportowany
ocr-settings-not-found = Nie znaleziono programu Tesseract. Podaj, gdzie jest, w części Programy poniżej.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Tekst PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Greka jest zapisana jako nazwy glifów czcionek { $fonts } i można z niej zrobić greckie litery.
ocr-text-scheme-expert-names = Kapitaliki i cyfry nautyczne czcionek { $fonts } są zapisane po nazwach i można z nich zrobić litery i cyfry.
ocr-text-scheme-beta-code = Greka jest zapisana w Beta Code i można z niej zrobić greckie litery.
ocr-text-page = Strona { $label }
ocr-text-page-none = Na tej stronie nie ma tekstu: jest czytana z jej obrazu.
ocr-text-rest-failed = Stron po tych nie udało się odczytać.
ocr-searchable-make-readable = Uczyń czytelnym
ocr-searchable-readable-done = { $count ->
    [one] Tekst PDF jest teraz czytelny: jednej czcionce przywrócono litery
    [few] Tekst PDF jest teraz czytelny: { $count } czcionkom przywrócono litery
    [many] Tekst PDF jest teraz czytelny: { $count } czcionkom przywrócono litery
   *[other] Tekst PDF jest teraz czytelny: { $count } czcionkom przywrócono litery
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Zachowaj kształt stron
ocr-shape-hint = Nagłówki, wiersze zachowane jako wiersze, numery na marginesie, a żywe paginy pominięte. Po wyłączeniu strony stają się zwykłymi akapitami.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Elementy
ocr-structure-headings = Według nagłówków
ocr-page-marks = Oznacz, gdzie zaczyna się każda strona
ocr-page-marks-hint = Numer strony, tam, gdzie się zaczynała.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Struktura
ocr-made-headings = { $count ->
    [0] Nie znaleziono nagłówków
    [one] Według jednego nagłówka
    [few] Według { $count } nagłówków
    [many] Według { $count } nagłówków
   *[other] Według { $count } nagłówków
}
ocr-made-pages = { $count ->
    [one] Według jednej strony
    [few] Według { $count } stron
    [many] Według { $count } stron
   *[other] Według { $count } stron
}
ocr-made-failed = Nie udało się utworzyć elementów na nowo
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Podgląd
ocr-outline-all = Pokaż wszystkie ({ $count })

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Znalezione style
ocr-styles-about = { $count ->
    [one] Obok tekstu głównego powtarza się jeden styl. Powiedz, czym jest, albo zostaw go jako tekst.
    [few] Obok tekstu głównego powtarzają się { $count } style. Powiedz, czym jest każdy z nich, albo zostaw je jako tekst.
    [many] Obok tekstu głównego powtarza się { $count } stylów. Powiedz, czym jest każdy z nich, albo zostaw je jako tekst.
   *[other] Obok tekstu głównego powtarza się { $count } stylów. Powiedz, czym jest każdy z nich, albo zostaw je jako tekst.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] Raz
    [few] { $count } razy
    [many] { $count } razy
   *[other] { $count } razy
} na { $pages ->
    [one] jednej stronie
    [few] { $pages } stronach
    [many] { $pages } stronach
   *[other] { $pages } stronach
}
ocr-styles-own = Własny rodzaj…
ocr-styles-own-name = Nazwa rodzaju
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] zachowane wiersze { $look }
   *[other] tekst { $look }
}
ocr-style-indented = { $kept ->
    [yes] wcięte
   *[other] wcięty
}
ocr-style-smaller = { $kept ->
    [yes] mniejsze
   *[other] mniejszy
}
ocr-style-larger = { $kept ->
    [yes] większe
   *[other] większy
}
ocr-style-bold = { $kept ->
    [yes] pogrubione
   *[other] pogrubiony
}
ocr-style-italic = { $kept ->
    [yes] pochylone
   *[other] pochylony
}
# A style that differs from the body only by its font.
ocr-style-family = Tekst czcionką { $family }
ocr-style-other = Inny tekst
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] greckie
    [Cyrillic] cyrylickie
   *[Latin] łacińskie
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Pisma { $a } i { $b } są czytane razem: litery, które wyglądają w nich podobnie ({ $alike }), często są brane jedne za drugie i całe słowa wychodzą źle. Dla jednego pisma usuń pozostałe.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Strony
ocr-strip-page = Strona { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Nie narysowano
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Nie udało się narysować stron { $from }–{ $to }.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Ustawienia OCR
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Wypróbuj stronę { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = Angielski (domyślny)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = Czarno-białe
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Rozmiar obrazu
ocr-picture-fit = Dopasuj
ocr-picture-actual = 100%
ocr-picture-double = 200%
# The alternative text of the picture of the page in view.
ocr-picture-alt = Strona { $label }
ocr-pane-translated = Odczytaj nazwy glifów
ocr-pane-sound = Czyta się jak tekst
ocr-pane-poor = Nieczytelny tekst
ocr-pane-tesseract = Tekst z OCR
ocr-pane-try-hint = Naciśnij „Wypróbuj stronę { $page }”, by odczytać tę stronę z ustawieniami obok.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Strona { $label }:
ocr-confidence-low = Niska pewność ({ $confidence }%)
ocr-confidence-good = Dobra pewność ({ $confidence }%)
ocr-confidence-high = Wysoka pewność ({ $confidence }%)
ocr-tried-unsure = { $unsure ->
    [0] żadnych niepewnych słów
   *[other] niepewne słowa: { $unsure } z { $words }
}
ocr-tried-low-hint = Poniżej 80%: wypróbuj inny język, model fraktury dla pisma gotyckiego albo inny układ.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Odczytano z pewnością { $confidence }%
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (czytane na różne sposoby)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Wypróbowano z
ocr-trial-confidence = { $confidence }%
ocr-trial-nothing = Niczego nie odczytano
ocr-trial-use = Użyj tych ustawień

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] Strona bierze tekst, który ma PDF.
    [few] Wszystkie { $pages } strony biorą tekst, który ma PDF.
    [many] Wszystkie { $pages } stron biorą tekst, który ma PDF.
   *[other] Wszystkie { $pages } stron biorą tekst, który ma PDF.
}
ocr-pages-said-read = { $pages ->
    [one] Stronę czyta Tesseract.
    [few] Wszystkie { $pages } strony czyta Tesseract.
    [many] Wszystkie { $pages } stron czyta Tesseract.
   *[other] Wszystkie { $pages } stron czyta Tesseract.
}
ocr-pages-said-both = { $pdf ->
    [one] Jedna strona bierze tekst, który ma PDF;
    [few] { $pdf } strony biorą tekst, który ma PDF;
    [many] { $pdf } stron bierze tekst, który ma PDF;
   *[other] { $pdf } stron bierze tekst, który ma PDF;
} { $read ->
    [one] jedną czyta Tesseract.
    [few] { $read } czyta Tesseract.
    [many] { $read } czyta Tesseract.
   *[other] { $read } czyta Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] Strony nie da się odczytać: Tesseract nie jest zainstalowany.
    [few] Żadnej z { $pages } stron nie da się odczytać: Tesseract nie jest zainstalowany.
    [many] Żadnej z { $pages } stron nie da się odczytać: Tesseract nie jest zainstalowany.
   *[other] Żadnej z { $pages } stron nie da się odczytać: Tesseract nie jest zainstalowany.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Jedna strona bierze tekst, który ma PDF;
    [few] { $pdf } strony biorą tekst, który ma PDF;
    [many] { $pdf } stron bierze tekst, który ma PDF;
   *[other] { $pdf } stron bierze tekst, który ma PDF;
} { $read ->
    [one] jednej nie da się odczytać bez programu Tesseract.
    [few] { $read } nie da się odczytać bez programu Tesseract.
    [many] { $read } nie da się odczytać bez programu Tesseract.
   *[other] { $read } nie da się odczytać bez programu Tesseract.
}
ocr-pages-said-picture = Tekst jest czytany z obrazu.
ocr-pages-said-picture-unreadable = Tekstu z obrazu nie da się odczytać bez programu Tesseract.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] Dla strony
    [few] Dla wszystkich { $pages } stron
    [many] Dla wszystkich { $pages } stron
   *[other] Dla wszystkich { $pages } stron
}
ocr-pages-scope = Dla: { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] strona { $pages }
    [few] strony { $pages }
    [many] strony { $pages }
   *[other] strony { $pages }
}
ocr-pages-all = Wszystkie strony
ocr-pages-pdf = Tekst z PDF
ocr-pages-pdf-hint = Te strony biorą tekst, który ma PDF. Strony bez tekstu i tak są czytane.
ocr-pages-read = Czytaj programem Tesseract
ocr-pages-read-hint = Te strony są czytane na nowo z ich obrazów, jakikolwiek mają tekst.
ocr-pages-decide = Zdecyduj według jakości tekstu
ocr-pages-decide-hint = Strona po stronie: tekst, który czyta się jak tekst, jest brany; strony, których tekst się tak nie czyta albo które go nie mają, są czytane.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Czytana
ocr-strip-source-pdf-hint = Bierze tekst, który ma PDF.
ocr-strip-source-read-hint = Czyta ją Tesseract.
ocr-strip-poor = Nieczytelny tekst
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = Angielski (domyślny)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = Czarno-białe
ocr-strip-band-hint = { $count ->
    [one] Strona { $from }: { $said }
    [few] Strony { $from }–{ $to }: { $said }
    [many] Strony { $from }–{ $to }: { $said }
   *[other] Strony { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] Jedna strona
    [few] { $pages } strony
    [many] { $pages } stron
   *[other] { $pages } stron
}
ocr-summary-scanned = skan { $dpi } dpi
ocr-summary-no-text = { $pages ->
    [one] bez własnego tekstu
    [few] bez własnego tekstu
    [many] bez własnego tekstu
   *[other] bez własnego tekstu
}
ocr-summary-text-all = { $pages ->
    [one] z własnym tekstem
    [few] wszystkie z własnym tekstem
    [many] wszystkie z własnym tekstem
   *[other] wszystkie z własnym tekstem
}
ocr-summary-text-some = { $with ->
    [one] jedna z nich z własnym tekstem
    [few] { $with } z nich z własnym tekstem
    [many] { $with } z nich z własnym tekstem
   *[other] { $with } z nich z własnym tekstem
}
ocr-summary-poor = { $poor ->
    [one] z czego jedna nie czyta się jak tekst
    [few] z czego { $poor } nie czytają się jak tekst
    [many] z czego { $poor } nie czyta się jak tekst
   *[other] z czego { $poor } nie czyta się jak tekst
}
ocr-summary-poor-all = który nie czyta się jak tekst
# Over the choice of what every page takes.
ocr-summary-whole = Skąd brać tekst
ocr-summary-mixed = Wybrano strona po stronie. Wybór tutaj znów dotyczy każdej strony.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Żadnej strony nie czyta Tesseract.
ocr-summary-pages-open = Obejrzyj strony i wypróbuj je…
ocr-summary-picture-open = Wypróbuj…
ocr-summary-back = Wróć do podsumowania

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktura (pismo gotyckie), niemiecka
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktura (pismo gotyckie), norweska i duńska
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Książki składane pismem gotyckim, jak często norweskie, duńskie, szwedzkie i niemieckie sprzed około 1900 roku, czyta Fraktura (pismo gotyckie), niemiecka, wybrana jako pierwsza albo jedyna, niezależnie od ich języka. Nie zna ona liter æ, ø ani å; książki norweskie i duńskie czyta Fraktura (pismo gotyckie), norweska i duńska, która je zna.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Norweskie i duńskie książki składane pismem gotyckim, jak wiele sprzed około 1900 roku, czyta Fraktura (pismo gotyckie), norweska i duńska, wybrana jako pierwsza albo jedyna, niezależnie od języków obok niej: zna ona æ, ø i å, których niemiecka nie zna.
