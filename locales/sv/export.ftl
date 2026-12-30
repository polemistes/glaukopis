# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Exportera
export-kind = Filtyp
export-docx-about = Vad de flesta förlag och tidskrifter begär
export-odt-about = För LibreOffice Writer och andra
export-latex-about = För att sättas med LuaLaTeX eller XeLaTeX
export-markdown-about = Ren text, med källhänvisningarna som nycklar
export-html = Webbsida
export-html-about = En fil, att läsas i en webbläsare
export-epub = E-bok
export-epub-about = EPUB, för läsplattor och apparna som läser dem; läsaren sätter texten
export-biblatex = Behåll källhänvisningarna som BibLaTeX-kommandon
export-biblatex-hint = Referenserna skrivs till en .bib-fil bredvid dokumentet. Referensstilen blir då den i BibLaTeX som ligger närmast den valda.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportera som { $kind }
export-run = Exportera…
export-working = Gör dokumentet…
export-failed = Dokumentet kunde inte göras.
export-stop = Stoppa
export-stopped = Arbetet avbröts. Ingen fil skrevs.
# Under the name of the file that was made: another file made with it.
export-also = med { $file }
export-missing = { $count ->
    [one] Ett verk som hänvisas till hittades inte, och är märkt i texten.
   *[other] { $count } verk som hänvisas till hittades inte, och är märkta i texten.
}
export-show-in-folder = Visa i mappen
export-open-failed = Filen kunde inte öppnas
export-folder-failed = Mappen kunde inte öppnas
export-another = Exportera ett till
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Förbereder en sida för utskrift…
   *[other] Förbereder { $count } sidor för utskrift…
}
export-print-failed = Sidorna kunde inte skrivas ut
