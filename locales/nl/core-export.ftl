# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = De afbeelding ‘{ $name }’ staat niet op deze computer, en is weggelaten.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Het bestand van een afbeelding kon niet worden gezet waar het document wordt gemaakt, en de afbeelding is eruit weggelaten: { $error }
   *[other] De bestanden van { $count } afbeeldingen konden niet worden gezet waar het document wordt gemaakt, en de afbeeldingen zijn eruit weggelaten: { $error }
}
core-export-cover-left-out = De afbeelding van het omslag kon niet worden gezet waar het boek wordt gemaakt, en het boek heeft geen omslag: { $error }
core-export-pages-uncounted = Sommige pagina's worden niet meegeteld. Dit type bestand telt elke pagina, dus de nummers erna zijn hoger dan op de pagina's.
core-export-astray = { $count ->
    [one] Een kruisverwijzing in de tekst verwijst naar iets dat niet wordt opgemaakt, of naar het nummer van iets dat er geen heeft. Ze is gezet als [?].
   *[other] { $count } kruisverwijzingen in de tekst verwijzen naar wat niet wordt opgemaakt, of naar het nummer van wat er geen heeft. Ze zijn gezet als [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Eén nummer van { $name } is weggelaten.
   *[other] { $count } nummers van { $name } zijn weggelaten.
}
core-export-left-annotations = { $count ->
    [one] Eén kanttekening is weggelaten.
   *[other] { $count } kanttekeningen zijn weggelaten.
}
core-export-left-boxes = { $count ->
    [one] Wat één kader op de pagina's toont, is weggelaten.
   *[other] Wat { $count } kaders op de pagina's tonen, is weggelaten.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = De nummers van { $name } zijn weggelaten.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passages
core-export-numbers-paragraphs = Alinea's
core-export-numbers-lines = Regels
core-export-numbers-page-lines = Regels op de pagina
core-export-numbers-places = Plaatsen in de tekst
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count } teksten van het document zijn niet verstuurd en zijn niet bewaard.
core-export-reading-made = het lezen van het gemaakte bestand

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = De verwijzingen zijn behouden zoals ze zijn geschreven, en de bibliografie van { $name } wordt overgelaten aan het programma dat ze zet.
core-export-made-biblatex-within = BibLaTeX kan de verwijzingen niet opnieuw beginnen onder { $name }, dat bibliografieën onder zich heeft: de bibliografie ervan vermeldt wat eronder wordt geciteerd, genummerd zoals het hele document.
# What stands for that name, where the element has none.
core-export-element-unnamed = een element zonder naam

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = het modeldocument kon niet worden gelezen: { $error }
core-export-pattern-lacks = het modeldocument heeft geen { $name }
core-export-pattern-reading = het lezen van het modeldocument
core-export-pattern-writing = het schrijven van het modeldocument

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = De formule eindigt voordat ze af is.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } is niet bekend.
core-export-formula-unexpected = { $what } werd niet verwacht waar het staat.
core-export-formula-unreadable = De formule kon niet worden gelezen.
core-export-formula-too-long = De formule is te lang.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = ‘{ $formula }’ is gezet zoals ze is geschreven. { $problem }

## Reference styles.

core-export-style-bad-id = ‘{ $id }’ kan niet het id van een stijl zijn
core-export-not-a-style = Dit is geen stijl: { $error }.
core-export-not-a-style-begin = Dit is geen stijl: het begint niet met <style>.
core-export-dependent-style = Deze stijl noemt alleen een andere stijl, waarvan hij de vorm overneemt. Haal in plaats daarvan die stijl op, bij zijn naam.
core-export-style-unreadable = De stijl kon niet worden teruggelezen.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = De citeerstijl die in het document wordt bewaard, kon niet worden gelezen, en in plaats daarvan wordt Harvard gebruikt. { $error }
core-export-style-needs-name = Een stijl heeft een naam nodig.
core-export-style-own-only = Alleen je eigen stijlen kunnen worden gewist.
# Shown after "not found: ".
core-export-the-reference-style = de citeerstijl ‘{ $id }’
core-export-any-reference-style = enige citeerstijl
core-export-a-reference-cited = een referentie die wordt geciteerd
core-export-the-style = de stijl ‘{ $id }’

## Templates.

core-export-template-bad-id = ‘{ $id }’ kan niet het id van een documenttype zijn
core-export-the-template = het documenttype ‘{ $id }’
core-export-output-not-yet = Het bestand ‘{ $id }’ van het documenttype kan nog niet worden gemaakt: alleen het document kan dat al.
core-export-output-unknown = Het documenttype heeft geen bestand ‘{ $id }’.
