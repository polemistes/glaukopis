# Reference styles: their kinds, the search for more, and the style editor,
# with the words it tells the parts of a style by.

## The kinds of reference style, as the styles are grouped by them.

style-kind-note = Notar
style-kind-author-date = Forfattar og år
style-kind-numeric = Nummer
style-kind-label = Etikettar
style-kind-author = Forfattar
style-kind-other = Andre

## The search for reference styles of journals and publishers.

style-browser = Referansestilar
style-browser-subtitle = Over ti tusen stilar frå tidsskrift og forlag, etter namn
style-browser-placeholder = Namnet på eit tidsskrift, eit forlag eller ein stil
style-browser-search = Søk etter stilar
# Beside a style that has been fetched already.
style-browser-here = Lagd til
style-browser-fetch = Hent
style-browser-none-found = Ingen stil har desse orda i namnet.
style-browser-about = Stilane blir henta frå samlinga til Citation Style Language-prosjektet og lagra saman med dine eigne. Dei du har, kan endrast etter ønska til eit forlag når du redigerer stilen.
style-browser-import = Importer ei fil …
style-browser-import-title = Importer ein referansestil
style-browser-fetch-failed = Stilen kunne ikkje hentast.
style-browser-file-unread = Fila kunne ikkje lesast.

## A new style, and a style kept in a document.

style-new = Ny stil …
style-new-title = Ny stil
style-new-name = Namn
# What a new style is first made of: a shape (Author and date, Numbers, Notes) or a style there is.
style-new-from = Byrj frå
style-new-create = Opprett
style-new-failed = Stilen kunne ikkje lagast.
# A reference style kept in the document and not on this computer, in the list of styles.
style-held = { $name } (lagra i dokumentet)

## The style editor.

style-editor = Referansestil
style-name = Namnet på stilen
# The name a style of one's own is first given, made from that of the style it is made from.
style-name-changed = { $name }, endra
style-depth = Kor djupt
style-depth-options = Vanlege endringar
style-depth-parts = Del for del
style-depth-source = Kjelde
style-scope = Kva som skal endrast
style-scope-citations = Kjeldetilvisingar
style-scope-notes = Notar
style-scope-bibliography = Litteraturliste
style-bundled = Stilane som følgjer med Glaukopis, blir verande som dei er. Endringane dine blir lagra som ein eigen stil.
style-delete = Slett denne stilen
style-save-own = Lagre som min eigen
style-saved = «{ $name }» er lagra blant dine eigne stilar
style-read-failed = Stilen kunne ikkje lesast.
style-save-failed = Stilen kunne ikkje lagrast.
style-delete-failed = Stilen kunne ikkje slettast.
style-delete-title = Slette stilen «{ $name }»?
style-delete-message = Dokument som bruker den, vil bruke ein annan stil i staden.
style-delete-confirm = Slett stilen

## Common changes: names.

style-names = Namn
# A sentence with two fields in it, where numbers are written: the least number of
# authors for which "et al." is used, and how many are named before it.
style-et-al = Med { $min } forfattarar eller fleire, nemn dei { $first } første og «et al.»
style-et-al-min = Frå kor mange forfattarar et al. blir brukt
style-et-al-first = Kor mange forfattarar som blir nemnde før et al.
style-et-al-empty = Står feltet tomt, blir alle nemnde
# As the one before, for a work that has been cited before.
style-et-al-again = Ved seinare kjeldetilvisingar, med { $min } eller fleire, nemn dei { $first } første
style-et-al-again-min = Frå kor mange forfattarar et al. blir brukt i seinare kjeldetilvisingar
style-et-al-again-first = Kor mange forfattarar som blir nemnde i seinare kjeldetilvisingar
style-et-al-again-empty = Står feltet tomt, som første gong
style-before-last-name = Framfor det siste namnet
# The word the style prints there, in the language of the document.
style-and-word = og
style-and-nothing = Ingenting
style-as-the-style-has-it = Slik stilen har det
style-comma-before-last = Komma framfor det
style-comma-contextual = Med tre namn eller fleire: A, B, og C
style-comma-always = Alltid: A, og B
style-comma-never = Aldri: A, B og C
style-comma-after-inverted = Etter eit namn som er snudd
style-given-names = Førenamn
style-given-full = Fullt ut: John Miles
style-given-spaced = Initialar: J. M.
style-given-close = Initialar, tett: J.M.
style-given-bare = Initialar utan punktum: JM
style-given-bare-spaced = Initialar utan punktum: J M
style-family-first = Etternamnet først
style-family-first-none = For ingen: John Foley
style-family-first-first = For den første forfattaren: Foley, John, og Robert Fowler
style-family-first-all = For alle: Foley, John, og Fowler, Robert
style-sort-separator = Mellom etternamn og førenamn
style-sort-separator-hint = Når etternamnet står først

