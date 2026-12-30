# Reference styles: their kinds, the search for more, and the style editor,
# with the words it tells the parts of a style by.

## The kinds of reference style, as the styles are grouped by them.

style-kind-note = Noten
style-kind-author-date = Auteur en jaar
style-kind-numeric = Nummers
style-kind-label = Labels
style-kind-author = Auteur
style-kind-other = Overig

## The search for reference styles of journals and publishers.

style-browser = Citeerstijlen
style-browser-subtitle = Meer dan tienduizend stijlen van tijdschriften en uitgevers, op naam
style-browser-placeholder = De naam van een tijdschrift, een uitgever of een stijl
style-browser-search = Stijlen zoeken
# Beside a style that has been fetched already.
style-browser-here = Toegevoegd
style-browser-fetch = Ophalen
style-browser-none-found = Geen stijl heeft deze woorden in haar naam.
style-browser-about = Stijlen worden opgehaald uit de verzameling van het Citation Style Language-project en bij je eigen stijlen bewaard. Die je hebt, kun je in de stijleditor aanpassen aan de wensen van een uitgever.
style-browser-import = Een bestand importeren…
style-browser-import-title = Een citeerstijl importeren
style-browser-fetch-failed = De stijl kon niet worden opgehaald.
style-browser-file-unread = Het bestand kon niet worden gelezen.

## A new style, and a style kept in a document.

style-new = Nieuwe stijl…
style-new-title = Nieuwe stijl
style-new-name = Naam
# What a new style is first made of: a shape (Author and date, Numbers, Notes) or a style there is.
style-new-from = Beginnen vanuit
style-new-create = Aanmaken
style-new-failed = De stijl kon niet worden gemaakt.
# A reference style kept in the document and not on this computer, in the list of styles.
style-held = { $name } (bewaard in het document)

## The style editor.

style-editor = Citeerstijl
style-name = Naam van de stijl
# The name a style of one's own is first given, made from that of the style it is made from.
style-name-changed = { $name }, gewijzigd
style-depth = Hoe diep te gaan
style-depth-options = Gangbare wijzigingen
style-depth-parts = Deel voor deel
style-depth-source = Bron
style-scope = Wat te wijzigen
style-scope-citations = Verwijzingen
style-scope-notes = Noten
style-scope-bibliography = Bibliografie
style-bundled = Stijlen die met Glaukopis meekomen, blijven zoals ze zijn. Je wijzigingen worden opgeslagen als een eigen stijl.
style-delete = Deze stijl wissen
style-save-own = Opslaan als eigen stijl
style-saved = ‘{ $name }’ is opgeslagen bij je eigen stijlen
style-read-failed = De stijl kon niet worden gelezen.
style-save-failed = De stijl kon niet worden opgeslagen.
style-delete-failed = De stijl kon niet worden gewist.
style-delete-title = De stijl ‘{ $name }’ wissen?
style-delete-message = Documenten die haar gebruiken, gebruiken dan een andere stijl.
style-delete-confirm = Stijl wissen

## Common changes: names.

style-names = Namen
# A sentence with two fields in it, where numbers are written: the least number of
# authors for which "et al." is used, and how many are named before it.
style-et-al = Bij { $min } auteurs of meer, geef de eerste { $first } en ‘et al.’
style-et-al-min = Aantal auteurs vanaf welk et al. wordt gebruikt
style-et-al-first = Aantal auteurs dat vóór et al. wordt genoemd
style-et-al-empty = Leeg gelaten worden ze alle genoemd
# As the one before, for a work that has been cited before.
style-et-al-again = Bij een volgende verwijzing, met { $min } of meer geef de eerste { $first }
style-et-al-again-min = Aantal auteurs vanaf welk et al. in latere verwijzingen wordt gebruikt
style-et-al-again-first = Aantal auteurs dat in latere verwijzingen wordt genoemd
style-et-al-again-empty = Leeg gelaten zoals de eerste keer
style-before-last-name = Voor de laatste naam
# The word the style prints there, in the language of the document.
style-and-word = en
style-and-nothing = Niets
style-as-the-style-has-it = Zoals de stijl het heeft
style-comma-before-last = Een komma ervoor
style-comma-contextual = Bij drie namen of meer: A, B, en C
style-comma-always = Altijd: A, en B
style-comma-never = Nooit: A, B en C
style-comma-after-inverted = Na een omgekeerde naam
style-given-names = Voornamen
style-given-full = Voluit: John Miles
style-given-spaced = Initialen: J. M.
style-given-close = Initialen, aaneen: J.M.
style-given-bare = Initialen zonder punten: JM
style-given-bare-spaced = Initialen zonder punten: J M
style-family-first = Achternaam eerst
style-family-first-none = Bij niemand: John Foley
style-family-first-first = Bij de eerste auteur: Foley, John, en Robert Fowler
style-family-first-all = Bij allen: Foley, John, en Fowler, Robert
style-sort-separator = Tussen achternaam en voornaam
style-sort-separator-hint = Wanneer de achternaam vooropstaat

