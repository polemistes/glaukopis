# Det kjernen sier om å lage dokumenter og forhåndsvisninger, om
# referansestiler og om dokumentformater, på bokmål. Se locales/README.md.

## Å lage et dokument.

core-export-too-much = Mer enn det er plass til i en ramme: { $name }
core-export-too-much-unnamed = et element uten navn
core-export-picture-missing = Bildet «{ $name }» finnes ikke på denne datamaskinen, og er utelatt.
core-export-files-not-placed = { $count ->
    [one] Filen til et bilde kunne ikke legges der dokumentet lages, og bildet er utelatt fra det: { $error }
   *[other] Filene til { $count } bilder kunne ikke legges der dokumentet lages, og bildene er utelatt fra det: { $error }
}
core-export-cover-left-out = Bildet på omslaget kunne ikke legges der boken lages, og boken har ikke noe omslag: { $error }
core-export-astray = { $count ->
    [one] En kryssreferanse i teksten viser til noe som ikke brekkes om. Den er satt som [?].
   *[other] Kryssreferanser i teksten viser, på { $count } steder, til noe som ikke brekkes om. De er satt som [?].
}
core-export-latex-font = { $font } er ikke installert. Dokumentet er satt med Latin Modern, skriften LaTeX har selv.
core-export-lacking = { $count ->
    [one] Én tekst i dokumentet ble ikke sendt, og er ikke tatt vare på.
   *[other] { $count } tekster i dokumentet ble ikke sendt, og er ikke tatt vare på.
}
core-export-preview-document = dokumentet til forhåndsvisningen
core-export-reading-pdf = kunne ikke lese PDF-en som ble laget
core-export-reading-made = kunne ikke lese filen som ble laget

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-not-by-itself = Kildehenvisningene under { $name } kunne ikke settes for seg, der den står på en side med rammer: de settes med resten av dokumentet, og litteraturlisten viser ingenting.
core-export-made-kept-citations = Kildehenvisningene beholdes slik de er skrevet, og litteraturlisten til { $name } overlates til programmet som setter dem.
core-export-made-biblatex-within = BibLaTeX kan ikke begynne kildehenvisningene på nytt under { $name }, som har litteraturlister under seg: litteraturlisten viser det som er henvist til under den, nummerert slik hele dokumentet er.

## Mønsterdokumentet, som Word og OpenDocument henter stilene sine fra.

core-export-pattern-unreadable = mønsterdokumentet kunne ikke leses: { $error }
core-export-pattern-lacks = mønsterdokumentet har ingen { $name }
core-export-pattern-reading = kunne ikke lese mønsterdokumentet
core-export-pattern-writing = kunne ikke skrive mønsterdokumentet

## Formler, slik de vises der de skrives.

core-export-formula-incomplete = Formelen slutter før den er ferdig.
core-export-formula-unknown = { $command } er ukjent.
core-export-formula-unexpected = { $what } var ikke ventet der det står.
core-export-formula-unreadable = Formelen kunne ikke leses.
core-export-formula-too-long = Formelen er for lang.
core-export-formula-as-written = «{ $formula }» er satt slik den ble skrevet. { $problem }

## Referansestiler.

core-export-style-bad-id = «{ $id }» kan ikke være id-en til en stil
core-export-not-a-style = Dette er ikke en stil: { $error }.
core-export-not-a-style-begin = Dette er ikke en stil: den begynner ikke med <style>.
core-export-dependent-style = Denne stilen viser bare til en annen stil, som den tar formen sin fra. Hent den heller ved navnet.
core-export-style-unreadable = Stilen kunne ikke leses inn igjen.
core-export-style-held-unread = Referansestilen som er lagret i dokumentet, kunne ikke leses, og Harvard brukes i stedet. { $error }
core-export-style-needs-name = En stil må ha et navn.
core-export-style-own-only = Bare dine egne stiler kan slettes.
core-export-the-reference-style = referansestilen «{ $id }»
core-export-any-reference-style = noen referansestil
core-export-a-reference-cited = en referanse som er sitert
core-export-the-style = stilen «{ $id }»

## Dokumentformater.

core-export-not-a-length = «{ $length }» er ikke en lengde

## Maler.

core-export-template-bad-id = «{ $id }» kan ikke være id-en til en dokumenttype
core-export-template-needs-name = En dokumenttype må ha et navn.
core-export-template-own-only = Bare dine egne dokumenttyper kan slettes.
core-export-template-bad-look = Utseendet til dokumenttypen «{ $id }» kan ikke leses: { $message }
core-export-the-template = dokumenttypen «{ $id }»
core-export-output-not-yet = Utdataen «{ $id }» i dokumenttypen kan ikke lages ennå: bare dokumentet kan.
core-export-output-unknown = Dokumenttypen har ingen utdata «{ $id }».

## Stage 5 of the settings in plain words: LaTeX's hyphenation.

core-export-latex-no-hyphenation = LaTeX har ingen orddelingsmønstre for { $language }: ordene deles som engelske til språkets pakke av TeX Live er installert (på Arch texlive-langeuropean for de fleste europeiske språk).

## The data folder, more than one window, favourites: the typesetting in a child of its own.

core-export-typeset-time = Typst brukte lengre tid på å sette dokumentet enn det kan, og ble stoppet.
core-export-typeset-memory = Typst brukte mer minne på å sette dokumentet enn det kan, og ble stoppet.
core-export-typeset-ended = Typst sluttet før dokumentet var satt: { $message }
