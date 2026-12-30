# Reference styles: their kinds, the search for more, and the style editor,
# with the words it tells the parts of a style by.

## The kinds of reference style, as the styles are grouped by them.

style-kind-note = Viitteet
style-kind-author-date = Kirjoittaja ja vuosi
style-kind-numeric = Numerot
style-kind-label = Lyhenteet
style-kind-author = Kirjoittaja
style-kind-other = Muut

## The search for reference styles of journals and publishers.

style-browser = Viitetyylit
style-browser-subtitle = Yli kymmenentuhatta lehtien ja kustantajien tyyliä, nimen mukaan
style-browser-placeholder = Lehden, kustantajan tai tyylin nimi
style-browser-search = Etsi tyyleistä
# Beside a style that has been fetched already.
style-browser-here = Lisätty
style-browser-fetch = Hae
style-browser-none-found = Näitä sanoja ei ole minkään tyylin nimessä.
style-browser-about = Tyylit haetaan Citation Style Language -hankkeen tyylivarastosta ja säilytetään omiesi joukossa. Niitä, jotka sinulla on, voi muuttaa kustantajan toiveiden mukaisiksi tyylimuokkaimessa.
style-browser-import = Tuo tiedosto…
style-browser-import-title = Tuo viitetyyli
style-browser-fetch-failed = Tyyliä ei voitu hakea.
style-browser-file-unread = Tiedostoa ei voitu lukea.

## A new style, and a style kept in a document.

style-new = Uusi tyyli…
style-new-title = Uusi tyyli
style-new-name = Nimi
# What a new style is first made of: a shape (Author and date, Numbers, Notes) or a style there is.
style-new-from = Pohjana
style-new-create = Luo
style-new-failed = Tyyliä ei voitu tehdä.
# A reference style kept in the document and not on this computer, in the list of styles.
style-held = { $name } (säilytetään asiakirjassa)

## The style editor.

style-editor = Viitetyyli
style-name = Tyylin nimi
# The name a style of one's own is first given, made from that of the style it is made from.
style-name-changed = { $name }, muutettu
style-depth = Kuinka syvälle mennään
style-depth-options = Tavalliset muutokset
style-depth-parts = Osa osalta
style-depth-source = Lähdekoodi
style-scope = Mitä muutetaan
style-scope-citations = Lähdeviitteet
style-scope-notes = Viitteet
style-scope-bibliography = Lähdeluettelo
style-bundled = Glaukopiin mukana tulevat tyylit pysyvät ennallaan. Muutoksesi tallennetaan omaksi tyyliksesi.
style-delete = Poista tämä tyyli
style-save-own = Tallenna omana
style-saved = ”{ $name }” on tallennettu omien tyyliesi joukkoon
style-read-failed = Tyyliä ei voitu lukea.
style-save-failed = Tyyliä ei voitu tallentaa.
style-delete-failed = Tyyliä ei voitu poistaa.
style-delete-title = Poistetaanko tyyli ”{ $name }”?
style-delete-message = Sitä käyttävät asiakirjat käyttävät sen sijaan toista tyyliä.
style-delete-confirm = Poista tyyli

## Common changes: names.

