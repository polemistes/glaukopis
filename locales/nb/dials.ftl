# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, mindre
dials-more = { $of }, mer
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Tekst
dials-name-heading = Overskrifter
# The font of what is written by programmers.
dials-name-code = Kode
dials-name-formula = Formler
# The colour that stands out from that of the text.
dials-name-accent = Aksent
# A light colour, for what stands behind words.
dials-name-pale = Lys
# Nearly black, for the words of a magazine.
dials-name-ink = Mørk
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Sekundær tekst
dials-name-grey = Grå
dials-name-white = Hvit
# The colour of the whole of a cover.
dials-name-ground = Bakgrunn
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Mørkt overlegg
dials-name-veil = Lyst overlegg
# The font without serifs, and that of a title.
dials-name-sans = Uten seriffer
dials-name-title = Tittel
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Navn
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Fjern { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Hvit
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = En annen farge …
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Trykkfarger
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Gul
dials-ink-black = Svart
# How much the colour covers of what is behind it, in per cent.
dials-shows = Dekkevne
dials-colour-add = Legg til en farge
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Spesialfarge
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Ingen
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Mengde
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Overtrykk
dials-printed-usual = Som vanlig
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Overtrykk
# or what is under it is left unprinted where it stands.
dials-printed-out = Utsparing
# Told when the pointer rests on "Overprint".
dials-printed-about = Overtrykk: oppå det som er under, så begge ses der de møtes. Utsparing: det som er under, trykkes ikke der den står. Som vanlig trykkes svart over og alt annet spares ut.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Én farge
dials-shade-linear = Lineær
# and one that goes from the middle outwards.
dials-shade-round = Radiell
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Bilde …
# One whose file has no name.
dials-image-unnamed = Bilde
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Tilpasning
dials-image-fill = Fyll
dials-image-whole = Hele bildet
# The colours of a shading, in a row.
dials-shade-colours = Overgangsfarger
dials-shade-add = Legg en farge til overgangen
dials-shade-remove = Ta fargen ut av overgangen
# Which way a shading goes, in degrees.
dials-shade-angle = Retning
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Plassering
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Jevnt

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Finn en skrift
dials-font-not-found = Ingen slik skrift
dials-font-add = Legg til en skrift
dials-font-add-script = Legg til en skrift for et skriftsystem
dials-font-gone = Skriften finnes ikke på denne datamaskinen
# The same, with the font $font that the pages have in its place.
dials-font-instead = Skriften finnes ikke på denne datamaskinen: { $font } brukes i stedet
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Dette dokumentet
dials-fonts-computer = Denne datamaskinen

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Tynn
dials-weight-200 = Ekstra mager
dials-weight-300 = Mager
dials-weight-400 = Normal
dials-weight-500 = Medium
dials-weight-600 = Halvfet
dials-weight-700 = Fet
dials-weight-800 = Ekstra fet
dials-weight-900 = Svart

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Denne skriften har ingen andre former
# A set of forms that the font has no name for, by its number.
dials-form-set = Sett { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Bokstavvariant { $number }
dials-form-swsh = Svungne bokstaver
# Swashes where the letters beside have room for them.
dials-form-cswh = Kontekstuelle svungne bokstaver
dials-form-salt = Alternative bokstaver
# Capitals drawn for titles in large sizes.
dials-form-titl = Tittelversaler
# As the long s.
dials-form-hist = Historiske bokstaver
# So that nought is not taken for the letter O.
dials-form-zero = Null med strek
dials-form-frac = Brøker
# With the line between the numbers level, and not slanted.
dials-form-afrc = Brøker med vannrett strek
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordenstall
dials-form-sups = Hevet skrift
dials-form-subs = Senket skrift
# The lowered figures of H2O.
dials-form-sinf = Vitenskapelig senket skrift
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Tegn tilpasset versaler
dials-form-cpsp = Mer luft mellom versaler
dials-form-c2sc = Versaler som kapitéler
# Smaller than small capitals.
dials-form-pcap = Små kapitéler
dials-form-c2pc = Versaler som små kapitéler
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Store og små bokstaver i én høyde
dials-form-ornm = Ornamenter
# Letters and figures in circles and the like.
dials-form-nalt = Bokstaver og sifre i ramme

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Øverst
dials-side-bottom = Nederst
dials-side-start = Venstre
dials-side-end = Høyre
# The lines of a table: at its top,
dials-line-top = Øverst
# under the rows at its head,
dials-line-head = Hode
# at its foot,
dials-line-foot = Nederst
# between its rows, and between its columns,
dials-line-rows = Rader
dials-line-columns = Kolonner
# and at its left and right side.
dials-line-sides = Sider

# What a line looks like.
dials-dash-whole = Heltrukket
dials-dash-dashed = Stiplet
dials-dash-dotted = Prikket
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Egendefinert
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Strekmønster

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulator
dials-tab-add = Legg til en tabulator
dials-tab-remove = Fjern tabulatoren
# How far from the start of the line a tab is.
dials-tab-at = Plassering
# In place of a length: the tab is where the line ends.
dials-tab-end = Linjeslutt
dials-tab-align = Justering
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Venstre
dials-tab-middle = Midtstilt
dials-tab-align-end = Høyre
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Fyll
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Ignorer høyre innrykk

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Egendefinert

## The columns of a page, as parts of each other.

dials-column = Spalte { $number }
dials-widths-alike = Like brede

## What a box or an image is cut to.

dials-shape-square = Rektangel
dials-shape-round = Ellipse
dials-shape-diamond = Rute
dials-shape-triangle = Trekant
dials-shape-slant-start = Skrå til venstre
dials-shape-slant-end = Skrå til høyre
# It goes through points of its own.
dials-shape-own = Egen form

## Which designs the pages have, one after another.

dials-page = Side { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Fra side { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Etter dem
dials-page-add = Legg til en side