## Common changes: the citation, or the note, and the entries of the bibliography.

style-the-citation = Kjeldetilvisinga
style-the-note = Noten
style-begins-with = Byrjar med
style-ends-with = Sluttar med
style-between-works = Mellom verk det blir vist til saman
style-collapse = Fleire verk av same forfattar
style-collapse-none = Kvart fullt ut
style-collapse-year = Namnet éin gong: Nagy 1979, 1996
style-collapse-year-suffix = Og året éin gong: Nagy 1979a, b
style-collapse-year-suffix-ranged = Med intervall: Nagy 1979a–c
style-collapse-citation-number = Nummer som intervall: [1–3]
style-disambiguate = Når to verk ville blitt vist til likt
style-disambiguate-year-suffix = Legg til ein bokstav etter året
style-disambiguate-names = Nemn fleire forfattarar
style-disambiguate-given-names = Legg til førenamn eller initialar
style-near-note = Ein note blir rekna som nær innanfor
style-near-note-hint = Notar; for stilar som forkortar det som nyleg er vist til
style-entries = Oppføringane
style-entry-ends-with = Kvar sluttar med
style-author-repeated = For ein forfattar som blir gjenteken
style-author-repeated-hint = I staden for namnet, i oppføringane etter den første
style-hanging-indent = Hengande innrykk
style-hanging-indent-hint = Dokumenttypen avgjer kor djupt
style-second-field = Plassering av nummer
style-second-field-line = På linja
style-second-field-column = I ein eigen kolonne
style-second-field-margin = I margen
style-second-field-hint = For stilar som nummererer oppføringane

## Common changes: throughout the style.

style-throughout = I heile stilen
style-page-ranges = Sideintervall
style-page-ranges-as-entered = Slik dei er skrivne inn
style-page-ranges-expanded = Fullt ut: 321–328
style-page-ranges-minimal = Kortast mogleg: 321–8
style-page-ranges-minimal-two = Minst to siffer: 321–28
style-page-ranges-chicago = Slik Chicago Manual har det
style-particles = «van», «de», «von» framfor eit etternamn
style-particles-never = Blir ståande, og sortert under v, d
style-particles-sort-only = Blir ståande, men blir ikkje sortert etter
style-particles-display-and-sort = Blir flytta etter førenamnet: Gogh, Vincent van
style-hyphen = Bindestrek mellom initialar
style-hyphen-hint = J.-P. Sartre, ikkje J.P. Sartre

## Part by part.

# The scope is citation or bibliography.
style-parts-of = { $scope ->
    [citation] Delane av kjeldetilvisinga
   *[bibliography] Delane av litteraturlista
}
style-parts-none = { $scope ->
    [citation] Denne stilen har inga kjeldetilvising.
   *[bibliography] Denne stilen har inga litteraturliste.
}
style-parts-hint = Vel ein del til venstre for å endre korleis den blir skriven ut: det som står framfor og etter den, skrifta, dei store bokstavane. Delane kan opnast for å vise kva dei er sette saman av.
style-part-unfold = Brett ut
style-part-fold = Brett saman
style-part-up = Flytt opp
style-part-down = Flytt ned
style-part-add-after = Legg til etter
style-part-take-away = Ta bort
style-part-add-within = Legg til inni
# A part of a macro: a part of the style that is used in several places.
style-part-shared = Dette høyrer til «{ $macro }», som blir brukt { $count } stader. Ei endring her viser att alle stadene.
style-add-words = Eigne ord
style-add-words-hint = Som «i», «lesen» eller teiknsetjing
# Over the fields of a reference that a part can print.
style-add-from-reference = Frå referansen
style-part-words = Orda
style-part-before = Framfor
style-part-before-hint = Blir berre skrive ut når sjølve delen blir skriven ut
style-part-after = Etter
style-part-between = Mellom delane
style-slant = Helling
style-slant-upright = Rett
style-slant-italic = Kursiv
style-weight = Vekt
style-weight-regular = Normal
style-weight-bold = Feit
style-letters = Bokstavar
style-letters-as-written = Som skrive
style-letters-small-caps = Kapitélar
style-case = Store bokstavar
style-case-as-entered = Slik det er skrive inn
style-case-title = Engelsk tittelform
style-case-sentence = Setningsform
style-case-capitalize-first = Stor forbokstav
style-case-capitalize-all = Stor Forbokstav I Kvart Ord
style-case-uppercase = STORE BOKSTAVAR
style-case-lowercase = små bokstavar
style-height = Høgd
style-height-baseline = På linja
style-height-raised = Heva
style-height-lowered = Senka
style-quotes = I hermeteikn
style-strip-periods = Utan punktum
style-strip-periods-hint = For forkortingar: «red» for «red.»
style-text-form = Form
style-text-form-long = Fullt ut
style-text-form-short = Kort, der referansen har ei kortform
style-term-form = Forma på ordet
style-term-form-long = Fullt ut: redaktør, side
style-term-form-short = Kort: red., s.
style-term-form-verb = Som verb: redigert av
style-term-form-verb-short = Som verb, kort: red. av
style-term-form-symbol = Som teikn: §
style-date-parts = Dato
style-date-parts-year = Berre som år
style-date-parts-year-month = Som år og månad
style-date-parts-full = Fullt ut

