# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Sivut
# A page, as it is told to those who cannot see it.
pages-page = Sivu { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = / { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Siirry sivulle
pages-not-made = Sivuja ei voitu tehdä

## How the pages are shown.

pages-zoom = Zoomaus
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Lähennä
pages-smaller = Loitonna
pages-fit-width = Sovita leveyteen
# As large as a page can be with all of it seen.
pages-whole = Koko sivu
# One page under another, against two beside each other as in an open book.
pages-one = Yksi sivu
pages-two = Kaksi sivua
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Näytä kaikkien kehysten rajat

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Avaa uudessa ikkunassa
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Palauta pääikkunaan
# The title of that window, $name the name of the document.
pages-window-title = Sivut · { $name }
pages-window-failed = Sivuja ei voitu näyttää omassa ikkunassaan

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } huomautus
   *[other] { $count } huomautusta
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Sivu { $page }: kuva ”{ $name }” puuttuu
# The same, of a picture that has no name.
pages-picture-gone-nameless = Sivu { $page }: kuvan tiedosto puuttuu
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Sivu { $page }: kehyksessä ”{ $box }” on enemmän kuin siihen mahtuu
# The same, of a box that has no name.
pages-too-much-nameless = Sivu { $page }: kehyksessä on enemmän kuin siihen mahtuu
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Sivu { $page }: tekstillä ei ole tästä eteenpäin kehystä, eikä loppua tulosteta
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Fontti ”{ $font }” puuttuu: sen tilalla käytetään fonttia { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = Fontissa ”{ $font }” ei ole merkkejä { $letters }: ne ladotaan fontilla { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Fontti kirjoitusjärjestelmälle { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Fontin ”{ $font }” tekijä on merkinnyt, ettei sitä saa luovuttaa eteenpäin. Jos se säilytetään tässä asiakirjassa, sen tiedosto menee kaikille, joille asiakirja annetaan; sinulla voi olla siihen lupa.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Fontin ”{ $font }” tekijä on merkinnyt, ettei sitä saa luovuttaa eteenpäin: se säilytetään tässä asiakirjassa, niin kuin sanoit
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = Fonttia ”{ $font }” ei säilytetä tässä asiakirjassa: missä sitä ei ole asennettu, käytetään toista
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = Fontin ”{ $font }” koko on { $size } Mt: tässä asiakirjassa säilytettynä se suurentaa asiakirjaa saman verran
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = Fontin ”{ $font }” koko on { $size } Mt, eikä { $host } ota vastaan yli { $most } Mt:n tiedostoja: muut eivät saa sitä
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Säilytä
pages-font-leave-out = Jätä pois
pages-works-gone = { $count ->
    [one] { $count } viitattua teosta ei löytynyt lähteistäsi eikä asiakirjasta.
   *[other] { $count } viitattua teosta ei löytynyt lähteistäsi eikä asiakirjasta.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Vasen marginaali
pages-margin-right = Oikea marginaali
# The part of a page that the running text stands in.
pages-box-text = Tekstikehys
pages-box-image = Kuvakehys
# One that waits for an element of the document.
pages-box-element = Elementtikehys
# One with nothing in it.
pages-box = Kehys
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Sidos
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Napsauta sanaa toisessa tekstissä
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Älä sido
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Voimassa
pages-tie-same = Samalla sivulla
pages-tie-facing = Aukeaman sivuilla
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Ei toteudu
pages-tie-unheld-box = Toisella tekstillä ei ole kehystä näillä sivuilla.
pages-tie-unheld-ties = Toinen sidos vaatii jotain, mikä ei voi toteutua samaan aikaan.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Sivut { $first } ja { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Sivu päättyy tähän
    .also = sivunvaihto, uusi sivu, seuraava sivu
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Laji
    .also = tyyli, lainaus, säkeet, luettelo
pages-thing-paragraph = Kappale
pages-thing-heading = Otsikko
pages-thing-note = Viite
pages-thing-picture = Kuva
pages-thing-formula = Yhtälö
pages-thing-table = Taulukko
# One of the fields of a table, with what is in it.
pages-cell = Solu
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, numero
pages-level-name = { $level }, nimi
pages-level-after = { $level }, ensimmäinen kappale
pages-level-text = { $level }, teksti
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Kaikki nimet
pages-level-entry = { $level }, merkintä sisällysluettelossa
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Reunamerkintä
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Sisällysluettelon merkintä
# one of the list of figures, and of that of tables;
pages-made-figure = Kuvaluettelon merkintä
pages-made-table = Taulukkoluettelon merkintä
# a book or an article as it stands in the bibliography;
pages-made-work = Lähdeluettelon teos
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Pääotsikko
pages-made-subtitle = Alaotsikko
pages-made-authors = Kirjoittajat
pages-made-affiliation = Taustaorganisaatio
pages-made-roles = Toimittajat ja kääntäjät
pages-made-date = Päiväys
pages-made-half-title = Esinimiö
pages-made-keywords = Avainsanat
# A line of a paragraph.
pages-line = Rivi
pages-word = Sana
# The space between two words.
pages-space = Väli

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Fontti
# How large the letters, a page, a box or an image is.
pages-size = Koko
pages-line-spacing = Riviväli
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Pienennetty kokoon
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Numero
# It has no number.
pages-number-none = Ei mitään
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Vedä numero irti nimestä
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Takaisin nimen yhteyteen
    .also = numero, yhdessä
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Leveys
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Välit
pages-tight = Tiheä
pages-normal = Normaali
pages-open = Väljä
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Sisältö
pages-carries-text = Teksti
pages-carries-notes = Viitteet
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Nimi
pages-carries-number = Sivunumero
pages-carries-nothing = Ei mitään

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Pääteksti
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Uusi teksti
# The same with an image, which is asked for.
pages-contains-new-image = Uusi kuva…
pages-contains-find = Etsi elementti
pages-contains-none-found = Tällaista elementtiä ei ole
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = s. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = s. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Lisää sivuja
    .also = toista, uudelleen, joka, enemmän sivuja, tekstisivu
pages-add-pages-off = Ei
pages-add-pages-one = Tämä sivu
pages-add-pages-two = Molemmat sivut
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Sivu
    .also = seuraa, kiinteä, siirtyy, pysyy, teksti
pages-page-follows = Seuraa tekstiä
pages-page-stays = Aina tämä sivu
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Omat sivut
    .also = aloitus, ensimmäinen, luku, jakso
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, ensimmäinen sivu
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Uudet tekstit
    .also = paikka, elementit, puu, alla, kehykset
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Ei valittu
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Uusi elementti
pages-new-texts-name = Uuden elementin nimi
pages-loose-elements = Irralliset elementit
# To put a box in the middle of its page.
pages-centre = Keskitä sivulle
    .also = keskelle, vaakasuunnassa, pystysuunnassa, tasaa
pages-centre-across = Vaakasuunnassa
pages-centre-down = Pystysuunnassa
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Vedä kuva tähän
pages-waits-element = Vedä elementti tähän
pages-style-new = Uusi tyyli…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Tavallinen kappale
    .also = oletus, normaali, leipäteksti
pages-style-new-name = Uuden tyylin nimi
pages-style-of-type = Asiakirjatyypin tyylit
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, numero
pages-style-bullet = { $style }, luettelomerkki
pages-style-after = { $style }, edellä { $after }
pages-style-depth = { $style }, taso { $depth }
pages-style-lead = Ensimmäiset sanat
pages-style-endnote = Loppuviite
pages-style-notes-title = Viitteiden otsikko
pages-style-notes-name = Väliotsikko viitteissä
pages-style-running = Ylä- ja alatunniste
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Jatkuu
pages-style-note-call = Viitenumero tekstissä
pages-style-todo-done = Tehtävä, tehty
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Numero marginaalissa
pages-style-number-text = Numero tekstissä
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Kirjoittajat sisällysluettelossa

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Pienempi
pages-larger-it = Suurempi
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Tiheämpi
pages-looser = Väljempi

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Kiinnitä
pages-fixed = Kiinnitetty
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Palauta

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Siirry sivulle { $number }
# The same, where it is on the page one is at.
pages-go-there = Siirry sinne

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } vasemmalta, { $down } ylhäältä
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Sijainti
    .also = siirrä, paikka, ankkuri, kiinteä, alareuna
pages-position-line = Rivillä
pages-position-top = Ylhäällä
pages-position-foot = Alhaalla
pages-position-free = Vapaa
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Samalla sivulla kuin
pages-text-before = Teksti edellä
pages-text-after = Teksti jäljessä
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Sen ympärillä
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Tulostuu sen päälle
pages-text-under = Jää sen alle piiloon

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Vain tässä
pages-only-this-page = Tällä sivulla
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Tästä eteenpäin
# In an element and all that stands in it, $name: In “The tides”.
pages-in = Elementissä ”{ $name }”
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Kaikissa: { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Kaikessa tekstissä
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Kaikissa: { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Kaikissa sanoissa: { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Kaikissa otsikoissa: { $level }
pages-every-number = Kaikissa numeroissa: { $level }
pages-every-entry = Kaikissa sisällysluettelon merkinnöissä: { $level }
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Kaikissa otsikoissa
pages-every-any-heading-depth = Kaikissa tason { $depth } otsikoissa
pages-every-heading-number = Kaikissa otsikkonumeroissa
pages-every-heading-number-depth = Kaikissa tason { $depth } otsikkonumeroissa
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Kun edellä on { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Kun edellä on otsikko: { $level }
pages-after-any-heading = Kun edellä on otsikko
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Kaikissa kuvissa
pages-all-tables = Kaikissa taulukoissa
pages-all-formulas = Kaikissa yhtälöissä
pages-all-pages = Kaikilla sivuilla
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Kaikilla sivuilla, joiden malli on ”{ $design }”
pages-every-page = Kaikilla tällaisilla sivuilla
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Rivillä
pages-column-of-it = Sarakkeessa
# What is said of the document itself.
pages-whole-document = Koko asiakirjassa
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Voimassa: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Valitaanko { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Koko asiakirjaan tekemäsi säädöt katoavat sen asiakirjatyypin mukana, josta luovut:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Valinta { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Yhteen elementtiin tai yhteen paikkaan tekemäsi säädöt säilyvät.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Näihin elementteihin tekemäsi säädöt säilyvät niissä, mutta eivät vaikuta valitsemassasi asiakirjatyypissä:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = osana { $part }
pages-type-rest-stays = Muut yhteen elementtiin tai yhteen paikkaan tekemäsi säädöt säilyvät.
pages-type-choose = Valitse
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Säilytä
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Muita muutoksia

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Lisää
pages-add-box = Tekstikehys
pages-add-picture = Kuva
# A line drawn on a page, whichever way.
pages-add-line = Viiva
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Muoto
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Vapaa muoto
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Kuvakehys
pages-add-element-frame = Elementtikehys
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Sivu
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Valitse kuva

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Kehys { $number } / { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Järjestys
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Edellinen
pages-box-next = Seuraava
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Viiva kehysten välillä
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Napsauta kehystä tai piirrä uusi
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Napsauta väriä kuvassa

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Alkaa tästä
    .also = ensimmäinen, alku, tältä sivulta
pages-ends-here = Päättyy tähän
    .also = viimeinen, loppu, tälle sivulle asti
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Ei tästä eteenpäin
pages-told-out-here = Ei tällä sivulla
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Palauta paikalleen
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Kaikissa kehyksissä, joiden sisältö on ”{ $name }”
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Napsauta kehyksiä järjestyksessä
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Sivujen järjestys

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Rinnakkain
    .also = rinnakkaisteksti, vierekkäin, vastakkaiset tekstit
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Rinnakkain: { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } ja { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Muut tekstit
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Millään muulla tekstillä ei ole kehystä.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Missä molemmilla on sama numero
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Kappale kappaleelta
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Tasaisesti sidosten välissä
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Ei yhteisiä numeroita
    [one] Yksi yhteinen numero
   *[other] { $count } yhteistä numeroa
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Yksi kappale
   *[other] { $one } kappaletta
  } ja { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Ei käsin tehtyjä sidoksia
    [one] Yksi käsin tehty sidos
   *[other] { $count } käsin tehtyä sidosta
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = samat numerot
pages-in-step-short-paragraphs = kappale kappaleelta
pages-in-step-short-evenly = tasaisesti sidosten välissä
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Kaikki sivut
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Sivu tai teksti
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } / { $count }
pages-all-not-found = Ei löytynyt
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Käsin sommitellut
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Vielä sijoittamatta
# Beside "Laid by hand": which pages they are.
pages-all-page = sivu { $page }
pages-all-from-to = sivut { $first }–{ $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Kaikki
pages-all-adjusted = Käsin säädetyt
pages-all-look = Tarkistettavat
pages-all-none-adjusted = Yhtään sivua ei ole säädetty käsin.
pages-all-none-look = Tarkistettavaa ei ole.
# The three dots at a page, which open its menu.
pages-all-menu = Muut toiminnot
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Sivumalli…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Sivumalli
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Mukautettu
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Uusi sivumalli
# The small pages, told to those who cannot see them.
pages-design-all = Sivumallit
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Voimassa
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Jokaisen osan ensimmäisellä sivulla: { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Sivumallin nimi
pages-design-make = Tee sivumalli
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Valitse elementti

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Sivu
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: ”{ $words }”
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Piirretty tälle sivulle
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Sijoitettu tälle sivulle
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: enemmän
pages-told-less = { $setting }: vähemmän
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Kiinnitetty: { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Käsin säädetty
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Ei nyt käytössä
# Why one does nothing now.
pages-told-asleep-words = Sanat ovat muuttuneet sen jälkeen.
pages-told-asleep-font = Fontti on muuttunut sen jälkeen.
pages-told-asleep-size = Fonttikoko on muuttunut sen jälkeen.
pages-told-asleep-width = Rivi on nyt eri levyinen.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Koko asiakirja: { $count ->
    [one] { $count } säätö
   *[other] { $count } säätöä
} { $pages ->
    [one] yhdellä sivulla
   *[other] { $pages } sivulla
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Tämä sivu
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Tämä kehys on täynnä. { $count ->
    [one] Tekstistä ”{ $name }” jää yli yksi rivi, eikä se tulostu.
   *[other] Tekstistä ”{ $name }” jää yli { $count } riviä, eivätkä ne tulostu.
}
pages-told-full-lines-plain = Tämä kehys on täynnä. { $count ->
    [one] Yksi rivi jää yli eikä tulostu.
   *[other] { $count } riviä jää yli eikä tulostu.
}
pages-told-full-others = Tämä kehys on täynnä: { $count ->
    [one] siinä oleva kuva tai taulukko ei mahdu eikä tulostu.
   *[other] { $count } siinä olevaa kuvaa tai taulukkoa ei mahdu eikä tulostu.
}
pages-told-full-wide = Tämä kehys on täynnä: siinä on riviään leveämpi sana.
pages-told-full = Tämä kehys on täynnä.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Tekstillä ei ole tästä eteenpäin kehystä. Loppua ei tulosteta.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 rivi jää yli
   *[other] { $count } riviä jää yli
}
pages-left-over-others = { $count ->
    [one] 1 kuva tai taulukko jää yli
   *[other] { $count } kuvaa tai taulukkoa jää yli
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Suurenna kehystä
pages-told-smaller-text = Pienennä tekstiä
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Ohita
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Otsikko ”{ $name }” on nyt yksin, ja sen teksti on seuraavalla sivulla.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Tämän pitäisi olla seuraavansa kanssa, mutta nyt se on yksin ja seuraava on seuraavalla sivulla.
pages-told-foot = Tästä kappaleesta on liian vähän rivejä sivun lopussa, loput ovat seuraavalla sivulla.
pages-told-head = Tästä kappaleesta on liian vähän rivejä sivun alussa, loput ovat edellisellä sivulla.
pages-told-divided = Tämä kappale pitäisi pitää yhdessä, mutta nyt se jakautuu kahdelle sivulle.
pages-told-later = Tähän kirjoitettu kuva tai taulukko ei mahtunut, ja se on myöhemmällä sivulla.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Tällä sivulla, viimeisellä ennen uutta sivua, on liian vähän rivejä yksinään.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Tämä taulukko
    [picture] Tämä kuva
    [formula] Tämä yhtälö
   *[text] Tämä teksti
} ei mahdu millekään sivulle ja jatkuu sivun alareunan yli.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Tämän kyljelleen käännetyn taulukon otsikkorivi ja ensimmäinen rivi ovat korkeammat kuin sivu on leveä ja jatkuvat sivun reunan yli.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Tämä yhtälö on kehystään leveämpi ja jatkuu sen reunan yli.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Sivun { $page } kuva ulottuu taitteen yli tämän tekstin päälle.
# The ways to mend what no longer fits.
pages-told-heading-too = Siirrä otsikkokin
pages-told-line-too = Siirrä rivikin
pages-told-all-next = Siirrä kaikki seuraavalle sivulle
pages-told-picture-lower = Madalla kuvaa
pages-told-picture-smaller = Pienennä kuvaa

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Säilytä sivunvaihdot
# The title of that list.
pages-kept-since = Sivunvaihtojen säilyttämisen jälkeen
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Sivu { $page }: kappale ladottu aavistuksen tiheämmäksi, yksi rivi vähemmän
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Sivu { $page }: kappale ladottu aavistuksen väljemmäksi, yksi rivi enemmän
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Sivu { $page }: kappale ladottu aavistuksen tiheämmäksi, yksi rivi vähemmän, jottei millään viimeisellä sivulla ole liian vähän rivejä
pages-kept-wider-end = Sivu { $page }: kappale ladottu aavistuksen väljemmäksi, yksi rivi enemmän, jottei millään viimeisellä sivulla ole liian vähän rivejä
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Sivu { $page }: kappale ladottu aavistuksen tiheämmäksi, yksi rivi vähemmän, jotta aukeaman sivut päättyvät samalle korkeudelle
pages-kept-wider-even = Sivu { $page }: kappale ladottu aavistuksen väljemmäksi, yksi rivi enemmän, jotta aukeaman sivut päättyvät samalle korkeudelle
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Sivut { $first }–{ $last } ovat siirtyneet
pages-kept-moved-one = Sivu { $page } on siirtynyt
pages-kept-still = Mikään sivu ei ole siirtynyt

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Sivunumerot
# In the menu of an element.
pages-numbers-of = Sivunumerot…
# Over what is said from an element.
pages-numbers-from-element = Sivunumerot elementistä ”{ $name }” alkaen
pages-numbers-shown = Näkyvissä
pages-numbers-counted = Lasketaan
# The number of the page that is taken.
pages-numbers-this-page = Tämä sivu on
# Of an element.
pages-numbers-first-page = Sen ensimmäinen sivu on
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Ensimmäinen numero
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Muoto
pages-numbers-own = Oma…
pages-numbers-holds = Voimassa
pages-numbers-hold-page = Tällä sivulla
pages-numbers-hold-on = Tästä eteenpäin
pages-numbers-hold-in = Elementissä ”{ $name }”
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Kaikissa: { $part }
pages-numbers-hold-levels = Tasojen alusta alkaen
pages-numbers-hold-all = Kaikilla sivuilla
pages-numbers-in-document = Tässä asiakirjassa
# A place in the list of what is said: a page by its number.
pages-numbers-page = Sivu { $page }
pages-numbers-not-shown = ei näkyvissä
pages-numbers-not-counted = ei lasketa
pages-numbers-from = alkaen { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, alkaen { $from }
