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
editor-todo = Do zrobienia
editor-caption = Podpis
editor-table-caption = Podpis tabeli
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
editor-caption-number = Numer podpisu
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
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Nie można tu umieścić tego, co skopiowano
# The same of what was dragged there.
editor-dragged-cannot-stand = Nie można tu umieścić tego, co przeciągnięto
editor-tab = Tabulator
editor-page-break = Podział strony
editor-column-break = Podział kolumny
editor-paragraph-kind = Rodzaj akapitu
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Rodzaj akapitu: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Inne typy dokumentu
editor-kinds-mixed = Różne
editor-kinds-make = Utwórz rodzaj…
editor-kinds-change-own = Zmień własny rodzaj…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Wygląd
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
editor-own-kind-look = Wygląd
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Zaczyna się od
    .also = etykieta, numer, przedrostek, licznik
editor-kind-key = Klawisz
    .also = skrót, klawiatura
editor-kind-printed = Drukowany
    .also = notatka, szkic, ukryty
editor-kind-as-written = Zachowany tak, jak napisano
    .also = kod, dosłownie, spacje
editor-kind-menu = Menu Rodzaj akapitu
editor-kind-words-menu = Menu Rodzaj słów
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
editor-insert-part = Część
editor-spelling-checked = Pisownia · sprawdzana podczas pisania
editor-spelling-unchecked = Pisownia · niesprawdzana
editor-equation = Równanie
editor-table = Tabela…
editor-table-file = Tabela z pliku…
editor-formula = Wzór
editor-pointer = Odsyłacz…
editor-target = Cel odsyłacza
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Numer
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Wstawiaj numery
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Zamień wszystkie takie w numery…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Zamień wszystkie takie w numery
editor-like-numbering = Numeracja
editor-like-new = Nowa
editor-like-belongs = Należy do
editor-like-found = { $count ->
    [one] Znaleziono jeden
    [few] Znaleziono { $count }
    [many] Znaleziono { $count }
   *[other] Znaleziono { $count }
}
# Ticks all that were found, or none of them.
editor-like-all = Wszystkie
editor-like-none = Żaden
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Nie po kolei
editor-like-make = { $count ->
    [one] Utwórz jeden numer
    [few] Utwórz { $count } numery
    [many] Utwórz { $count } numerów
   *[other] Utwórz { $count } numerów
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = obraz

## Choosing a work to cite.

editor-picker = Wybierz pozycję
editor-picker-placeholder = Cytuj: autor, tytuł, rok
editor-picker-search = Szukaj pozycji
editor-picker-results = Pozycje
editor-picker-in-project = W tym dokumencie
editor-picker-recent = Ostatnio dodane
editor-picker-empty = Nie masz jeszcze pozycji.
editor-picker-no-match = Żadna z twoich pozycji nie zawiera tych słów.
editor-picker-type = Pisz, by przeszukać swoje pozycje.
editor-picker-new = Nowa pozycja…
editor-picker-import = Importuj…

## A citation, and each work in it.

editor-citation = Cytowanie
editor-citation-add = Dodaj dzieło
editor-citation-add-purpose = Dodaj dzieło do cytowania
editor-citation-in-text = Autor w tekście: Nagy (1979)
editor-citation-remove = Usuń cytowanie
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Kopiuj cytowanie
editor-citation-split = Podziel cytowanie
editor-citation-split-hint = Słowa przed i po stają się tekstem wiersza, a każde dzieło osobnym cytowaniem, ze stroną i niczym więcej
editor-citation-not-in-library = Nie masz tej pozycji.
editor-citation-edit-reference = Edytuj pozycję
editor-citation-before = Przed
editor-citation-after = Po
editor-citation-locator-kind = Miejsce
editor-citation-suppress-author = Pomiń autora
editor-citation-remove-work = Usuń to dzieło
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Nie można tam umieścić cytowania
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Nie udało się zachować pozycji razem z dokumentem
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
editor-note-place = Umieszczenie
editor-note-place-format = Jak w typie dokumentu
editor-note-place-foot = U dołu strony
editor-note-place-end = Na końcu tekstu
editor-note-placeholder = Tekst przypisu

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Rodzaj słów
editor-words-kind-now = Rodzaj słów: { $kind }
editor-marks = Wyróżnienia
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Więcej
editor-marks-shown = Znaki formatowania
editor-breaks = Podziały i odstępy
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Klawisz Enter
editor-enter-paragraph = Nowy akapit
editor-enter-line = Nowy wiersz
editor-image = Obraz
# A name or a number that follows what it says: a menu of those there are.
editor-field = Pole

## The words beside a line, in the margin across from the numbers

editor-annotation = Adnotacja
# In the right-click menu of the text.
editor-annotation-item = Adnotacja…
# Its field, named by the margin that it stands in.
editor-annotation-right = Prawy margines
editor-annotation-left = Lewy margines

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Zaczyna się tam, gdzie skończył się poprzedni wiersz

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Zacznij tu od nowa

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Początek numeracji: { $name }
editor-numbering-stop = Koniec numeracji: { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Brak
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Żółty
editor-highlight-green = Zielony
editor-highlight-blue = Niebieski
editor-highlight-pink = Różowy
editor-highlight-orange = Pomarańczowy
editor-highlight-purple = Fioletowy
editor-highlight-grey = Szary
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Więcej kolorów…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Kolor zakreślenia

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Język dokumentu
