# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = L'immagine «{ $name }» non è su questo computer, e resta fuori.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Il file di un'immagine non si è potuto mettere dove si fa il documento, e l'immagine resta fuori: { $error }
    [many] I file di { $count } immagini non si sono potuti mettere dove si fa il documento, e le immagini restano fuori: { $error }
   *[other] I file di { $count } immagini non si sono potuti mettere dove si fa il documento, e le immagini restano fuori: { $error }
}
core-export-cover-left-out = L'immagine della copertina non si è potuta mettere dove si fa il libro, e il libro è senza copertina: { $error }
core-export-pages-uncounted = Alcune pagine non sono contate. Questo tipo di file conta ogni pagina, perciò i numeri dopo di esse sono più alti che sulle pagine.
core-export-astray = { $count ->
    [one] Un rimando nel testo si riferisce a qualcosa che non è impaginato, o al numero di qualcosa che non ne ha. È reso come [?].
    [many] { $count } rimandi nel testo si riferiscono a ciò che non è impaginato, o al numero di ciò che non ne ha. Sono resi come [?].
   *[other] { $count } rimandi nel testo si riferiscono a ciò che non è impaginato, o al numero di ciò che non ne ha. Sono resi come [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Un numero di «{ $name }» è lasciato fuori.
    [many] { $count } numeri di «{ $name }» sono lasciati fuori.
   *[other] { $count } numeri di «{ $name }» sono lasciati fuori.
}
core-export-left-annotations = { $count ->
    [one] Un'annotazione è lasciata fuori.
    [many] { $count } annotazioni sono lasciate fuori.
   *[other] { $count } annotazioni sono lasciate fuori.
}
core-export-left-boxes = { $count ->
    [one] Ciò che una cornice mostra sulle pagine è lasciato fuori.
    [many] Ciò che { $count } cornici mostrano sulle pagine è lasciato fuori.
   *[other] Ciò che { $count } cornici mostrano sulle pagine è lasciato fuori.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = I numeri di «{ $name }» sono lasciati fuori.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passi
core-export-numbers-paragraphs = Paragrafi
core-export-numbers-lines = Righe
core-export-numbers-page-lines = Righe sulla pagina
core-export-numbers-places = Punti del testo
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Un testo del documento non è stato mandato, e non è conservato.
    [many] { $count } testi del documento non sono stati mandati, e non sono conservati.
   *[other] { $count } testi del documento non sono stati mandati, e non sono conservati.
}
core-export-reading-made = lettura del file prodotto

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Le citazioni restano come sono state scritte, e la bibliografia di { $name } è lasciata al programma che le compone.
core-export-made-biblatex-within = BibLaTeX non può ricominciare le citazioni sotto { $name }, che ha sotto di sé altre bibliografie: la sua bibliografia elenca ciò che è citato sotto di esso, numerato come tutto il documento.
# What stands for that name, where the element has none.
core-export-element-unnamed = un elemento senza nome

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = il documento campione non si è potuto leggere: { $error }
core-export-pattern-lacks = al documento campione manca { $name }
core-export-pattern-reading = lettura del documento campione
core-export-pattern-writing = scrittura del documento campione

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = La formula finisce prima di essere completa.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } è sconosciuto.
core-export-formula-unexpected = { $what } non era atteso dove si trova.
core-export-formula-unreadable = La formula non si è potuta leggere.
core-export-formula-too-long = La formula è troppo lunga.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = «{ $formula }» è composta come è stata scritta. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» non può essere l'identificativo di uno stile
core-export-not-a-style = Questo non è uno stile: { $error }.
core-export-not-a-style-begin = Questo non è uno stile: non comincia con <style>.
core-export-dependent-style = Questo stile nomina soltanto un altro stile, da cui prende la sua forma. Prendi invece quello, con il suo nome.
core-export-style-unreadable = Lo stile non si è potuto rileggere.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Lo stile di citazione tenuto nel documento non si è potuto leggere, e al suo posto si usa Harvard. { $error }
core-export-style-needs-name = Uno stile ha bisogno di un nome.
core-export-style-own-only = Si possono eliminare solo gli stili propri.
# Shown after "not found: ".
core-export-the-reference-style = lo stile di citazione «{ $id }»
core-export-any-reference-style = uno stile di citazione qualsiasi
core-export-a-reference-cited = un riferimento citato
core-export-the-style = lo stile «{ $id }»

## Templates.

core-export-template-bad-id = «{ $id }» non può essere l'identificativo di un tipo di documento
core-export-the-template = il tipo di documento «{ $id }»
core-export-output-not-yet = Il file «{ $id }» del tipo di documento non si può ancora fare: per ora solo il documento.
core-export-output-unknown = Il tipo di documento non ha nessun file «{ $id }».
