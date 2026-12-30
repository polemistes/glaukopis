# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Valinta { $number }
choice-option-unnamed = Vaihtoehto { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Uusi valinta
choice-option-new = Uusi vaihtoehto
choice-delete = Poista valinta
choice-name = Nimi
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Muokkaa: { $name }
choice-remove = Poista { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Sivukoko
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 tuumaa
type-choice-page-6x9in = 6 × 9 tuumaa
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = US Letter

type-choice-font = Fontti
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Luvut alkavat
type-choice-begins-same = Samalla sivulla
type-choice-begins-next = Uudella sivulla
type-choice-begins-right = Oikeanpuoleisella sivulla

type-choice-numbers = Sivunumerot
type-choice-numbers-foot = Alhaalla
type-choice-numbers-top = Ylhäällä
type-choice-numbers-none = Ei mitään

# What stands at the top of every page but the first of a chapter.
type-choice-head = Ylätunniste
type-choice-head-none = Ei mitään
type-choice-head-title = Pääotsikko
type-choice-head-chapter = Luvun nimi
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Luku ja jakso

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Runot alkavat
type-choice-poems-begin-next = Uudella sivulla
type-choice-poems-begin-same = Samalla sivulla
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Puhujien nimet
type-choice-speakers-before = Repliikin edellä
type-choice-speakers-over = Repliikin yläpuolella
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Kohtausotsikot
type-choice-scenes-plain = Tavalliset
type-choice-scenes-bold = Lihavoidut

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Otsikot
type-choice-headings-plain = Numeroimattomat
type-choice-headings-numbered = Numeroidut
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Tulostetaan
type-choice-sides-one = Yhdelle puolelle
type-choice-sides-two = Molemmille puolille
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Jaksot alkavat
type-choice-sections-same = Samalla sivulla
type-choice-sections-next = Uudella sivulla
# The colour of the headings of a report.
type-choice-colour = Otsikoiden väri
type-choice-colour-blue = Sininen
type-choice-colour-green = Vihreä
type-choice-colour-red = Punainen
type-choice-colour-black = Musta
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = Pääotsikko ja luku

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Tausta
type-choice-ground-light = Vaalea
type-choice-ground-dark = Tumma
type-choice-ground-blue = Sininen
type-choice-ground-green = Vihreä
type-choice-ground-red = Punainen
type-choice-ground-black = Musta
type-choice-ground-white = Valkoinen
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Selän lukusuunta
type-choice-spine-top = Ylhäältä alas
type-choice-spine-foot = Alhaalta ylös
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Etukannen kuva
type-choice-picture-framed = Marginaalien sisällä
type-choice-picture-whole = Reunoihin asti

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloid
# Whether a poster stands upright or lies on its side.
type-choice-lies = Suunta
type-choice-lies-upright = Pysty
type-choice-lies-lying = Vaaka
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Taitetaan
type-choice-folds-three = Kolmeen osaan
type-choice-folds-zigzag = Haitariksi
type-choice-folds-two = Kahteen osaan
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Väri
type-choice-colours-blue = Sininen
type-choice-colours-red = Punainen
type-choice-colours-green = Vihreä
type-choice-colours-black = Musta

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Neliö, 216 × 216 mm
type-choice-page-landscape = Vaaka, 280 × 216 mm
type-choice-page-portrait = Pysty, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Kukin kuva
type-choice-spread-across = Molempien sivujen yli
type-choice-spread-facing = Sanat viereisellä sivulla
type-choice-spread-over = Omalla sivullaan, sanat päällä
# How large the words of a picture book are.
type-choice-size = Tekstin koko
type-choice-size-large = Suuri
type-choice-size-larger = Suurempi
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Väri
type-choice-accent-red = Punainen
type-choice-accent-blue = Sininen
type-choice-accent-green = Vihreä
type-choice-accent-black = Musta
