# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Utwórz dokument do tłumaczenia słów Glaukopis
words-hint = Dla tłumaczy interfejsu Glaukopis. Można go też użyć, by we własnej instalacji Glaukopis zmienić słowa interfejsu w wybranym języku.
words-language = Język
words-make = Utwórz dokument
words-making = Tworzenie…
words-make-failed = Nie udało się utworzyć dokumentu ze słowami
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Słowa: { $language }
words-not-a-project = Ten dokument nie zawiera słów Glaukopis.
words-bar = Słowa Glaukopis w języku: { $language }. Zmieniaj słowa pod angielskimi; to, co zmienisz, jest zapisywane z powrotem jako pliki Fluent.
words-write = Zapisz jako pliki Fluent…
words-writing = Zapisywanie…
words-write-choose = Folder plików Fluent tego języka
words-write-failed = Nie udało się zapisać słów
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Nic nie zostało zmienione, więc niczego nie zapisano.
    [one] Zapisano jeden komunikat, w { $files ->
        [one] jednym pliku
        [few] { $files } plikach
        [many] { $files } plikach
       *[other] { $files } plikach
    }.
    [few] Zapisano { $count } komunikaty, w { $files ->
        [one] jednym pliku
        [few] { $files } plikach
        [many] { $files } plikach
       *[other] { $files } plikach
    }.
    [many] Zapisano { $count } komunikatów, w { $files ->
        [one] jednym pliku
        [few] { $files } plikach
        [many] { $files } plikach
       *[other] { $files } plikach
    }.
   *[other] Zapisano { $count } komunikatów, w { $files ->
        [one] jednym pliku
        [few] { $files } plikach
        [many] { $files } plikach
       *[other] { $files } plikach
    }.
}
words-result-title = Zapisane słowa
words-conflicts = Zmienione w plikach od utworzenia dokumentu i zostawione tak, jak mają je pliki
words-refused = Niezapisane, do poprawienia w dokumencie
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = to nie jest poprawny Fluent: { $detail }
words-refused-variables = jego zmienne nie są takie jak w angielskim: { $detail }
words-refused-reference = odwołuje się do { $detail }, czego angielski nie robi
words-refused-plurals = jego formy liczby mnogiej nie są takie, jakie ma język: { $detail }
words-refused-missing = w angielskim nie ma takiego komunikatu albo nie napisano tekstu komunikatu
words-refused-file = pliku { $detail } nie dałoby się potem odczytać

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Użyj ich teraz
words-using = Wprowadzanie do użycia…
words-use-hint = Od razu wprowadza do użycia to, co zmienisz, zamiast słów dołączonych do Glaukopis, bez nowej wersji. Pliki Fluent nie są przez to zapisywane.
words-use-failed = Nie udało się wprowadzić słów do użycia
# $count is how many messages.
words-used = { $count ->
    [0] Nic nie zostało zmienione, więc niczego nie wprowadzono do użycia.
    [one] Jeden komunikat jest teraz w użyciu.
    [few] { $count } komunikaty są teraz w użyciu.
    [many] { $count } komunikatów jest teraz w użyciu.
   *[other] { $count } komunikatów jest teraz w użyciu.
}
words-used-title = Słowa wprowadzone do użycia
words-used-refused = Niewprowadzone do użycia, do poprawienia w dokumencie
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = W użyciu są słowa zmienione przez ciebie, zamiast dołączonych do Glaukopis. Języki: { $languages }.
words-own-remove = Usuń je
words-own-remove-title = Usunąć słowa zmienione przez ciebie?
words-own-remove-message = Słowa wprowadzone przez ciebie do użycia (języki: { $languages }) zostaną usunięte, a używane będą znów te dołączone do Glaukopis. Dokumenty ze słowami zostają zachowane.
words-own-removed = Znów używane są słowa dołączone do Glaukopis.
words-own-remove-failed = Nie udało się usunąć słów zmienionych przez ciebie
