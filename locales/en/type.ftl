# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Choice { $number }
choice-option-unnamed = Option { $number }

## The choices of a document, in the panel beside the pages.

choice-new = New choice
choice-option-new = New option
choice-delete = Delete choice
choice-name = Name
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Edit { $name }
choice-remove = Delete { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Page size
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
type-choice-begins = Chapters begin
type-choice-begins-same = On the same page
type-choice-begins-next = On a new page
type-choice-begins-right = On a right-hand page

type-choice-numbers = Page numbers
type-choice-numbers-foot = At the foot
type-choice-numbers-top = At the top
type-choice-numbers-none = None

# What stands at the top of every page but the first of a chapter.
type-choice-head = Header
type-choice-head-none = None
type-choice-head-title = The title
type-choice-head-chapter = The name of the chapter
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = The chapter and the section

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Poems begin
type-choice-poems-begin-next = On a new page
type-choice-poems-begin-same = On the same page
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Speaker names
type-choice-speakers-before = Before the speech
type-choice-speakers-over = Over the speech
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Scene headings
type-choice-scenes-plain = Plain
type-choice-scenes-bold = Bold

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Headings
type-choice-headings-plain = Not numbered
type-choice-headings-numbered = Numbered
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Printed on
type-choice-sides-one = One side
type-choice-sides-two = Both sides
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Sections begin
type-choice-sections-same = On the same page
type-choice-sections-next = On a new page
# The colour of the headings of a report.
type-choice-colour = Colour of headings
type-choice-colour-blue = Blue
type-choice-colour-green = Green
type-choice-colour-red = Red
type-choice-colour-black = Black
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = The title and the chapter

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Background
type-choice-ground-light = Light
type-choice-ground-dark = Dark
type-choice-ground-blue = Blue
type-choice-ground-green = Green
type-choice-ground-red = Red
type-choice-ground-black = Black
type-choice-ground-white = White
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Spine reads
type-choice-spine-top = From the top
type-choice-spine-foot = From the foot
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Image on the front
type-choice-picture-framed = Within the margins
type-choice-picture-whole = To the edges
## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Tabloid
# Whether a poster stands upright or lies on its side.
type-choice-lies = Orientation
type-choice-lies-upright = Portrait
type-choice-lies-lying = Landscape
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Folded
type-choice-folds-three = In three
type-choice-folds-zigzag = As a zigzag
type-choice-folds-two = In two
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Colour
type-choice-colours-blue = Blue
type-choice-colours-red = Red
type-choice-colours-green = Green
type-choice-colours-black = Black
## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Square, 216 × 216 mm
type-choice-page-landscape = Landscape, 280 × 216 mm
type-choice-page-portrait = Portrait, 216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Each image
type-choice-spread-across = Across both pages
type-choice-spread-facing = With the words facing it
type-choice-spread-over = A page each, the words over it
# How large the words of a picture book are.
type-choice-size = Text size
type-choice-size-large = Large
type-choice-size-larger = Larger
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Colour
type-choice-accent-red = Red
type-choice-accent-blue = Blue
type-choice-accent-green = Green
type-choice-accent-black = Black
