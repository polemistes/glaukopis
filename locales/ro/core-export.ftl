# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Imaginea „{ $name }” nu este pe acest calculator și este lăsată afară.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Fișierul unei imagini nu s-a putut pune acolo unde se face documentul, iar imaginea este lăsată afară din el: { $error }
    [few] Fișierele a { $count } imagini nu s-au putut pune acolo unde se face documentul, iar imaginile sunt lăsate afară din el: { $error }
   *[other] Fișierele a { $count } de imagini nu s-au putut pune acolo unde se face documentul, iar imaginile sunt lăsate afară din el: { $error }
}
core-export-cover-left-out = Imaginea copertei nu s-a putut pune acolo unde se face cartea, iar cartea nu are copertă: { $error }
core-export-pages-uncounted = Unele pagini nu se numără. Acest tip de fișier numără fiecare pagină, așa că numerele de după ele sunt mai mari decât pe pagini.
core-export-astray = { $count ->
    [one] O trimitere din text se referă la ceva ce nu se paginează, sau la numărul a ceva ce nu are număr. Este așezată ca [?].
    [few] { $count } trimiteri din text se referă la ceva ce nu se paginează, sau la numărul a ceva ce nu are număr. Sunt așezate ca [?].
   *[other] { $count } de trimiteri din text se referă la ceva ce nu se paginează, sau la numărul a ceva ce nu are număr. Sunt așezate ca [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Un număr din { $name } este lăsat afară.
    [few] { $count } numere din { $name } sunt lăsate afară.
   *[other] { $count } de numere din { $name } sunt lăsate afară.
}
core-export-left-annotations = { $count ->
    [one] O adnotare este lăsată afară.
    [few] { $count } adnotări sunt lăsate afară.
   *[other] { $count } de adnotări sunt lăsate afară.
}
core-export-left-boxes = { $count ->
    [one] Ce arată o casetă pe pagini este lăsat afară.
    [few] Ce arată { $count } casete pe pagini este lăsat afară.
   *[other] Ce arată { $count } de casete pe pagini este lăsat afară.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Numerele din { $name } sunt lăsate afară.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Pasaje
core-export-numbers-paragraphs = Paragrafe
core-export-numbers-lines = Rânduri
core-export-numbers-page-lines = Rânduri pe pagină
core-export-numbers-places = Locuri din text
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Un text al documentului nu a fost trimis și nu este păstrat.
    [few] { $count } texte ale documentului nu au fost trimise și nu sunt păstrate.
   *[other] { $count } de texte ale documentului nu au fost trimise și nu sunt păstrate.
}
core-export-reading-made = la citirea fișierului făcut

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Citările se păstrează cum au fost scrise, iar bibliografia elementului { $name } este lăsată în seama programului care le așază.
core-export-made-biblatex-within = BibLaTeX nu poate începe citările de la capăt sub { $name }, care are bibliografii sub el: bibliografia lui înșiră ce se citează sub el, numerotat ca tot documentul.
# What stands for that name, where the element has none.
core-export-element-unnamed = un element fără nume

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = documentul-model nu s-a putut citi: { $error }
core-export-pattern-lacks = documentul-model nu are { $name }
core-export-pattern-reading = la citirea documentului-model
core-export-pattern-writing = la scrierea documentului-model

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Formula se termină înainte de a fi completă.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } nu este cunoscut.
core-export-formula-unexpected = { $what } nu era așteptat acolo unde stă.
core-export-formula-unreadable = Formula nu s-a putut citi.
core-export-formula-too-long = Formula este prea lungă.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = „{ $formula }” este așezată cum a fost scrisă. { $problem }

## Reference styles.

core-export-style-bad-id = „{ $id }” nu poate fi identificatorul unui stil
core-export-not-a-style = Acesta nu este un stil: { $error }.
core-export-not-a-style-begin = Acesta nu este un stil: nu începe cu <style>.
core-export-dependent-style = Acest stil doar numește un alt stil, din care își ia forma. Luați-l pe acela după numele lui.
core-export-style-unreadable = Stilul nu s-a putut citi înapoi.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Stilul de citare păstrat în document nu s-a putut citi, iar în locul lui se folosește Harvard. { $error }
core-export-style-needs-name = Un stil are nevoie de un nume.
core-export-style-own-only = Numai stilurile proprii pot fi șterse.
# Shown after "not found: ".
core-export-the-reference-style = stilul de citare „{ $id }”
core-export-any-reference-style = vreun stil de citare
core-export-a-reference-cited = o referință care este citată
core-export-the-style = stilul „{ $id }”

## Templates.

core-export-template-bad-id = „{ $id }” nu poate fi identificatorul unui tip de document
core-export-the-template = tipul de document „{ $id }”
core-export-output-not-yet = Fișierul „{ $id }” al tipului de document nu se poate face încă: deocamdată se face numai documentul.
core-export-output-unknown = Tipul de document nu are niciun fișier „{ $id }”.
