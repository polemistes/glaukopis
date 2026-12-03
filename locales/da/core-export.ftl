# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

# A frame of an arrangement was given more than it has room for; the name is the element's.
core-export-too-much = Mere, end der er plads til i en ramme: { $name }
core-export-too-much-unnamed = et element uden navn
core-export-picture-missing = Billedet »{ $name }« findes ikke på denne computer og er udeladt af dokumentet.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Filen til et billede kunne ikke lægges der, hvor dokumentet laves, og billedet er udeladt af det: { $error }
   *[other] Filerne til { $count } billeder kunne ikke lægges der, hvor dokumentet laves, og billederne er udeladt af det: { $error }
}
core-export-cover-left-out = Omslagets billede kunne ikke lægges der, hvor bogen laves, og bogen har intet omslag: { $error }
core-export-astray = { $count ->
    [one] En krydshenvisning i teksten henviser til noget, der ikke er i dokumentet. Den er sat som [?].
   *[other] { $count } krydshenvisninger i teksten henviser til noget, der ikke er i dokumentet. De er sat som [?].
}
core-export-latex-font = { $font } er ikke installeret. Dokumentet er sat med Latin Modern, den skrift LaTeX selv har.
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Én tekst i dokumentet blev ikke sendt og er ikke gemt.
   *[other] { $count } tekster i dokumentet blev ikke sendt og er ikke gemt.
}
# Shown after "not found: ".
core-export-preview-document = forhåndsvisningens dokument
core-export-reading-pdf = kunne ikke læse den PDF, der blev lavet
core-export-reading-made = kunne ikke læse det dokument, der blev lavet

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = mønsterdokumentet kunne ikke læses: { $error }
core-export-pattern-lacks = mønsterdokumentet har ingen { $name }
core-export-pattern-reading = kunne ikke læse mønsterdokumentet
core-export-pattern-writing = kunne ikke skrive mønsterdokumentet

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Formlen slutter, før den er færdig.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } kendes ikke.
core-export-formula-unexpected = { $what } var ikke ventet, hvor det står.
core-export-formula-unreadable = Formlen kunne ikke læses.
core-export-formula-too-long = Formlen er for lang.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = »{ $formula }« er sat, som den blev skrevet. { $problem }

## Reference styles.

core-export-style-bad-id = »{ $id }« kan ikke være id for en stil
core-export-not-a-style = Dette er ikke en stil: { $error }.
core-export-not-a-style-begin = Dette er ikke en stil: den begynder ikke med <style>.
core-export-dependent-style = Denne stil nævner kun en anden stil, som den tager sin form fra. Hent den anden stil ved navn i stedet.
core-export-style-unreadable = Stilen kunne ikke læses tilbage.
core-export-style-needs-name = En stil skal have et navn.
core-export-style-own-only = Kun dine egne stile kan slettes.
# Shown after "not found: ".
core-export-the-reference-style = referencestilen »{ $id }«
core-export-any-reference-style = nogen referencestil
core-export-a-reference-cited = en reference, der er citeret
core-export-the-style = stilen »{ $id }«

## Document formats.

core-export-not-a-length = »{ $length }« er ikke en længde

## Templates.

core-export-template-bad-id = »{ $id }« kan ikke være id for en dokumenttype
core-export-template-needs-name = En dokumenttype skal have et navn.
core-export-template-own-only = Kun dine egne dokumenttyper kan slettes.
core-export-template-bad-look = Udseendet af dokumenttypen »{ $id }« kan ikke læses: { $message }
core-export-the-template = dokumenttypen »{ $id }«
core-export-output-not-yet = Dokumenttypens fil »{ $id }« kan ikke laves endnu: det kan kun dokumentet.
core-export-output-unknown = Dokumenttypen har ingen fil »{ $id }«.

## Stage 5 of the settings in plain words: LaTeX's hyphenation.

core-export-latex-no-hyphenation = LaTeX har ingen orddelingsmønstre for { $language }: ordene deles som engelske, indtil sprogets pakke i TeX Live er installeret (på Arch texlive-langeuropean for de fleste europæiske sprog).

## The data folder, more than one window, favourites: the typesetting in a child of its own.

core-export-typeset-time = Typst brugte længere tid på at sætte dokumentet, end det må, og blev standset.
core-export-typeset-memory = Typst brugte mere hukommelse på at sætte dokumentet, end det må, og blev standset.
core-export-typeset-ended = Typst sluttede, før dokumentet var sat: { $message }