style-names = Nimet
# A sentence with two fields in it, where numbers are written: the least number of
# authors for which "et al." is used, and how many are named before it.
style-et-al = Kun kirjoittajia on vähintään { $min }, mainitse ensimmäiset { $first } ja ”et al.”
style-et-al-min = Kirjoittajien määrä, josta alkaen käytetään merkintää et al.
style-et-al-first = Ennen merkintää et al. mainittavien kirjoittajien määrä
style-et-al-empty = Tyhjänä: kaikki mainitaan
# As the one before, for a work that has been cited before.
style-et-al-again = Kun viitataan uudelleen ja heitä on vähintään { $min }, mainitse ensimmäiset { $first }
style-et-al-again-min = Kirjoittajien määrä, josta alkaen myöhemmissä lähdeviitteissä käytetään merkintää et al.
style-et-al-again-first = Myöhemmissä lähdeviitteissä mainittavien kirjoittajien määrä
style-et-al-again-empty = Tyhjänä: kuten ensimmäisellä kerralla
style-before-last-name = Ennen viimeistä nimeä
# The word the style prints there, in the language of the document.
style-and-word = ja
style-and-nothing = Ei mitään
style-as-the-style-has-it = Kuten tyylissä
style-comma-before-last = Pilkku sen edellä
style-comma-contextual = Kun nimiä on vähintään kolme: A, B, ja C
style-comma-always = Aina: A, ja B
style-comma-never = Ei koskaan: A, B ja C
style-comma-after-inverted = Käännetyn nimen jälkeen
style-given-names = Etunimet
style-given-full = Kokonaan: John Miles
style-given-spaced = Alkukirjaimet: J. M.
style-given-close = Alkukirjaimet yhteen: J.M.
style-given-bare = Alkukirjaimet ilman pisteitä: JM
style-given-bare-spaced = Alkukirjaimet ilman pisteitä: J M
style-family-first = Sukunimi ensin
style-family-first-none = Ei kenelläkään: John Foley
style-family-first-first = Ensimmäisellä kirjoittajalla: Foley, John, ja Robert Fowler
style-family-first-all = Kaikilla: Foley, John, ja Fowler, Robert
style-sort-separator = Suku- ja etunimen välissä
style-sort-separator-hint = Kun sukunimi on ensin

## Common changes: the citation, or the note, and the entries of the bibliography.

style-the-citation = Lähdeviite
style-the-note = Viite
style-begins-with = Alkaa merkillä
style-ends-with = Päättyy merkkiin
style-between-works = Yhdessä viitattujen teosten välissä
style-collapse = Saman kirjoittajan teokset yhdessä
style-collapse-none = Kukin kokonaan
style-collapse-year = Nimi kerran: Nagy 1979, 1996
style-collapse-year-suffix = Myös vuosi kerran: Nagy 1979a, b
style-collapse-year-suffix-ranged = Väleinä: Nagy 1979a–c
style-collapse-citation-number = Numerot väleinä: [1–3]
style-disambiguate = Kun kahteen teokseen viitattaisiin samalla tavalla
style-disambiguate-year-suffix = Lisää vuoteen kirjain
style-disambiguate-names = Mainitse useampia kirjoittajia
style-disambiguate-given-names = Lisää etunimet tai alkukirjaimet
style-near-note = Viite on lähellä, kun väliä on enintään
style-near-note-hint = Viitteitä; tyyleille, jotka lyhentävät lähellä jo viitatun
style-entries = Merkinnät
style-entry-ends-with = Kukin päättyy merkkiin
style-author-repeated = Toistuvan kirjoittajan tilalla
style-author-repeated-hint = Nimen tilalla ensimmäisen jälkeisissä merkinnöissä
style-hanging-indent = Riippuva sisennys
style-hanging-indent-hint = Asiakirjatyyppi päättää sen syvyyden
style-second-field = Numeroiden sijainti
style-second-field-line = Rivillä
style-second-field-column = Omassa palstassaan
style-second-field-margin = Marginaalissa
style-second-field-hint = Tyyleille, jotka numeroivat merkintänsä

## Common changes: throughout the style.

style-throughout = Koko tyylissä
style-page-ranges = Sivuvälit
style-page-ranges-as-entered = Kuten kirjoitettu
style-page-ranges-expanded = Kokonaan: 321–328
style-page-ranges-minimal = Lyhimmillään: 321–8
style-page-ranges-minimal-two = Vähintään kaksi numeroa: 321–28
style-page-ranges-chicago = Kuten Chicago Manualissa
style-particles = ”van”, ”de”, ”von” sukunimen edellä
style-particles-never = Pysyvät sen yhteydessä ja aakkostetaan kohtiin v, d
style-particles-sort-only = Pysyvät sen yhteydessä, mutta ohitetaan aakkostettaessa
style-particles-display-and-sort = Tulevat etunimen jälkeen: Gogh, Vincent van
style-hyphen = Yhdysmerkki alkukirjainten välissä
style-hyphen-hint = J.-P. Sartre, ei J.P. Sartre

