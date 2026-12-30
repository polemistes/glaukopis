# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Billedet »{ $name }« findes ikke på denne computer og er udeladt.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Filen til et billede kunne ikke lægges der, hvor dokumentet laves, og billedet er udeladt af det: { $error }
   *[other] Filerne til { $count } billeder kunne ikke lægges der, hvor dokumentet laves, og billederne er udeladt af det: { $error }
}
core-export-cover-left-out = Omslagets billede kunne ikke lægges der, hvor bogen laves, og bogen har intet omslag: { $error }
core-export-pages-uncounted = Nogle sider tælles ikke med. Denne type fil tæller hver side, så numrene efter dem er højere end på siderne.
core-export-astray = { $count ->
    [one] En krydshenvisning i teksten henviser til noget, der ikke ombrydes, eller til nummeret på noget, der ikke har noget. Den er sat som [?].
   *[other] { $count } krydshenvisninger i teksten henviser til noget, der ikke ombrydes, eller til nummeret på noget, der ikke har noget. De er sat som [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Ét nummer i { $name } er udeladt.
   *[other] { $count } numre i { $name } er udeladt.
}
core-export-left-annotations = { $count ->
    [one] Én bemærkning er udeladt.
   *[other] { $count } bemærkninger er udeladt.
}
core-export-left-boxes = { $count ->
    [one] Det, én boks viser på siderne, er udeladt.
   *[other] Det, { $count } bokse viser på siderne, er udeladt.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Numrene i { $name } er udeladt.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passager
core-export-numbers-paragraphs = Afsnit
core-export-numbers-lines = Linjer
core-export-numbers-page-lines = Linjer på siden
core-export-numbers-places = Steder i teksten
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Én tekst i dokumentet blev ikke sendt og er ikke gemt.
   *[other] { $count } tekster i dokumentet blev ikke sendt og er ikke gemt.
}
core-export-reading-made = kunne ikke læse den fil, der blev lavet

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Kildehenvisningerne bevares, som de blev skrevet, og litteraturlisten for { $name } overlades til det program, der sætter dem.
core-export-made-biblatex-within = BibLaTeX kan ikke begynde kildehenvisningerne forfra under { $name }, som har litteraturlister under sig: dets litteraturliste viser det, der er citeret under det, nummereret som i hele dokumentet.
# What stands for that name, where the element has none.
core-export-element-unnamed = et element uden navn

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
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Den referencestil, der er gemt i dokumentet, kunne ikke læses, og Harvard bruges i stedet. { $error }
core-export-style-needs-name = En stil skal have et navn.
core-export-style-own-only = Kun dine egne stile kan slettes.
# Shown after "not found: ".
core-export-the-reference-style = referencestilen »{ $id }«
core-export-any-reference-style = nogen referencestil
core-export-a-reference-cited = en reference, der er citeret
core-export-the-style = stilen »{ $id }«

## Templates.

core-export-template-bad-id = »{ $id }« kan ikke være id for en dokumenttype
core-export-the-template = dokumenttypen »{ $id }«
core-export-output-not-yet = Dokumenttypens fil »{ $id }« kan ikke laves endnu: det kan kun dokumentet.
core-export-output-unknown = Dokumenttypen har ingen fil »{ $id }«.
