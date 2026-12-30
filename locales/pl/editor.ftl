# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Pisanie
editor-italic = Kursywa
editor-bold = Pogrubienie
editor-small-capitals = Kapitaliki
editor-superscript = Indeks górny
editor-subscript = Indeks dolny
editor-struck = Przekreślenie
editor-quotation = Cytat
editor-list = Lista
editor-text = Tekst
editor-numbered-list = Lista numerowana
editor-verse = Wiersz
editor-speaker = Mówiący
editor-direction = Didaskalia

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Zaznacz te akapity
editor-run-to-text = Zamień w tekst
editor-attribution = Autor cytatu
editor-epigraph = Motto
editor-headword = Hasło
editor-gloss = Objaśnienie
editor-code = Kod
editor-break = Przerywnik
editor-draft = Notatka robocza
editor-foreign = Słowa obcojęzyczne
editor-title-of-work = Tytuł dzieła
editor-term = Termin
editor-mention = Omawiane słowo
editor-highlight = Zakreślenie
editor-underline = Podkreślenie
editor-code-words = Kod w wierszu
editor-scene = Nagłówek sceny
editor-action = Akcja
editor-character = Postać
editor-dialogue = Dialog
editor-parenthetical = Uwaga w nawiasie
editor-transition = Przejście
editor-comment = Komentarz
editor-parallel = Dwa teksty obok siebie
editor-page-break = Podział strony
editor-column-break = Podział kolumny
editor-paragraph-kind = Rodzaj akapitu
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Rodzaj akapitu: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.
editor-kinds-mixed = Różne
editor-kinds-make = Utwórz rodzaj…
editor-kinds-change-own = Zmień własny rodzaj…
editor-words-make = Utwórz rodzaj słów…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Zwykłe słowa
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Język
editor-language-of-text = Własny język tekstu
editor-language-other = Inny język…
editor-language-other-title = Język fragmentu
editor-language-tag = Kod języka
editor-language-no-tag = To nie jest kod języka: kod wygląda jak „grc”, „la” albo „de-CH”.
editor-language-unnamed = Język, dla którego system nie ma nazwy: kod zostaje zachowany tak, jak go zapisano.
editor-language-suggested = Języki często cytowane
editor-own-kind-new = Własny rodzaj
editor-own-kind-change = Zmień rodzaj
editor-own-kind-name = Nazwa
editor-own-kind-name-taken = Jest już rodzaj o tej nazwie.
editor-own-kind-based-on = Na podstawie
editor-own-kind-look = Czym się różni
editor-own-kind-create = Utwórz
editor-own-kind-delete-title = Usunąć rodzaj „{ $name }”?
editor-own-kind-delete-message = { $count ->
    [0] Żaden tekst nie jest tego rodzaju.
    [one] To, co jest tego rodzaju w jednym elemencie, zostaje, jak jest, a w dokumentach jest składane jako tekst.
    [few] To, co jest tego rodzaju w { $count } elementach, zostaje, jak jest, a w dokumentach jest składane jako tekst.
    [many] To, co jest tego rodzaju w { $count } elementach, zostaje, jak jest, a w dokumentach jest składane jako tekst.
   *[other] To, co jest tego rodzaju w { $count } elementach, zostaje, jak jest, a w dokumentach jest składane jako tekst.
}

## Citing, notes, and what is put into the text.

editor-note = Przypis
editor-insert = Wstaw
editor-equation = Równanie
editor-table = Tabela…
editor-table-file = Tabela z pliku…
editor-formula = Wzór
editor-pointer = Odsyłacz…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = obraz

## Choosing a work to cite.

editor-picker = Wybierz pozycję
editor-picker-placeholder = Cytuj: autor, tytuł, rok
editor-picker-search = Szukaj pozycji
editor-picker-results = Pozycje
editor-picker-in-project = W tym projekcie
editor-picker-recent = Ostatnio dodane
editor-picker-empty = Twoja biblioteka jest pusta.
editor-picker-no-match = Nic w twojej bibliotece nie zawiera tych słów.
editor-picker-type = Pisz, by przeszukać bibliotekę.
editor-picker-new = Nowa pozycja…
editor-picker-import = Importuj…

## A citation, and each work in it.

editor-citation = Cytowanie
editor-citation-add = Dodaj dzieło
editor-citation-add-purpose = Dodaj dzieło do cytowania
editor-citation-in-text = Autor w tekście: Nagy (1979)
editor-citation-remove = Usuń cytowanie
editor-citation-split = Oddziel słowa od cytowania
editor-citation-split-hint = Słowa przed i po stają się tekstem wiersza, a każde dzieło osobnym cytowaniem, ze stroną i niczym więcej
editor-citation-not-in-library = Tej pozycji nie ma w twojej bibliotece.
editor-citation-edit-reference = Edytuj pozycję
editor-citation-before = Przed
editor-citation-after = Po
editor-citation-locator-kind = Rodzaj miejsca
editor-citation-suppress-author = Autor jest wymieniony w moim zdaniu: podaj tylko rok
editor-citation-remove-work = Usuń to dzieło
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [nie znaleziono pozycji]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (cytowanie)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Strona
editor-locator-chapter = Rozdział
editor-locator-section = Podrozdział
editor-locator-paragraph = Akapit
editor-locator-line = Wiersz
editor-locator-verse = Werset
editor-locator-book = Księga
editor-locator-volume = Tom
editor-locator-part = Część
editor-locator-column = Kolumna
editor-locator-folio = Karta
editor-locator-figure = Rycina
editor-locator-note = Przypis
editor-locator-number = Numer
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Przypis { $number }
editor-note-place = Gdzie stoi przypis
editor-note-place-foot = U dołu strony
editor-note-place-end = Na końcu tekstu
editor-note-placeholder = Tekst przypisu

## Stage 3 of the sides, the panes and the bars (agent "bars")

## The words beside a line, in the margin across from the numbers

## Where a line begins, and the step (stage 4 of the contributors and the lines)

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
