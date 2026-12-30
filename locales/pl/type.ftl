# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Wybór { $number }
choice-option-unnamed = Opcja { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Nowy wybór
choice-option-new = Nowa opcja
choice-delete = Usuń wybór
choice-name = Nazwa
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Edytuj: { $name }
choice-remove = Usuń: { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Rozmiar strony
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 cali
type-choice-page-6x9in = 6 × 9 cali
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = US Letter

type-choice-font = Czcionka
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Rozdziały zaczynają się
type-choice-begins-same = Na tej samej stronie
type-choice-begins-next = Od nowej strony
type-choice-begins-right = Od strony prawej

type-choice-numbers = Numery stron
type-choice-numbers-foot = U dołu
type-choice-numbers-top = U góry
type-choice-numbers-none = Brak

# What stands at the top of every page but the first of a chapter.
type-choice-head = Nagłówek strony
type-choice-head-none = Brak
type-choice-head-title = Tytuł
type-choice-head-chapter = Nazwa rozdziału
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Rozdział i podrozdział

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Wiersze zaczynają się
type-choice-poems-begin-next = Od nowej strony
type-choice-poems-begin-same = Na tej samej stronie
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Imiona mówiących
type-choice-speakers-before = Przed wypowiedzią
type-choice-speakers-over = Nad wypowiedzią
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Nagłówki scen
type-choice-scenes-plain = Zwykłe
type-choice-scenes-bold = Pogrubione

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Nagłówki
type-choice-headings-plain = Bez numerów
type-choice-headings-numbered = Numerowane
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Druk
type-choice-sides-one = Jednostronny
type-choice-sides-two = Dwustronny
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Podrozdziały zaczynają się
type-choice-sections-same = Na tej samej stronie
type-choice-sections-next = Od nowej strony
# The colour of the headings of a report.
type-choice-colour = Kolor nagłówków
type-choice-colour-blue = Niebieski
type-choice-colour-green = Zielony
type-choice-colour-red = Czerwony
type-choice-colour-black = Czarny
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = Tytuł i rozdział

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Tło
type-choice-ground-light = Jasne
type-choice-ground-dark = Ciemne
type-choice-ground-blue = Niebieskie
type-choice-ground-green = Zielone
type-choice-ground-red = Czerwone
type-choice-ground-black = Czarne
type-choice-ground-white = Białe
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Grzbiet czyta się
type-choice-spine-top = Od góry
type-choice-spine-foot = Od dołu
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Obraz na przodzie
type-choice-picture-framed = W obrębie marginesów
type-choice-picture-whole = Do krawędzi

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloid
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientacja
type-choice-lies-upright = Pionowa
type-choice-lies-lying = Pozioma
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Składana
type-choice-folds-three = Na trzy
type-choice-folds-zigzag = W harmonijkę
type-choice-folds-two = Na dwoje
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Kolor
type-choice-colours-blue = Niebieski
type-choice-colours-red = Czerwony
type-choice-colours-green = Zielony
type-choice-colours-black = Czarny

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Kwadrat, 216 × 216 mm
type-choice-page-landscape = Pozioma, 280 × 216 mm
type-choice-page-portrait = Pionowa, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Każdy obraz
type-choice-spread-across = Przez obie strony
type-choice-spread-facing = Ze słowami naprzeciwko
type-choice-spread-over = Na osobnej stronie, ze słowami na nim
# How large the words of a picture book are.
type-choice-size = Wielkość tekstu
type-choice-size-large = Duża
type-choice-size-larger = Większa
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Kolor
type-choice-accent-red = Czerwony
type-choice-accent-blue = Niebieski
type-choice-accent-green = Zielony
type-choice-accent-black = Czarny
