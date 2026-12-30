# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Exportă
export-kind = Fel de fișier
export-docx-about = Ce cer cele mai multe edituri și reviste
export-odt-about = Pentru LibreOffice Writer și altele
export-latex-about = De așezat cu LuaLaTeX sau XeLaTeX
export-markdown-about = Text simplu, cu citările drept chei
export-html = Pagină web
export-html-about = Un singur fișier, de citit într-un browser
export-epub = Carte electronică
export-epub-about = EPUB, pentru cititoarele de cărți electronice și aplicațiile care le citesc; textul îl așază cititorul
export-biblatex = Păstrează citările drept comenzi BibLaTeX
export-biblatex-hint = Referințele se scriu într-un fișier .bib lângă document. Stilul de citare este atunci cel din BibLaTeX cel mai apropiat de cel ales.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportă ca { $kind }
export-run = Exportă…
export-working = Se face documentul…
export-failed = Documentul nu s-a putut face.
export-stop = Oprește
export-stopped = Facerea a fost oprită. Nu s-a scris niciun fișier.
# Under the name of the file that was made: another file made with it.
export-also = cu { $file }
export-missing = { $count ->
    [one] O lucrare citată nu a fost găsită și este marcată în text.
    [few] { $count } lucrări citate nu au fost găsite și sunt marcate în text.
   *[other] { $count } de lucrări citate nu au fost găsite și sunt marcate în text.
}
export-show-in-folder = Arată în dosar
export-open-failed = Fișierul nu s-a putut deschide
export-folder-failed = Dosarul nu s-a putut deschide
export-another = Exportă altul