## The source of the style, and the sample it is tried on.

style-source = Kjelda til stilen
style-source-try = Prøv
style-source-unread = Kjelda kunne ikkje lesast.
style-sample-unusable = Stilen kan ikkje brukast slik den er
style-sample-failed = Stilen kunne ikkje prøvast.
style-sample-in-text = I teksten
style-sample-in-notes = I notane
style-sample-in-bibliography = I litteraturlista
style-sample-cited = Eit verk det blir vist til
style-sample-same-page = Det same, med sidetal
style-sample-another = Eit anna, med ord framfor
style-sample-first-again = Det første igjen, med kapittel
style-sample-together = To verk saman
style-sample-in-sentence = Med forfattaren i setninga
style-sample-examples = Vist med døme: du har ingen referansar enno.
style-sample-library = Vist med verk blant referansane dine.

## The source of a style, where it cannot be read as one.

style-source-not-xml = Kjelda er ikkje velforma XML.
style-source-not-style = Dette er ikkje ein stil: den byrjar ikkje med <style>.
style-source-dependent = Stilen har ingen <citation>: den viser berre til ein annan stil, og kan ikkje endrast.

## The parts of a style, as the style editor tells them in words.

style-part-layout = Det heile
style-part-text = Tekst
# A part that prints a word of the style's language: the term is its name in CSL.
style-part-term = Ordet for «{ $term }»
# A part that prints words written into the style.
style-part-value = Orda «{ $value }»
style-part-name = Korleis namna blir skrivne
# The name is family or given, as CSL has them.
style-part-name-part = { $name ->
    [family] Etternamnet
    [given] Førenamnet
   *[other] Namnet
}
style-part-et-al = «et al.»
# The variables are one or more of those below: "the pages".
style-part-label = Ordet framfor { $variables } («s.», «red.»)
style-part-role = Ordet for rolla («red.», «oms.»)
style-part-substitute = Erstatning
# The name is day, month or year, as CSL has them, or part.
style-part-date-part = { $name ->
    [day] Dagen
    [month] Månaden
    [year] Året
   *[other] Delen
}
style-part-group = Saman
style-part-choose = Eitt av desse
# The condition is made of those below.
style-part-if = Om { $condition }
style-part-else-if = Elles, om { $condition }
style-part-else = Elles
# A name the style has, of a part of it (a macro) or of a variable it does not know.
style-quoted = «{ $text }»

## Words that join others: "the author, or else the editor", "a book or a chapter".
## The first may be a list of several, joined by commas.

style-or = { $first } eller { $last }
style-and = { $first } og { $last }
style-or-else = { $first }, elles { $last }

## When a part of a style is printed: "If the work is a book".

style-if-type = verket er { $types }
style-if-has = det har { $variables }
style-if-lacks = det manglar { $variables }
style-if-numeric = { $variables } er eit tal
style-if-uncertain = { $variables } er usikker
# The places are pages, chapters, verses and the like; see style-locator.
style-if-locator = det blir vist til { $locators }
style-if-disambiguate = den elles ville blitt forveksla med ei anna
style-if-always = alltid
style-if-none-holds = ikkje noko av dette gjeld: { $conditions }
# A kind of place that a citation points to, as CSL names it: page, chapter, verse,
# sub-verbo, and so on. English leaves the names as they are.
style-locator = { $name ->
    [act] ei akt
    [appendix] eit vedlegg
    [article-locator] ein artikkel
    [book] ei bok
    [canon] ein kanon
    [chapter] eit kapittel
    [column] ei spalte
    [elocation] ein elektronisk stad
    [equation] ei likning
    [figure] ein figur
    [folio] eit blad
    [issue] eit hefte
    [line] ei linje
    [note] ein note
    [opus] eit opus
    [page] ei side
    [paragraph] eit avsnitt
    [part] ein del
    [rule] ein regel
    [scene] ei scene
    [section] ein paragraf
    [sub-verbo] eit oppslagsord
    [supplement] eit tillegg
    [table] ein tabell
    [timestamp] eit tidspunkt
    [title-locator] ein tittel
    [verse] eit vers
    [volume] eit band
   *[other] { $name }
}