## Part by part.

# The scope is citation or bibliography.
style-parts-of = { $scope ->
    [citation] Lähdeviitteen osat
   *[bibliography] Lähdeluettelon osat
}
style-parts-none = { $scope ->
    [citation] Tässä tyylissä ei ole lähdeviitettä.
   *[bibliography] Tässä tyylissä ei ole lähdeluetteloa.
}
style-parts-hint = Valitse vasemmalta osa, jonka tulostustapaa haluat muuttaa: mitä sen edellä ja jäljessä on, sen kirjaintyyli ja isot kirjaimet. Osat avataan, jotta nähdään, mistä ne koostuvat.
style-part-unfold = Avaa
style-part-fold = Sulje
style-part-up = Siirrä ylös
style-part-down = Siirrä alas
style-part-add-after = Lisää sen jälkeen
style-part-take-away = Poista
style-part-add-within = Lisää sen sisään
# A part of a macro: a part of the style that is used in several places.
style-part-shared = Tämä kuuluu osaan ”{ $macro }”, jota käytetään { $count } paikassa. Muutos näkyy niissä kaikissa.
style-add-words = Omia sanoja
style-add-words-hint = Esimerkiksi ”teoksessa”, ”viitattu” tai välimerkkejä
# Over the fields of a reference that a part can print.
style-add-from-reference = Lähteestä
style-part-words = Sanat
style-part-before = Sen edellä
style-part-before-hint = Tulostetaan vain, kun itse osa tulostetaan
style-part-after = Sen jäljessä
style-part-between = Sen osien välissä
style-slant = Kallistus
style-slant-upright = Pysty
style-slant-italic = Kursiivi
style-weight = Vahvuus
style-weight-regular = Normaali
style-weight-bold = Lihava
style-letters = Kirjaimet
style-letters-as-written = Kuten kirjoitettu
style-letters-small-caps = Kapiteelit
style-case = Isot kirjaimet
style-case-as-entered = Kuten kirjoitettu
style-case-title = Otsikko Isoin Alkukirjaimin
style-case-sentence = Virkkeen tapaan
style-case-capitalize-first = Ensimmäinen kirjain isolla
style-case-capitalize-all = Jokainen Sana Isolla
style-case-uppercase = SUURAAKKOSET
style-case-lowercase = pienaakkoset
style-height = Korkeus
style-height-baseline = Rivillä
style-height-raised = Korotettu
style-height-lowered = Laskettu
style-quotes = Lainausmerkeissä
style-strip-periods = Ilman pisteitä
style-strip-periods-hint = Lyhenteille: ”toim” eikä ”toim.”
style-text-form = Muoto
style-text-form-long = Kokonaan
style-text-form-short = Lyhyt, jos lähteellä on sellainen
style-term-form = Sanan muoto
style-term-form-long = Kokonaan: toimittaja, sivu
style-term-form-short = Lyhyt: toim., s.
style-term-form-verb = Verbinä: toimittanut
style-term-form-verb-short = Verbinä, lyhyt: toim.
style-term-form-symbol = Merkkinä: §
style-date-parts = Aika
style-date-parts-year = Vain vuosi
style-date-parts-year-month = Vuosi ja kuukausi
style-date-parts-full = Kokonaan

## The source of the style, and the sample it is tried on.

style-source = Tyylin lähdekoodi
style-source-try = Kokeile
style-source-unread = Lähdekoodia ei voitu lukea.
style-sample-unusable = Tyyliä ei voi käyttää tällaisena
style-sample-failed = Tyyliä ei voitu kokeilla.
style-sample-in-text = Tekstissä
style-sample-in-notes = Viitteissä
style-sample-in-bibliography = Lähdeluettelossa
style-sample-cited = Viitattu teos
style-sample-same-page = Sama, sivun kanssa
style-sample-another = Toinen, sana sen edellä
style-sample-first-again = Ensimmäinen uudelleen, luvun kanssa
style-sample-together = Kaksi teosta yhdessä
style-sample-in-sentence = Kirjoittaja virkkeessä
style-sample-examples = Näytetään esimerkeillä: sinulla ei ole vielä lähteitä.
style-sample-library = Näytetään omien lähteidesi teoksilla.

