# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, menos
dials-more = { $of }, mais
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Texto
dials-name-heading = Títulos
# The font of what is written by programmers.
dials-name-code = Código
dials-name-formula = Fórmulas
# The colour that stands out from that of the text.
dials-name-accent = Destaque
# A light colour, for what stands behind words.
dials-name-pale = Claro
# Nearly black, for the words of a magazine.
dials-name-ink = Escuro
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Texto secundário
dials-name-grey = Cinzento
dials-name-white = Branco
# The colour of the whole of a cover.
dials-name-ground = Fundo
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Véu escuro
dials-name-veil = Véu claro
# The font without serifs, and that of a title.
dials-name-sans = Sem serifa
dials-name-title = Título
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Nome
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Remover { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Branco
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Outra cor…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Tintas
dials-ink-cyan = Ciano
dials-ink-magenta = Magenta
dials-ink-yellow = Amarelo
dials-ink-black = Preto
# How much the colour covers of what is behind it, in per cent.
dials-shows = Opacidade
dials-colour-add = Acrescentar uma cor
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Cor direta
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Nenhuma
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Quantidade
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Sobreimpressão
dials-printed-usual = Habitual
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Sobreimpressa
# or what is under it is left unprinted where it stands.
dials-printed-out = Vazada
# Told when the pointer rests on "Overprint".
dials-printed-about = Sobreimpressa: por cima do que está por baixo, de modo que ambos se veem onde se encontram. Vazada: o que está por baixo não se imprime onde ela fica. Habitual: o preto é sobreimpresso e tudo o resto é vazado.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Uma cor
dials-shade-linear = Linear
# and one that goes from the middle outwards.
dials-shade-round = Radial
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Imagem…
# One whose file has no name.
dials-image-unnamed = Imagem
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Encaixe
dials-image-fill = Preencher
dials-image-whole = Imagem inteira
# The colours of a shading, in a row.
dials-shade-colours = Cores do gradiente
dials-shade-add = Acrescentar uma cor ao gradiente
dials-shade-remove = Remover a cor do gradiente
# Which way a shading goes, in degrees.
dials-shade-angle = Direção
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Posição
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Por igual

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Procurar uma fonte
dials-font-not-found = Nenhuma fonte com esse nome
dials-font-add = Acrescentar uma fonte
dials-font-add-script = Acrescentar uma fonte para uma escrita
dials-font-gone = A fonte não está neste computador
# The same, with the font $font that the pages have in its place.
dials-font-instead = A fonte não está neste computador: usa-se { $font } em seu lugar
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Este documento
dials-fonts-computer = Este computador

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Fino
dials-weight-200 = Extraleve
dials-weight-300 = Leve
dials-weight-400 = Normal
dials-weight-500 = Médio
dials-weight-600 = Seminegrito
dials-weight-700 = Negrito
dials-weight-800 = Extranegrito
dials-weight-900 = Negro

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Esta fonte não tem outras formas
# A set of forms that the font has no name for, by its number.
dials-form-set = Conjunto { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Variante de letra { $number }
dials-form-swsh = Floreados
# Swashes where the letters beside have room for them.
dials-form-cswh = Floreados contextuais
dials-form-salt = Letras alternativas
# Capitals drawn for titles in large sizes.
dials-form-titl = Maiúsculas de título
# As the long s.
dials-form-hist = Letras históricas
# So that nought is not taken for the letter O.
dials-form-zero = Zero cortado
dials-form-frac = Frações
# With the line between the numbers level, and not slanted.
dials-form-afrc = Frações verticais
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordinais
dials-form-sups = Expoente
dials-form-subs = Índice
# The lowered figures of H2O.
dials-form-sinf = Índices científicos
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Formas para maiúsculas
dials-form-cpsp = Mais espaço entre maiúsculas
dials-form-c2sc = Maiúsculas como versaletes
# Smaller than small capitals.
dials-form-pcap = Versaletes pequenos
dials-form-c2pc = Maiúsculas como versaletes pequenos
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unicase
dials-form-ornm = Ornamentos
# Letters and figures in circles and the like.
dials-form-nalt = Letras e algarismos inscritos

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Superior
dials-side-bottom = Inferior
dials-side-start = Esquerda
dials-side-end = Direita
# The lines of a table: at its top,
dials-line-top = Superior
# under the rows at its head,
dials-line-head = Cabeçalho
# at its foot,
dials-line-foot = Inferior
# between its rows, and between its columns,
dials-line-rows = Linhas
dials-line-columns = Colunas
# and at its left and right side.
dials-line-sides = Lados

# What a line looks like.
dials-dash-whole = Contínua
dials-dash-dashed = Tracejada
dials-dash-dotted = Ponteada
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Personalizada
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Padrão do tracejado

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulação
dials-tab-add = Acrescentar uma tabulação
dials-tab-remove = Remover a tabulação
# How far from the start of the line a tab is.
dials-tab-at = Posição
# In place of a length: the tab is where the line ends.
dials-tab-end = Fim da linha
dials-tab-align = Alinhamento
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Esquerda
dials-tab-middle = Centro
dials-tab-align-end = Direita
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Preenchimento
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Ignorar o avanço à direita

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Personalizado

## The columns of a page, as parts of each other.

dials-column = Coluna { $number }
dials-widths-alike = Larguras iguais

## What a box or an image is cut to.

dials-shape-square = Retângulo
dials-shape-round = Elipse
dials-shape-diamond = Losango
dials-shape-triangle = Triângulo
dials-shape-slant-start = Inclinada à esquerda
dials-shape-slant-end = Inclinada à direita
# It goes through points of its own.
dials-shape-own = Forma própria

## Which designs the pages have, one after another.

dials-page = Página { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Da página { $number } em diante
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Depois delas
dials-page-add = Acrescentar uma página
