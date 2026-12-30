# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Eksportuj
export-kind = Rodzaj pliku
export-docx-about = To, o co prosi większość wydawców i czasopism
export-odt-about = Dla LibreOffice Writer i innych
export-latex-about = Do złożenia przez LuaLaTeX lub XeLaTeX
export-markdown-about = Zwykły tekst, z cytowaniami jako kluczami
export-html = Strona internetowa
export-html-about = Jeden plik, do czytania w przeglądarce
export-epub = E-book
export-epub-about = EPUB, dla czytników i aplikacji, które je czytają; tekst składa czytnik
export-biblatex = Zachowaj cytowania jako polecenia BibLaTeX
export-biblatex-hint = Pozycje są zapisywane do pliku .bib obok dokumentu. Stylem cytowania jest wtedy ten styl BibLaTeX, który jest najbliższy wybranemu.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Eksportuj jako { $kind }
export-run = Eksportuj…
export-working = Tworzenie dokumentu…
export-failed = Nie udało się utworzyć dokumentu.
export-stop = Zatrzymaj
export-stopped = Tworzenie zatrzymano. Nie zapisano żadnego pliku.
# Under the name of the file that was made: another file made with it.
export-also = z { $file }
export-missing = { $count ->
    [one] Nie znaleziono jednego cytowanego dzieła; jest oznaczone w tekście.
    [few] Nie znaleziono { $count } cytowanych dzieł; są oznaczone w tekście.
    [many] Nie znaleziono { $count } cytowanych dzieł; są oznaczone w tekście.
   *[other] Nie znaleziono { $count } cytowanych dzieł; są oznaczone w tekście.
}
export-show-in-folder = Pokaż w folderze
export-open-failed = Nie udało się otworzyć pliku
export-folder-failed = Nie udało się otworzyć folderu
export-another = Eksportuj kolejny