## The source of a style, where it cannot be read as one.

style-source-not-xml = Lähdekoodi ei ole hyvin muodostettua XML:ää.
style-source-not-style = Tämä ei ole tyyli: se ei ala merkinnällä <style>.
style-source-dependent = Tyylissä ei ole osaa <citation>: se vain nimeää toisen tyylin, eikä sitä voi muuttaa.

## The parts of a style, as the style editor tells them in words.

style-part-layout = Kokonaisuus
style-part-text = Teksti
# A part that prints a word of the style's language: the term is its name in CSL.
style-part-term = Sana merkinnälle ”{ $term }”
# A part that prints words written into the style.
style-part-value = Sanat ”{ $value }”
style-part-name = Miten nimet kirjoitetaan
# The name is family or given, as CSL has them.
style-part-name-part = { $name ->
    [family] Sukunimi
    [given] Etunimi
   *[other] Nimi ({ $name })
}
style-part-et-al = ”et al.”
# The variables are one or more of those below: "the pages".
style-part-label = Edeltävä sana (”s.”, ”toim.”): { $variables }
style-part-role = Roolin sana (”toim.”, ”suom.”)
style-part-substitute = Korvaava
# The name is day, month or year, as CSL has them, or part.
style-part-date-part = { $name ->
    [day] Päivä
    [month] Kuukausi
    [year] Vuosi
   *[other] Osa ({ $name })
}
style-part-group = Yhdessä
style-part-choose = Yksi näistä
# The condition is made of those below.
style-part-if = Jos { $condition }
style-part-else-if = Tai muuten, jos { $condition }
style-part-else = Muuten
# A name the style has, of a part of it (a macro) or of a variable it does not know.
style-quoted = ”{ $text }”

## Words that join others: "the author, or else the editor", "a book or a chapter".
## The first may be a list of several, joined by commas.

style-or = { $first } tai { $last }
style-and = { $first } ja { $last }
style-or-else = { $first }, tai muuten { $last }

## When a part of a style is printed: "If the work is a book".

style-if-type = teos on { $types }
style-if-has = siinä on { $variables }
style-if-lacks = siitä puuttuu { $variables }
style-if-numeric = { $variables } on numero
style-if-uncertain = { $variables } on epävarma
# The places are pages, chapters, verses and the like; see style-locator.
style-if-locator = viitattu kohta on { $locators }
style-if-disambiguate = se sekoittuisi muuten toiseen
style-if-always = aina
style-if-none-holds = mikään näistä ei pidä paikkaansa: { $conditions }
# A kind of place that a citation points to, as CSL names it: page, chapter, verse,
# sub-verbo, and so on. English leaves the names as they are.
style-locator = { $name }

## When a citation is printed, by where it stands among the others.

style-position-first = siihen viitataan ensimmäisen kerran
style-position-subsequent = siihen on viitattu aiemmin
style-position-ibid = se on sama kuin edellinen lähdeviite
style-position-ibid-with-locator = se on sama kuin edellinen lähdeviite, mutta eri kohdassa
style-position-near-note = siihen on viitattu lähellä olevassa viitteessä

## How a part is set: "italic, in quotation marks, before “, ”".