## Common changes: the citation, or the note, and the entries of the bibliography.

style-the-citation = De verwijzing
style-the-note = De noot
style-begins-with = Begint met
style-ends-with = Eindigt met
style-between-works = Tussen samen geciteerde werken
style-collapse = Werken van één auteur samen geciteerd
style-collapse-none = Elk voluit
style-collapse-year = De naam eenmaal: Nagy 1979, 1996
style-collapse-year-suffix = En het jaar eenmaal: Nagy 1979a, b
style-collapse-year-suffix-ranged = Met reeksen: Nagy 1979a–c
style-collapse-citation-number = Nummers als reeksen: [1–3]
style-disambiguate = Wanneer twee werken gelijk zouden worden geciteerd
style-disambiguate-year-suffix = Een letter aan het jaar toevoegen
style-disambiguate-names = Meer auteurs noemen
style-disambiguate-given-names = Voornamen of initialen toevoegen
style-near-note = Een noot geldt als nabij binnen
style-near-note-hint = Noten; voor stijlen die inkorten wat kort tevoren is geciteerd
style-entries = De items
style-entry-ends-with = Elk eindigt met
style-author-repeated = Bij een herhaalde auteur
style-author-repeated-hint = In plaats van de naam, in de items na het eerste
style-hanging-indent = Hangende inspringing
style-hanging-indent-hint = Het documenttype bepaalt hoe diep
style-second-field = Positie van de nummers
style-second-field-line = In de regel
style-second-field-column = In een eigen kolom
style-second-field-margin = In de marge
style-second-field-hint = Voor stijlen die hun items nummeren

## Common changes: throughout the style.

style-throughout = Overal
style-page-ranges = Paginabereiken
style-page-ranges-as-entered = Zoals ingevoerd
style-page-ranges-expanded = Voluit: 321–328
style-page-ranges-minimal = Kortst: 321–8
style-page-ranges-minimal-two = Ten minste twee cijfers: 321–28
style-page-ranges-chicago = Zoals de Chicago Manual het heeft
style-particles = ‘van’, ‘de’, ‘von’ voor een achternaam
style-particles-never = Blijven erbij, en sorteren onder v, d
style-particles-sort-only = Blijven erbij, maar sorteren niet mee
style-particles-display-and-sort = Komen na de voornaam: Gogh, Vincent van
style-hyphen = Een koppelteken tussen initialen
style-hyphen-hint = J.-P. Sartre, niet J.P. Sartre

## Part by part.

