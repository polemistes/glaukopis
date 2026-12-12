# The export of a document as a file, and its printing, in hr. See locales/README.md.

# The name of an exported file, where the map has none.
export-file-name = dokument
export-title = Izvoz
export-kind = Vrsta datoteke
export-docx-about = Što većina nakladnika i časopisa traži
export-odt-about = Za LibreOffice Writer i druge
export-latex-about = Za slaganje LuaLaTeX-om ili XeLaTeX-om
export-markdown-about = Običan tekst, s citatima kao ključevima
export-html = Mrežna stranica
export-html-about = Jedna datoteka, za čitanje u pregledniku
export-epub = E-knjiga
export-epub-about = EPUB, za e-čitače i aplikacije koje ih čitaju; tekst slaže čitač
export-biblatex = Zadrži citate kao naredbe BibLaTeX-a
export-biblatex-hint = Reference se zapisuju u .bib datoteku pokraj dokumenta. Citatni stil tada je onaj BibLaTeX-a najbliži odabranome.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Izvezi kao { $kind }
export-run = Izvezi…
export-working = Izrada dokumenta…
export-failed = Dokument nije bilo moguće izraditi.
export-stop = Zaustavi
export-stopped = Izrada je zaustavljena. Nijedna datoteka nije zapisana.
# Under the name of the file that was made: another file made with it.
export-also = s { $file }
export-missing = { $count ->
    [1] Jedno citirano djelo nije pronađeno i označeno je u tekstu.
    [one] { $count } citirano djelo nije pronađeno i označeno je u tekstu.
    [few] { $count } citirana djela nisu pronađena i označena su u tekstu.
   *[other] { $count } citiranih djela nije pronađeno i označena su u tekstu.
}
export-show-in-folder = Prikaži u direktoriju
export-open-failed = Datoteku nije bilo moguće otvoriti
export-folder-failed = Direktorij nije bilo moguće otvoriti
export-another = Izvezi drugi
