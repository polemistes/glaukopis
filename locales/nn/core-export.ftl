# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

# A frame of an arrangement was given more than it has room for; the name is the element's.
core-export-too-much = Meir enn det er plass til i ei ramme: { $name }
core-export-too-much-unnamed = eit element utan namn
core-export-picture-missing = Biletet «{ $name }» finst ikkje på denne datamaskina, og er utelate frå dokumentet.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Fila til eit bilete kunne ikkje leggjast der dokumentet blir laga, og biletet er utelate frå det: { $error }
   *[other] Filene til { $count } bilete kunne ikkje leggjast der dokumentet blir laga, og bileta er utelatne frå det: { $error }
}
core-export-cover-left-out = Biletet på omslaget kunne ikkje leggjast der boka blir laga, og boka har ikkje noko omslag: { $error }
core-export-astray = { $count ->
    [one] Ein kryssreferanse i teksten viser til noko som ikkje er i dokumentet. Han er sett som [?].
   *[other] Kryssreferansar i teksten viser, på { $count } stader, til noko som ikkje er i dokumentet. Dei er sette som [?].
}
core-export-latex-font = { $font } er ikkje installert. Dokumentet er sett med Latin Modern, skrifta LaTeX har sjølv.
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Éin tekst i dokumentet vart ikkje send, og er ikkje teken vare på.
   *[other] { $count } tekstar i dokumentet vart ikkje sende, og er ikkje tekne vare på.
}
# Shown after "not found: ".
core-export-preview-document = dokumentet til førehandsvisinga
core-export-reading-pdf = kunne ikkje lese PDF-en som vart laga
core-export-reading-made = kunne ikkje lese dokumentet som vart laga

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = mønsterdokumentet kunne ikkje lesast: { $error }
core-export-pattern-lacks = mønsterdokumentet har ingen { $name }
core-export-pattern-reading = kunne ikkje lese mønsterdokumentet
core-export-pattern-writing = kunne ikkje skrive mønsterdokumentet

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Formelen sluttar før han er ferdig.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } er ukjend.
core-export-formula-unexpected = { $what } var ikkje venta der det står.
core-export-formula-unreadable = Formelen kunne ikkje lesast.
core-export-formula-too-long = Formelen er for lang.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = «{ $formula }» er sett slik han vart skriven. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» kan ikkje vere id-en til ein stil
core-export-not-a-style = Dette er ikkje ein stil: { $error }.
core-export-not-a-style-begin = Dette er ikkje ein stil: han byrjar ikkje med <style>.
core-export-dependent-style = Denne stilen viser berre til ein annan stil, som han tek forma si frå. Hent heller den ved namnet.
core-export-style-unreadable = Stilen kunne ikkje lesast inn att.
core-export-style-needs-name = Ein stil må ha eit namn.
core-export-style-own-only = Berre dine eigne stilar kan slettast.
# Shown after "not found: ".
core-export-the-reference-style = referansestilen «{ $id }»
core-export-any-reference-style = nokon referansestil
core-export-a-reference-cited = ein referanse som er sitert
core-export-the-style = stilen «{ $id }»

## Document formats.

core-export-not-a-length = «{ $length }» er ikkje ei lengd

## Templates.

core-export-template-bad-id = «{ $id }» kan ikkje vere id-en til ein dokumenttype
core-export-template-needs-name = Ein dokumenttype må ha eit namn.
core-export-template-own-only = Berre dine eigne dokumenttypar kan slettast.
core-export-template-bad-look = Utsjånaden til dokumenttypen «{ $id }» kan ikkje lesast: { $message }
core-export-the-template = dokumenttypen «{ $id }»
core-export-output-not-yet = Dokumenttypen kan ikkje lage fila «{ $id }» enno: berre dokumentet.
core-export-output-unknown = Dokumenttypen har inga fil «{ $id }».

## Stage 5 of the settings in plain words: LaTeX's hyphenation.

core-export-latex-no-hyphenation = LaTeX har ingen orddelingsmønster for { $language }: orda blir delte som engelske ord til pakken av TeX Live for språket er installert (på Arch texlive-langeuropean for dei fleste europeiske språk).

## The data folder, more than one window, favourites: the typesetting in a child of its own.

core-export-typeset-time = Typst brukte lengre tid på å setje dokumentet enn det får, og vart stoppa.
core-export-typeset-memory = Typst brukte meir minne på å setje dokumentet enn det får, og vart stoppa.
core-export-typeset-ended = Typst slutta før dokumentet var sett: { $message }
