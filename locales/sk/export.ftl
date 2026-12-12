# The export of a document as a file, and its printing, in sk. See locales/README.md.

# The name of an exported file, where the map has none.
export-file-name = dokument
export-title = Export
export-kind = Druh súboru
export-docx-about = Čo žiada väčšina vydavateľov a časopisov
export-odt-about = Pre LibreOffice Writer a iné
export-latex-about = Na vysádzanie LuaLaTeXom alebo XeLaTeXom
export-markdown-about = Čistý text, s citáciami ako kľúčmi
export-html = Webová stránka
export-html-about = Jeden súbor na čítanie v prehliadači
export-epub = E-kniha
export-epub-about = EPUB pre čítačky a aplikácie, ktoré ich čítajú; text sádže čítačka
export-biblatex = Ponechať citácie ako príkazy BibLaTeXu
export-biblatex-hint = Záznamy sa zapíšu do súboru .bib vedľa dokumentu. Citačným štýlom je potom ten štýl BibLaTeXu, ktorý je zvolenému najbližší.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportovať ako { $kind }
export-run = Exportovať…
export-working = Vytvára sa dokument…
export-failed = Dokument sa nepodarilo vytvoriť.
export-stop = Zastaviť
export-stopped = Vytváranie bolo zastavené. Nezapísal sa žiadny súbor.
# Under the name of the file that was made: another file made with it.
export-also = s { $file }
export-missing = { $count ->
    [one] Jedno citované dielo sa nenašlo a v texte je označené.
    [few] { $count } citované diela sa nenašli a v texte sú označené.
   *[other] { $count } citovaných diel sa nenašlo a v texte sú označené.
}
export-show-in-folder = Zobraziť v priečinku
export-open-failed = Súbor sa nepodarilo otvoriť
export-folder-failed = Priečinok sa nepodarilo otvoriť
export-another = Exportovať ďalší