# The scope is citation or bibliography.
style-parts-of = { $scope ->
    [citation] Delen van de verwijzing
   *[bibliography] Delen van de bibliografie
}
style-parts-none = { $scope ->
    [citation] Deze stijl heeft geen verwijzing.
   *[bibliography] Deze stijl heeft geen bibliografie.
}
style-parts-hint = Kies links een deel om te wijzigen hoe het wordt afgedrukt: wat ervoor en erna staat, zijn letter, zijn hoofdletters. Delen worden geopend om te tonen waaruit ze bestaan.
style-part-unfold = Openen
style-part-fold = Sluiten
style-part-up = Omhoog
style-part-down = Omlaag
style-part-add-after = Erna toevoegen
style-part-take-away = Weghalen
style-part-add-within = Erin toevoegen
# A part of a macro: a part of the style that is used in several places.
style-part-shared = Dit hoort bij ‘{ $macro }’, dat op { $count } plaatsen wordt gebruikt. Een wijziging hier is op al die plaatsen te zien.
style-add-words = Eigen woorden
style-add-words-hint = Zoals ‘in’, ‘geraadpleegd’, of leestekens
# Over the fields of a reference that a part can print.
style-add-from-reference = Uit de referentie
style-part-words = De woorden
style-part-before = Ervoor
style-part-before-hint = Alleen afgedrukt wanneer het deel zelf wordt afgedrukt
style-part-after = Erna
style-part-between = Tussen zijn delen
style-slant = Stand
style-slant-upright = Rechtop
style-slant-italic = Cursief
style-weight = Gewicht
style-weight-regular = Normaal
style-weight-bold = Vet
style-letters = Letters
style-letters-as-written = Zoals geschreven
style-letters-small-caps = Klein kapitaal
style-case = Hoofdletters
style-case-as-entered = Zoals ingevoerd
style-case-title = Titelhoofdletters
style-case-sentence = Zinshoofdletters
style-case-capitalize-first = Eerste letter een hoofdletter
style-case-capitalize-all = Elk Woord Een Hoofdletter
style-case-uppercase = KAPITALEN
style-case-lowercase = kleine letters
style-height = Hoogte
style-height-baseline = Op de regel
style-height-raised = Verhoogd
style-height-lowered = Verlaagd
style-quotes = Tussen aanhalingstekens
style-strip-periods = Zonder punten
style-strip-periods-hint = Voor afkortingen: ‘red’ voor ‘red.’
style-text-form = Vorm
style-text-form-long = Voluit
style-text-form-short = Kort, waar de referentie er een heeft
style-term-form = Vorm van het woord
style-term-form-long = Voluit: redacteur, pagina
style-term-form-short = Kort: red., p.
style-term-form-verb = Als werkwoord: geredigeerd door
style-term-form-verb-short = Als werkwoord, kort: red. door
style-term-form-symbol = Als teken: §
style-date-parts = Datum
style-date-parts-year = Alleen als jaar
style-date-parts-year-month = Als jaar en maand
style-date-parts-full = Voluit

## The source of the style, and the sample it is tried on.

style-source = Bron van de stijl
style-source-try = Uitproberen
style-source-unread = De bron kon niet worden gelezen.
style-sample-unusable = De stijl kan zo niet worden gebruikt
style-sample-failed = De stijl kon niet worden uitgeprobeerd.
style-sample-in-text = In de tekst
style-sample-in-notes = In de noten
style-sample-in-bibliography = In de bibliografie
style-sample-cited = Een geciteerd werk
style-sample-same-page = Hetzelfde, op een pagina
style-sample-another = Een ander, met een woord ervoor
style-sample-first-again = Het eerste opnieuw, bij een hoofdstuk
style-sample-together = Twee werken samen
style-sample-in-sentence = Met de auteur in de zin
style-sample-examples = Getoond op voorbeelden: je hebt nog geen referenties.
style-sample-library = Getoond op werken uit je referenties.

## The source of a style, where it cannot be read as one.

style-source-not-xml = De bron is geen welgevormde XML.
style-source-not-style = Dit is geen stijl: het begint niet met <style>.
style-source-dependent = De stijl heeft geen <citation>: ze noemt alleen een andere stijl, en kan niet worden gewijzigd.

## The parts of a style, as the style editor tells them in words.

style-part-layout = Het geheel
style-part-text = Tekst
# A part that prints a word of the style's language: the term is its name in CSL.
style-part-term = Het woord voor ‘{ $term }’
# A part that prints words written into the style.
style-part-value = De woorden ‘{ $value }’
style-part-name = Hoe de namen worden geschreven
# The name is family or given, as CSL has them.
style-part-name-part = { $name ->
    [family] De achternaam
    [given] De voornaam
   *[other] De naam ‘{ $name }’
}
style-part-et-al = ‘et al.’
# The variables are one or more of those below: "the pages".
style-part-label = Het woord voor { $variables } (‘p.’, ‘red.’)
style-part-role = Het woord voor de rol (‘red.’, ‘vert.’)
style-part-substitute = Vervanging
# The name is day, month or year, as CSL has them, or part.
style-part-date-part = { $name ->
    [day] De dag
    [month] De maand
    [year] Het jaar
   *[other] De { $name }
}
style-part-group = Samen
style-part-choose = Een van deze
# The condition is made of those below.
style-part-if = Als { $condition }
style-part-else-if = Of anders, als { $condition }
style-part-else = Anders
# A name the style has, of a part of it (a macro) or of a variable it does not know.
style-quoted = ‘{ $text }’

## Words that join others: "the author, or else the editor", "a book or a chapter".
## The first may be a list of several, joined by commas.

style-or = { $first } of { $last }
style-and = { $first } en { $last }
style-or-else = { $first }, of anders { $last }

## When a part of a style is printed: "If the work is a book".

