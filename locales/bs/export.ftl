# The export of a document as a file, and its printing, in bs. See locales/README.md.

# The name of an exported file, where the map has none.
export-file-name = dokument
export-title = Izvoz
export-kind = Vrsta datoteke
export-docx-about = Ono što većina izdavača i časopisa traži
export-odt-about = Za LibreOffice Writer i druge
export-latex-about = Za slaganje LuaLaTeX-om ili XeLaTeX-om
export-markdown-about = Običan tekst, s citatima kao ključevima
export-html = Web-stranica
export-html-about = Jedna datoteka, za čitanje u pregledniku
export-epub = E-knjiga
export-epub-about = EPUB, za e-čitače i aplikacije koje ih čitaju; čitač slaže tekst
export-biblatex = Zadrži citate kao naredbe BibLaTeX-a
export-biblatex-hint = Reference se zapisuju u .bib datoteku pored dokumenta. Stil citiranja onda je onaj BibLaTeX-ov koji je najbliži odabranom.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Izvezi kao { $kind }
export-run = Izvezi…
export-working = Pravljenje dokumenta…
export-failed = Dokument nije bilo moguće napraviti.
export-stop = Zaustavi
export-stopped = Pravljenje je zaustavljeno. Nijedna datoteka nije zapisana.
# Under the name of the file that was made: another file made with it.
export-also = uz { $file }
export-missing = { $count ->
    [one] Jedno citirano djelo nije pronađeno i označeno je u tekstu.
    [few] { $count } citirana djela nisu pronađena i označena su u tekstu.
   *[other] { $count } citiranih djela nije pronađeno i označena su u tekstu.
}
export-show-in-folder = Prikaži u folderu
export-open-failed = Datoteku nije bilo moguće otvoriti
export-folder-failed = Folder nije bilo moguće otvoriti
export-another = Izvezi još jedan
