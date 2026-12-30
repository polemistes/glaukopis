# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Opción { $number }
choice-option-unnamed = Alternativa { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Nueva opción
choice-option-new = Nueva alternativa
choice-delete = Eliminar la opción
choice-name = Nombre
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Editar { $name }
choice-remove = Eliminar { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Tamaño de página
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 pulg.
type-choice-page-6x9in = 6 × 9 pulg.
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = Carta

type-choice-font = Fuente
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Los capítulos empiezan
type-choice-begins-same = En la misma página
type-choice-begins-next = En una página nueva
type-choice-begins-right = En una página derecha

type-choice-numbers = Números de página
type-choice-numbers-foot = Abajo
type-choice-numbers-top = Arriba
type-choice-numbers-none = Ninguno

# What stands at the top of every page but the first of a chapter.
type-choice-head = Cabecera
type-choice-head-none = Ninguna
type-choice-head-title = El título
type-choice-head-chapter = El nombre del capítulo
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = El capítulo y la sección

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Los poemas empiezan
type-choice-poems-begin-next = En una página nueva
type-choice-poems-begin-same = En la misma página
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Nombres de los hablantes
type-choice-speakers-before = Antes del parlamento
type-choice-speakers-over = Sobre el parlamento
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Encabezados de escena
type-choice-scenes-plain = Sencillos
type-choice-scenes-bold = En negrita

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Encabezados
type-choice-headings-plain = Sin numerar
type-choice-headings-numbered = Numerados
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Impresión
type-choice-sides-one = Por una cara
type-choice-sides-two = Por las dos caras
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Las secciones empiezan
type-choice-sections-same = En la misma página
type-choice-sections-next = En una página nueva
# The colour of the headings of a report.
type-choice-colour = Color de los encabezados
type-choice-colour-blue = Azul
type-choice-colour-green = Verde
type-choice-colour-red = Rojo
type-choice-colour-black = Negro
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = El título y el capítulo

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Fondo
type-choice-ground-light = Claro
type-choice-ground-dark = Oscuro
type-choice-ground-blue = Azul
type-choice-ground-green = Verde
type-choice-ground-red = Rojo
type-choice-ground-black = Negro
type-choice-ground-white = Blanco
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = El lomo se lee
type-choice-spine-top = De arriba abajo
type-choice-spine-foot = De abajo arriba
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Imagen de la cubierta
type-choice-picture-framed = Dentro de los márgenes
type-choice-picture-whole = Hasta los bordes

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloide
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientación
type-choice-lies-upright = Vertical
type-choice-lies-lying = Apaisada
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Plegado
type-choice-folds-three = En tres
type-choice-folds-zigzag = En zigzag
type-choice-folds-two = En dos
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Color
type-choice-colours-blue = Azul
type-choice-colours-red = Rojo
type-choice-colours-green = Verde
type-choice-colours-black = Negro

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Cuadrada, 216 × 216 mm
type-choice-page-landscape = Apaisada, 280 × 216 mm
type-choice-page-portrait = Vertical, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Cada imagen
type-choice-spread-across = A doble página
type-choice-spread-facing = Con las palabras enfrente
type-choice-spread-over = Una página cada una, con las palabras encima
# How large the words of a picture book are.
type-choice-size = Tamaño del texto
type-choice-size-large = Grande
type-choice-size-larger = Más grande
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Color
type-choice-accent-red = Rojo
type-choice-accent-blue = Azul
type-choice-accent-green = Verde
type-choice-accent-black = Negro
