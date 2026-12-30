# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Keuze { $number }
choice-option-unnamed = Optie { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Nieuwe keuze
choice-option-new = Nieuwe optie
choice-delete = Keuze wissen
choice-name = Naam
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = { $name } bewerken
choice-remove = { $name } wissen
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Paginaformaat
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 inch
type-choice-page-6x9in = 6 × 9 inch
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = US Letter

type-choice-font = Lettertype
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Hoofdstukken beginnen
type-choice-begins-same = Op dezelfde pagina
type-choice-begins-next = Op een nieuwe pagina
type-choice-begins-right = Op een rechterpagina

type-choice-numbers = Paginanummers
type-choice-numbers-foot = Onderaan
type-choice-numbers-top = Bovenaan
type-choice-numbers-none = Geen

# What stands at the top of every page but the first of a chapter.
type-choice-head = Koptekst
type-choice-head-none = Geen
type-choice-head-title = De titel
type-choice-head-chapter = De naam van het hoofdstuk
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Het hoofdstuk en de paragraaf

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Gedichten beginnen
type-choice-poems-begin-next = Op een nieuwe pagina
type-choice-poems-begin-same = Op dezelfde pagina
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Namen van sprekers
type-choice-speakers-before = Voor de tekst
type-choice-speakers-over = Boven de tekst
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Scènekoppen
type-choice-scenes-plain = Gewoon
type-choice-scenes-bold = Vet

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Koppen
type-choice-headings-plain = Niet genummerd
type-choice-headings-numbered = Genummerd
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Afgedrukt op
type-choice-sides-one = Eén zijde
type-choice-sides-two = Beide zijden
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Paragrafen beginnen
type-choice-sections-same = Op dezelfde pagina
type-choice-sections-next = Op een nieuwe pagina
# The colour of the headings of a report.
type-choice-colour = Kleur van de koppen
type-choice-colour-blue = Blauw
type-choice-colour-green = Groen
type-choice-colour-red = Rood
type-choice-colour-black = Zwart
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = De titel en het hoofdstuk

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Achtergrond
type-choice-ground-light = Licht
type-choice-ground-dark = Donker
type-choice-ground-blue = Blauw
type-choice-ground-green = Groen
type-choice-ground-red = Rood
type-choice-ground-black = Zwart
type-choice-ground-white = Wit
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Rug leest
type-choice-spine-top = Van boven naar beneden
type-choice-spine-foot = Van beneden naar boven
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Afbeelding op de voorkant
type-choice-picture-framed = Binnen de marges
type-choice-picture-whole = Tot aan de randen

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloid
# Whether a poster stands upright or lies on its side.
type-choice-lies = Stand
type-choice-lies-upright = Staand
type-choice-lies-lying = Liggend
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Gevouwen
type-choice-folds-three = In drieën
type-choice-folds-zigzag = Als zigzag
type-choice-folds-two = In tweeën
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Kleur
type-choice-colours-blue = Blauw
type-choice-colours-red = Rood
type-choice-colours-green = Groen
type-choice-colours-black = Zwart

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Vierkant, 216 × 216 mm
type-choice-page-landscape = Liggend, 280 × 216 mm
type-choice-page-portrait = Staand, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Elke afbeelding
type-choice-spread-across = Over beide pagina's
type-choice-spread-facing = Met de woorden ertegenover
type-choice-spread-over = Elk een pagina, de woorden erover
# How large the words of a picture book are.
type-choice-size = Tekstgrootte
type-choice-size-large = Groot
type-choice-size-larger = Groter
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Kleur
type-choice-accent-red = Rood
type-choice-accent-blue = Blauw
type-choice-accent-green = Groen
type-choice-accent-black = Zwart
