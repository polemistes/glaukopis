# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, weniger
dials-more = { $of }, mehr
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Text
dials-name-heading = Überschriften
# The font of what is written by programmers.
dials-name-code = Code
dials-name-formula = Formeln
# The colour that stands out from that of the text.
dials-name-accent = Akzent
# A light colour, for what stands behind words.
dials-name-pale = Blass
# Nearly black, for the words of a magazine.
dials-name-ink = Dunkel
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Nebentext
dials-name-grey = Grau
dials-name-white = Weiß
# The colour of the whole of a cover.
dials-name-ground = Hintergrund
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Dunkle Überlagerung
dials-name-veil = Helle Überlagerung
# The font without serifs, and that of a title.
dials-name-sans = Serifenlos
dials-name-title = Titel
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Name
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = { $name } entfernen

## A colour. The plain ones are named in ui.ftl.

dials-white = Weiß
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Andere Farbe…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Druckfarben
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Gelb
dials-ink-black = Schwarz
# How much the colour covers of what is behind it, in per cent.
dials-shows = Deckkraft
dials-colour-add = Farbe hinzufügen
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Sonderfarbe
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Keine
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Farbauftrag
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Überdrucken
dials-printed-usual = Wie üblich
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Überdruckt
# or what is under it is left unprinted where it stands.
dials-printed-out = Ausgespart
# Told when the pointer rests on "Overprint".
dials-printed-about = Überdruckt: über das gedruckt, was darunter ist, so dass beides zu sehen ist, wo sie sich treffen. Ausgespart: Was darunter ist, wird dort nicht gedruckt. Üblich ist, dass Schwarz überdruckt und alles andere ausgespart wird.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Eine Farbe
dials-shade-linear = Linear
# and one that goes from the middle outwards.
dials-shade-round = Radial
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Bild…
# One whose file has no name.
dials-image-unnamed = Bild
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Anpassung
dials-image-fill = Füllen
dials-image-whole = Ganzes Bild
# The colours of a shading, in a row.
dials-shade-colours = Farben des Verlaufs
dials-shade-add = Dem Verlauf eine Farbe hinzufügen
dials-shade-remove = Die Farbe aus dem Verlauf entfernen
# Which way a shading goes, in degrees.
dials-shade-angle = Richtung
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Position
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Gleichmäßig

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Schrift finden
dials-font-not-found = Keine solche Schrift
dials-font-add = Schrift hinzufügen
dials-font-add-script = Schrift für ein Schriftsystem hinzufügen
dials-font-gone = Die Schrift ist nicht auf diesem Computer
# The same, with the font $font that the pages have in its place.
dials-font-instead = Die Schrift ist nicht auf diesem Computer: Stattdessen wird { $font } verwendet
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Dieses Dokument
dials-fonts-computer = Dieser Computer

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Dünn
dials-weight-200 = Extraleicht
dials-weight-300 = Leicht
dials-weight-400 = Normal
dials-weight-500 = Mittel
dials-weight-600 = Halbfett
dials-weight-700 = Fett
dials-weight-800 = Extrafett
dials-weight-900 = Schwarz

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Diese Schrift hat keine anderen Formen
# A set of forms that the font has no name for, by its number.
dials-form-set = Satz { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Buchstabenvariante { $number }
dials-form-swsh = Schwungbuchstaben
# Swashes where the letters beside have room for them.
dials-form-cswh = Kontextbedingte Schwungbuchstaben
dials-form-salt = Alternative Buchstaben
# Capitals drawn for titles in large sizes.
dials-form-titl = Titelversalien
# As the long s.
dials-form-hist = Historische Buchstaben
# So that nought is not taken for the letter O.
dials-form-zero = Durchgestrichene Null
dials-form-frac = Brüche
# With the line between the numbers level, and not slanted.
dials-form-afrc = Brüche mit waagerechtem Strich
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordnungszahlen
dials-form-sups = Hochgestellt
dials-form-subs = Tiefgestellt
# The lowered figures of H2O.
dials-form-sinf = Wissenschaftlich tiefgestellt
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Satzzeichen auf Versalhöhe
dials-form-cpsp = Mehr Abstand zwischen Großbuchstaben
dials-form-c2sc = Großbuchstaben als Kapitälchen
# Smaller than small capitals.
dials-form-pcap = Kleine Kapitälchen
dials-form-c2pc = Großbuchstaben als kleine Kapitälchen
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unikase
dials-form-ornm = Ornamente
# Letters and figures in circles and the like.
dials-form-nalt = Umrandete Buchstaben und Ziffern

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Oben
dials-side-bottom = Unten
dials-side-start = Links
dials-side-end = Rechts
# The lines of a table: at its top,
dials-line-top = Oben
# under the rows at its head,
dials-line-head = Kopf
# at its foot,
dials-line-foot = Fuß
# between its rows, and between its columns,
dials-line-rows = Zeilen
dials-line-columns = Spalten
# and at its left and right side.
dials-line-sides = Seiten

# What a line looks like.
dials-dash-whole = Durchgezogen
dials-dash-dashed = Gestrichelt
dials-dash-dotted = Gepunktet
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Eigene
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Strichmuster

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulator
dials-tab-add = Tabulator hinzufügen
dials-tab-remove = Tabulator entfernen
# How far from the start of the line a tab is.
dials-tab-at = Position
# In place of a length: the tab is where the line ends.
dials-tab-end = Zeilenende
dials-tab-align = Ausrichtung
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Links
dials-tab-middle = Mitte
dials-tab-align-end = Rechts
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Füllzeichen
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Rechten Einzug übergehen

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Eigenes

## The columns of a page, as parts of each other.

dials-column = Spalte { $number }
dials-widths-alike = Gleiche Breiten

## What a box or an image is cut to.

dials-shape-square = Rechteck
dials-shape-round = Ellipse
dials-shape-diamond = Raute
dials-shape-triangle = Dreieck
dials-shape-slant-start = Links abgeschrägt
dials-shape-slant-end = Rechts abgeschrägt
# It goes through points of its own.
dials-shape-own = Eigene Form

## Which designs the pages have, one after another.

dials-page = Seite { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Ab Seite { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Nach ihnen
dials-page-add = Seite hinzufügen