style-if-type = het werk { $types } is
style-if-has = het { $variables } heeft
style-if-lacks = het geen { $variables } heeft
style-if-numeric = { $variables } een getal is
style-if-uncertain = { $variables } onzeker is
# The places are pages, chapters, verses and the like; see style-locator.
style-if-locator = de geciteerde plaats { $locators } is
style-if-disambiguate = het anders voor een ander zou worden aangezien
style-if-always = altijd
style-if-none-holds = niets hiervan geldt: { $conditions }
# A kind of place that a citation points to, as CSL names it: page, chapter, verse,
# sub-verbo, and so on. English leaves the names as they are.
style-locator = een { $name }

## When a citation is printed, by where it stands among the others.

style-position-first = het voor het eerst wordt geciteerd
style-position-subsequent = het eerder is geciteerd
style-position-ibid = het hetzelfde is als de verwijzing ervoor
style-position-ibid-with-locator = het hetzelfde is als de verwijzing ervoor, op een andere plaats
style-position-near-note = het in een noot vlakbij is geciteerd

## How a part is set: "italic, in quotation marks, before “, ”".

style-form-italic = cursief
style-form-bold = vet
style-form-small-caps = klein kapitaal
style-form-underlined = onderstreept
style-form-quoted = tussen aanhalingstekens
# How the letters are set, as CSL names it; the words are that name with spaces for its dashes.
style-form-case = { $case ->
    [lowercase] kleine letters
    [uppercase] kapitalen
    [capitalize-first] eerste letter een hoofdletter
    [capitalize-all] elk woord een hoofdletter
    [sentence] zinshoofdletters
    [title] titelhoofdletters
   *[other] { $words }
}
style-form-raised = verhoogd
style-form-lowered = verlaagd
# The part comes after these words.
style-form-after = na ‘{ $text }’
# The part comes before these words.
style-form-before = voor ‘{ $text }’
style-form-between = met ‘{ $text }’ ertussen

## The kinds of work a reference is of, as CSL names them.

style-type-book = een boek
style-type-chapter = een hoofdstuk
style-type-article-journal = een artikel in een tijdschrift
style-type-article-magazine = een artikel in een magazine
style-type-article-newspaper = een artikel in een krant
style-type-article = een artikel
style-type-thesis = een proefschrift
style-type-report = een rapport
style-type-webpage = een webpagina
style-type-paper-conference = een congresbijdrage
style-type-entry-encyclopedia = een lemma in een encyclopedie
style-type-entry-dictionary = een lemma in een woordenboek
style-type-entry = een lemma
style-type-review = een recensie
style-type-review-book = een boekrecensie
style-type-manuscript = een handschrift
style-type-personal_communication = een brief of andere mededeling
style-type-legal_case = een rechterlijke uitspraak
style-type-legislation = wetgeving
style-type-bill = een wetsvoorstel
style-type-patent = een octrooi
style-type-dataset = een dataset
style-type-software = software
style-type-motion_picture = een film
style-type-broadcast = een uitzending
style-type-song = een opname
style-type-speech = een lezing
style-type-interview = een interview
style-type-graphic = een afbeelding
style-type-map = een kaart
style-type-pamphlet = een pamflet
style-type-post-weblog = een blogbericht
style-type-post = een bericht
style-type-classic = een klassiek werk
style-type-collection = een verzameling
style-type-document = een document
style-type-standard = een norm
style-type-treaty = een verdrag
style-type-periodical = een tijdschrift
style-type-musical_score = een partituur
style-type-figure = een figuur
style-type-event = een evenement
style-type-performance = een uitvoering
style-type-regulation = een verordening
style-type-hearing = een hoorzitting

## What a reference has, as CSL names it: with its article, and without it
## (.bare) as a field of a reference is named.

style-variable-title = de titel
    .bare = titel
style-variable-title-short = de korte titel
    .bare = korte titel
style-variable-container-title = de titel van het tijdschrift of boek
    .bare = titel van het tijdschrift of boek
style-variable-container-title-short = de korte titel van het tijdschrift
    .bare = korte titel van het tijdschrift
style-variable-collection-title = de reeks
    .bare = reeks
style-variable-collection-number = het nummer in de reeks
    .bare = nummer in de reeks
style-variable-original-title = de oorspronkelijke titel
    .bare = oorspronkelijke titel
style-variable-reviewed-title = de titel van het besproken werk
    .bare = titel van het besproken werk
style-variable-author = de auteur
    .bare = auteur
style-variable-editor = de redacteur
    .bare = redacteur
style-variable-translator = de vertaler
    .bare = vertaler
