# The export of a document as a file, and its printing, in de. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Exportieren
export-kind = Dateityp
export-docx-about = Was die meisten Verlage und Zeitschriften verlangen
export-odt-about = Für LibreOffice Writer und andere
export-latex-about = Zum Setzen mit LuaLaTeX oder XeLaTeX
export-markdown-about = Reiner Text, mit den Zitationen als Schlüsseln
export-html = Webseite
export-html-about = Eine Datei, im Browser zu lesen
export-epub = E-Book
export-epub-about = EPUB, für E-Reader und die Apps, die sie lesen; der Reader setzt den Text
export-biblatex = Die Zitationen als Befehle von BibLaTeX behalten
export-biblatex-hint = Die Quellen werden in eine .bib-Datei neben dem Dokument geschrieben. Der Zitierstil ist dann der von BibLaTeX, der dem gewählten am nächsten kommt.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Als { $kind } exportieren
export-run = Exportieren…
export-working = Das Dokument wird erzeugt…
export-failed = Das Dokument konnte nicht erzeugt werden.
export-stop = Anhalten
export-stopped = Das Erzeugen wurde angehalten. Keine Datei wurde geschrieben.
# Under the name of the file that was made: another file made with it.
export-also = mit { $file }
export-missing = { $count ->
    [one] Ein zitiertes Werk wurde nicht gefunden und ist im Text markiert.
   *[other] { $count } zitierte Werke wurden nicht gefunden und sind im Text markiert.
}
export-show-in-folder = Im Ordner zeigen
export-open-failed = Die Datei konnte nicht geöffnet werden
export-folder-failed = Der Ordner konnte nicht geöffnet werden
export-another = Noch eines exportieren
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Eine Seite wird für den Druck vorbereitet…
   *[other] { $count } Seiten werden für den Druck vorbereitet…
}
export-print-failed = Die Seiten konnten nicht gedruckt werden
