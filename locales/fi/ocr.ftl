# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF:t ja kuvat
ocr-no-tesseract = Tesseractia, joka lukee tekstin kuvista, ei ole asennettu tai sitä ei löytynyt. Asenna se järjestelmäsi paketinhallinnalla sekä lukemiesi kielten tiedot (Archissa: tesseract ja tesseract-data-eng, tesseract-data-fin ja niin edelleen), tai kerro asetuksissa, missä se on.
ocr-failed = Tekstiä ei voitu lukea.
ocr-looking = Katsotaan tiedostoa { $file }…
ocr-about-picture = Teksti luetaan kuvasta.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Sivut ovat kuvia, joissa on { $dpi } pistettä tuumalla: liian vähän, jotta niiden kirjaimet voisi lukea hyvin, valittiinpa mitä tahansa.
ocr-low-resolution-text = Niiden lukeminen uudelleen ei paranna PDF:n omaa tekstiä.

ocr-trying = Luetaan sivua { $page }…
ocr-tried-nothing = Sivulta { $label } ei luettu tekstiä.
ocr-tried-blocks = { $count ->
    [one] Näytä tekstilohko
   *[other] Näytä { $count } tekstilohkoa
}
ocr-tried-blocks-hint = Tesseractin löytämät tekstilohkot numeroituina siinä järjestyksessä, jossa se lukee ne. Yhdeksi otetut kaksi palstaa tai tekstiin otetut viitteet luetaan väärässä järjestyksessä: toinen asettelu voi erottaa ne.

ocr-read = Lue teksti
ocr-read-pages = { $count ->
    [one] Lue yksi sivu
   *[other] Lue { $count } sivua
}
ocr-read-text-pages = Ota sivut, joilla on tekstiä
ocr-take-text = Ota teksti
ocr-reading = Luetaan tiedostoa { $file }…
ocr-reading-pages = { $done } / { $total } sivua luettu
ocr-reading-hint = Yhteen sivuun kuluu muutama sekunti.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Tarkkuus (dpi)
ocr-how-layout = Sivun asettelu
ocr-how-layout-auto = Automaattinen
ocr-how-layout-column = Yksi palsta
ocr-how-layout-block = Yksi tekstilohko
ocr-how-layout-sparse = Harva teksti
ocr-how-contrast = Mustavalkoinen
ocr-how-hint = Mitä kokeilla, kun lukeminen menee huonosti: suurempi tarkkuus pienelle tekstille, yksi palsta, kun palstat sekoittuvat, yksi tekstilohko yhdelle kappaleelle ja mustavalkoinen haalealle tai epätasaiselle painojäljelle.

## The languages of the text

ocr-languages = Tekstin kielet
ocr-languages-hint = Todennäköisin ensin. Jokainen lisäkieli hidastaa lukemista, eikä aina paranna sitä.
ocr-language-add = Lisää kieli…
ocr-language-remove = Poista { $language }
# A script rather than a language: "Latin script".
ocr-language-script = { $script } kirjaimisto
ocr-language-fraktur = { $language }, fraktuura
ocr-language-old = { $language }, vanhempi
ocr-language-vertical = { $language }, pystysuora

## A PDF of the library made searchable

ocr-searchable-button = Tee haettavaksi…
ocr-searchable-title = Tee PDF haettavaksi
ocr-searchable-damaged = PDF:ää ei voitu purkaa muutettavaksi: se voi olla vioittunut. Sen tekstin voi silti tuoda asiakirjaan elementteinä.
ocr-searchable-make = Tee haettavaksi
ocr-searchable-done = { $count ->
    [one] PDF on haettava: yksi sivu luettiin
   *[other] PDF on haettava: { $count } sivua luettiin
}
ocr-searchable-failed = { $count ->
    [one] Yhtä sivua ei voitu lukea.
   *[other] { $count } sivua ei voitu lukea.
}
ocr-searchable-poorly = { $count ->
    [one] Yksi sivu luettiin huonosti: { $pages }.
   *[other] { $count } sivua luettiin huonosti: { $pages }.
} Kokeile sivua toisella kielellä tai fraktuuramallilla goottilaisille kirjaimille.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Tuo sen teksti
ocr-map-into = Asiakirjaan
ocr-map-new-project = Uusi asiakirja, jolla on sen nimi
ocr-map-make = Tuo
ocr-map-making = Tuodaan…
ocr-map-failed = Elementtejä ei voitu tehdä.

