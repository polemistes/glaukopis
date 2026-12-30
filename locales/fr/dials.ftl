# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, moins
dials-more = { $of }, plus
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Texte
dials-name-heading = Titres
# The font of what is written by programmers.
dials-name-code = Code
dials-name-formula = Formules
# The colour that stands out from that of the text.
dials-name-accent = Accent
# A light colour, for what stands behind words.
dials-name-pale = Pâle
# Nearly black, for the words of a magazine.
dials-name-ink = Foncé
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Texte secondaire
dials-name-grey = Gris
dials-name-white = Blanc
# The colour of the whole of a cover.
dials-name-ground = Fond
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Voile sombre
dials-name-veil = Voile clair
# The font without serifs, and that of a title.
dials-name-sans = Sans empattement
dials-name-title = Titre
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Nom
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Retirer { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Blanc
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Autre couleur…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Encres
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Jaune
dials-ink-black = Noir
# How much the colour covers of what is behind it, in per cent.
dials-shows = Opacité
dials-colour-add = Ajouter une couleur
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Ton direct
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Aucun
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Quantité
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Surimpression
dials-printed-usual = Comme d’habitude
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = En surimpression
# or what is under it is left unprinted where it stands.
dials-printed-out = Défonce
# Told when the pointer rests on "Overprint".
dials-printed-about = En surimpression : par-dessus ce qui se trouve au-dessous, de sorte que les deux se voient là où ils se rencontrent. Défonce : ce qui se trouve au-dessous n’est pas imprimé à cet endroit. Comme d’habitude, le noir est en surimpression et tout le reste en défonce.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Une seule couleur
dials-shade-linear = Linéaire
# and one that goes from the middle outwards.
dials-shade-round = Radial
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Image…
# One whose file has no name.
dials-image-unnamed = Image
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Ajustement
dials-image-fill = Remplir
dials-image-whole = Image entière
# The colours of a shading, in a row.
dials-shade-colours = Couleurs du dégradé
dials-shade-add = Ajouter une couleur au dégradé
dials-shade-remove = Retirer la couleur du dégradé
# Which way a shading goes, in degrees.
dials-shade-angle = Direction
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Position
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Régulière

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Trouver une police
dials-font-not-found = Aucune police de ce nom
dials-font-add = Ajouter une police
dials-font-add-script = Ajouter une police pour une écriture
dials-font-gone = La police n’est pas sur cet ordinateur
# The same, with the font $font that the pages have in its place.
dials-font-instead = La police n’est pas sur cet ordinateur : { $font } est utilisée à la place
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Ce document
dials-fonts-computer = Cet ordinateur

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Fin
dials-weight-200 = Extra-maigre
dials-weight-300 = Maigre
dials-weight-400 = Normal
dials-weight-500 = Moyen
dials-weight-600 = Demi-gras
dials-weight-700 = Gras
dials-weight-800 = Extra-gras
dials-weight-900 = Noir

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Cette police n’a pas d’autres formes
# A set of forms that the font has no name for, by its number.
dials-form-set = Jeu { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Variante de lettre { $number }
dials-form-swsh = Lettres ornées
# Swashes where the letters beside have room for them.
dials-form-cswh = Lettres ornées contextuelles
dials-form-salt = Variantes de lettres
# Capitals drawn for titles in large sizes.
dials-form-titl = Capitales de titrage
# As the long s.
dials-form-hist = Lettres historiques
# So that nought is not taken for the letter O.
dials-form-zero = Zéro barré
dials-form-frac = Fractions
# With the line between the numbers level, and not slanted.
dials-form-afrc = Fractions à barre horizontale
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordinaux
dials-form-sups = Exposants
dials-form-subs = Indices
# The lowered figures of H2O.
dials-form-sinf = Indices scientifiques
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Signes à hauteur de capitale
dials-form-cpsp = Plus d’espace entre les capitales
dials-form-c2sc = Capitales en petites capitales
# Smaller than small capitals.
dials-form-pcap = Très petites capitales
dials-form-c2pc = Capitales en très petites capitales
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unicase
dials-form-ornm = Ornements
# Letters and figures in circles and the like.
dials-form-nalt = Lettres et chiffres encerclés

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = En haut
dials-side-bottom = En bas
dials-side-start = À gauche
dials-side-end = À droite
# The lines of a table: at its top,
dials-line-top = En haut
# under the rows at its head,
dials-line-head = En-tête
# at its foot,
dials-line-foot = En bas
# between its rows, and between its columns,
dials-line-rows = Lignes
dials-line-columns = Colonnes
# and at its left and right side.
dials-line-sides = Côtés

# What a line looks like.
dials-dash-whole = Continu
dials-dash-dashed = Tirets
dials-dash-dotted = Pointillé
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Personnalisé
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Motif des tirets

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulation
dials-tab-add = Ajouter une tabulation
dials-tab-remove = Retirer la tabulation
# How far from the start of the line a tab is.
dials-tab-at = Position
# In place of a length: the tab is where the line ends.
dials-tab-end = Fin de la ligne
dials-tab-align = Alignement
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = À gauche
dials-tab-middle = Au centre
dials-tab-align-end = À droite
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Remplissage
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Ignorer le retrait de droite

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Personnalisé

## The columns of a page, as parts of each other.

dials-column = Colonne { $number }
dials-widths-alike = Largeurs égales

## What a box or an image is cut to.

dials-shape-square = Rectangle
dials-shape-round = Ellipse
dials-shape-diamond = Losange
dials-shape-triangle = Triangle
dials-shape-slant-start = Incliné à gauche
dials-shape-slant-end = Incliné à droite
# It goes through points of its own.
dials-shape-own = Forme propre

## Which designs the pages have, one after another.

dials-page = Page { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = À partir de la page { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Après elles
dials-page-add = Ajouter une page
