# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, mniej
dials-more = { $of }, więcej
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Tekst
dials-name-heading = Nagłówki
# The font of what is written by programmers.
dials-name-code = Kod
dials-name-formula = Wzory
# The colour that stands out from that of the text.
dials-name-accent = Akcent
# A light colour, for what stands behind words.
dials-name-pale = Blady
# Nearly black, for the words of a magazine.
dials-name-ink = Ciemny
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Tekst poboczny
dials-name-grey = Szary
dials-name-white = Biały
# The colour of the whole of a cover.
dials-name-ground = Tło
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Ciemna nakładka
dials-name-veil = Jasna nakładka
# The font without serifs, and that of a title.
dials-name-sans = Bezszeryfowa
dials-name-title = Tytuł
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Nazwa
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Usuń: { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Biały
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Inny kolor…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Farby
dials-ink-cyan = Cyjan
dials-ink-magenta = Magenta
dials-ink-yellow = Żółty
dials-ink-black = Czarny
# How much the colour covers of what is behind it, in per cent.
dials-shows = Krycie
dials-colour-add = Dodaj kolor
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Kolor dodatkowy
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Brak
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Ilość
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Nadruk
dials-printed-usual = Jak zwykle
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Nadrukowany
# or what is under it is left unprinted where it stands.
dials-printed-out = Wybranie
# Told when the pointer rests on "Overprint".
dials-printed-about = Nadrukowany: na tym, co jest pod nim, tak że w miejscu styku widać jedno i drugie. Wybranie: to, co jest pod nim, nie jest tam drukowane. Jak zwykle: czerń jest nadrukowana, a pod całą resztą robi się wybranie.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Jeden kolor
dials-shade-linear = Liniowy
# and one that goes from the middle outwards.
dials-shade-round = Promienisty
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Obraz…
# One whose file has no name.
dials-image-unnamed = Obraz
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Dopasowanie
dials-image-fill = Wypełnij
dials-image-whole = Cały obraz
# The colours of a shading, in a row.
dials-shade-colours = Kolory gradientu
dials-shade-add = Dodaj kolor do gradientu
dials-shade-remove = Usuń kolor z gradientu
# Which way a shading goes, in degrees.
dials-shade-angle = Kierunek
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Położenie
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Równomiernie

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Znajdź czcionkę
dials-font-not-found = Nie ma takiej czcionki
dials-font-add = Dodaj czcionkę
dials-font-add-script = Dodaj czcionkę dla pisma
dials-font-gone = Tej czcionki nie ma na tym komputerze
# The same, with the font $font that the pages have in its place.
dials-font-instead = Tej czcionki nie ma na tym komputerze: zamiast niej użyto { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Ten dokument
dials-fonts-computer = Ten komputer

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Cienka
dials-weight-200 = Bardzo jasna
dials-weight-300 = Jasna
dials-weight-400 = Zwykła
dials-weight-500 = Średnia
dials-weight-600 = Półgruba
dials-weight-700 = Gruba
dials-weight-800 = Bardzo gruba
dials-weight-900 = Czarna

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Ta czcionka nie ma innych form
# A set of forms that the font has no name for, by its number.
dials-form-set = Zestaw { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Wariant litery { $number }
dials-form-swsh = Ozdobniki
# Swashes where the letters beside have room for them.
dials-form-cswh = Ozdobniki kontekstowe
dials-form-salt = Alternatywne litery
# Capitals drawn for titles in large sizes.
dials-form-titl = Wersaliki tytułowe
# As the long s.
dials-form-hist = Litery historyczne
# So that nought is not taken for the letter O.
dials-form-zero = Przekreślone zero
dials-form-frac = Ułamki
# With the line between the numbers level, and not slanted.
dials-form-afrc = Ułamki z kreską poziomą
# The raised letters of 1st and 2nd.
dials-form-ordn = Liczebniki porządkowe
dials-form-sups = Indeks górny
dials-form-subs = Indeks dolny
# The lowered figures of H2O.
dials-form-sinf = Indeksy dolne naukowe
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Znaki na wysokość wersalików
dials-form-cpsp = Większy odstęp między wersalikami
dials-form-c2sc = Wersaliki jako kapitaliki
# Smaller than small capitals.
dials-form-pcap = Małe kapitaliki
dials-form-c2pc = Wersaliki jako małe kapitaliki
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Pismo jednowysokościowe
dials-form-ornm = Ornamenty
# Letters and figures in circles and the like.
dials-form-nalt = Litery i cyfry w obwódkach

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Góra
dials-side-bottom = Dół
dials-side-start = Lewa
dials-side-end = Prawa
# The lines of a table: at its top,
dials-line-top = Góra
# under the rows at its head,
dials-line-head = Nagłówek
# at its foot,
dials-line-foot = Dół
# between its rows, and between its columns,
dials-line-rows = Wiersze
dials-line-columns = Kolumny
# and at its left and right side.
dials-line-sides = Boki

# What a line looks like.
dials-dash-whole = Ciągła
dials-dash-dashed = Kreskowana
dials-dash-dotted = Kropkowana
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Własna
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Wzór kresek

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulator
dials-tab-add = Dodaj tabulator
dials-tab-remove = Usuń tabulator
# How far from the start of the line a tab is.
dials-tab-at = Położenie
# In place of a length: the tab is where the line ends.
dials-tab-end = Koniec wiersza
dials-tab-align = Wyrównanie
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Do lewej
dials-tab-middle = Do środka
dials-tab-align-end = Do prawej
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Wypełnienie
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Pomiń wcięcie z prawej

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Własny

## The columns of a page, as parts of each other.

dials-column = Kolumna { $number }
dials-widths-alike = Równe szerokości

## What a box or an image is cut to.

dials-shape-square = Prostokąt
dials-shape-round = Elipsa
dials-shape-diamond = Romb
dials-shape-triangle = Trójkąt
dials-shape-slant-start = Skośny z lewej
dials-shape-slant-end = Skośny z prawej
# It goes through points of its own.
dials-shape-own = Własny kształt

## Which designs the pages have, one after another.

dials-page = Strona { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Od strony { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Po nich
dials-page-add = Dodaj stronę
