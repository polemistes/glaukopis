# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Strony
# A page, as it is told to those who cannot see it.
pages-page = Strona { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = z { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Przejdź do strony
pages-not-made = Nie udało się utworzyć stron

## How the pages are shown.

pages-zoom = Powiększenie
# The size of the pages against their size on paper.
pages-percent = { $percent }%
pages-larger = Powiększ
pages-smaller = Pomniejsz
pages-fit-width = Dopasuj do szerokości
# As large as a page can be with all of it seen.
pages-whole = Cała strona
# One page under another, against two beside each other as in an open book.
pages-one = Jedna strona
pages-two = Dwie strony
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Pokaż krawędzie wszystkich ramek

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Otwórz w nowym oknie
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Wróć do głównego okna
# The title of that window, $name the name of the document.
pages-window-title = Strony · { $name }
pages-window-failed = Nie udało się pokazać stron w osobnym oknie

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } uwaga
    [few] { $count } uwagi
    [many] { $count } uwag
   *[other] { $count } uwag
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Strona { $page }: brakuje obrazu „{ $name }”
# The same, of a picture that has no name.
pages-picture-gone-nameless = Strona { $page }: brakuje pliku obrazu
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Strona { $page }: w ramce „{ $box }” jest więcej, niż się mieści
# The same, of a box that has no name.
pages-too-much-nameless = Strona { $page }: w ramce jest więcej, niż się mieści
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Strona { $page }: od tego miejsca tekst nie ma ramki i reszta nie jest drukowana
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Brakuje czcionki „{ $font }”: zamiast niej użyto { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = Czcionka „{ $font }” nie ma { $letters }: są składane w { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Czcionka dla pisma: { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Twórca czcionki „{ $font }” oznaczył ją jako taką, której nie wolno przekazywać dalej. Gdy jest przechowywana w tym dokumencie, jej plik trafia do każdego, kto dostaje dokument; możesz mieć na to zgodę.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Twórca czcionki „{ $font }” oznaczył ją jako taką, której nie wolno przekazywać dalej: zgodnie z twoją decyzją jest przechowywana w tym dokumencie
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = Czcionka „{ $font }” nie jest przechowywana w tym dokumencie: tam, gdzie nie jest zainstalowana, używana jest inna
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = Czcionka „{ $font }” ma { $size } MB: przechowywana w tym dokumencie, o tyle go powiększa
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = Czcionka „{ $font }” ma { $size } MB, a { $host } nie przyjmuje plików większych niż { $most } MB: inni jej nie dostają
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Zachowaj ją
pages-font-leave-out = Pomiń ją
pages-works-gone = { $count ->
    [one] Nie znaleziono { $count } cytowanego dzieła, ani wśród twoich pozycji, ani w dokumencie.
    [few] Nie znaleziono { $count } cytowanych dzieł, ani wśród twoich pozycji, ani w dokumencie.
    [many] Nie znaleziono { $count } cytowanych dzieł, ani wśród twoich pozycji, ani w dokumencie.
   *[other] Nie znaleziono { $count } cytowanych dzieł, ani wśród twoich pozycji, ani w dokumencie.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Lewy margines
pages-margin-right = Prawy margines
# The part of a page that the running text stands in.
pages-box-text = Ramka tekstu
pages-box-image = Ramka obrazu
# One that waits for an element of the document.
pages-box-element = Ramka elementu
# One with nothing in it.
pages-box = Ramka
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Połączenie
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Kliknij słowo w innym tekście
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Nie łącz
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Mają stać
pages-tie-same = Na tej samej stronie
pages-tie-facing = Na stronach sąsiednich
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Niespełnione
pages-tie-unheld-box = Drugi tekst nie ma ramki na tych stronach.
pages-tie-unheld-ties = Inne połączenie wymaga tego, co nie może być jednocześnie.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Strony { $first } i { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Strona kończy się tutaj
    .also = podział strony, nowa strona, następna strona
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Rodzaj
    .also = styl, cytat, wiersz, lista
pages-thing-paragraph = Akapit
pages-thing-heading = Nagłówek
pages-thing-note = Przypis
pages-thing-picture = Obraz
pages-thing-formula = Równanie
pages-thing-table = Tabela
# One of the fields of a table, with what is in it.
pages-cell = Komórka
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, numer
pages-level-name = { $level }, nazwa
pages-level-after = { $level }, pierwszy akapit
pages-level-text = { $level }, tekst
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Wszystkie nazwy
pages-level-entry = { $level }, wpis w spisie treści
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Adnotacja na marginesie
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Wpis w spisie treści
# one of the list of figures, and of that of tables;
pages-made-figure = Rycina w spisie
pages-made-table = Tabela w spisie
# a book or an article as it stands in the bibliography;
pages-made-work = Dzieło w bibliografii
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Tytuł
pages-made-subtitle = Podtytuł
pages-made-authors = Autorzy
pages-made-affiliation = Afiliacja
pages-made-roles = Redaktorzy i tłumacze
pages-made-date = Data
pages-made-half-title = Przedtytuł
pages-made-keywords = Słowa kluczowe
# A line of a paragraph.
pages-line = Wiersz
pages-word = Słowo
# The space between two words.
pages-space = Odstęp

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Czcionka
# How large the letters, a page, a box or an image is.
pages-size = Rozmiar
pages-line-spacing = Interlinia
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Zmniejszono do
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Numer
# It has no number.
pages-number-none = Brak
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Odciągnij numer od nazwy
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Z powrotem przy nazwie
    .also = numer, razem
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Szerokość
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Odstępy
pages-tight = Ciasne
pages-normal = Zwykłe
pages-open = Luźne
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Zawiera
pages-carries-text = Tekst
pages-carries-notes = Przypisy
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Nazwa
pages-carries-number = Numer strony
pages-carries-nothing = Nic

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Tekst główny
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Nowy tekst
# The same with an image, which is asked for.
pages-contains-new-image = Nowy obraz…
pages-contains-find = Znajdź element
pages-contains-none-found = Nie ma takiego elementu
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = s. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = s. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Dodawaj strony
    .also = powtarzaj, znowu, każda, więcej stron, strona tekstu
pages-add-pages-off = Wył.
pages-add-pages-one = Ta strona
pages-add-pages-two = Obie strony
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Strona
    .also = za tekstem, stała, przesuń, zostaje, tekst
pages-page-follows = Idzie za tekstem
pages-page-stays = Zawsze ta strona
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Własne strony
    .also = otwarcie, pierwsza, rozdział, podrozdział
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, pierwsza strona
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Nowe teksty w
    .also = miejsce, elementy, drzewo, pod, ramki
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Nie wybrano
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Nowy element
pages-new-texts-name = Nazwa nowego elementu
pages-loose-elements = Elementy luźne
# To put a box in the middle of its page.
pages-centre = Wyśrodkuj na stronie
    .also = środek, poziomo, pionowo, wyrównaj
pages-centre-across = W poziomie
pages-centre-down = W pionie
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Przeciągnij tu obraz
pages-waits-element = Przeciągnij tu element
pages-style-new = Nowy styl…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Zwykły akapit
    .also = domyślny, normalny, tekst główny
pages-style-new-name = Nazwa nowego stylu
pages-style-of-type = Style typu dokumentu
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, numer
pages-style-bullet = { $style }, punktor
pages-style-after = { $style } (po: { $after })
pages-style-depth = { $style }, poziom { $depth }
pages-style-lead = Pierwsze słowa
pages-style-endnote = Przypis końcowy
pages-style-notes-title = Nagłówek nad przypisami
pages-style-notes-name = Nagłówek wśród przypisów
pages-style-running = Nagłówek strony i stopka
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Ciąg dalszy
pages-style-note-call = Numer przypisu w tekście
pages-style-todo-done = Do zrobienia, zrobione
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Numer na marginesie
pages-style-number-text = Numer w tekście
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Autorzy w spisie treści

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Mniejszy
pages-larger-it = Większy
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Ciaśniej
pages-looser = Luźniej

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Ustal
pages-fixed = Ustalone
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Przywróć

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Przejdź do strony { $number }
# The same, where it is on the page one is at.
pages-go-there = Przejdź tam

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } od lewej, { $down } od góry
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Położenie
    .also = przesuń, umieść, zakotwicz, stałe, u dołu
pages-position-line = W wierszu
pages-position-top = U góry
pages-position-foot = U dołu
pages-position-free = Dowolne
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Na stronie, na której jest
pages-text-before = Tekst przed
pages-text-after = Tekst po
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Wokół niej
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Drukuje się na niej
pages-text-under = Jest pod nią ukryty

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Tylko tutaj
pages-only-this-page = Ta strona
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Odtąd
# In an element and all that stands in it, $name: In “The tides”.
pages-in = W „{ $name }”
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Wszystkie: { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Cały tekst
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Wszystkie: { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Wszystkie słowa: { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Wszystkie nagłówki: { $level }
pages-every-number = Wszystkie numery: { $level }
pages-every-entry = Wszystkie wpisy w spisie treści: { $level }
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Wszystkie nagłówki
pages-every-any-heading-depth = Wszystkie nagłówki poziomu { $depth }
pages-every-heading-number = Wszystkie numery nagłówków
pages-every-heading-number-depth = Wszystkie numery nagłówków poziomu { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Po: { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Po nagłówku: { $level }
pages-after-any-heading = Po nagłówku
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Wszystkie obrazy
pages-all-tables = Wszystkie tabele
pages-all-formulas = Wszystkie równania
pages-all-pages = Wszystkie strony
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Każda strona z makietą „{ $design }”
pages-every-page = Każda taka strona
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Wiersz
pages-column-of-it = Kolumna
# What is said of the document itself.
pages-whole-document = Cały dokument
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Zakres: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Wybrać „{ $name }”?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = To, co dostosowano dla całego dokumentu, znika razem z porzucanym typem dokumentu:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Wybór „{ $name }”
# After the list. Undo is Ctrl+Z.
pages-type-stays = To, co dostosowano w jednym elemencie lub w jednym miejscu, zostaje.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = To, co dostosowano w tych elementach, przy nich zostaje, ale w wybieranym typie dokumentu nic nie zmienia:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = składany jako: { $part }
pages-type-rest-stays = Reszta tego, co dostosowano w jednym elemencie lub w jednym miejscu, zostaje.
pages-type-choose = Wybierz
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Zachowaj
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Inne zmiany

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Dodaj
pages-add-box = Ramka tekstu
pages-add-picture = Obraz
# A line drawn on a page, whichever way.
pages-add-line = Linia
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Kształt
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Dowolny kształt
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Ramka obrazu
pages-add-element-frame = Ramka elementu
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Strona
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Wybierz obraz

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Ramka { $number } z { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Kolejność
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Poprzednia
pages-box-next = Następna
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Linia między ramkami
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Kliknij ramkę albo narysuj nową
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Kliknij kolor w obrazie

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Zaczyna się tutaj
    .also = pierwsza, początek, od tej strony
pages-ends-here = Kończy się tutaj
    .also = ostatnia, koniec, do tej strony
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Odtąd już nie
pages-told-out-here = Nie na tej stronie
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Przywróć na stronę
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Wszystkie ramki elementu „{ $name }”
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Klikaj ramki po kolei
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Kolejność stron

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Równolegle z
    .also = obok siebie, teksty równoległe, przekład naprzeciwko
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Równolegle z: { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } i { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Inne teksty
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Żaden inny tekst nie ma ramki.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Gdzie oba mają ten sam numer
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Akapit po akapicie
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Równomiernie między połączeniami
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Żadnych wspólnych numerów
    [one] Jeden wspólny numer
    [few] { $count } wspólne numery
    [many] { $count } wspólnych numerów
   *[other] { $count } wspólnych numerów
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Jeden akapit
    [few] { $one } akapity
    [many] { $one } akapitów
   *[other] { $one } akapitów
  } i { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Żadnych ręcznych połączeń
    [one] Jedno ręczne połączenie
    [few] { $count } ręczne połączenia
    [many] { $count } ręcznych połączeń
   *[other] { $count } ręcznych połączeń
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = te same numery
pages-in-step-short-paragraphs = akapit po akapicie
pages-in-step-short-evenly = równomiernie między połączeniami
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Wszystkie strony
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Strona lub tekst
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } z { $count }
pages-all-not-found = Nie znaleziono
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Ułożone ręcznie
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Jeszcze nieumieszczone
# Beside "Laid by hand": which pages they are.
pages-all-page = strona { $page }
pages-all-from-to = strony od { $first } do { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Wszystkie
pages-all-adjusted = Dostosowane ręcznie
pages-all-look = Do sprawdzenia
pages-all-none-adjusted = Żadnej strony nie dostosowano ręcznie.
pages-all-none-look = Nie ma czego sprawdzać.
# The three dots at a page, which open its menu.
pages-all-menu = Więcej
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Makieta…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Makieta
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Własna
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Nowa makieta
# The small pages, told to those who cannot see them.
pages-design-all = Makiety
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Zakres
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Pierwsza strona każdego elementu: { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Nazwa makiety
pages-design-make = Utwórz makietę
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Wybierz element

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Strona
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: „{ $words }”
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Narysowano na tej stronie
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Umieszczono na tej stronie
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: więcej
pages-told-less = { $setting }: mniej
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Ustalono na { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Dostosowane ręcznie
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Teraz nieużywane
# Why one does nothing now.
pages-told-asleep-words = Słowa zmieniły się od tego czasu.
pages-told-asleep-font = Czcionka zmieniła się od tego czasu.
pages-told-asleep-size = Rozmiar czcionki zmienił się od tego czasu.
pages-told-asleep-width = Wiersz ma teraz inną szerokość.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Cały dokument: { $count } na { $pages ->
    [one] jednej stronie
    [few] { $pages } stronach
    [many] { $pages } stronach
   *[other] { $pages } stronach
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Ta strona
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Ta ramka jest pełna. { $count ->
    [one] Jeden wiersz elementu „{ $name }” się nie mieści i nie jest drukowany.
    [few] { $count } wiersze elementu „{ $name }” się nie mieszczą i nie są drukowane.
    [many] { $count } wierszy elementu „{ $name }” się nie mieści i nie jest drukowanych.
   *[other] { $count } wierszy elementu „{ $name }” się nie mieści i nie jest drukowanych.
}
pages-told-full-lines-plain = Ta ramka jest pełna. { $count ->
    [one] Jeden wiersz się nie mieści i nie jest drukowany.
    [few] { $count } wiersze się nie mieszczą i nie są drukowane.
    [many] { $count } wierszy się nie mieści i nie jest drukowanych.
   *[other] { $count } wierszy się nie mieści i nie jest drukowanych.
}
pages-told-full-others = Ta ramka jest pełna: { $count ->
    [one] jeden obraz lub jedna tabela się nie mieści i nie jest drukowana.
    [few] { $count } obrazy lub tabele się nie mieszczą i nie są drukowane.
    [many] { $count } obrazów lub tabel się nie mieści i nie jest drukowanych.
   *[other] { $count } obrazów lub tabel się nie mieści i nie jest drukowanych.
}
pages-told-full-wide = Ta ramka jest pełna: jedno ze słów jest szersze niż jego wiersz.
pages-told-full = Ta ramka jest pełna.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Od tego miejsca tekst nie ma ramki. Reszta nie jest drukowana.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 wiersz się nie mieści
    [few] { $count } wiersze się nie mieszczą
    [many] { $count } wierszy się nie mieści
   *[other] { $count } wierszy się nie mieści
}
pages-left-over-others = { $count ->
    [one] 1 obraz lub tabela się nie mieści
    [few] { $count } obrazy lub tabele się nie mieszczą
    [many] { $count } obrazów lub tabel się nie mieści
   *[other] { $count } obrazów lub tabel się nie mieści
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Powiększ ramkę
pages-told-smaller-text = Zmniejsz tekst
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Zamknij
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Nagłówek „{ $name }” stoi teraz sam, a jego tekst jest na następnej stronie.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = To ma stać razem z tym, co następuje, a stoi teraz samo, bo tamto jest na następnej stronie.
pages-told-foot = U dołu strony jest za mało wierszy tego akapitu, a reszta jest na następnej.
pages-told-head = U góry strony jest za mało wierszy tego akapitu, a reszta jest na poprzedniej.
pages-told-divided = Ten akapit ma pozostać w całości, a jest teraz podzielony między dwie strony.
pages-told-later = Obraz lub tabela wstawione tutaj się nie zmieściły i są na dalszej stronie.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Na tej końcowej stronie jest za mało wierszy; dalszy tekst zaczyna się od nowej strony.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Ta tabela
    [picture] Ten obraz
    [formula] To równanie
   *[text] Ten tekst
} nie mieści się na żadnej stronie i wychodzi poza jej dół.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Nagłówek i pierwszy wiersz tej obróconej tabeli są wyższe, niż strona jest szeroka, i wychodzą poza jej bok.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = To równanie jest szersze niż jego ramka i wychodzi poza jej bok.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Obraz na stronie { $page } sięga przez zagięcie na ten tekst.
# The ways to mend what no longer fits.
pages-told-heading-too = Przenieś też nagłówek
pages-told-line-too = Przenieś też wiersz
pages-told-all-next = Przenieś całość na następną stronę
pages-told-picture-lower = Zmniejsz wysokość obrazu
pages-told-picture-smaller = Zmniejsz obraz

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Utrzymaj podziały stron
# The title of that list.
pages-kept-since = Odkąd podziały są utrzymywane
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Strona { $page }: akapit złożony odrobinę ciaśniej, o jeden wiersz mniej
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Strona { $page }: akapit złożony odrobinę luźniej, o jeden wiersz więcej
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Strona { $page }: akapit złożony odrobinę ciaśniej, o jeden wiersz mniej, by żadna ostatnia strona nie miała za mało wierszy
pages-kept-wider-end = Strona { $page }: akapit złożony odrobinę luźniej, o jeden wiersz więcej, by żadna ostatnia strona nie miała za mało wierszy
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Strona { $page }: akapit złożony odrobinę ciaśniej, o jeden wiersz mniej, by strony sąsiednie kończyły się na tej samej wysokości
pages-kept-wider-even = Strona { $page }: akapit złożony odrobinę luźniej, o jeden wiersz więcej, by strony sąsiednie kończyły się na tej samej wysokości
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Strony od { $first } do { $last } się przesunęły
pages-kept-moved-one = Strona { $page } się przesunęła
pages-kept-still = Żadna strona się nie przesunęła

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Numery stron
# In the menu of an element.
pages-numbers-of = Numery stron…
# Over what is said from an element.
pages-numbers-from-element = Numery stron od „{ $name }”
pages-numbers-shown = Pokazane
pages-numbers-counted = Liczone
# The number of the page that is taken.
pages-numbers-this-page = Ta strona ma numer
# Of an element.
pages-numbers-first-page = Jego pierwsza strona ma numer
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Pierwszy numer
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Format
pages-numbers-own = Własny…
pages-numbers-holds = Zakres
pages-numbers-hold-page = Ta strona
pages-numbers-hold-on = Odtąd
pages-numbers-hold-in = W „{ $name }”
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Wszystkie: { $part }
pages-numbers-hold-levels = Od początku poziomów
pages-numbers-hold-all = Wszystkie strony
pages-numbers-in-document = W tym dokumencie
# A place in the list of what is said: a page by its number.
pages-numbers-page = Strona { $page }
pages-numbers-not-shown = niepokazane
pages-numbers-not-counted = nieliczone
pages-numbers-from = od { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, od { $from }
