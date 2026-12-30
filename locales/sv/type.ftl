# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Val { $number }
choice-option-unnamed = Alternativ { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Nytt val
choice-option-new = Nytt alternativ
choice-delete = Radera valet
choice-name = Namn
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Redigera { $name }
choice-remove = Radera { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Sidstorlek
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 tum
type-choice-page-6x9in = 6 × 9 tum
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = US Letter

type-choice-font = Typsnitt
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Kapitlen börjar
type-choice-begins-same = På samma sida
type-choice-begins-next = På en ny sida
type-choice-begins-right = På en högersida

type-choice-numbers = Sidnummer
type-choice-numbers-foot = Längst ner
type-choice-numbers-top = Överst
type-choice-numbers-none = Inga

# What stands at the top of every page but the first of a chapter.
type-choice-head = Sidhuvud
type-choice-head-none = Inget
type-choice-head-title = Titeln
type-choice-head-chapter = Kapitlets namn
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Kapitlet och avsnittet

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Dikterna börjar
type-choice-poems-begin-next = På en ny sida
type-choice-poems-begin-same = På samma sida
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Talarnas namn
type-choice-speakers-before = Före repliken
type-choice-speakers-over = Över repliken
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Scenrubriker
type-choice-scenes-plain = Vanliga
type-choice-scenes-bold = Feta

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Rubriker
type-choice-headings-plain = Onumrerade
type-choice-headings-numbered = Numrerade
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Trycks på
type-choice-sides-one = En sida
type-choice-sides-two = Båda sidor
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Avsnitten börjar
type-choice-sections-same = På samma sida
type-choice-sections-next = På en ny sida
# The colour of the headings of a report.
type-choice-colour = Rubrikernas färg
type-choice-colour-blue = Blå
type-choice-colour-green = Grön
type-choice-colour-red = Röd
type-choice-colour-black = Svart
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = Titeln och kapitlet

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Bakgrund
type-choice-ground-light = Ljus
type-choice-ground-dark = Mörk
type-choice-ground-blue = Blå
type-choice-ground-green = Grön
type-choice-ground-red = Röd
type-choice-ground-black = Svart
type-choice-ground-white = Vit
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Ryggen läses
type-choice-spine-top = Uppifrån
type-choice-spine-foot = Nerifrån
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Bild på framsidan
type-choice-picture-framed = Innanför marginalerna
type-choice-picture-whole = Ut till kanterna

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloid
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientering
type-choice-lies-upright = Stående
type-choice-lies-lying = Liggande
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Falsad
type-choice-folds-three = I tre
type-choice-folds-zigzag = I sicksack
type-choice-folds-two = I två
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Färg
type-choice-colours-blue = Blå
type-choice-colours-red = Röd
type-choice-colours-green = Grön
type-choice-colours-black = Svart

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Kvadratisk, 216 × 216 mm
type-choice-page-landscape = Liggande, 280 × 216 mm
type-choice-page-portrait = Stående, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Varje bild
type-choice-spread-across = Över båda sidorna
type-choice-spread-facing = Med orden mitt emot
type-choice-spread-over = En sida var, med orden över den
# How large the words of a picture book are.
type-choice-size = Textstorlek
type-choice-size-large = Stor
type-choice-size-larger = Större
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Färg
type-choice-accent-red = Röd
type-choice-accent-blue = Blå
type-choice-accent-green = Grön
type-choice-accent-black = Svart
