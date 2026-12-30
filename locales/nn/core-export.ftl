# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Biletet «{ $name }» finst ikkje på denne datamaskina, og er utelate.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Fila til eit bilete kunne ikkje leggjast der dokumentet blir laga, og biletet er utelate frå det: { $error }
   *[other] Filene til { $count } bilete kunne ikkje leggjast der dokumentet blir laga, og bileta er utelatne frå det: { $error }
}
core-export-cover-left-out = Biletet på omslaget kunne ikkje leggjast der boka blir laga, og boka har ikkje noko omslag: { $error }
core-export-pages-uncounted = Nokre sider blir ikkje talde. Denne filtypen tel alle sider, så sidetala etter dei blir høgare enn på sidene.
core-export-astray = { $count ->
    [one] Ein kryssreferanse i teksten viser til noko som ikkje blir brote om, eller til nummeret på noko som er utan nummer. Den er sett som [?].
   *[other] Kryssreferansar i teksten viser, på { $count } stader, til noko som ikkje blir brote om, eller til nummeret på noko som er utan nummer. Dei er sette som [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Eitt nummer i «{ $name }» er utelate.
   *[other] { $count } nummer i «{ $name }» er utelatne.
}
core-export-left-annotations = { $count ->
    [one] Éin merknad er utelaten.
   *[other] { $count } merknader er utelatne.
}
core-export-left-boxes = { $count ->
    [one] Det éin boks viser på sidene, er utelate.
   *[other] Det { $count } boksar viser på sidene, er utelate.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Numra i «{ $name }» er utelatne.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Stykke
core-export-numbers-paragraphs = Avsnitt
core-export-numbers-lines = Linjer
core-export-numbers-page-lines = Linjer på sida
core-export-numbers-places = Stader i teksten
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Éin tekst i dokumentet vart ikkje send, og er ikkje teken vare på.
   *[other] { $count } tekstar i dokumentet vart ikkje sende, og er ikkje tekne vare på.
}
core-export-reading-made = kunne ikkje lese fila som vart laga

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Kjeldetilvisingane blir ståande slik dei er skrivne, og litteraturlista til { $name } er overlaten til programmet som set dei.
core-export-made-biblatex-within = BibLaTeX kan ikkje byrje kjeldetilvisingane på nytt under { $name }, som har litteraturlister under seg: litteraturlista viser det som er vist til under den, nummerert slik heile dokumentet er.
# What stands for that name, where the element has none.
core-export-element-unnamed = eit element utan namn

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = mønsterdokumentet kunne ikkje lesast: { $error }
core-export-pattern-lacks = mønsterdokumentet har ingen { $name }
core-export-pattern-reading = kunne ikkje lese mønsterdokumentet
core-export-pattern-writing = kunne ikkje skrive mønsterdokumentet

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Formelen sluttar før den er ferdig.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } er ukjend.
core-export-formula-unexpected = { $what } var ikkje venta der det står.
core-export-formula-unreadable = Formelen kunne ikkje lesast.
core-export-formula-too-long = Formelen er for lang.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = «{ $formula }» er sett slik den vart skriven. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» kan ikkje vere id-en til ein stil
core-export-not-a-style = Dette er ikkje ein stil: { $error }.
core-export-not-a-style-begin = Dette er ikkje ein stil: den byrjar ikkje med <style>.
core-export-dependent-style = Denne stilen viser berre til ein annan stil, som den tek forma si frå. Hent heller den andre ved namnet.
core-export-style-unreadable = Stilen kunne ikkje lesast inn att.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Referansestilen som er lagra i dokumentet, kunne ikkje lesast, og Harvard blir brukt i staden. { $error }
core-export-style-needs-name = Ein stil må ha eit namn.
core-export-style-own-only = Berre dine eigne stilar kan slettast.
# Shown after "not found: ".
core-export-the-reference-style = referansestilen «{ $id }»
core-export-any-reference-style = nokon referansestil
core-export-a-reference-cited = ein referanse som er sitert
core-export-the-style = stilen «{ $id }»

## Templates.

core-export-template-bad-id = «{ $id }» kan ikkje vere id-en til ein dokumenttype
core-export-the-template = dokumenttypen «{ $id }»
core-export-output-not-yet = Dokumenttypen kan ikkje lage fila «{ $id }» enno: berre dokumentet.
core-export-output-unknown = Dokumenttypen har inga fil «{ $id }».
