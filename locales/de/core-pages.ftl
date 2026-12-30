## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = die Seiten des Dokuments
core-pages-stopped = Die Seiten werden nicht mehr erzeugt.
core-pages-time = Das Erzeugen der Seiten dauerte länger, als es darf, und wurde abgebrochen.
core-pages-memory = Die Seiten brauchten mehr Speicher, als sie dürfen, und wurden abgebrochen.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Die Seiten konnten nicht erzeugt werden: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Die Seiten konnten nicht erzeugt werden: der Prozess, der sie erzeugt, konnte nicht gestartet werden.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Das Design konnte nicht gelesen werden, und der Standard wird verwendet: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Eine Änderung am Aussehen des Dokuments konnte nicht gelesen werden und wird weggelassen: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Ein Seitenverweis im Text zeigt auf etwas, das auf keiner Seite steht. Er wird als ? gesetzt.
   *[other] { $count } Seitenverweise im Text zeigen auf etwas, das auf keiner Seite steht. Sie werden als ? gesetzt.
}
# Where a PDF was asked for.
core-pages-none = Das Dokument hat keine Seiten.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Das Ausgabeprofil „{ $name }“ konnte nicht gelesen werden: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = „{ $name }“ ist kein Ausgabeprofil.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Das Ausgabeprofil „{ $name }“ hat die Version { $version }, neuer, als ein PDF für den Druck sie haben darf: höchstens 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Ohne Titel
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Ein PDF/A kann nicht erzeugt werden: die Buchstaben „{ $letters }“ sind in keiner vorhandenen Schrift.
   *[other] Ein PDF/A kann nicht erzeugt werden: die Buchstaben „{ $letters }“ auf Seite { $page } sind in keiner vorhandenen Schrift.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Ein PDF/A kann nicht erzeugt werden: die Lizenz der Schrift „{ $font }“ erlaubt nicht, dass sie in eine Datei gelegt wird.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Ein PDF/A kann nicht erzeugt werden: ein Bild hat einen Verlauf, der sich wiederholt oder im Kreis geht, was eine solche Datei nicht haben kann.
   *[other] Ein PDF/A kann nicht erzeugt werden: ein Bild auf Seite { $page } hat einen Verlauf, der sich wiederholt oder im Kreis geht, was eine solche Datei nicht haben kann.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Ein PDF/A kann nicht erzeugt werden: die Sonderfarbe „{ $name }“ ist auf zwei Arten festgelegt.
core-pages-archive-too-large = Ein PDF/A kann nicht erzeugt werden: das Dokument ist größer, als eine solche Datei sein kann.
core-pages-archive-not-made = Aus diesem Dokument konnte kein PDF/A erzeugt werden.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = „{ $name }“ ist zu groß, um ein Ausgabeprofil zu sein.
