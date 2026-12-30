# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Escolha { $number }
choice-option-unnamed = Opção { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Nova escolha
choice-option-new = Nova opção
choice-delete = Eliminar a escolha
choice-name = Nome
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Editar { $name }
choice-remove = Eliminar { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Tamanho da página
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8 pol.
type-choice-page-6x9in = 6 × 9 pol.
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = US Letter

type-choice-font = Fonte
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Os capítulos começam
type-choice-begins-same = Na mesma página
type-choice-begins-next = Numa nova página
type-choice-begins-right = Numa página direita

type-choice-numbers = Números de página
type-choice-numbers-foot = No fundo
type-choice-numbers-top = No topo
type-choice-numbers-none = Nenhuns

# What stands at the top of every page but the first of a chapter.
type-choice-head = Cabeçalho
type-choice-head-none = Nenhum
type-choice-head-title = O título
type-choice-head-chapter = O nome do capítulo
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = O capítulo e a secção

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Os poemas começam
type-choice-poems-begin-next = Numa nova página
type-choice-poems-begin-same = Na mesma página
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Nomes de quem fala
type-choice-speakers-before = Antes da fala
type-choice-speakers-over = Acima da fala
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Cabeçalhos de cena
type-choice-scenes-plain = Simples
type-choice-scenes-bold = Negrito

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Títulos
type-choice-headings-plain = Sem número
type-choice-headings-numbered = Numerados
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Impresso
type-choice-sides-one = Só frente
type-choice-sides-two = Frente e verso
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = As secções começam
type-choice-sections-same = Na mesma página
type-choice-sections-next = Numa nova página
# The colour of the headings of a report.
type-choice-colour = Cor dos títulos
type-choice-colour-blue = Azul
type-choice-colour-green = Verde
type-choice-colour-red = Vermelho
type-choice-colour-black = Preto
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = O título e o capítulo

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Fundo
type-choice-ground-light = Claro
type-choice-ground-dark = Escuro
type-choice-ground-blue = Azul
type-choice-ground-green = Verde
type-choice-ground-red = Vermelho
type-choice-ground-black = Preto
type-choice-ground-white = Branco
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = A lombada lê-se
type-choice-spine-top = De cima para baixo
type-choice-spine-foot = De baixo para cima
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Imagem na frente
type-choice-picture-framed = Dentro das margens
type-choice-picture-whole = Até às bordas

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloide
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientação
type-choice-lies-upright = Ao alto
type-choice-lies-lying = Ao baixo
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Dobrado
type-choice-folds-three = Em três
type-choice-folds-zigzag = Em ziguezague
type-choice-folds-two = Em dois
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Cor
type-choice-colours-blue = Azul
type-choice-colours-red = Vermelho
type-choice-colours-green = Verde
type-choice-colours-black = Preto

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Quadrado, 216 × 216 mm
type-choice-page-landscape = Ao baixo, 280 × 216 mm
type-choice-page-portrait = Ao alto, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Cada imagem
type-choice-spread-across = Em dupla página
type-choice-spread-facing = Com as palavras em frente
type-choice-spread-over = Uma página cada, com as palavras sobre ela
# How large the words of a picture book are.
type-choice-size = Tamanho do texto
type-choice-size-large = Grande
type-choice-size-larger = Maior
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Cor
type-choice-accent-red = Vermelho
type-choice-accent-blue = Azul
type-choice-accent-green = Verde
type-choice-accent-black = Preto
