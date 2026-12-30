# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Eksporter
export-kind = Filtype
export-docx-about = Det dei fleste forlag og tidsskrift ber om
export-odt-about = For LibreOffice Writer og andre
export-latex-about = Til å setjast med LuaLaTeX eller XeLaTeX
export-markdown-about = Rein tekst, med kjeldetilvisingane som nøklar
export-html = Nettside
export-html-about = Éi fil, til å lesast i ein nettlesar
export-epub = E-bok
export-epub-about = EPUB, for lesebrett og appane som les dei; lesaren set teksten
export-biblatex = Hald på kjeldetilvisingane som BibLaTeX-kommandoar
export-biblatex-hint = Referansane blir skrivne til ei .bib-fil ved sida av dokumentet. Referansestilen blir då den i BibLaTeX som ligg nærast den som er vald.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Eksporter som { $kind }
export-run = Eksporter …
export-working = Lagar dokumentet …
export-failed = Dokumentet kunne ikkje lagast.
export-stop = Stopp
export-stopped = Laginga vart stoppa. Inga fil vart skriven.
# Under the name of the file that was made: another file made with it.
export-also = med { $file }
export-missing = { $count ->
    [one] Eitt verk det blir vist til, vart ikkje funne, og er merkt i teksten.
   *[other] { $count } verk det blir vist til, vart ikkje funne, og er merkte i teksten.
}
export-show-in-folder = Vis i mappa
export-open-failed = Fila kunne ikkje opnast
export-folder-failed = Mappa kunne ikkje opnast
export-another = Eksporter eit til
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Førebur éi side for utskrift …
   *[other] Førebur { $count } sider for utskrift …
}
export-print-failed = Sidene kunne ikkje skrivast ut
