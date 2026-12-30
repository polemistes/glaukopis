# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Alegerea { $number }
choice-option-unnamed = Opțiunea { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Alegere nouă
choice-option-new = Opțiune nouă
choice-delete = Șterge alegerea
choice-name = Nume
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Modifică { $name }
choice-remove = Șterge { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Mărimea paginii
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 in
type-choice-page-6x9in = 6 × 9 in
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = US Letter

type-choice-font = Font
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Capitolele încep
type-choice-begins-same = Pe aceeași pagină
type-choice-begins-next = Pe o pagină nouă
type-choice-begins-right = Pe o pagină din dreapta

type-choice-numbers = Numerele paginilor
type-choice-numbers-foot = Jos
type-choice-numbers-top = Sus
type-choice-numbers-none = Fără

# What stands at the top of every page but the first of a chapter.
type-choice-head = Antet
type-choice-head-none = Fără
type-choice-head-title = Titlul
type-choice-head-chapter = Numele capitolului
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Capitolul și secțiunea

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Poeziile încep
type-choice-poems-begin-next = Pe o pagină nouă
type-choice-poems-begin-same = Pe aceeași pagină
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Numele vorbitorilor
type-choice-speakers-before = Înaintea replicii
type-choice-speakers-over = Deasupra replicii
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Titlurile scenelor
type-choice-scenes-plain = Simple
type-choice-scenes-bold = Aldine

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Titluri
type-choice-headings-plain = Nenumerotate
type-choice-headings-numbered = Numerotate
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Tipărit pe
type-choice-sides-one = O singură față
type-choice-sides-two = Ambele fețe
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Secțiunile încep
type-choice-sections-same = Pe aceeași pagină
type-choice-sections-next = Pe o pagină nouă
# The colour of the headings of a report.
type-choice-colour = Culoarea titlurilor
type-choice-colour-blue = Albastru
type-choice-colour-green = Verde
type-choice-colour-red = Roșu
type-choice-colour-black = Negru
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = Titlul și capitolul

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Fundal
type-choice-ground-light = Deschis
type-choice-ground-dark = Închis
type-choice-ground-blue = Albastru
type-choice-ground-green = Verde
type-choice-ground-red = Roșu
type-choice-ground-black = Negru
type-choice-ground-white = Alb
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Cotorul se citește
type-choice-spine-top = De sus în jos
type-choice-spine-foot = De jos în sus
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Imaginea de pe coperta I
type-choice-picture-framed = Între margini
type-choice-picture-whole = Până la marginea hârtiei

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloid
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientare
type-choice-lies-upright = Portret
type-choice-lies-lying = Peisaj
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Pliat
type-choice-folds-three = În trei
type-choice-folds-zigzag = În zigzag
type-choice-folds-two = În două
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Culoare
type-choice-colours-blue = Albastru
type-choice-colours-red = Roșu
type-choice-colours-green = Verde
type-choice-colours-black = Negru

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Pătrat, 216 × 216 mm
type-choice-page-landscape = Peisaj, 280 × 216 mm
type-choice-page-portrait = Portret, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Fiecare imagine
type-choice-spread-across = Pe ambele pagini
type-choice-spread-facing = Cu textul în față
type-choice-spread-over = Câte o pagină, cu textul peste ea
# How large the words of a picture book are.
type-choice-size = Mărimea textului
type-choice-size-large = Mare
type-choice-size-larger = Mai mare
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Culoare
type-choice-accent-red = Roșu
type-choice-accent-blue = Albastru
type-choice-accent-green = Verde
type-choice-accent-black = Negru