style-form-italic = kursiivi
style-form-bold = lihavoitu
style-form-small-caps = kapiteelit
style-form-underlined = alleviivattu
style-form-quoted = lainausmerkeissä
# How the letters are set, as CSL names it; the words are that name with spaces for its dashes.
style-form-case = { $case ->
    [lowercase] pienaakkoset
    [uppercase] suuraakkoset
    [capitalize-first] ensimmäinen kirjain isolla
    [capitalize-all] jokainen sana isolla
    [sentence] virkkeen tapaan
    [title] otsikon tapaan
   *[other] { $words }
}
style-form-raised = korotettu
style-form-lowered = laskettu
# The part comes after these words.
style-form-after = edellä ”{ $text }”
# The part comes before these words.
style-form-before = jäljessä ”{ $text }”
style-form-between = välissä ”{ $text }”

## The kinds of work a reference is of, as CSL names them.

style-type-book = kirja
style-type-chapter = luku
style-type-article-journal = tieteellisen lehden artikkeli
style-type-article-magazine = aikakauslehden artikkeli
style-type-article-newspaper = sanomalehden artikkeli
style-type-article = artikkeli
style-type-thesis = opinnäytetyö
style-type-report = raportti
style-type-webpage = verkkosivu
style-type-paper-conference = konferenssiesitelmä
style-type-entry-encyclopedia = tietosanakirjan artikkeli
style-type-entry-dictionary = sanakirjan artikkeli
style-type-entry = hakuteoksen artikkeli
style-type-review = arvostelu
style-type-review-book = kirja-arvostelu
style-type-manuscript = käsikirjoitus
style-type-personal_communication = kirje tai muu viestintä
style-type-legal_case = tuomioistuimen ratkaisu
style-type-legislation = lainsäädäntö
style-type-bill = lakiesitys
style-type-patent = patentti
style-type-dataset = tietoaineisto
style-type-software = ohjelmisto
style-type-motion_picture = elokuva
style-type-broadcast = radio- tai televisiolähetys
style-type-song = äänite
style-type-speech = luento
style-type-interview = haastattelu
style-type-graphic = kuva
style-type-map = kartta
style-type-pamphlet = pamfletti
style-type-post-weblog = blogikirjoitus
style-type-post = julkaisu verkossa
style-type-classic = klassinen teos
style-type-collection = kokoelma
style-type-document = asiakirja
style-type-standard = standardi
style-type-treaty = valtiosopimus
style-type-periodical = kausijulkaisu
style-type-musical_score = nuotti
style-type-figure = kuvio
style-type-event = tapahtuma
style-type-performance = esitys
style-type-regulation = asetus
style-type-hearing = kuuleminen

## What a reference has, as CSL names it: with its article, and without it
## (.bare) as a field of a reference is named.

style-variable-title = nimeke
    .bare = nimeke
style-variable-title-short = lyhyt nimeke
    .bare = lyhyt nimeke
style-variable-container-title = lehden tai kirjan nimeke
    .bare = lehden tai kirjan nimeke
style-variable-container-title-short = lehden lyhyt nimeke
    .bare = lehden lyhyt nimeke
style-variable-collection-title = sarja
    .bare = sarja
style-variable-collection-number = numero sarjassa
    .bare = numero sarjassa
style-variable-original-title = alkuperäinen nimeke
    .bare = alkuperäinen nimeke
style-variable-reviewed-title = arvostellun teoksen nimeke
    .bare = arvostellun teoksen nimeke
style-variable-author = kirjoittaja
    .bare = kirjoittaja
style-variable-editor = toimittaja
    .bare = toimittaja
style-variable-translator = kääntäjä
    .bare = kääntäjä
style-variable-container-author = kirjan kirjoittaja
    .bare = kirjan kirjoittaja
style-variable-collection-editor = sarjan toimittaja
    .bare = sarjan toimittaja
style-variable-editorial-director = päätoimittaja
    .bare = päätoimittaja
style-variable-original-author = alkuperäinen kirjoittaja
    .bare = alkuperäinen kirjoittaja
style-variable-reviewed-author = arvostellun teoksen kirjoittaja
    .bare = arvostellun teoksen kirjoittaja
style-variable-interviewer = haastattelija
    .bare = haastattelija
style-variable-recipient = vastaanottaja
    .bare = vastaanottaja
style-variable-director = ohjaaja
    .bare = ohjaaja
