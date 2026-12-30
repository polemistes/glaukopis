# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Scelta { $number }
choice-option-unnamed = Opzione { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Nuova scelta
choice-option-new = Nuova opzione
choice-delete = Elimina la scelta
choice-name = Nome
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Modifica { $name }
choice-remove = Elimina { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Formato della pagina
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
type-choice-begins = I capitoli cominciano
type-choice-begins-same = Sulla stessa pagina
type-choice-begins-next = Su una nuova pagina
type-choice-begins-right = Su una pagina destra

type-choice-numbers = Numeri di pagina
type-choice-numbers-foot = In basso
type-choice-numbers-top = In alto
type-choice-numbers-none = Nessuno

# What stands at the top of every page but the first of a chapter.
type-choice-head = Intestazione
type-choice-head-none = Nessuna
type-choice-head-title = Il titolo
type-choice-head-chapter = Il nome del capitolo
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Il capitolo e la sezione

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Le poesie cominciano
type-choice-poems-begin-next = Su una nuova pagina
type-choice-poems-begin-same = Sulla stessa pagina
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Nomi di chi parla
type-choice-speakers-before = Prima della battuta
type-choice-speakers-over = Sopra la battuta
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Intestazioni di scena
type-choice-scenes-plain = Semplici
type-choice-scenes-bold = In grassetto

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Titoli
type-choice-headings-plain = Non numerati
type-choice-headings-numbered = Numerati
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Stampata su
type-choice-sides-one = Un lato
type-choice-sides-two = Entrambi i lati
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Le sezioni cominciano
type-choice-sections-same = Sulla stessa pagina
type-choice-sections-next = Su una nuova pagina
# The colour of the headings of a report.
type-choice-colour = Colore dei titoli
type-choice-colour-blue = Blu
type-choice-colour-green = Verde
type-choice-colour-red = Rosso
type-choice-colour-black = Nero
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = Il titolo e il capitolo

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Sfondo
type-choice-ground-light = Chiaro
type-choice-ground-dark = Scuro
type-choice-ground-blue = Blu
type-choice-ground-green = Verde
type-choice-ground-red = Rosso
type-choice-ground-black = Nero
type-choice-ground-white = Bianco
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Il dorso si legge
type-choice-spine-top = Dall'alto
type-choice-spine-foot = Dal basso
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Immagine sul fronte
type-choice-picture-framed = Entro i margini
type-choice-picture-whole = Fino ai bordi

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloid
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientamento
type-choice-lies-upright = Verticale
type-choice-lies-lying = Orizzontale
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Piegato
type-choice-folds-three = In tre
type-choice-folds-zigzag = A fisarmonica
type-choice-folds-two = In due
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Colore
type-choice-colours-blue = Blu
type-choice-colours-red = Rosso
type-choice-colours-green = Verde
type-choice-colours-black = Nero

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Quadrato, 216 × 216 mm
type-choice-page-landscape = Orizzontale, 280 × 216 mm
type-choice-page-portrait = Verticale, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Ogni immagine
type-choice-spread-across = Su entrambe le pagine
type-choice-spread-facing = Con le parole a fronte
type-choice-spread-over = Su una pagina a sé, con le parole sopra
# How large the words of a picture book are.
type-choice-size = Dimensione del testo
type-choice-size-large = Grande
type-choice-size-larger = Più grande
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Colore
type-choice-accent-red = Rosso
type-choice-accent-blue = Blu
type-choice-accent-green = Verde
type-choice-accent-black = Nero
