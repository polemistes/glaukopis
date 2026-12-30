# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, minder
dials-more = { $of }, meer
dials-percent = { $percent }%
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Tekst
dials-name-heading = Koppen
# The font of what is written by programmers.
dials-name-code = Code
dials-name-formula = Formules
# The colour that stands out from that of the text.
dials-name-accent = Accent
# A light colour, for what stands behind words.
dials-name-pale = Bleek
# Nearly black, for the words of a magazine.
dials-name-ink = Donker
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Secundaire tekst
dials-name-grey = Grijs
dials-name-white = Wit
# The colour of the whole of a cover.
dials-name-ground = Achtergrond
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Donkere waas
dials-name-veil = Lichte waas
# The font without serifs, and that of a title.
dials-name-sans = Schreefloos
dials-name-title = Titel
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Naam
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = { $name } verwijderen

## A colour. The plain ones are named in ui.ftl.

dials-white = Wit
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Een andere kleur…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Inkten
dials-ink-cyan = Cyaan
dials-ink-magenta = Magenta
dials-ink-yellow = Geel
dials-ink-black = Zwart
# How much the colour covers of what is behind it, in per cent.
dials-shows = Dekking
dials-colour-add = Een kleur toevoegen
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Steunkleur
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Geen
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Hoeveelheid
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Overdrukken
dials-printed-usual = Zoals gewoonlijk
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Overdrukken
# or what is under it is left unprinted where it stands.
dials-printed-out = Uitsparen
# Told when the pointer rests on "Overprint".
dials-printed-about = Overdrukken: boven op wat eronder ligt, zodat beide te zien zijn waar ze elkaar overlappen. Uitsparen: wat eronder ligt, wordt daar niet gedrukt. Gewoonlijk wordt zwart overgedrukt en al het andere uitgespaard.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Eén kleur
dials-shade-linear = Lineair
# and one that goes from the middle outwards.
dials-shade-round = Radiaal
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Afbeelding…
# One whose file has no name.
dials-image-unnamed = Afbeelding
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Passend maken
dials-image-fill = Vullen
dials-image-whole = Hele afbeelding
# The colours of a shading, in a row.
dials-shade-colours = Kleuren van het verloop
dials-shade-add = Een kleur aan het verloop toevoegen
dials-shade-remove = De kleur uit het verloop verwijderen
# Which way a shading goes, in degrees.
dials-shade-angle = Richting
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Positie
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Gelijkmatig

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Een lettertype zoeken
dials-font-not-found = Geen lettertype gevonden
dials-font-add = Een lettertype toevoegen
dials-font-add-script = Een lettertype voor een schrift toevoegen
dials-font-gone = Het lettertype staat niet op deze computer
# The same, with the font $font that the pages have in its place.
dials-font-instead = Het lettertype staat niet op deze computer: in plaats daarvan wordt { $font } gebruikt
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Dit document
dials-fonts-computer = Deze computer

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Dun
dials-weight-200 = Extra licht
dials-weight-300 = Licht
dials-weight-400 = Normaal
dials-weight-500 = Medium
dials-weight-600 = Halfvet
dials-weight-700 = Vet
dials-weight-800 = Extra vet
dials-weight-900 = Zwart

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Dit lettertype heeft geen andere vormen
# A set of forms that the font has no name for, by its number.
dials-form-set = Set { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Lettervariant { $number }
dials-form-swsh = Zwierletters
# Swashes where the letters beside have room for them.
dials-form-cswh = Zwierletters naar context
dials-form-salt = Alternatieve letters
# Capitals drawn for titles in large sizes.
dials-form-titl = Titelkapitalen
# As the long s.
dials-form-hist = Historische letters
# So that nought is not taken for the letter O.
dials-form-zero = Nul met streep
dials-form-frac = Breuken
# With the line between the numbers level, and not slanted.
dials-form-afrc = Breuken met rechte streep
# The raised letters of 1st and 2nd.
dials-form-ordn = Rangtelwoorden
dials-form-sups = Superscript
dials-form-subs = Subscript
# The lowered figures of H2O.
dials-form-sinf = Wetenschappelijk subscript
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Vormen op kapitaalhoogte
dials-form-cpsp = Meer ruimte tussen kapitalen
dials-form-c2sc = Kapitalen als klein kapitaal
# Smaller than small capitals.
dials-form-pcap = Kleinste kapitaal
dials-form-c2pc = Kapitalen als kleinste kapitaal
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unicase
dials-form-ornm = Ornamenten
# Letters and figures in circles and the like.
dials-form-nalt = Omsloten letters en cijfers

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Boven
dials-side-bottom = Onder
dials-side-start = Links
dials-side-end = Rechts
# The lines of a table: at its top,
dials-line-top = Boven
# under the rows at its head,
dials-line-head = Kop
# at its foot,
dials-line-foot = Onder
# between its rows, and between its columns,
dials-line-rows = Rijen
dials-line-columns = Kolommen
# and at its left and right side.
dials-line-sides = Zijkanten

# What a line looks like.
dials-dash-whole = Doorgetrokken
dials-dash-dashed = Gestreept
dials-dash-dotted = Gestippeld
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Eigen
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Streeppatroon

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tab
dials-tab-add = Een tab toevoegen
dials-tab-remove = De tab verwijderen
# How far from the start of the line a tab is.
dials-tab-at = Positie
# In place of a length: the tab is where the line ends.
dials-tab-end = Eind van de regel
dials-tab-align = Uitlijning
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Links
dials-tab-middle = Midden
dials-tab-align-end = Rechts
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Vulteken
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Inspringing rechts negeren

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Eigen

## The columns of a page, as parts of each other.

dials-column = Kolom { $number }
dials-widths-alike = Gelijke breedten

## What a box or an image is cut to.

dials-shape-square = Rechthoek
dials-shape-round = Ellips
dials-shape-diamond = Ruit
dials-shape-triangle = Driehoek
dials-shape-slant-start = Links schuin
dials-shape-slant-end = Rechts schuin
# It goes through points of its own.
dials-shape-own = Eigen vorm

## Which designs the pages have, one after another.

dials-page = Pagina { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Vanaf pagina { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Erna
dials-page-add = Een pagina toevoegen