style-variable-container-author = de auteur van het boek
    .bare = auteur van het boek
style-variable-collection-editor = de redacteur van de reeks
    .bare = redacteur van de reeks
style-variable-editorial-director = de hoofdredacteur
    .bare = hoofdredacteur
style-variable-original-author = de oorspronkelijke auteur
    .bare = oorspronkelijke auteur
style-variable-reviewed-author = de auteur van het besproken werk
    .bare = auteur van het besproken werk
style-variable-interviewer = de interviewer
    .bare = interviewer
style-variable-recipient = de ontvanger
    .bare = ontvanger
style-variable-director = de regisseur
    .bare = regisseur
style-variable-composer = de componist
    .bare = componist
style-variable-illustrator = de illustrator
    .bare = illustrator
style-variable-issued = de datum
    .bare = datum
style-variable-accessed = de datum van raadpleging
    .bare = datum van raadpleging
style-variable-original-date = de oorspronkelijke datum
    .bare = oorspronkelijke datum
style-variable-event-date = de datum van het evenement
    .bare = datum van het evenement
style-variable-submitted = de datum van indiening
    .bare = datum van indiening
style-variable-volume = het deel
    .bare = deel
style-variable-number-of-volumes = het aantal delen
    .bare = aantal delen
style-variable-issue = de aflevering
    .bare = aflevering
style-variable-edition = de druk
    .bare = druk
style-variable-page = de pagina's
    .bare = pagina's
style-variable-page-first = de eerste pagina
    .bare = eerste pagina
style-variable-number-of-pages = het aantal pagina's
    .bare = aantal pagina's
style-variable-number = het nummer
    .bare = nummer
style-variable-chapter = het hoofdstuk
    .bare = hoofdstuk
style-variable-chapter-number = het nummer van het hoofdstuk
    .bare = nummer van het hoofdstuk
style-variable-publisher = de uitgever
    .bare = uitgever
style-variable-publisher-place = de plaats van uitgave
    .bare = plaats van uitgave
style-variable-original-publisher = de oorspronkelijke uitgever
    .bare = oorspronkelijke uitgever
style-variable-original-publisher-place = de oorspronkelijke plaats van uitgave
    .bare = oorspronkelijke plaats van uitgave
style-variable-locator = de geciteerde plaats
    .bare = geciteerde plaats
style-variable-citation-number = het nummer van de verwijzing
    .bare = nummer van de verwijzing
style-variable-citation-label = het label van de verwijzing
    .bare = label van de verwijzing
style-variable-year-suffix = de letter na het jaar
    .bare = letter na het jaar
style-variable-first-reference-note-number = het nummer van de noot waarin het voor het eerst is geciteerd
    .bare = nummer van de noot waarin het voor het eerst is geciteerd
style-variable-DOI = de DOI
    .bare = DOI
style-variable-URL = de URL
    .bare = URL
style-variable-ISBN = het ISBN
    .bare = ISBN
style-variable-ISSN = het ISSN
    .bare = ISSN
style-variable-PMID = de PMID
    .bare = PMID
style-variable-genre = de soort werk
    .bare = soort werk
style-variable-medium = het medium
    .bare = medium
style-variable-note = de aantekening
    .bare = aantekening
style-variable-annote = de annotatie
    .bare = annotatie
style-variable-abstract = de samenvatting
    .bare = samenvatting
style-variable-archive = het archief
    .bare = archief
style-variable-archive_location = de plaats in het archief
    .bare = plaats in het archief
style-variable-archive-place = de plaats van het archief
    .bare = plaats van het archief
style-variable-authority = de instantie
    .bare = instantie
style-variable-call-number = de signatuur
    .bare = signatuur
style-variable-event = het evenement
    .bare = evenement
style-variable-event-place = de plaats van het evenement
    .bare = plaats van het evenement
style-variable-event-title = de titel van het evenement
    .bare = titel van het evenement
style-variable-section = de paragraaf
    .bare = paragraaf
style-variable-source = de bron
    .bare = bron
style-variable-status = de stand van publicatie
    .bare = stand van publicatie
style-variable-version = de versie
    .bare = versie
style-variable-language = de taal
    .bare = taal
style-variable-dimensions = de afmetingen
    .bare = afmetingen
style-variable-scale = de schaal
    .bare = schaal
style-variable-references = de referenties
    .bare = referenties
style-variable-keyword = de trefwoorden
    .bare = trefwoorden
style-variable-jurisdiction = het rechtsgebied
    .bare = rechtsgebied