## When a citation is printed, by where it stands among the others.

style-position-first = verket blir vist til for første gong
style-position-subsequent = verket er vist til før
style-position-ibid = kjeldetilvisinga er den same som den førre
style-position-ibid-with-locator = kjeldetilvisinga er den same som den førre, men til ein annan stad
style-position-near-note = verket vart vist til i ein note like før

## How a part is set: "italic, in quotation marks, before “, ”".

style-form-italic = kursiv
style-form-bold = feit
style-form-small-caps = kapitélar
style-form-underlined = understreka
style-form-quoted = i hermeteikn
# How the letters are set, as CSL names it; the words are that name with spaces for its dashes.
style-form-case = { $case ->
    [lowercase] små bokstavar
    [uppercase] store bokstavar
    [capitalize-first] stor forbokstav
    [capitalize-all] stor forbokstav i kvart ord
    [sentence] setningsform
    [title] tittelform
   *[other] { $words }
}
style-form-raised = heva
style-form-lowered = senka
# The part comes after these words.
style-form-after = etter «{ $text }»
# The part comes before these words.
style-form-before = framfor «{ $text }»
style-form-between = med «{ $text }» mellom

## The kinds of work a reference is of, as CSL names them.

style-type-book = ei bok
style-type-chapter = eit kapittel
style-type-article-journal = ein artikkel i eit tidsskrift
style-type-article-magazine = ein artikkel i eit magasin
style-type-article-newspaper = ein avisartikkel
style-type-article = ein artikkel
style-type-thesis = ei avhandling
style-type-report = ein rapport
style-type-webpage = ei nettside
style-type-paper-conference = eit konferansebidrag
style-type-entry-encyclopedia = eit oppslag i eit leksikon
style-type-entry-dictionary = eit oppslag i ei ordbok
style-type-entry = eit oppslag
style-type-review = ei melding
style-type-review-book = ei bokmelding
style-type-manuscript = eit manuskript
style-type-personal_communication = eit brev eller annan personleg kommunikasjon
style-type-legal_case = ein dom
style-type-legislation = ei lov
style-type-bill = eit lovframlegg
style-type-patent = eit patent
style-type-dataset = eit datasett
style-type-software = programvare
style-type-motion_picture = ein film
style-type-broadcast = ei sending
style-type-song = eit opptak
style-type-speech = eit føredrag
style-type-interview = eit intervju
style-type-graphic = eit bilete
style-type-map = eit kart
style-type-pamphlet = ein brosjyre
style-type-post-weblog = eit blogginnlegg
style-type-post = eit innlegg
style-type-classic = eit klassisk verk
style-type-collection = ei samling
style-type-document = eit dokument
style-type-standard = ein standard
style-type-treaty = ein traktat
style-type-periodical = eit periodikum
style-type-musical_score = eit partitur
style-type-figure = ein figur
style-type-event = ei hending
style-type-performance = ei framsyning
style-type-regulation = ei forskrift
style-type-hearing = ei høyring

## What a reference has, as CSL names it: with its article, and without it
## (.bare) as a field of a reference is named.

style-variable-title = tittelen
    .bare = tittel
style-variable-title-short = den korte tittelen
    .bare = kort tittel
style-variable-container-title = tittelen på tidsskriftet eller boka
    .bare = tittel på tidsskrift eller bok
style-variable-container-title-short = den korte tittelen på tidsskriftet
    .bare = kort tittel på tidsskrift
style-variable-collection-title = serien
    .bare = serie
style-variable-collection-number = nummeret i serien
    .bare = nummer i serie
style-variable-original-title = originaltittelen
    .bare = originaltittel
style-variable-reviewed-title = tittelen på verket som blir meldt
    .bare = tittel på verk som blir meldt
style-variable-author = forfattaren
    .bare = forfattar
