# Eksporten av et dokument som en fil, og utskriften av det, på bokmål. Se locales/README.md.

# Navnet på en eksportert fil der kartet ikke har noe.
export-file-name = dokument
export-title = Eksporter
export-kind = Filtype
export-pdf-about = Slik det skrives ut
export-docx-about = Det de fleste forlag og tidsskrifter ber om
export-odt-about = For LibreOffice Writer og andre
export-latex-about = Til å settes med LuaLaTeX eller XeLaTeX
export-markdown-about = Ren tekst, med kildehenvisningene som nøkler
export-html = Nettside
export-html-about = Én fil, til å leses i en nettleser
export-epub = E-bok
export-epub-about = EPUB, for lesebrett og appene som leser dem; leseren setter teksten
export-biblatex = Behold kildehenvisningene som BibLaTeX-kommandoer
export-biblatex-hint = Referansene skrives til en .bib-fil ved siden av filen. Referansestilen blir da den i BibLaTeX som ligger nærmest den som er valgt.
# Tittelen på vinduet der filen får navn; typen er PDF, Word og så videre.
export-as = Eksporter som { $kind }
export-run = Eksporter …
export-working = Lager filen …
export-failed = Filen kunne ikke lages.
export-stop = Stopp
export-stopped = Lagingen ble stoppet. Ingen fil ble skrevet.
# Under navnet på filen som ble laget: en annen fil som ble laget sammen med den.
export-also = med { $file }
export-missing = { $count ->
    [one] Ett verk det vises til, ble ikke funnet, og er merket i teksten.
   *[other] { $count } verk det vises til, ble ikke funnet, og er merket i teksten.
}
export-show-in-folder = Vis i mappen
export-open-failed = Filen kunne ikke åpnes
export-folder-failed = Mappen kunne ikke åpnes
export-another = Eksporter en til
export-print-preparing = { $count ->
    [one] Gjør klar én side for utskrift …
   *[other] Gjør klar { $count } sider for utskrift …
}
export-print-failed = Sidene kunne ikke skrives ut
