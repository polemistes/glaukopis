# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Bildet «{ $name }» finnes ikke på denne datamaskinen, og er utelatt.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Filen til et bilde kunne ikke legges der dokumentet lages, og bildet er utelatt fra det: { $error }
   *[other] Filene til { $count } bilder kunne ikke legges der dokumentet lages, og bildene er utelatt fra det: { $error }
}
core-export-cover-left-out = Bildet på omslaget kunne ikke legges der boken lages, og boken har ikke noe omslag: { $error }
core-export-pages-uncounted = Noen sider telles ikke. Denne filtypen teller alle sider, så sidetallene etter dem blir høyere enn på sidene.
core-export-astray = { $count ->
    [one] En kryssreferanse i teksten viser til noe som ikke brekkes om, eller til nummeret på noe som ikke har noe. Den er satt som [?].
   *[other] Kryssreferanser i teksten viser, på { $count } steder, til noe som ikke brekkes om, eller til nummeret på noe som ikke har noe. De er satt som [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Ett nummer i «{ $name }» er utelatt.
   *[other] { $count } numre i «{ $name }» er utelatt.
}
core-export-left-annotations = { $count ->
    [one] Én merknad er utelatt.
   *[other] { $count } merknader er utelatt.
}
core-export-left-boxes = { $count ->
    [one] Det én boks viser på sidene, er utelatt.
   *[other] Det { $count } bokser viser på sidene, er utelatt.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Numrene i «{ $name }» er utelatt.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Stykker
core-export-numbers-paragraphs = Avsnitt
core-export-numbers-lines = Linjer
core-export-numbers-page-lines = Linjer på siden
core-export-numbers-places = Steder i teksten
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Én tekst i dokumentet ble ikke sendt, og er ikke tatt vare på.
   *[other] { $count } tekster i dokumentet ble ikke sendt, og er ikke tatt vare på.
}
core-export-reading-made = kunne ikke lese filen som ble laget

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Kildehenvisningene beholdes slik de er skrevet, og litteraturlisten til { $name } overlates til programmet som setter dem.
core-export-made-biblatex-within = BibLaTeX kan ikke begynne kildehenvisningene på nytt under { $name }, som har litteraturlister under seg: litteraturlisten viser det som er henvist til under den, nummerert slik hele dokumentet er.
# What stands for that name, where the element has none.
core-export-element-unnamed = et element uten navn

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = mønsterdokumentet kunne ikke leses: { $error }
core-export-pattern-lacks = mønsterdokumentet har ingen { $name }
core-export-pattern-reading = kunne ikke lese mønsterdokumentet
core-export-pattern-writing = kunne ikke skrive mønsterdokumentet

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Formelen slutter før den er ferdig.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } er ukjent.
core-export-formula-unexpected = { $what } var ikke ventet der det står.
core-export-formula-unreadable = Formelen kunne ikke leses.
core-export-formula-too-long = Formelen er for lang.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = «{ $formula }» er satt slik den ble skrevet. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» kan ikke være id-en til en stil
core-export-not-a-style = Dette er ikke en stil: { $error }.
core-export-not-a-style-begin = Dette er ikke en stil: den begynner ikke med <style>.
core-export-dependent-style = Denne stilen viser bare til en annen stil, som den tar formen sin fra. Hent den heller ved navnet.
core-export-style-unreadable = Stilen kunne ikke leses inn igjen.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Referansestilen som er lagret i dokumentet, kunne ikke leses, og Harvard brukes i stedet. { $error }
core-export-style-needs-name = En stil må ha et navn.
core-export-style-own-only = Bare dine egne stiler kan slettes.
# Shown after "not found: ".
core-export-the-reference-style = referansestilen «{ $id }»
core-export-any-reference-style = noen referansestil
core-export-a-reference-cited = en referanse som er sitert
core-export-the-style = stilen «{ $id }»

## Templates.

core-export-template-bad-id = «{ $id }» kan ikke være id-en til en dokumenttype
core-export-the-template = dokumenttypen «{ $id }»
core-export-output-not-yet = Utdataen «{ $id }» i dokumenttypen kan ikke lages ennå: bare dokumentet kan.
core-export-output-unknown = Dokumenttypen har ingen utdata «{ $id }».
