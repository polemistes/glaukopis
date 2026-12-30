# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, menos
dials-more = { $of }, más
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Texto
dials-name-heading = Encabezados
# The font of what is written by programmers.
dials-name-code = Código
dials-name-formula = Fórmulas
# The colour that stands out from that of the text.
dials-name-accent = Acento
# A light colour, for what stands behind words.
dials-name-pale = Pálido
# Nearly black, for the words of a magazine.
dials-name-ink = Oscuro
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Texto secundario
dials-name-grey = Gris
dials-name-white = Blanco
# The colour of the whole of a cover.
dials-name-ground = Fondo
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Velo oscuro
dials-name-veil = Velo claro
# The font without serifs, and that of a title.
dials-name-sans = Sin serifa
dials-name-title = Título
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Nombre
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Quitar { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Blanco
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Otro color…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Tintas
dials-ink-cyan = Cian
dials-ink-magenta = Magenta
dials-ink-yellow = Amarillo
dials-ink-black = Negro
# How much the colour covers of what is behind it, in per cent.
dials-shows = Opacidad
dials-colour-add = Añadir un color
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Tinta plana
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Ninguna
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Cantidad
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Sobreimpresión
dials-printed-usual = Como de costumbre
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Sobreimpreso
# or what is under it is left unprinted where it stands.
dials-printed-out = Calado
# Told when the pointer rests on "Overprint".
dials-printed-about = Sobreimpreso: encima de lo que tiene debajo, de modo que ambos se ven donde coinciden. Calado: lo que tiene debajo no se imprime donde está. Como de costumbre: el negro se sobreimprime y todo lo demás se cala.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Un color
dials-shade-linear = Lineal
# and one that goes from the middle outwards.
dials-shade-round = Radial
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Imagen…
# One whose file has no name.
dials-image-unnamed = Imagen
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Encaje
dials-image-fill = Rellenar
dials-image-whole = Imagen entera
# The colours of a shading, in a row.
dials-shade-colours = Colores del degradado
dials-shade-add = Añadir un color al degradado
dials-shade-remove = Quitar el color del degradado
# Which way a shading goes, in degrees.
dials-shade-angle = Dirección
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Posición
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Uniforme

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Buscar una fuente
dials-font-not-found = No hay tal fuente
dials-font-add = Añadir una fuente
dials-font-add-script = Añadir una fuente para un alfabeto
dials-font-gone = La fuente no está en este equipo
# The same, with the font $font that the pages have in its place.
dials-font-instead = La fuente no está en este equipo: en su lugar se usa { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Este documento
dials-fonts-computer = Este equipo

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Fina
dials-weight-200 = Extraligera
dials-weight-300 = Ligera
dials-weight-400 = Normal
dials-weight-500 = Media
dials-weight-600 = Seminegrita
dials-weight-700 = Negrita
dials-weight-800 = Extranegrita
dials-weight-900 = Negra

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Esta fuente no tiene otras formas
# A set of forms that the font has no name for, by its number.
dials-form-set = Conjunto { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Variante de letra { $number }
dials-form-swsh = Florituras
# Swashes where the letters beside have room for them.
dials-form-cswh = Florituras contextuales
dials-form-salt = Letras alternativas
# Capitals drawn for titles in large sizes.
dials-form-titl = Mayúsculas para títulos
# As the long s.
dials-form-hist = Letras históricas
# So that nought is not taken for the letter O.
dials-form-zero = Cero con barra
dials-form-frac = Fracciones
# With the line between the numbers level, and not slanted.
dials-form-afrc = Fracciones verticales
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordinales
dials-form-sups = Superíndice
dials-form-subs = Subíndice
# The lowered figures of H2O.
dials-form-sinf = Subíndices científicos
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Signos a la altura de las mayúsculas
dials-form-cpsp = Más espacio entre mayúsculas
dials-form-c2sc = Mayúsculas como versalitas
# Smaller than small capitals.
dials-form-pcap = Versalitas pequeñas
dials-form-c2pc = Mayúsculas como versalitas pequeñas
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unicase
dials-form-ornm = Ornamentos
# Letters and figures in circles and the like.
dials-form-nalt = Letras y cifras encerradas

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Arriba
dials-side-bottom = Abajo
dials-side-start = Izquierda
dials-side-end = Derecha
# The lines of a table: at its top,
dials-line-top = Arriba
# under the rows at its head,
dials-line-head = Encabezado
# at its foot,
dials-line-foot = Pie
# between its rows, and between its columns,
dials-line-rows = Filas
dials-line-columns = Columnas
# and at its left and right side.
dials-line-sides = Lados

# What a line looks like.
dials-dash-whole = Continua
dials-dash-dashed = Discontinua
dials-dash-dotted = De puntos
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Personalizada
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Patrón de trazos

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulación
dials-tab-add = Añadir una tabulación
dials-tab-remove = Quitar la tabulación
# How far from the start of the line a tab is.
dials-tab-at = Posición
# In place of a length: the tab is where the line ends.
dials-tab-end = Fin de línea
dials-tab-align = Alineación
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Izquierda
dials-tab-middle = Centro
dials-tab-align-end = Derecha
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Relleno
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Ignorar la sangría derecha

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Personalizado

## The columns of a page, as parts of each other.

dials-column = Columna { $number }
dials-widths-alike = Anchos iguales

## What a box or an image is cut to.

dials-shape-square = Rectángulo
dials-shape-round = Elipse
dials-shape-diamond = Rombo
dials-shape-triangle = Triángulo
dials-shape-slant-start = Inclinado a la izquierda
dials-shape-slant-end = Inclinado a la derecha
# It goes through points of its own.
dials-shape-own = Forma propia

## Which designs the pages have, one after another.

dials-page = Página { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Desde la página { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Después de ellas
dials-page-add = Añadir una página
