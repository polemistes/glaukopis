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
dials-name-text = Text
dials-name-heading = Rubriker
# The font of what is written by programmers.
dials-name-code = Kod
dials-name-formula = Formler
# The colour that stands out from that of the text.
dials-name-accent = Accent
# A light colour, for what stands behind words.
dials-name-pale = Ljus
# Nearly black, for the words of a magazine.
dials-name-ink = Mörk
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Sekundär text
dials-name-grey = Grå
dials-name-white = Vit
# The colour of the whole of a cover.
dials-name-ground = Bakgrund
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Mörkt överlägg
dials-name-veil = Ljust överlägg
# The font without serifs, and that of a title.
dials-name-sans = Sanserif
dials-name-title = Titel
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Namn
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Ta bort { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Vit
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = En annan färg…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Tryckfärger
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Gul
dials-ink-black = Svart
# How much the colour covers of what is behind it, in per cent.
dials-shows = Opacitet
dials-colour-add = Lägg till en färg
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Dekorfärg
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Ingen
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Mängd
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Övertryck
dials-printed-usual = Som vanligt
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Trycks över
# or what is under it is left unprinted where it stands.
dials-printed-out = Utsparning
# Told when the pointer rests on "Overprint".
dials-printed-about = Trycks över: ovanpå det som är under, så att båda syns där de möts. Utsparning: det som är under trycks inte där den står. Som vanligt trycks svart över och allt annat sparas ur.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = En färg
dials-shade-linear = Linjär
# and one that goes from the middle outwards.
dials-shade-round = Radiell
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Bild…
# One whose file has no name.
dials-image-unnamed = Bild
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Anpassning
dials-image-fill = Fyll
dials-image-whole = Hela bilden
# The colours of a shading, in a row.
dials-shade-colours = Toningens färger
dials-shade-add = Lägg till en färg i toningen
dials-shade-remove = Ta bort färgen ur toningen
# Which way a shading goes, in degrees.
dials-shade-angle = Riktning
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Placering
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Jämnt

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Hitta ett typsnitt
dials-font-not-found = Inget sådant typsnitt
dials-font-add = Lägg till ett typsnitt
dials-font-add-script = Lägg till ett typsnitt för ett skriftsystem
dials-font-gone = Typsnittet finns inte på den här datorn
# The same, with the font $font that the pages have in its place.
dials-font-instead = Typsnittet finns inte på den här datorn: { $font } används i stället
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Det här dokumentet
dials-fonts-computer = Den här datorn

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Tunn
dials-weight-200 = Extra mager
dials-weight-300 = Mager
dials-weight-400 = Normal
dials-weight-500 = Medium
dials-weight-600 = Halvfet
dials-weight-700 = Fet
dials-weight-800 = Extra fet
dials-weight-900 = Svart

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Det här typsnittet har inga andra former
# A set of forms that the font has no name for, by its number.
dials-form-set = Uppsättning { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Bokstavsvariant { $number }
dials-form-swsh = Utsmyckade bokstäver
# Swashes where the letters beside have room for them.
dials-form-cswh = Kontextuella utsmyckade bokstäver
dials-form-salt = Alternativa bokstäver
# Capitals drawn for titles in large sizes.
dials-form-titl = Titelversaler
# As the long s.
dials-form-hist = Historiska bokstäver
# So that nought is not taken for the letter O.
dials-form-zero = Nolla med snedstreck
dials-form-frac = Bråk
# With the line between the numbers level, and not slanted.
dials-form-afrc = Bråk med vågrätt streck
# The raised letters of 1st and 2nd.
dials-form-ordn = Ordningstal
dials-form-sups = Upphöjt
dials-form-subs = Nedsänkt
# The lowered figures of H2O.
dials-form-sinf = Vetenskapliga index
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Tecken anpassade till versaler
dials-form-cpsp = Större avstånd mellan versaler
dials-form-c2sc = Versaler som kapitäler
# Smaller than small capitals.
dials-form-pcap = Små kapitäler
dials-form-c2pc = Versaler som små kapitäler
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Versaler och gemener i en höjd
dials-form-ornm = Ornament
# Letters and figures in circles and the like.
dials-form-nalt = Inramade bokstäver och siffror

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Överst
dials-side-bottom = Längst ner
dials-side-start = Vänster
dials-side-end = Höger
# The lines of a table: at its top,
dials-line-top = Överst
# under the rows at its head,
dials-line-head = Huvud
# at its foot,
dials-line-foot = Längst ner
# between its rows, and between its columns,
dials-line-rows = Rader
dials-line-columns = Kolumner
# and at its left and right side.
dials-line-sides = Sidor

# What a line looks like.
dials-dash-whole = Heldragen
dials-dash-dashed = Streckad
dials-dash-dotted = Prickad
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Egen
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Streckmönster

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Tabb
dials-tab-add = Lägg till en tabb
dials-tab-remove = Ta bort tabben
# How far from the start of the line a tab is.
dials-tab-at = Placering
# In place of a length: the tab is where the line ends.
dials-tab-end = Radens slut
dials-tab-align = Justering
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Vänster
dials-tab-middle = Centrerat
dials-tab-align-end = Höger
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Utfyllnad
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Bortse från högerindraget

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Eget

## The columns of a page, as parts of each other.

dials-column = Spalt { $number }
dials-widths-alike = Lika breda

## What a box or an image is cut to.

dials-shape-square = Rektangel
dials-shape-round = Ellips
dials-shape-diamond = Romb
dials-shape-triangle = Triangel
dials-shape-slant-start = Sned till vänster
dials-shape-slant-end = Sned till höger
# It goes through points of its own.
dials-shape-own = Egen form

## Which designs the pages have, one after another.

dials-page = Sida { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Från sida { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Efter dem
dials-page-add = Lägg till en sida