style-variable-composer = säveltäjä
    .bare = säveltäjä
style-variable-illustrator = kuvittaja
    .bare = kuvittaja
style-variable-issued = julkaisuaika
    .bare = julkaisuaika
style-variable-accessed = viittauspäivä
    .bare = viittauspäivä
style-variable-original-date = alkuperäinen julkaisuaika
    .bare = alkuperäinen julkaisuaika
style-variable-event-date = tapahtuman ajankohta
    .bare = tapahtuman ajankohta
style-variable-submitted = lähettämisaika
    .bare = lähettämisaika
style-variable-volume = osa tai vuosikerta
    .bare = osa tai vuosikerta
style-variable-number-of-volumes = osien määrä
    .bare = osien määrä
style-variable-issue = lehden numero
    .bare = lehden numero
style-variable-edition = painos
    .bare = painos
style-variable-page = sivut
    .bare = sivut
style-variable-page-first = ensimmäinen sivu
    .bare = ensimmäinen sivu
style-variable-number-of-pages = sivumäärä
    .bare = sivumäärä
style-variable-number = numero
    .bare = numero
style-variable-chapter = luku
    .bare = luku
style-variable-chapter-number = luvun numero
    .bare = luvun numero
style-variable-publisher = kustantaja
    .bare = kustantaja
style-variable-publisher-place = julkaisupaikka
    .bare = julkaisupaikka
style-variable-original-publisher = alkuperäinen kustantaja
    .bare = alkuperäinen kustantaja
style-variable-original-publisher-place = alkuperäinen julkaisupaikka
    .bare = alkuperäinen julkaisupaikka
style-variable-locator = viitattu kohta
    .bare = viitattu kohta
style-variable-citation-number = lähdeviitteen numero
    .bare = lähdeviitteen numero
style-variable-citation-label = lähdeviitteen lyhenne
    .bare = lähdeviitteen lyhenne
style-variable-year-suffix = vuoden jälkeinen kirjain
    .bare = vuoden jälkeinen kirjain
style-variable-first-reference-note-number = sen viitteen numero, jossa siihen ensi kerran viitattiin
    .bare = sen viitteen numero, jossa siihen ensi kerran viitattiin
style-variable-DOI = DOI
    .bare = DOI
style-variable-URL = URL
    .bare = URL
style-variable-ISBN = ISBN
    .bare = ISBN
style-variable-ISSN = ISSN
    .bare = ISSN
style-variable-PMID = PMID
    .bare = PMID
style-variable-genre = teoksen laji
    .bare = teoksen laji
style-variable-medium = väline
    .bare = väline
style-variable-note = huomautus
    .bare = huomautus
style-variable-annote = selitys
    .bare = selitys
style-variable-abstract = tiivistelmä
    .bare = tiivistelmä
style-variable-archive = arkisto
    .bare = arkisto
style-variable-archive_location = paikka arkistossa
    .bare = paikka arkistossa
style-variable-archive-place = arkiston paikkakunta
    .bare = arkiston paikkakunta
style-variable-authority = viranomainen
    .bare = viranomainen
style-variable-call-number = signum
    .bare = signum
style-variable-event = tapahtuma
    .bare = tapahtuma
style-variable-event-place = tapahtuman paikka
    .bare = tapahtuman paikka
style-variable-event-title = tapahtuman nimi
    .bare = tapahtuman nimi
style-variable-section = jakso
    .bare = jakso
style-variable-source = lähde
    .bare = lähde
style-variable-status = julkaisun tila
    .bare = julkaisun tila
style-variable-version = versio
    .bare = versio
style-variable-language = kieli
    .bare = kieli
style-variable-dimensions = mitat
    .bare = mitat
style-variable-scale = mittakaava
    .bare = mittakaava
style-variable-references = lähteet
    .bare = lähteet
style-variable-keyword = avainsanat
    .bare = avainsanat
style-variable-jurisdiction = lainkäyttöalue
    .bare = lainkäyttöalue
