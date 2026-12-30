# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Export
export-kind = Druh souboru
export-docx-about = Co žádá většina nakladatelů a časopisů
export-odt-about = Pro LibreOffice Writer a jiné
export-latex-about = K vysázení LuaLaTeXem nebo XeLaTeXem
export-markdown-about = Prostý text, s citacemi jako klíči
export-html = Webová stránka
export-html-about = Jeden soubor, ke čtení v prohlížeči
export-epub = E-kniha
export-epub-about = EPUB, pro čtečky a aplikace, které je čtou; text sází čtečka
export-biblatex = Ponechat citace jako příkazy BibLaTeXu
export-biblatex-hint = Záznamy se zapíší do souboru .bib vedle dokumentu. Citační styl je pak ten styl BibLaTeXu, který je zvolenému nejblíž.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportovat jako { $kind }
export-run = Exportovat…
export-working = Vytváří se dokument…
export-failed = Dokument nelze vytvořit.
export-stop = Zastavit
export-stopped = Vytváření bylo zastaveno. Žádný soubor nebyl zapsán.
# Under the name of the file that was made: another file made with it.
export-also = s { $file }
export-missing = { $count ->
    [one] Jedno citované dílo nebylo nalezeno a je v textu označeno.
    [few] { $count } citovaná díla nebyla nalezena a jsou v textu označena.
   *[other] { $count } citovaných děl nebylo nalezeno a jsou v textu označena.
}
export-show-in-folder = Zobrazit ve složce
export-open-failed = Soubor nelze otevřít
export-folder-failed = Složku nelze otevřít
export-another = Exportovat další
