# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = asiakirja
export-title = Vie
export-kind = Tiedostotyyppi
export-pdf-about = Niin kuin se tulostetaan
export-docx-about = Mitä useimmat kustantajat ja lehdet pyytävät
export-odt-about = LibreOffice Writerille ja muille
export-latex-about = Ladottavaksi LuaLaTeXilla tai XeLaTeXilla
export-markdown-about = Pelkkää tekstiä, lähdeviitteet avaimina
export-html = Verkkosivu
export-html-about = Yksi tiedosto, luetaan selaimessa
export-epub = E-kirja
export-epub-about = EPUB, lukulaitteille ja lukusovelluksille; tekstin latoo lukulaite
export-biblatex = Säilytä lähdeviitteet BibLaTeXin komentoina
export-biblatex-hint = Lähteet kirjoitetaan .bib-tiedostoon tiedoston viereen. Viitetyyli on silloin se BibLaTeXin tyyli, joka on lähimpänä valittua.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Ulkoasu
export-as-design = Kuten sivuilla
# Every style by its name, and nothing said of how it looks.
export-plain = Pelkistetty
export-page = Sivukoko ja marginaalit
export-as-pages = Kuten sivuilla
export-not-said = Ei määritetä
export-edges = Ylä- ja alatunniste
export-none = Ei mitään
export-breaks = Sivunvaihdot
export-columns = Palstat
export-columns-one = Yksi
export-fields = Kentät
export-as-fields = Kenttinä
export-as-words = Sanoina
export-notes = Reunaviitteet
export-as-footnotes = Alaviitteinä
export-in-frames = Kehyksissä
# What boxes show on the pages that the text does not hold.
export-boxes = Kehykset
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Lähellä tekstiä
# Each as paragraphs of the text.
export-boxes-text = Tekstissä
export-annotations = Reunamerkinnät
export-left-out = Jätetään pois
export-in-line = Rivillä
# The lines are counted by the program that opens the file.
export-counted-word = Wordin rivinumerot
export-counted-writer = Writerin rivinumerot
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Paikka rivillä
export-before = Edellä
export-after = Jäljessä
export-set-off = Erottimena
export-tab = Sarkain
export-spaces = { $count ->
    [one] 1 välilyönti
   *[other] { $count } välilyöntiä
}
# The choices saved under a name, one for each who receives files.
export-set = Valintasarja
export-set-none = Sarjat
export-set-save = Tallenna nimellä…
export-set-name = Nimi

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Vie tiedostoon: { $kind }
export-run = Vie…
export-working = Tehdään tiedostoa…
export-failed = Tiedostoa ei voitu tehdä.
export-stop = Keskeytä
export-stopped = Tekeminen keskeytettiin. Tiedostoa ei kirjoitettu.
# Under the name of the file that was made: another file made with it.
export-also = ja { $file }
export-missing = { $count ->
    [one] Yhtä viitattua teosta ei löytynyt, ja se on merkitty tekstiin.
   *[other] { $count } viitattua teosta ei löytynyt, ja ne on merkitty tekstiin.
}
export-show-in-folder = Näytä kansiossa
export-open-failed = Tiedostoa ei voitu avata
export-folder-failed = Kansiota ei voitu avata
export-another = Vie toinen
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Valmistellaan yhtä sivua tulostettavaksi…
   *[other] Valmistellaan { $count } sivua tulostettavaksi…
}
export-print-failed = Sivuja ei voitu tulostaa

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Tarkoitus
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Näyttö
# to be printed on a printing press, in its inks;
export-pdf-press = Painokone
# to be kept in an archive, unchanged for years.
export-pdf-archive = Arkisto
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Painokone
# Offset on coated paper, the usual in Europe.
export-press-coated = Päällystetty paperi
export-press-coated-older = Päällystetty paperi, vanhempi standardi
export-press-uncoated = Päällystämätön paperi
export-press-uncoated-older = Päällystämätön paperi, vanhempi standardi
export-press-yellowish = Päällystämätön kellertävä paperi
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Rotaatio-offset, päällystetty paperi
export-press-lightweight = Rotaatio-offset, kevyesti päällystetty paperi
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Syväpaino, aikakauslehtipaperi
export-press-newsprint = Sanomalehtipaperi
export-press-newsprint-america = Sanomalehtipaperi, Pohjois-Amerikka
export-press-coated-america = Päällystetty paperi, Pohjois-Amerikka
export-press-web-america = Rotaatio-offset, Pohjois-Amerikka
export-press-web-america-lower = Rotaatio-offset, alempi laatu, Pohjois-Amerikka
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Glaukopiin mukana
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Lisätyt
# A profile is the file in which a printer says how their press prints.
export-press-add = Lisää profiili…
export-press-add-title = Lisää painokoneen profiili
# The kind of file in the dialog that asks for one.
export-press-filter = Väriprofiilit
export-press-add-failed = Profiilia ei voitu lisätä.
export-marks-cut = Leikkuumerkit
export-marks-folds = Taittomerkit
export-black-over = Musta päällepainatuksena
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Leikkuuvara: { $mm } mm
export-past-none = Ei leikkuuvaraa
export-lacks-looking = Tarkastellaan sivuja…
export-lacks-failed = Sivuja ei voitu tarkastella.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Sivu { $pages }
   *[other] Sivut { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: kuvassa { $name } on { $dots } pistettä tuumalla, ja painokone vaatii { $asked }.
export-lack-not-sharp-nameless = { $pages }: kuvassa on { $dots } pistettä tuumalla, ja painokone vaatii { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: jokin ulottuu sivun reunaan ({ $sides }), jossa ei ole leikkuuvaraa.
export-lack-edge-nowhere = { $pages }: jokin ulottuu sivun reunaan ({ $sides }), eikä sivuilla ole leikkuuvaraa.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: sanoja on { $mm } mm:n sisällä sivun leikattavasta reunasta ({ $sides }), ja ne voivat leikkautua pois.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Sivu { $page }: elementin ”{ $name }” kehyksessä ei näy sen koko teksti.
export-short-element-things = Sivu { $page }: elementin ”{ $name }” kehyksessä ei näy kaikki, mitä siinä on.
# $kind: what the box has: table, formula or picture.
export-short-figure = Sivu { $page }: elementin ”{ $name }” { $kind ->
    [table] taulukko
    [formula] kaava
   *[picture] kuva
} ei mahdu kehykseensä.
export-short-figure-nameless = Sivu { $page }: { $kind ->
    [table] taulukko
    [formula] kaava
   *[picture] kuva
} ei mahdu kehykseensä.
export-short-box = Sivu { $page }: kehyksessä ei näy kaikki, mitä siinä on.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Sivu { $page }: elementin ”{ $name }” { $kind ->
    [table] taulukko
    [formula] kaava
    [picture] kuva
   *[text] teksti
} jatkuu sivun alareunan yli.
export-short-past-nameless = Sivu { $page }: { $kind ->
    [table] taulukko
    [formula] kaava
    [picture] kuva
   *[text] teksti
} jatkuu sivun alareunan yli.
export-short-past-turned = Sivu { $page }: elementin ”{ $name }” kyljelleen käännetty taulukko jatkuu sivun reunan yli.
export-short-past-turned-nameless = Sivu { $page }: kyljelleen käännetty taulukko jatkuu sivun reunan yli.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Sivu { $page }: elementin ”{ $name }” yhtälö on kehystään leveämpi ja jatkuu sen reunan yli.
export-short-past-wide-nameless = Sivu { $page }: yhtälö on kehystään leveämpi ja jatkuu sen reunan yli.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Kaikki ei tulostu
export-short-print = Tulosta silti
export-side-top = yläreuna
export-side-foot = alareuna
export-side-left = vasen reuna
export-side-right = oikea reuna
# The edge away from the spine, of a page that faces another.
export-side-outer = ulkoreuna

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Vihko
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Tulosta se molemmille puolille, kääntö lyhyeltä reunalta.
export-booklet-title = Tulosta vihkona
export-booklet-paper = Paperi
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Siirrä sisempiä sivuja taitetta kohti
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Vihkolle, joka leikataan nitomisen jälkeen.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Mitta
export-booklet-weight = Paino
export-booklet-thickness = Paksuus
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Asemoidaan sivuja…
export-booklet-failed = Sivuja ei voitu asemoida.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Yksi sivu yhdellä arkilla
       *[other] { $pages } sivua yhdellä arkilla
    }
   *[other] { $pages } sivua { $sheets } arkilla
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Sivut pienennetään kokoon { $percent } %, jotta ne mahtuvat puolikkaalle arkille.
export-booklet-empty = { $count ->
    [one] Yksi tyhjä sivu lopussa.
   *[other] { $count } tyhjää sivua lopussa.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Sisimpiä sivuja siirretään { $mm } mm taitetta kohti.
export-booklet-printer = Tulostin tulostaa
export-booklet-printer-both = Molemmille puolille
export-booklet-printer-one = Yhdelle puolelle
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Valitse tulostimen ikkunassa tulostus molemmille puolille, kääntö lyhyeltä reunalta.
export-booklet-fronts-first = Ensin tulostetaan arkkien etupuolet, sitten takapuolet.
export-booklet-print = Tulosta…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Etupuolet on tulostettu. Käännä pino ja pane se takaisin tulostimeen.
export-booklet-print-backs = Tulosta takapuolet…
