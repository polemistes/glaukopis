# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, less
dials-more = { $of }, more
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Text
dials-name-heading = Headings
# The font of what is written by programmers.
dials-name-code = Code
# The colour that stands out from that of the text.
dials-name-accent = Accent
# A light colour, for what stands behind words.
dials-name-pale = Pale
# A field in which the writer gives a colour, a font or a division of the document a name.
dials-name = Name
# In a menu, after the names there are: the writer gives one.
dials-name-own = A name of your own…
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Remove { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = White
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Number
# Opens the chooser of colours of the computer.
dials-colour-other = Another colour…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Inks
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Yellow
dials-ink-black = Black
# How much the colour covers of what is behind it, in per cent.
dials-shows = Opacity
dials-colour-add = Add a colour
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Special ink
# In the field of the name of a special ink, where the colour is none.
dials-special-none = None
# Told when the pointer rests on "Special ink".
dials-special-about = An ink of its own that the printer mixes, such as a Pantone colour or gold, by its name. Elsewhere it looks like the colour chosen here.
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Amount
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Where it meets other colours
dials-printed-usual = As usual
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Printed over
# or what is under it is left unprinted where it stands.
dials-printed-out = Cut out
# Told when the pointer rests on "Where it meets other colours".
dials-printed-about = Printed over: on top of what is under it, so that both are seen where they meet. Cut out: what is under it is not printed where it stands. As usual, black is printed over and all else cut out.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = One colour
dials-shade-linear = Linear
# and one that goes from the middle outwards.
dials-shade-round = Radial
# The colours of a shading, in a row.
dials-shade-colours = The colours of the shading
dials-shade-add = Add a colour to the shading
dials-shade-remove = Remove the colour from the shading
# Which way a shading goes, in degrees.
dials-shade-angle = Direction
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Position
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Even

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Find a font
dials-font-not-found = No such font
dials-font-add = Add a font
dials-font-gone = The font is not on this computer
# The same, with the font $font that the pages have in its place.
dials-font-instead = The font is not on this computer: { $font } is used instead
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = This document
dials-fonts-computer = This computer

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Thin
dials-weight-200 = Extra light
dials-weight-300 = Light
dials-weight-400 = Regular
dials-weight-500 = Medium
dials-weight-600 = Semibold
dials-weight-700 = Bold
dials-weight-800 = Extra bold
dials-weight-900 = Black

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = This font has no other forms
# A set of forms that the font has no name for, by its number.
dials-form-set = Set { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Letter variant { $number }
dials-form-swsh = Swashes
# Swashes where the letters beside have room for them.
dials-form-cswh = Swashes where they fit
dials-form-salt = Alternative letters
# Capitals drawn for titles in large sizes.
dials-form-titl = Capitals for titles
# As the long s.
dials-form-hist = Historical letters
# So that nought is not taken for the letter O.
dials-form-zero = Slashed zero
dials-form-frac = Fractions
# With the line between the numbers level, and not slanted.
dials-form-afrc = Upright fractions
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordinals
dials-form-sups = Superscript
dials-form-subs = Subscript
# The lowered figures of H2O.
dials-form-sinf = Figures of formulas
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Signs to suit capitals
dials-form-cpsp = More space between capitals
dials-form-c2sc = Capitals as small capitals
# Smaller than small capitals.
dials-form-pcap = Petite capitals
dials-form-c2pc = Capitals as petite capitals
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unicase
dials-form-ornm = Ornaments
# Letters and figures in circles and the like.
dials-form-nalt = Enclosed letters and figures

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Top
dials-side-bottom = Bottom
dials-side-start = Left
dials-side-end = Right
# The lines of a table: at its top,
dials-line-top = Top
# under the rows at its head,
dials-line-head = Head
# at its foot,
dials-line-foot = Foot
# between its rows, and between its columns,
dials-line-rows = Rows
dials-line-columns = Columns
# and at its left and right side.
dials-line-sides = Sides

# What a line looks like.
dials-dash-whole = Whole
dials-dash-dashed = Dashed
dials-dash-dotted = Dotted
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Own
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Strokes and gaps

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tab
dials-tab-add = Add a tab
dials-tab-remove = Remove the tab
# How far from the start of the line a tab is.
dials-tab-at = Position
# In place of a length: the tab is where the line ends.
dials-tab-end = Line end
dials-tab-align = Alignment at the tab
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Begins at the tab
dials-tab-middle = Centred at the tab
dials-tab-align-end = Ends at the tab
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Fill
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Past the indent at the line end

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Own

## The columns of a page, as parts of each other.

dials-column = Column { $number }
dials-widths-alike = Equal widths

## What a box or an image is cut to.

dials-shape-square = Rectangle
dials-shape-round = Ellipse
dials-shape-diamond = Diamond
dials-shape-triangle = Triangle
dials-shape-slant-start = Slanted at the left
dials-shape-slant-end = Slanted at the right
# It goes through points of its own.
dials-shape-own = Own shape

## What a document is divided into: parts, chapters, sections, from the outermost in.

dials-division-add = Add a division
# Two small buttons, an arrow up and one down: $name is moved so that it holds what it stood in, or the other way.
dials-division-out = Move { $name } outwards
dials-division-in = Move { $name } inwards
# Three boxes to tick for each. An element is one only if the writer chooses that part for it, and never by where it stands.
dials-division-said = Only where it is chosen
# The chapters of a book in parts do not begin at 1 again in each part.
dials-division-through = Numbered straight through
# A chapter may be one though the writer gave it no name.
dials-division-nameless = Elements without a name too
# The same three in one or two words, in a list after the name of a division.
dials-division-said-short = where chosen
dials-division-through-short = straight through
dials-division-nameless-short = nameless too

## Which designs the pages have, one after another.

dials-page = Page { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = From page { $number }
dials-page-add = Add a page
