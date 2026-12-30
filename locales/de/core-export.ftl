# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Das Bild „{ $name }“ ist nicht auf diesem Computer und wird weggelassen.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Die Datei eines Bildes konnte nicht dorthin gelegt werden, wo das Dokument erzeugt wird, und das Bild wird darin weggelassen: { $error }
   *[other] Die Dateien von { $count } Bildern konnten nicht dorthin gelegt werden, wo das Dokument erzeugt wird, und die Bilder werden darin weggelassen: { $error }
}
core-export-cover-left-out = Das Bild des Umschlags konnte nicht dorthin gelegt werden, wo das Buch erzeugt wird, und das Buch hat keinen Umschlag: { $error }
core-export-pages-uncounted = Einige Seiten werden nicht gezählt. Diese Art von Datei zählt jede Seite, daher sind die Zahlen danach höher als auf den Seiten.
core-export-astray = { $count ->
    [one] Ein Verweis im Text zeigt auf etwas, das nicht gesetzt wird, oder auf die Nummer von etwas, das keine hat. Er wird als [?] gesetzt.
   *[other] { $count } Verweise im Text zeigen auf etwas, das nicht gesetzt wird, oder auf die Nummer von etwas, das keine hat. Sie werden als [?] gesetzt.
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Eine Nummer von { $name } wird weggelassen.
   *[other] { $count } Nummern von { $name } werden weggelassen.
}
core-export-left-annotations = { $count ->
    [one] Eine Randbemerkung wird weggelassen.
   *[other] { $count } Randbemerkungen werden weggelassen.
}
core-export-left-boxes = { $count ->
    [one] Was ein Rahmen auf den Seiten zeigt, wird weggelassen.
   *[other] Was { $count } Rahmen auf den Seiten zeigen, wird weggelassen.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Die Nummern von { $name } werden weggelassen.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passagen
core-export-numbers-paragraphs = Absätze
core-export-numbers-lines = Zeilen
core-export-numbers-page-lines = Zeilen auf der Seite
core-export-numbers-places = Stellen im Text
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count } Texte des Dokuments wurden nicht gesendet und sind nicht aufbewahrt.
core-export-reading-made = Lesen der erzeugten Datei

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Die Zitationen bleiben, wie sie geschrieben wurden, und das Literaturverzeichnis von { $name } wird dem Programm überlassen, das sie setzt.
core-export-made-biblatex-within = BibLaTeX kann die Zitationen unter { $name }, worunter weitere Literaturverzeichnisse stehen, nicht neu beginnen: sein Literaturverzeichnis führt auf, was darunter zitiert ist, nummeriert wie das ganze Dokument.
# What stands for that name, where the element has none.
core-export-element-unnamed = ein Element ohne Namen

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = das Musterdokument konnte nicht gelesen werden: { $error }
core-export-pattern-lacks = dem Musterdokument fehlt { $name }
core-export-pattern-reading = Lesen des Musterdokuments
core-export-pattern-writing = Schreiben des Musterdokuments

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Die Formel endet, bevor sie vollständig ist.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } ist nicht bekannt.
core-export-formula-unexpected = { $what } war an dieser Stelle nicht erwartet.
core-export-formula-unreadable = Die Formel konnte nicht gelesen werden.
core-export-formula-too-long = Die Formel ist zu lang.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = „{ $formula }“ wird gesetzt, wie es geschrieben wurde. { $problem }

## Reference styles.

core-export-style-bad-id = „{ $id }“ kann nicht die Kennung eines Stils sein
core-export-not-a-style = Das ist kein Stil: { $error }.
core-export-not-a-style-begin = Das ist kein Stil: er beginnt nicht mit <style>.
core-export-dependent-style = Dieser Stil nennt nur einen anderen Stil, dessen Form er übernimmt. Holen Sie stattdessen jenen, unter seinem Namen.
core-export-style-unreadable = Der Stil konnte nicht zurückgelesen werden.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Der im Dokument aufbewahrte Zitierstil konnte nicht gelesen werden, und an seiner Stelle wird Harvard verwendet. { $error }
core-export-style-needs-name = Ein Stil braucht einen Namen.
core-export-style-own-only = Nur eigene Stile können gelöscht werden.
# Shown after "not found: ".
core-export-the-reference-style = der Zitierstil „{ $id }“
core-export-any-reference-style = irgendein Zitierstil
core-export-a-reference-cited = eine zitierte Quelle
core-export-the-style = der Stil „{ $id }“

## Templates.

core-export-template-bad-id = „{ $id }“ kann nicht die Kennung eines Dokumenttyps sein
core-export-the-template = der Dokumenttyp „{ $id }“
core-export-output-not-yet = Die Ausgabe „{ $id }“ des Dokumenttyps kann noch nicht erzeugt werden, nur das Dokument.
core-export-output-unknown = Der Dokumenttyp hat keine Ausgabe „{ $id }“.
