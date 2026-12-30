# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, vähemmän
dials-more = { $of }, enemmän
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Teksti
dials-name-heading = Otsikot
# The font of what is written by programmers.
dials-name-code = Koodi
dials-name-formula = Kaavat
# The colour that stands out from that of the text.
dials-name-accent = Tehoste
# A light colour, for what stands behind words.
dials-name-pale = Vaalea
# Nearly black, for the words of a magazine.
dials-name-ink = Tumma
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Toissijainen teksti
dials-name-grey = Harmaa
dials-name-white = Valkoinen
# The colour of the whole of a cover.
dials-name-ground = Tausta
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Tumma kalvo
dials-name-veil = Vaalea kalvo
# The font without serifs, and that of a title.
dials-name-sans = Päätteetön
dials-name-title = Pääotsikko
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Nimi
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Poista { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Valkoinen
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Heksa
# Opens the chooser of colours of the computer.
dials-colour-other = Muu väri…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Painovärit
dials-ink-cyan = Syaani
dials-ink-magenta = Magenta
dials-ink-yellow = Keltainen
dials-ink-black = Musta
# How much the colour covers of what is behind it, in per cent.
dials-shows = Peittävyys
dials-colour-add = Lisää väri
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Spottiväri
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Ei mitään
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Määrä
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Päällepainatus
dials-printed-usual = Tavalliseen tapaan
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Päälle painettu
# or what is under it is left unprinted where it stands.
dials-printed-out = Pohjasta avattu
# Told when the pointer rests on "Overprint".
dials-printed-about = Päälle painettu: sen päällä, mitä alla on, niin että molemmat näkyvät siinä, missä ne kohtaavat. Pohjasta avattu: alla olevaa ei paineta siihen, missä väri on. Tavallisesti musta painetaan päälle, ja kaikki muu avataan pohjasta.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Yksi väri
dials-shade-linear = Lineaarinen
# and one that goes from the middle outwards.
dials-shade-round = Säteittäinen
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Kuva…
# One whose file has no name.
dials-image-unnamed = Kuva
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Sovitus
dials-image-fill = Täytä
dials-image-whole = Koko kuva
# The colours of a shading, in a row.
dials-shade-colours = Liukuvärin värit
dials-shade-add = Lisää väri liukuväriin
dials-shade-remove = Poista väri liukuväristä
# Which way a shading goes, in degrees.
dials-shade-angle = Suunta
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Sijainti
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Tasavälein

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Etsi fontti
dials-font-not-found = Tällaista fonttia ei ole
dials-font-add = Lisää fontti
dials-font-add-script = Lisää fontti kirjoitusjärjestelmälle
dials-font-gone = Fontti ei ole tällä tietokoneella
# The same, with the font $font that the pages have in its place.
dials-font-instead = Fontti ei ole tällä tietokoneella: sen tilalla käytetään fonttia { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Tämä asiakirja
dials-fonts-computer = Tämä tietokone

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Ohut
dials-weight-200 = Erittäin kevyt
dials-weight-300 = Kevyt
dials-weight-400 = Normaali
dials-weight-500 = Keskivahva
dials-weight-600 = Puolilihava
dials-weight-700 = Lihava
dials-weight-800 = Erittäin lihava
dials-weight-900 = Musta

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Tällä fontilla ei ole muita muotoja
# A set of forms that the font has no name for, by its number.
dials-form-set = Joukko { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Kirjainmuunnelma { $number }
dials-form-swsh = Koristekirjaimet
# Swashes where the letters beside have room for them.
dials-form-cswh = Tilannekohtaiset koristekirjaimet
dials-form-salt = Vaihtoehtoiset kirjaimet
# Capitals drawn for titles in large sizes.
dials-form-titl = Otsikkoversaalit
# As the long s.
dials-form-hist = Historialliset kirjaimet
# So that nought is not taken for the letter O.
dials-form-zero = Vinoviivallinen nolla
dials-form-frac = Murtoluvut
# With the line between the numbers level, and not slanted.
dials-form-afrc = Pystyt murtoluvut
# The raised letters of 1st and 2nd.
dials-form-ordn = Järjestysluvut
dials-form-sups = Yläindeksi
dials-form-subs = Alaindeksi
# The lowered figures of H2O.
dials-form-sinf = Tieteelliset alaindeksit
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Versaalien mukaiset merkit
dials-form-cpsp = Enemmän väliä versaalien välissä
dials-form-c2sc = Versaalit kapiteeleina
# Smaller than small capitals.
dials-form-pcap = Pikkukapiteelit
dials-form-c2pc = Versaalit pikkukapiteeleina
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Yhtä korkeat kirjaimet
dials-form-ornm = Koristeet
# Letters and figures in circles and the like.
dials-form-nalt = Ympyröidyt kirjaimet ja numerot

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Ylhäällä
dials-side-bottom = Alhaalla
dials-side-start = Vasemmalla
dials-side-end = Oikealla
# The lines of a table: at its top,
dials-line-top = Yläreuna
# under the rows at its head,
dials-line-head = Otsikkorivi
# at its foot,
dials-line-foot = Alareuna
# between its rows, and between its columns,
dials-line-rows = Rivit
dials-line-columns = Sarakkeet
# and at its left and right side.
dials-line-sides = Sivut

# What a line looks like.
dials-dash-whole = Yhtenäinen
dials-dash-dashed = Katkoviiva
dials-dash-dotted = Pisteviiva
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Mukautettu
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Viivakuvio

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Sarkain
dials-tab-add = Lisää sarkain
dials-tab-remove = Poista sarkain
# How far from the start of the line a tab is.
dials-tab-at = Sijainti
# In place of a length: the tab is where the line ends.
dials-tab-end = Rivin loppu
dials-tab-align = Tasaus
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Vasen
dials-tab-middle = Keskitetty
dials-tab-align-end = Oikea
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Täyttö
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Ohita oikea sisennys

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Mukautettu

## The columns of a page, as parts of each other.

dials-column = Palsta { $number }
dials-widths-alike = Yhtä leveät

## What a box or an image is cut to.

dials-shape-square = Suorakulmio
dials-shape-round = Ellipsi
dials-shape-diamond = Vinoneliö
dials-shape-triangle = Kolmio
dials-shape-slant-start = Vino vasemmalta
dials-shape-slant-end = Vino oikealta
# It goes through points of its own.
dials-shape-own = Oma muoto

## Which designs the pages have, one after another.

dials-page = Sivu { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Sivusta { $number } alkaen
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Niiden jälkeen
dials-page-add = Lisää sivu