## The text of a picture of the store

ocr-picture-title = Kuvassa oleva teksti
ocr-picture-empty = Kuvasta ei löytynyt tekstiä.
ocr-picture-copy = Kopioi
ocr-picture-copied = Teksti on kopioitu
ocr-picture-copy-failed = Tekstiä ei voitu kopioida
ocr-picture-map = Tee siitä elementti

## Tesseract in the settings

ocr-settings-looking = Etsitään…
ocr-settings-missing = Ei löytynyt. Tarvitaan tekstin lukemiseen skannauksista ja kuvista. Asenna tesseract järjestelmäsi paketinhallinnalla sekä lukemiesi kielten tiedot (Archissa tesseract-data-eng englannille, tesseract-data-fin suomelle, tesseract-data-grc muinaiskreikalle, …), tai kerro alla, missä se on.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = Löydetty Tesseract tarvitsee macOS:n version { $least } tai uudemman. Sitä tarvitaan vain tekstin lukemiseen skannauksista ja kuvista.
ocr-settings-by-itself = Löytyi automaattisesti
ocr-settings-where = Tesseractin sijainti
ocr-settings-look-failed = Tesseractia ei voitu etsiä
ocr-settings-title = Tekstintunnistus (OCR)
ocr-settings-has-none = Sillä ei ole minkään kielen tietoja: tuo jokin alla, tai asenna järjestelmäsi paketinhallinnalla, esimerkiksi tesseract-data-eng.
ocr-settings-first = Tekstintunnistuksen oletuskielet
ocr-settings-how = Tekstintunnistuksen oletusasetukset
ocr-settings-languages = Tekstintunnistuksen kielet
ocr-settings-languages-hint = Glaukopis käyttää tekstintunnistukseen Tesseractia. Tässä tuomiasi kielitiedostoja käytetään järjestelmään mahdollisesti asennettujen sijaan.
ocr-source-system = Järjestelmä
ocr-source-imported = Tuotu
ocr-settings-not-found = Tesseractia ei löytynyt. Kerro alla kohdassa Ohjelmat, missä se on.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = PDF:n teksti

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Kreikka on tallennettu fonttien { $fonts } glyyfien niminä, ja sen voi muuttaa kreikkalaisiksi kirjaimiksi.
ocr-text-scheme-expert-names = Fonttien { $fonts } kapiteelit ja gemenanumerot on tallennettu niminä, ja ne voi muuttaa niitä vastaaviksi kirjaimiksi ja numeroiksi.
ocr-text-scheme-beta-code = Kreikka on kirjoitettu Beta Codella, ja sen voi muuttaa kreikkalaisiksi kirjaimiksi.
ocr-text-page = Sivu { $label }
ocr-text-page-none = Tällä sivulla ei ole tekstiä: se luetaan sivun kuvasta.
ocr-text-rest-failed = Näiden jälkeisiä sivuja ei voitu lukea.
ocr-searchable-make-readable = Tee luettavaksi
ocr-searchable-readable-done = { $count ->
    [one] PDF:n teksti on nyt luettavissa: yksi fontti sai kirjaimensa
   *[other] PDF:n teksti on nyt luettavissa: { $count } fonttia sai kirjaimensa
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Säilytä sivujen muoto
ocr-shape-hint = Otsikot, rivit riveinä ja marginaalin numerot säilytetään, ja juoksevat otsikot jätetään pois. Kun tämä on pois käytöstä, sivuista tulee tavallisia kappaleita.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Elementit
ocr-structure-headings = Otsikoiden mukaan
ocr-page-marks = Merkitse, mistä kukin sivu alkaa
ocr-page-marks-hint = Sivun numero siinä, mistä se alkoi.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Rakenne
ocr-made-headings = { $count ->
    [0] Otsikoita ei löytynyt
    [one] Sen yhden otsikon mukaan
   *[other] Sen { $count } otsikon mukaan
}
ocr-made-pages = { $count ->
    [one] Sen yhden sivun mukaan
   *[other] Sen { $count } sivun mukaan
}
ocr-made-failed = Elementtejä ei voitu tehdä uudelleen
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Esikatselu
ocr-outline-all = Näytä kaikki { $count }

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Löydetyt tyylit
ocr-styles-about = { $count ->
    [one] Leipätekstin rinnalla toistuu yksi tekstityyli. Kerro, mikä se on, tai jätä se tekstiksi.
   *[other] Leipätekstin rinnalla toistuu { $count } tekstityyliä. Kerro, mikä kukin on, tai jätä ne tekstiksi.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] Kerran
   *[other] { $count } kertaa
}, { $pages ->
    [one] yhdellä sivulla
   *[other] { $pages } sivulla
}
ocr-styles-own = Oma laji…
ocr-styles-own-name = Lajin nimi
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] { $look } säilytetyt rivit
   *[other] { $look } teksti
}
ocr-style-indented = { $kept ->
    [yes] sisennetyt
   *[other] sisennetty
}
ocr-style-smaller = { $kept ->
    [yes] pienemmät
   *[other] pienempi
}
ocr-style-larger = { $kept ->
    [yes] suuremmat
   *[other] suurempi
}
ocr-style-bold = { $kept ->
    [yes] lihavoidut
   *[other] lihavoitu
}
ocr-style-italic = { $kept ->
    [yes] kursivoidut
   *[other] kursivoitu
}
# A style that differs from the body only by its font.
ocr-style-family = Teksti fontilla { $family }
ocr-style-other = Muu teksti
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] kreikkalainen
    [Cyrillic] kyrillinen
   *[Latin] latinalainen
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Kaksi kirjaimistoa luetaan yhdessä, { $a } ja { $b }: niissä samannäköiset kirjaimet ({ $alike }) luetaan usein toisikseen, ja kokonaisia sanoja menee väärin. Jos haluat lukea vain yhtä kirjaimistoa, poista muut.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Sivut
ocr-strip-page = Sivu { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Ei piirretty
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Sivuja { $from }–{ $to } ei voitu piirtää.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Tekstintunnistuksen asetukset
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Kokeile sivua { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = englanti (oletus)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = mustavalk.
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Kuvan koko
ocr-picture-fit = Sovita
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Sivu { $label }
ocr-pane-translated = Pura glyyfien nimet
ocr-pane-sound = Luettavaa tekstiä
ocr-pane-poor = Lukukelvotonta tekstiä
ocr-pane-tesseract = Tunnistettu teksti
ocr-pane-try-hint = Lue tämä sivu viereisillä asetuksilla painamalla ”Kokeile sivua { $page }”.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Sivu { $label }:
ocr-confidence-low = Matala varmuus ({ $confidence } %)
ocr-confidence-good = Hyvä varmuus ({ $confidence } %)
ocr-confidence-high = Korkea varmuus ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] ei epävarmoja sanoja
   *[other] { $unsure } / { $words } sanaa epävarmoja
}
ocr-tried-low-hint = Alle 80 %: kokeile toista kieltä, fraktuuramallia goottilaisille kirjaimille tai toista asettelua.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Luettu { $confidence } %:n varmuudella
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (luetaan eri tavoin)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Kokeiltu asetuksilla
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = Mitään ei luettu
ocr-trial-use = Käytä näitä asetuksia

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] Sivulta otetaan PDF:n oma teksti.
   *[other] Kaikilta { $pages } sivulta otetaan PDF:n oma teksti.
}
ocr-pages-said-read = { $pages ->
    [one] Sivu luetaan Tesseractilla.
   *[other] Kaikki { $pages } sivua luetaan Tesseractilla.
}
ocr-pages-said-both = { $pdf ->
    [one] Yhdeltä sivulta otetaan PDF:n oma teksti;
   *[other] { $pdf } sivulta otetaan PDF:n oma teksti;
} { $read ->
    [one] yksi luetaan Tesseractilla.
   *[other] { $read } luetaan Tesseractilla.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] Sivua ei voi lukea: Tesseractia ei ole asennettu.
   *[other] Yhtäkään { $pages } sivusta ei voi lukea: Tesseractia ei ole asennettu.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Yhdeltä sivulta otetaan PDF:n oma teksti;
   *[other] { $pdf } sivulta otetaan PDF:n oma teksti;
} { $read ->
    [one] yhtä ei voi lukea ilman Tesseractia.
   *[other] { $read } ei voi lukea ilman Tesseractia.
}
ocr-pages-said-picture = Teksti luetaan kuvasta.
ocr-pages-said-picture-unreadable = Kuvan tekstiä ei voi lukea ilman Tesseractia.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] Koskee sivua
   *[other] Koskee kaikkia { $pages } sivua
}
ocr-pages-scope = Koskee: { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] sivu { $pages }
   *[other] sivut { $pages }
}
ocr-pages-all = Kaikki sivut
ocr-pages-pdf = PDF:n teksti
ocr-pages-pdf-hint = Näiltä sivuilta otetaan PDF:n oma teksti. Tekstittömät sivut luetaan silti.
ocr-pages-read = Lue Tesseractilla
ocr-pages-read-hint = Nämä sivut luetaan uudelleen niiden kuvista, oli niillä mitä tekstiä tahansa.
ocr-pages-decide = Päätä tekstin laadun mukaan
ocr-pages-decide-hint = Sivu sivulta: luettava teksti otetaan; lukukelvottomat ja tekstittömät sivut luetaan.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Luetaan
ocr-strip-source-pdf-hint = Sivulta otetaan PDF:n oma teksti.
ocr-strip-source-read-hint = Luetaan Tesseractilla.
ocr-strip-poor = Lukukelvotonta tekstiä
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = englanti (oletus)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = mustavalk.
ocr-strip-band-hint = { $count ->
    [one] Sivu { $from }: { $said }
   *[other] Sivut { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] Yksi sivu
   *[other] { $pages } sivua
}
ocr-summary-scanned = skannattu tarkkuudella { $dpi } dpi
ocr-summary-no-text = { $pages ->
    [one] ilman omaa tekstiä
   *[other] ilman omaa tekstiä
}
ocr-summary-text-all = { $pages ->
    [one] jolla on omaa tekstiä
   *[other] kaikilla on omaa tekstiä
}
ocr-summary-text-some = { $with ->
    [one] omaa tekstiä yhdellä sivulla
   *[other] omaa tekstiä { $with } sivulla
}
ocr-summary-poor = { $poor ->
    [one] yhdellä sivulla teksti on lukukelvotonta
   *[other] { $poor } sivulla teksti on lukukelvotonta
}
ocr-summary-poor-all = mutta se on lukukelvotonta
# Over the choice of what every page takes.
ocr-summary-whole = Tekstin lähde
ocr-summary-mixed = Valittu sivu sivulta. Tässä tehty valinta koskee taas kaikkia sivuja.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Yhtään sivua ei lueta Tesseractilla.
ocr-summary-pages-open = Katso sivuja ja kokeile niitä…
ocr-summary-picture-open = Kokeile sitä…
ocr-summary-back = Takaisin yhteenvetoon

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktuura (goottilaiset kirjaimet), saksa
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktuura (goottilaiset kirjaimet), norja ja tanska
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Goottilaisin kirjaimin painetut kirjat, jollaisia norjalaiset, tanskalaiset, ruotsalaiset ja saksalaiset kirjat usein olivat ennen noin vuotta 1900, luetaan mallilla Fraktuura (goottilaiset kirjaimet), saksa, valittuna ensimmäiseksi tai ainoaksi, kielestä riippumatta. Se ei tunne kirjaimia æ, ø ja å; norjalaiset ja tanskalaiset kirjat luetaan mallilla Fraktuura (goottilaiset kirjaimet), norja ja tanska, joka tuntee ne.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Goottilaisin kirjaimin painetut norjalaiset ja tanskalaiset kirjat, jollaisia monet olivat ennen noin vuotta 1900, luetaan mallilla Fraktuura (goottilaiset kirjaimet), norja ja tanska, valittuna ensimmäiseksi tai ainoaksi, muista kielistä riippumatta: se tuntee kirjaimet æ, ø ja å, joita saksalainen ei tunne.
