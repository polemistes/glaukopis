# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, mai puțin
dials-more = { $of }, mai mult
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Text
dials-name-heading = Titluri
# The font of what is written by programmers.
dials-name-code = Cod
dials-name-formula = Formule
# The colour that stands out from that of the text.
dials-name-accent = Accent
# A light colour, for what stands behind words.
dials-name-pale = Pal
# Nearly black, for the words of a magazine.
dials-name-ink = Închis
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Text secundar
dials-name-grey = Gri
dials-name-white = Alb
# The colour of the whole of a cover.
dials-name-ground = Fundal
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Văl închis
dials-name-veil = Văl deschis
# The font without serifs, and that of a title.
dials-name-sans = Fără serife
dials-name-title = Titlu
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Nume
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Scoate { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Alb
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Altă culoare…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Cerneluri
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Galben
dials-ink-black = Negru
# How much the colour covers of what is behind it, in per cent.
dials-shows = Opacitate
dials-colour-add = Adaugă o culoare
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Culoare spot
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Fără
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Cantitate
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Supratipărire
dials-printed-usual = Ca de obicei
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Tipărit deasupra
# or what is under it is left unprinted where it stands.
dials-printed-out = Decupare
# Told when the pointer rests on "Overprint".
dials-printed-about = Tipărit deasupra: peste ce este dedesubt, astfel încât se văd amândouă unde se întâlnesc. Decupare: ce este dedesubt nu se tipărește acolo unde stă. De obicei, negrul se tipărește deasupra, iar restul se decupează.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = O singură culoare
dials-shade-linear = Liniar
# and one that goes from the middle outwards.
dials-shade-round = Radial
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Imagine…
# One whose file has no name.
dials-image-unnamed = Imagine
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Potrivire
dials-image-fill = Umple
dials-image-whole = Imaginea întreagă
# The colours of a shading, in a row.
dials-shade-colours = Culorile gradientului
dials-shade-add = Adaugă o culoare la gradient
dials-shade-remove = Scoate culoarea din gradient
# Which way a shading goes, in degrees.
dials-shade-angle = Direcție
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Poziție
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Uniform

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Găsește un font
dials-font-not-found = Nu există un asemenea font
dials-font-add = Adaugă un font
dials-font-add-script = Adaugă un font pentru o scriere
dials-font-gone = Fontul nu este pe acest calculator
# The same, with the font $font that the pages have in its place.
dials-font-instead = Fontul nu este pe acest calculator: în locul lui se folosește { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Acest document
dials-fonts-computer = Acest calculator

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Ultrasubțire
dials-weight-200 = Foarte subțire
dials-weight-300 = Subțire
dials-weight-400 = Normal
dials-weight-500 = Mediu
dials-weight-600 = Semialdin
dials-weight-700 = Aldin
dials-weight-800 = Foarte aldin
dials-weight-900 = Negru

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Acest font nu are alte forme
# A set of forms that the font has no name for, by its number.
dials-form-set = Setul { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Varianta de literă { $number }
dials-form-swsh = Înflorituri
# Swashes where the letters beside have room for them.
dials-form-cswh = Înflorituri contextuale
dials-form-salt = Litere alternative
# Capitals drawn for titles in large sizes.
dials-form-titl = Majuscule de titlu
# As the long s.
dials-form-hist = Litere istorice
# So that nought is not taken for the letter O.
dials-form-zero = Zero tăiat
dials-form-frac = Fracții
# With the line between the numbers level, and not slanted.
dials-form-afrc = Fracții drepte
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordinale
dials-form-sups = Exponent
dials-form-subs = Indice
# The lowered figures of H2O.
dials-form-sinf = Indici științifici
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Semne pentru majuscule
dials-form-cpsp = Mai mult spațiu între majuscule
dials-form-c2sc = Majuscule drept capităluțe
# Smaller than small capitals.
dials-form-pcap = Capităluțe mici
dials-form-c2pc = Majuscule drept capităluțe mici
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Litere de o singură înălțime
dials-form-ornm = Ornamente
# Letters and figures in circles and the like.
dials-form-nalt = Litere și cifre încercuite

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Sus
dials-side-bottom = Jos
dials-side-start = Stânga
dials-side-end = Dreapta
# The lines of a table: at its top,
dials-line-top = Sus
# under the rows at its head,
dials-line-head = Cap de tabel
# at its foot,
dials-line-foot = Jos
# between its rows, and between its columns,
dials-line-rows = Rânduri
dials-line-columns = Coloane
# and at its left and right side.
dials-line-sides = Laturi

# What a line looks like.
dials-dash-whole = Continuă
dials-dash-dashed = Întreruptă
dials-dash-dotted = Punctată
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Personalizată
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Modelul liniei

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulator
dials-tab-add = Adaugă un tabulator
dials-tab-remove = Scoate tabulatorul
# How far from the start of the line a tab is.
dials-tab-at = Poziție
# In place of a length: the tab is where the line ends.
dials-tab-end = Capătul rândului
dials-tab-align = Aliniere
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Stânga
dials-tab-middle = Centru
dials-tab-align-end = Dreapta
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Umplere
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Fără retragerea din dreapta

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Personalizat

## The columns of a page, as parts of each other.

dials-column = Coloana { $number }
dials-widths-alike = Lățimi egale

## What a box or an image is cut to.

dials-shape-square = Dreptunghi
dials-shape-round = Elipsă
dials-shape-diamond = Romb
dials-shape-triangle = Triunghi
dials-shape-slant-start = Înclinat la stânga
dials-shape-slant-end = Înclinat la dreapta
# It goes through points of its own.
dials-shape-own = Formă proprie

## Which designs the pages have, one after another.

dials-page = Pagina { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = De la pagina { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = După ele
dials-page-add = Adaugă o pagină
