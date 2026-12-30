# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Wiersze
ocr-numbers-of-pages = Strony
ocr-no-headings = Nie znaleziono żadnego nagłówka: elementami są strony.
ocr-kind-picture = Obraz

## When text cannot be read.

ocr-stopped = Rozpoznawanie zostało przerwane.
ocr-no-language = Tesseract nie ma danych dla języka „{ $language }”.
ocr-no-languages = Tesseract nie ma danych dla żadnego języka. Zaimportuj któryś w Ustawieniach › Programy albo zainstaluj go menedżerem pakietów swojego systemu, na przykład tesseract-data-eng w systemie Arch.
ocr-not-pdf = „{ $file }” nie jest plikiem PDF.
ocr-no-pages = „{ $file }” nie ma stron.
ocr-locked = „{ $file }” jest zablokowany hasłem; jego stron nie da się narysować.
ocr-unreadable = Nie udało się odczytać „{ $file }” jako PDF. Plik może być uszkodzony.
ocr-page-not-drawn = Nie udało się narysować strony { $page }.
ocr-no-such-page = PDF nie ma strony { $page }: liczba jego stron to { $pages }.
ocr-reading-gone = Odczytu już się nie przechowuje: odczytaj plik ponownie.
ocr-picture-unreadable = Nie udało się odczytać obrazu: { $message }
ocr-not-made = Tesseract nie utworzył { $path }.
ocr-not-made-said = Tesseract nie utworzył { $path }. Powiedział: { $message }
ocr-drawing = Rysunek (SVG) nie ma w sobie obrazu, z którego dałoby się odczytać tekst.
ocr-child-time = Czytanie „{ $file }” trwało dłużej, niż wolno, i zostało przerwane. Plik może być uszkodzony albo zrobiony tak, że nie da się go odczytać.
ocr-child-memory = Czytanie „{ $file }” zajęło więcej pamięci, niż wolno, i zostało przerwane. Plik może być uszkodzony albo zrobiony tak, że nie da się go odczytać.
ocr-child-failed = Nie udało się odczytać „{ $file }”: { $message }
ocr-child-not-started = Nie udało się odczytać „{ $file }”, bo nie dało się uruchomić procesu, który by go czytał: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF jest zablokowany i nie da się go uczynić przeszukiwalnym. Jego tekst można mimo to wczytać do dokumentu jako elementy.
ocr-searchable-unreadable = Nie udało się uczynić pliku PDF przeszukiwalnym: { $message }
ocr-not-whole = to, co powstało, nie dało się odczytać w całości i nie zostało zachowane.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Nie udało się odczytać strony { $page }: { $message }
ocr-remark-more-failed = { $count ->
    [one] Nie udało się odczytać jeszcze jednej strony.
    [few] Nie udało się odczytać jeszcze { $count } stron.
    [many] Nie udało się odczytać jeszcze { $count } stron.
   *[other] Nie udało się odczytać jeszcze { $count } stron.
}
ocr-remark-empty = Nie znaleziono żadnego tekstu.
ocr-remark-poorly = { $count ->
    [one] Jedna strona została odczytana słabo: { $pages }. Inny język, model Fraktur do pisma gotyckiego albo inny układ mogą ją odczytać lepiej; wypróbuj to, zanim odczytasz ją ponownie.
    [few] { $count } strony zostały odczytane słabo: { $pages }. Inny język, model Fraktur do pisma gotyckiego albo inny układ mogą je odczytać lepiej; wypróbuj to na jednej stronie, zanim odczytasz ponownie wszystkie.
    [many] { $count } stron zostało odczytanych słabo: { $pages }. Inny język, model Fraktur do pisma gotyckiego albo inny układ mogą je odczytać lepiej; wypróbuj to na jednej stronie, zanim odczytasz ponownie wszystkie.
   *[other] { $count } stron zostało odczytanych słabo: { $pages }. Inny język, model Fraktur do pisma gotyckiego albo inny układ mogą je odczytać lepiej; wypróbuj to na jednej stronie, zanim odczytasz ponownie wszystkie.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Tesseract nie odczytał żadnej strony
    [one] Tesseract odczytał jedną stronę
    [few] Tesseract odczytał { $read } strony
    [many] Tesseract odczytał { $read } stron
   *[other] Tesseract odczytał { $read } stron
}, { $taken ->
    [0] żadnej nie wzięto z własnego tekstu PDF
    [one] jedną wzięto z własnego tekstu PDF
    [few] { $taken } wzięto z własnego tekstu PDF
    [many] { $taken } wzięto z własnego tekstu PDF
   *[other] { $taken } wzięto z własnego tekstu PDF
}, { $failed ->
    [0] każdą dało się odczytać.
    [one] jednej nie dało się odczytać.
    [few] { $failed } nie dało się odczytać.
    [many] { $failed } nie dało się odczytać.
   *[other] { $failed } nie dało się odczytać.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Nie udało się odczytać tej strony: { $message }]
ocr-why-no-tesseract = Tesseract, który odczytuje tekst z obrazów, nie jest zainstalowany.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Książki składane pismem gotyckim, jak wiele norweskich, duńskich, szwedzkich i niemieckich sprzed około 1900 roku, czyta się modelem Fraktur (pismo gotyckie), niemiecki, wybranym jako pierwszy albo jedyny, niezależnie od ich języka. Nie zna on liter æ, ø ani å i odczytuje je jako e, o i a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Norweskie i duńskie książki składane pismem gotyckim, jak wiele sprzed około 1900 roku, czyta się modelem Fraktur (pismo gotyckie), norweski i duński, importowanym z serwera Glaukopis i wybranym jako pierwszy albo jedyny, niezależnie od języków obok niego: zna on æ, ø i å, których niemiecki nie zna.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Z niczego nie dało się zrobić strony.
