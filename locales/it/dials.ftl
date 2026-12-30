# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, meno
dials-more = { $of }, più
dials-percent = { $percent }%
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Testo
dials-name-heading = Titoli
# The font of what is written by programmers.
dials-name-code = Codice
dials-name-formula = Formule
# The colour that stands out from that of the text.
dials-name-accent = Accento
# A light colour, for what stands behind words.
dials-name-pale = Chiaro
# Nearly black, for the words of a magazine.
dials-name-ink = Scuro
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Testo secondario
dials-name-grey = Grigio
dials-name-white = Bianco
# The colour of the whole of a cover.
dials-name-ground = Sfondo
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Velo scuro
dials-name-veil = Velo chiaro
# The font without serifs, and that of a title.
dials-name-sans = Senza grazie
dials-name-title = Titolo
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Nome
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Togli { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Bianco
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Un altro colore…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Inchiostri
dials-ink-cyan = Ciano
dials-ink-magenta = Magenta
dials-ink-yellow = Giallo
dials-ink-black = Nero
# How much the colour covers of what is behind it, in per cent.
dials-shows = Opacità
dials-colour-add = Aggiungi un colore
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Tinta piatta
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Nessuna
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Quantità
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Sovrastampa
dials-printed-usual = Come di solito
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Sovrastampato
# or what is under it is left unprinted where it stands.
dials-printed-out = Foratura
# Told when the pointer rests on "Overprint".
dials-printed-about = Sovrastampato: sopra ciò che ha sotto, così che si vedano entrambi dove si incontrano. Foratura: ciò che ha sotto non è stampato in quel punto. Di solito il nero è sovrastampato e tutto il resto è forato.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Un solo colore
dials-shade-linear = Lineare
# and one that goes from the middle outwards.
dials-shade-round = Radiale
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Immagine…
# One whose file has no name.
dials-image-unnamed = Immagine
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Adattamento
dials-image-fill = Riempi
dials-image-whole = Immagine intera
# The colours of a shading, in a row.
dials-shade-colours = Colori della sfumatura
dials-shade-add = Aggiungi un colore alla sfumatura
dials-shade-remove = Togli il colore dalla sfumatura
# Which way a shading goes, in degrees.
dials-shade-angle = Direzione
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Posizione
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Uniforme

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Trova un font
dials-font-not-found = Nessun font con questo nome
dials-font-add = Aggiungi un font
dials-font-add-script = Aggiungi un font per un alfabeto
dials-font-gone = Il font non è su questo computer
# The same, with the font $font that the pages have in its place.
dials-font-instead = Il font non è su questo computer: al suo posto si usa { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Questo documento
dials-fonts-computer = Questo computer

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Sottile
dials-weight-200 = Extra chiaro
dials-weight-300 = Chiaro
dials-weight-400 = Normale
dials-weight-500 = Medio
dials-weight-600 = Semigrassetto
dials-weight-700 = Grassetto
dials-weight-800 = Extra grassetto
dials-weight-900 = Nerissimo

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Questo font non ha altre forme
# A set of forms that the font has no name for, by its number.
dials-form-set = Set { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Variante di lettera { $number }
dials-form-swsh = Svolazzi
# Swashes where the letters beside have room for them.
dials-form-cswh = Svolazzi contestuali
dials-form-salt = Lettere alternative
# Capitals drawn for titles in large sizes.
dials-form-titl = Maiuscole per titoli
# As the long s.
dials-form-hist = Lettere storiche
# So that nought is not taken for the letter O.
dials-form-zero = Zero barrato
dials-form-frac = Frazioni
# With the line between the numbers level, and not slanted.
dials-form-afrc = Frazioni verticali
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordinali
dials-form-sups = Apice
dials-form-subs = Pedice
# The lowered figures of H2O.
dials-form-sinf = Pedici scientifici
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Segni ad altezza delle maiuscole
dials-form-cpsp = Più spazio tra le maiuscole
dials-form-c2sc = Maiuscole in maiuscoletto
# Smaller than small capitals.
dials-form-pcap = Maiuscoletto piccolo
dials-form-c2pc = Maiuscole in maiuscoletto piccolo
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unicase
dials-form-ornm = Ornamenti
# Letters and figures in circles and the like.
dials-form-nalt = Lettere e cifre cerchiate

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = In alto
dials-side-bottom = In basso
dials-side-start = A sinistra
dials-side-end = A destra
# The lines of a table: at its top,
dials-line-top = In alto
# under the rows at its head,
dials-line-head = Intestazione
# at its foot,
dials-line-foot = In basso
# between its rows, and between its columns,
dials-line-rows = Righe
dials-line-columns = Colonne
# and at its left and right side.
dials-line-sides = Lati

# What a line looks like.
dials-dash-whole = Continua
dials-dash-dashed = Tratteggiata
dials-dash-dotted = Punteggiata
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Personalizzata
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Tratti e spazi

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulazione
dials-tab-add = Aggiungi una tabulazione
dials-tab-remove = Togli la tabulazione
# How far from the start of the line a tab is.
dials-tab-at = Posizione
# In place of a length: the tab is where the line ends.
dials-tab-end = Fine della riga
dials-tab-align = Allineamento
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = A sinistra
dials-tab-middle = Al centro
dials-tab-align-end = A destra
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Riempimento
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Ignora il rientro a destra

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Personalizzato

## The columns of a page, as parts of each other.

dials-column = Colonna { $number }
dials-widths-alike = Larghezze uguali

## What a box or an image is cut to.

dials-shape-square = Rettangolo
dials-shape-round = Ellisse
dials-shape-diamond = Rombo
dials-shape-triangle = Triangolo
dials-shape-slant-start = Inclinata a sinistra
dials-shape-slant-end = Inclinata a destra
# It goes through points of its own.
dials-shape-own = Forma propria

## Which designs the pages have, one after another.

dials-page = Pagina { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Da pagina { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Dopo di esse
dials-page-add = Aggiungi una pagina
