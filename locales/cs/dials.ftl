# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, méně
dials-more = { $of }, více
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Text
dials-name-heading = Nadpisy
# The font of what is written by programmers.
dials-name-code = Kód
dials-name-formula = Vzorce
# The colour that stands out from that of the text.
dials-name-accent = Akcent
# A light colour, for what stands behind words.
dials-name-pale = Bledá
# Nearly black, for the words of a magazine.
dials-name-ink = Tmavá
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Vedlejší text
dials-name-grey = Šedá
dials-name-white = Bílá
# The colour of the whole of a cover.
dials-name-ground = Pozadí
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Tmavý závoj
dials-name-veil = Světlý závoj
# The font without serifs, and that of a title.
dials-name-sans = Bezpatkové
dials-name-title = Název
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Název
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Odebrat: { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Bílá
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Jiná barva…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Tiskové barvy
dials-ink-cyan = Azurová
dials-ink-magenta = Purpurová
dials-ink-yellow = Žlutá
dials-ink-black = Černá
# How much the colour covers of what is behind it, in per cent.
dials-shows = Krytí
dials-colour-add = Přidat barvu
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Přímá barva
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Žádná
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Množství
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Přetisk
dials-printed-usual = Jako obvykle
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Přetisknout
# or what is under it is left unprinted where it stands.
dials-printed-out = Vykrojit
# Told when the pointer rests on "Overprint".
dials-printed-about = Přetisknout: vytiskne se na to, co je pod ní, takže kde se překrývají, je vidět obojí. Vykrojit: co je pod ní, se v jejím místě netiskne. Jako obvykle: černá se přetiskuje a vše ostatní vykrajuje.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Jedna barva
dials-shade-linear = Lineární
# and one that goes from the middle outwards.
dials-shade-round = Kruhový
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Obrázek…
# One whose file has no name.
dials-image-unnamed = Obrázek
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Přizpůsobení
dials-image-fill = Vyplnit
dials-image-whole = Celý obrázek
# The colours of a shading, in a row.
dials-shade-colours = Barvy přechodu
dials-shade-add = Přidat barvu do přechodu
dials-shade-remove = Odebrat barvu z přechodu
# Which way a shading goes, in degrees.
dials-shade-angle = Směr
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Poloha
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Rovnoměrně

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Najít písmo
dials-font-not-found = Žádné takové písmo
dials-font-add = Přidat písmo
dials-font-add-script = Přidat písmo pro určitou abecedu
dials-font-gone = Písmo v tomto počítači není
# The same, with the font $font that the pages have in its place.
dials-font-instead = Písmo v tomto počítači není: místo něj se používá { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Tento dokument
dials-fonts-computer = Tento počítač

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Tenké
dials-weight-200 = Extra světlé
dials-weight-300 = Světlé
dials-weight-400 = Normální
dials-weight-500 = Střední
dials-weight-600 = Polotučné
dials-weight-700 = Tučné
dials-weight-800 = Extra tučné
dials-weight-900 = Černé

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Toto písmo nemá žádné jiné tvary
# A set of forms that the font has no name for, by its number.
dials-form-set = Sada { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Varianta písmene { $number }
dials-form-swsh = Ozdobné tahy
# Swashes where the letters beside have room for them.
dials-form-cswh = Kontextové ozdobné tahy
dials-form-salt = Alternativní písmena
# Capitals drawn for titles in large sizes.
dials-form-titl = Titulkové verzálky
# As the long s.
dials-form-hist = Historická písmena
# So that nought is not taken for the letter O.
dials-form-zero = Přeškrtnutá nula
dials-form-frac = Zlomky
# With the line between the numbers level, and not slanted.
dials-form-afrc = Svislé zlomky
# The raised letters of 1st and 2nd.
dials-form-ordn = Řadové číslovky
dials-form-sups = Horní index
dials-form-subs = Dolní index
# The lowered figures of H2O.
dials-form-sinf = Vědecké dolní indexy
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Tvary podle výšky verzálek
dials-form-cpsp = Větší mezery mezi verzálkami
dials-form-c2sc = Verzálky jako kapitálky
# Smaller than small capitals.
dials-form-pcap = Malé kapitálky
dials-form-c2pc = Verzálky jako malé kapitálky
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Unicase
dials-form-ornm = Ornamenty
# Letters and figures in circles and the like.
dials-form-nalt = Orámovaná písmena a číslice

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Nahoře
dials-side-bottom = Dole
dials-side-start = Vlevo
dials-side-end = Vpravo
# The lines of a table: at its top,
dials-line-top = Nahoře
# under the rows at its head,
dials-line-head = Záhlaví
# at its foot,
dials-line-foot = Dole
# between its rows, and between its columns,
dials-line-rows = Řádky
dials-line-columns = Sloupce
# and at its left and right side.
dials-line-sides = Po stranách

# What a line looks like.
dials-dash-whole = Plná
dials-dash-dashed = Čárkovaná
dials-dash-dotted = Tečkovaná
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Vlastní
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Vzor čárkování

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabulátor
dials-tab-add = Přidat tabulátor
dials-tab-remove = Odebrat tabulátor
# How far from the start of the line a tab is.
dials-tab-at = Poloha
# In place of a length: the tab is where the line ends.
dials-tab-end = Konec řádku
dials-tab-align = Zarovnání
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Vlevo
dials-tab-middle = Na střed
dials-tab-align-end = Vpravo
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Vodicí znak
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Nehledět na pravé odsazení

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Vlastní

## The columns of a page, as parts of each other.

dials-column = Sloupec { $number }
dials-widths-alike = Stejné šířky

## What a box or an image is cut to.

dials-shape-square = Obdélník
dials-shape-round = Elipsa
dials-shape-diamond = Kosočtverec
dials-shape-triangle = Trojúhelník
dials-shape-slant-start = Zkosený vlevo
dials-shape-slant-end = Zkosený vpravo
# It goes through points of its own.
dials-shape-own = Vlastní tvar

## Which designs the pages have, one after another.

dials-page = Stránka { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Od stránky { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Po nich
dials-page-add = Přidat stránku
