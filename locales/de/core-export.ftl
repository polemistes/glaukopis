# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

# A frame of an arrangement was given more than it has room for; the name is the element's.
core-export-too-much = Mehr, als in einen Rahmen passt: { $name }
core-export-too-much-unnamed = ein Element ohne Namen
core-export-picture-missing = Das Bild „{ $name }“ ist nicht auf diesem Computer und bleibt im Dokument weg.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Die Datei eines Bildes konnte nicht dorthin gelegt werden, wo das Dokument erzeugt wird, und das Bild bleibt darin weg: { $error }
   *[other] Die Dateien von { $count } Bildern konnten nicht dorthin gelegt werden, wo das Dokument erzeugt wird, und die Bilder bleiben darin weg: { $error }
}
core-export-cover-left-out = Das Bild des Umschlags konnte nicht dorthin gelegt werden, wo das Buch erzeugt wird, und das Buch hat keinen Umschlag: { $error }
core-export-astray = { $count ->
    [one] Ein Verweis im Text zeigt auf etwas, das nicht im Dokument ist. Er wird als [?] gesetzt.
   *[other] { $count } Verweise im Text zeigen auf etwas, das nicht im Dokument ist. Sie werden als [?] gesetzt.
}
core-export-latex-font = { $font } ist nicht installiert. Das Dokument wird in Latin Modern gesetzt, der eigenen Schrift von LaTeX.
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count } Texte des Dokuments wurden nicht gesendet und sind nicht aufbewahrt.
# Shown after "not found: ".
core-export-preview-document = das Dokument der Vorschau
core-export-reading-pdf = Lesen des erzeugten PDF
core-export-reading-made = Lesen des erzeugten Dokuments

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
core-export-style-needs-name = Ein Stil braucht einen Namen.
core-export-style-own-only = Nur eigene Stile können gelöscht werden.
# Shown after "not found: ".
core-export-the-reference-style = der Zitierstil „{ $id }“
core-export-any-reference-style = irgendein Zitierstil
core-export-a-reference-cited = eine zitierte Quelle
core-export-the-style = der Stil „{ $id }“

## Document formats.

core-export-not-a-length = „{ $length }“ ist keine Länge

## Templates.

core-export-template-bad-id = „{ $id }“ kann nicht die Kennung eines Dokumenttyps sein
core-export-template-needs-name = Ein Dokumenttyp braucht einen Namen.
core-export-template-own-only = Nur eigene Dokumenttypen können gelöscht werden.
core-export-template-bad-look = Das Aussehen des Dokumenttyps „{ $id }“ kann nicht gelesen werden: { $message }
core-export-the-template = der Dokumenttyp „{ $id }“
core-export-output-not-yet = Die Ausgabe „{ $id }“ des Dokumenttyps kann noch nicht erzeugt werden, nur das Dokument.
core-export-output-unknown = Der Dokumenttyp hat keine Ausgabe „{ $id }“.

## Stage 5 of the settings in plain words: LaTeX's hyphenation.

core-export-latex-no-hyphenation = LaTeX hat keine Trennmuster für { $language }: die Wörter werden wie englische getrennt, bis das Paket der Sprache aus TeX Live installiert ist (unter Arch texlive-langeuropean für die meisten europäischen Sprachen).

## The data folder, more than one window, favourites: the typesetting in a child of its own.

core-export-typeset-time = Typst brauchte länger, um das Dokument zu setzen, als es darf, und wurde abgebrochen.
core-export-typeset-memory = Typst brauchte mehr Speicher, um das Dokument zu setzen, als es darf, und wurde abgebrochen.
core-export-typeset-ended = Typst endete, bevor das Dokument gesetzt war: { $message }
