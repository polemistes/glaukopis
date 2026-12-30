# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, mindre
dials-more = { $of }, meir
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
dials-name-formula = Formlar
# The colour that stands out from that of the text.
dials-name-accent = Aksent
# A light colour, for what stands behind words.
dials-name-pale = Lys
# Nearly black, for the words of a magazine.
dials-name-ink = Mørk
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Sekundær tekst
dials-name-grey = Grå
dials-name-white = Kvit
# The colour of the whole of a cover.
dials-name-ground = Bakgrunn
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Mørkt overlegg
dials-name-veil = Lyst overlegg
# The font without serifs, and that of a title.
dials-name-sans = Utan seriffar
dials-name-title = Tittel
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Namn
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Fjern { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Kvit
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Ein annan farge …
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Trykkfargar
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Gul
dials-ink-black = Svart
# How much the colour covers of what is behind it, in per cent.
dials-shows = Dekkevne
dials-colour-add = Legg til ein farge
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Spesialfarge
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Ingen
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Mengd
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Overtrykk
dials-printed-usual = Som vanleg
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Overtrykk
# or what is under it is left unprinted where it stands.
dials-printed-out = Utsparing
# Told when the pointer rests on "Overprint".
dials-printed-about = Overtrykk: oppå det som er under, så begge er synlege der dei møtest. Utsparing: det som er under, blir ikkje trykt der den står. Som vanleg blir svart trykt over og alt anna spart ut.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Éin farge
dials-shade-linear = Lineær
# and one that goes from the middle outwards.
dials-shade-round = Radiell
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Bilete …
# One whose file has no name.
dials-image-unnamed = Bilete
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Tilpassing
dials-image-fill = Fyll
dials-image-whole = Heile biletet
# The colours of a shading, in a row.
dials-shade-colours = Overgangsfargar
dials-shade-add = Legg ein farge til overgangen
dials-shade-remove = Ta fargen ut av overgangen
# Which way a shading goes, in degrees.
dials-shade-angle = Retning
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Plassering
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Jamt

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Finn ei skrift
dials-font-not-found = Inga slik skrift
dials-font-add = Legg til ei skrift
dials-font-add-script = Legg til ei skrift for eit skriftsystem
dials-font-gone = Skrifta finst ikkje på denne datamaskina
# The same, with the font $font that the pages have in its place.
dials-font-instead = Skrifta finst ikkje på denne datamaskina: { $font } blir brukt i staden
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Dette dokumentet
dials-fonts-computer = Denne datamaskina

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Tynn
dials-weight-200 = Ekstra mager
dials-weight-300 = Mager
dials-weight-400 = Normal
dials-weight-500 = Medium
dials-weight-600 = Halvfeit
dials-weight-700 = Feit
dials-weight-800 = Ekstra feit
dials-weight-900 = Svart

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Denne skrifta har ingen andre former
# A set of forms that the font has no name for, by its number.
dials-form-set = Sett { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Bokstavvariant { $number }
dials-form-swsh = Svinga bokstavar
# Swashes where the letters beside have room for them.
dials-form-cswh = Kontekstuelle svinga bokstavar
dials-form-salt = Alternative bokstavar
# Capitals drawn for titles in large sizes.
dials-form-titl = Tittelversalar
# As the long s.
dials-form-hist = Historiske bokstavar
# So that nought is not taken for the letter O.
dials-form-zero = Null med strek
dials-form-frac = Brøkar
# With the line between the numbers level, and not slanted.
dials-form-afrc = Brøkar med vassrett strek
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordenstal
dials-form-sups = Heva skrift
dials-form-subs = Senka skrift
# The lowered figures of H2O.
dials-form-sinf = Vitskapleg senka skrift
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Teikn tilpassa versalar
dials-form-cpsp = Meir luft mellom versalar
dials-form-c2sc = Versalar som kapitélar
# Smaller than small capitals.
dials-form-pcap = Små kapitélar
dials-form-c2pc = Versalar som små kapitélar
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Store og små bokstavar i éi høgd
dials-form-ornm = Ornament
# Letters and figures in circles and the like.
dials-form-nalt = Bokstavar og siffer i ramme

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Øvst
dials-side-bottom = Nedst
dials-side-start = Venstre
dials-side-end = Høgre
# The lines of a table: at its top,
dials-line-top = Øvst
# under the rows at its head,
dials-line-head = Hovud
# at its foot,
dials-line-foot = Nedst
# between its rows, and between its columns,
dials-line-rows = Rader
dials-line-columns = Kolonnar
# and at its left and right side.
dials-line-sides = Sider

# What a line looks like.
dials-dash-whole = Heiltrekt
dials-dash-dashed = Stipla
dials-dash-dotted = Prikka
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Eigendefinert
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Strekmønster

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulator
dials-tab-add = Legg til ein tabulator
dials-tab-remove = Fjern tabulatoren
# How far from the start of the line a tab is.
dials-tab-at = Plassering
# In place of a length: the tab is where the line ends.
dials-tab-end = Linjeslutt
dials-tab-align = Justering
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Venstre
dials-tab-middle = Midtstilt
dials-tab-align-end = Høgre
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Fyll
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Ignorer høgre innrykk

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Eigendefinert

## The columns of a page, as parts of each other.

dials-column = Spalte { $number }
dials-widths-alike = Like breie

## What a box or an image is cut to.

dials-shape-square = Rektangel
dials-shape-round = Ellipse
dials-shape-diamond = Rute
dials-shape-triangle = Trekant
dials-shape-slant-start = Skrå til venstre
dials-shape-slant-end = Skrå til høgre
# It goes through points of its own.
dials-shape-own = Eiga form

## Which designs the pages have, one after another.

dials-page = Side { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Frå side { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Etter dei
dials-page-add = Legg til ei side
