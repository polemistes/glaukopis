# What the core says of looking references up in the databases of others,
# in English. See locales/README.md.

## What was typed to be looked up.

core-lookup-not-a-doi = «{ $doi }» er ikke en DOI.
core-lookup-not-arxiv = «{ $id }» er ikke en identifikator i arXiv.
core-lookup-not-pubmed = «{ $id }» er ikke et nummer i PubMed.
core-lookup-isbn-length = «{ $isbn }» er ikke et ISBN: et ISBN har 10 eller 13 sifre, og dette har { $count }.
core-lookup-isbn-check = «{ $isbn }» er ikke et ISBN: det siste sifferet regnes ut fra de andre, og stemmer ikke med dem. Er et siffer skrevet feil?
core-lookup-not-isbn = «{ $isbn }» er ikke et ISBN.
core-lookup-address = En adresse kan slås opp når den inneholder en DOI, en identifikator i arXiv eller et nummer i PubMed. Denne gjør ikke det: søk etter tittelen i stedet.
core-lookup-nothing = Det er ingenting å søke etter.

## The services, and what they ask to have said of them.

core-lookup-sikt = Norske fagbibliotek (Sikt)
core-lookup-thanks-arxiv = Takk til arXiv for at vi kan bruke det åpne grensesnittet deres.
core-lookup-thanks-sikt = Inneholder poster fra bibliotekkatalogen til Sikt, tilgjengeliggjort under norsk lisens for offentlige data (NLOD).
# Crossref asked a second time, for the book a chapter is in.
core-lookup-crossref-for-book = Crossref, for boken

## A service that did not answer as it should.

# Several services that could not be reached, in what says so: “doi.org, Crossref and DataCite could not be reached.” $others is one or more, with commas between them.
core-lookup-and = { $others } og { $last }
core-lookup-unreadable = { $service } svarte med noe som ikke kunne leses
core-lookup-not-preprints = { $service } svarte med noe som ikke er en liste over forhåndstrykk
core-lookup-not-articles = { $service } svarte med noe som ikke er en liste over artikler
core-lookup-could-not-answer = { $service } kunne ikke svare på spørsmålet: { $said }
core-lookup-catalogue-could-not-answer = katalogen kunne ikke svare på spørsmålet: { $said }
core-lookup-no-reason = ingen grunn oppgitt
core-lookup-catalogue-unreadable = svaret kunne ikke leses
core-lookup-not-a-catalogue = svaret kom ikke fra en katalog
core-lookup-pubmed-book = { $service } har dette som en bok eller en del av en bok, og det kan ikke leses derfra ennå
core-lookup-wrong-form = { $host } gir ikke posten i den formen det ble bedt om
core-lookup-not-a-record = { $service }: svaret var ikke en post som kunne leses.

## What one who takes a record should know of it.

core-lookup-arxiv-published-doi = Dette forhåndstrykket er publisert senere. DOI-en som er ført inn, er den publiserte versjonens: slå opp { $doi } for å vise til den i stedet.
core-lookup-arxiv-published = Dette forhåndstrykket er publisert senere: { $journal }.
core-lookup-arxiv-year-only = Bare året er oppgitt her. Et oppslag på arXiv:{ $id } gir dagen forhåndstrykket ble sendt inn.
core-lookup-crossref-in-book = Et søk gir ikke redaktørene og ISBN-et til boken. Det gjør et oppslag på DOI-en.
core-lookup-book-unreadable = Det Crossref har om boken, kunne ikke leses: redaktørene kan mangle.
core-lookup-book-not-fetched = Det Crossref har om boken, kunne ikke hentes: redaktørene kan mangle.
core-lookup-chapter-author = Crossref oppgir ingen forfatter for kapittelet. Forfatteren av boken er ført inn som forfatter.
core-lookup-chapter-not-found = Kapittelet ble ikke funnet blant delene av boken i det Crossref har: sidene og forfatterne er ikke hentet derfra.
core-lookup-group-name = «{ $name }» var oppgitt som navnet på en person, «{ $family }, { $given }», og er tatt som navnet på en gruppe.
core-lookup-kind-none = Posten oppgir ingen publikasjonstype. Den er ført inn som «misc»: velg riktig type.
core-lookup-kind = Postens publikasjonstype er «{ $kind }». Den er ført inn som «misc»: velg riktig type.
core-lookup-publisher-capitals = Forlaget sto med store bokstaver, «{ $publisher }», og er skrevet «{ $mended }».
core-lookup-no-creators = Posten oppgir ingen forfatter eller redaktør.
core-lookup-title-capitals = Tittelen sto med store bokstaver og er satt med små: se etter at navn har stor forbokstav.
core-lookup-name-capitals = Navnet «{ $family }» sto med store bokstaver og er skrevet «{ $mended }».
core-lookup-pubmed-translated = PubMed oversetter tittelen til engelsk som «{ $title }».
core-lookup-pubmed-translation = Tittelen er PubMeds oversettelse til engelsk. Tittelen på artikkelens eget språk er ikke oppgitt.
core-lookup-parallel-title = Posten gir også tittelen på et annet språk, og den er ikke ført inn: «{ $title }».
core-lookup-original-script = Tittelen er ført inn slik katalogen skriver den med latinske bokstaver. Med sin egen skrift er den «{ $title }».
core-lookup-unplaced-name = Posten nevner { $name } uten å si i hvilken rolle. Navnet er ikke ført inn.
core-lookup-thesis = Boken er også en avhandling: { $said }.
core-lookup-ebook = En post for en e-bok: sted, forlag og år gjelder den elektroniske utgaven.
core-lookup-sound = Et lydopptak.
core-lookup-audio-book = En post for en lydbok.
core-lookup-not-text = Posten gjelder ikke en tekst. Den er ført inn så godt det lot seg gjøre: velg riktig type.
core-lookup-other-form = ISBN-et det ble spurt etter, hører til en annen form av boken. ISBN-et til det denne posten beskriver, er { $isbn }.
core-lookup-other-isbn = Posten har ikke ISBN-et det ble spurt etter. ISBN-et til det den beskriver, er { $isbn }.
# Where the record has no ISBN of its own: "The ISBN of what it describes is none."
core-lookup-isbn-none = ingen
core-lookup-another-edition = En annen utgave med samme ISBN ({ $which }).
# Which edition, in the brackets of the message above.
core-lookup-edition-year = { $edition }. utgave, { $year }
core-lookup-without-year = uten år