style-variable-editor = redaktøren
    .bare = redaktør
style-variable-translator = omsetjaren
    .bare = omsetjar
style-variable-container-author = forfattaren av boka
    .bare = forfattar av bok
style-variable-collection-editor = redaktøren av serien
    .bare = redaktør av serie
style-variable-editorial-director = den ansvarlege redaktøren
    .bare = ansvarleg redaktør
style-variable-original-author = den opphavlege forfattaren
    .bare = opphavleg forfattar
style-variable-reviewed-author = forfattaren av verket som blir meldt
    .bare = forfattar av verk som blir meldt
style-variable-interviewer = intervjuaren
    .bare = intervjuar
style-variable-recipient = mottakaren
    .bare = mottakar
style-variable-director = regissøren
    .bare = regissør
style-variable-composer = komponisten
    .bare = komponist
style-variable-illustrator = illustratøren
    .bare = illustratør
style-variable-issued = datoen
    .bare = dato
style-variable-accessed = lesedatoen
    .bare = lesedato
style-variable-original-date = den opphavlege datoen
    .bare = opphavleg dato
style-variable-event-date = datoen for hendinga
    .bare = dato for hending
style-variable-submitted = innleveringsdatoen
    .bare = innleveringsdato
style-variable-volume = bandet
    .bare = band
style-variable-number-of-volumes = talet på band
    .bare = tal på band
style-variable-issue = heftet
    .bare = hefte
style-variable-edition = utgåva
    .bare = utgåve
style-variable-page = sidene
    .bare = sider
style-variable-page-first = den første sida
    .bare = første side
style-variable-number-of-pages = talet på sider
    .bare = tal på sider
style-variable-number = nummeret
    .bare = nummer
style-variable-chapter = kapittelet
    .bare = kapittel
style-variable-chapter-number = kapittelnummeret
    .bare = kapittelnummer
style-variable-publisher = forlaget
    .bare = forlag
style-variable-publisher-place = utgjevingsstaden
    .bare = utgjevingsstad
style-variable-original-publisher = det opphavlege forlaget
    .bare = opphavleg forlag
style-variable-original-publisher-place = den opphavlege utgjevingsstaden
    .bare = opphavleg utgjevingsstad
style-variable-locator = staden det blir vist til
    .bare = stad det blir vist til
style-variable-citation-number = nummeret på kjeldetilvisinga
    .bare = nummer på kjeldetilvising
style-variable-citation-label = etiketten på kjeldetilvisinga
    .bare = etikett på kjeldetilvising
style-variable-year-suffix = bokstaven etter årstalet
    .bare = bokstav etter årstal
style-variable-first-reference-note-number = nummeret på noten der verket først vart vist til
    .bare = nummer på note der verket først vart vist til
style-variable-DOI = DOI-en
    .bare = DOI
style-variable-URL = URL-en
    .bare = URL
style-variable-ISBN = ISBN-et
    .bare = ISBN
style-variable-ISSN = ISSN-et
    .bare = ISSN
style-variable-PMID = PMID-en
    .bare = PMID
style-variable-genre = typen verk
    .bare = type verk
style-variable-medium = mediet
    .bare = medium
style-variable-note = merknaden
    .bare = merknad
style-variable-annote = kommentaren
    .bare = kommentar
style-variable-abstract = samandraget
    .bare = samandrag
style-variable-archive = arkivet
    .bare = arkiv
style-variable-archive_location = plasseringa i arkivet
    .bare = plassering i arkiv
style-variable-archive-place = arkivstaden
    .bare = arkivstad
style-variable-authority = styresmakta
    .bare = styresmakt
style-variable-call-number = hyllesignaturen
    .bare = hyllesignatur
style-variable-event = hendinga
    .bare = hending
style-variable-event-place = staden for hendinga
    .bare = stad for hending
style-variable-event-title = tittelen på hendinga
    .bare = tittel på hending
style-variable-section = seksjonen
    .bare = seksjon
style-variable-source = kjelda
    .bare = kjelde
style-variable-status = utgjevingsstatusen
    .bare = utgjevingsstatus
style-variable-version = versjonen
    .bare = versjon
style-variable-language = språket
    .bare = språk
style-variable-dimensions = måla
    .bare = mål
style-variable-scale = målestokken
    .bare = målestokk
style-variable-references = referansane
    .bare = referansar
style-variable-keyword = nøkkelorda
    .bare = nøkkelord
style-variable-jurisdiction = jurisdiksjonen
    .bare = jurisdiksjon
