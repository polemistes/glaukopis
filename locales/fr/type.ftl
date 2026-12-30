# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Choix { $number }
choice-option-unnamed = Option { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Nouveau choix
choice-option-new = Nouvelle option
choice-delete = Supprimer le choix
choice-name = Nom
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Modifier { $name }
choice-remove = Supprimer { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice } : { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Format de page
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 pouces
type-choice-page-6x9in = 6 × 9 pouces
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = Lettre US

type-choice-font = Police
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Les chapitres commencent
type-choice-begins-same = Sur la même page
type-choice-begins-next = Sur une nouvelle page
type-choice-begins-right = Sur une page de droite

type-choice-numbers = Numéros de page
type-choice-numbers-foot = En bas
type-choice-numbers-top = En haut
type-choice-numbers-none = Aucun

# What stands at the top of every page but the first of a chapter.
type-choice-head = En-tête
type-choice-head-none = Aucun
type-choice-head-title = Le titre
type-choice-head-chapter = Le nom du chapitre
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Le chapitre et la section

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Les poèmes commencent
type-choice-poems-begin-next = Sur une nouvelle page
type-choice-poems-begin-same = Sur la même page
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Noms des personnages
type-choice-speakers-before = Avant la réplique
type-choice-speakers-over = Au-dessus de la réplique
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Intitulés de scène
type-choice-scenes-plain = Simples
type-choice-scenes-bold = Gras

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Titres
type-choice-headings-plain = Non numérotés
type-choice-headings-numbered = Numérotés
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Impression
type-choice-sides-one = Recto
type-choice-sides-two = Recto verso
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Les sections commencent
type-choice-sections-same = Sur la même page
type-choice-sections-next = Sur une nouvelle page
# The colour of the headings of a report.
type-choice-colour = Couleur des titres
type-choice-colour-blue = Bleu
type-choice-colour-green = Vert
type-choice-colour-red = Rouge
type-choice-colour-black = Noir
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = Le titre et le chapitre

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16/9
type-choice-page-4x3 = 4/3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Fond
type-choice-ground-light = Clair
type-choice-ground-dark = Foncé
type-choice-ground-blue = Bleu
type-choice-ground-green = Vert
type-choice-ground-red = Rouge
type-choice-ground-black = Noir
type-choice-ground-white = Blanc
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Le dos se lit
type-choice-spine-top = De haut en bas
type-choice-spine-foot = De bas en haut
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Image de la première de couverture
type-choice-picture-framed = Dans les marges
type-choice-picture-whole = Jusqu’aux bords

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloïd
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientation
type-choice-lies-upright = Portrait
type-choice-lies-lying = Paysage
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Plié
type-choice-folds-three = En trois
type-choice-folds-zigzag = En accordéon
type-choice-folds-two = En deux
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Couleur
type-choice-colours-blue = Bleu
type-choice-colours-red = Rouge
type-choice-colours-green = Vert
type-choice-colours-black = Noir

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Carré, 216 × 216 mm
type-choice-page-landscape = Paysage, 280 × 216 mm
type-choice-page-portrait = Portrait, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Chaque image
type-choice-spread-across = Sur les deux pages
type-choice-spread-facing = Avec les mots en regard
type-choice-spread-over = Une page chacune, les mots par-dessus
# How large the words of a picture book are.
type-choice-size = Taille du texte
type-choice-size-large = Grande
type-choice-size-larger = Plus grande
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Couleur
type-choice-accent-red = Rouge
type-choice-accent-blue = Bleu
type-choice-accent-green = Vert
type-choice-accent-black = Noir
