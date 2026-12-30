# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Eksporter
export-kind = Filtype
export-docx-about = Det, de fleste forlag og tidsskrifter beder om
export-odt-about = Til LibreOffice Writer og andre
export-latex-about = Til at sættes med LuaLaTeX eller XeLaTeX
export-markdown-about = Ren tekst, med kildehenvisningerne som nøgler
export-html = Webside
export-html-about = Én fil, til at læses i en browser
export-epub = E-bog
export-epub-about = EPUB, til e-bogslæsere og de apps, der læser dem; læseren sætter teksten
export-biblatex = Behold kildehenvisningerne som BibLaTeX-kommandoer
export-biblatex-hint = Referencerne skrives til en .bib-fil ved siden af dokumentet. Referencestilen bliver så den i BibLaTeX, der ligger nærmest den valgte.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Eksporter som { $kind }
export-run = Eksporter…
export-working = Laver dokumentet…
export-failed = Dokumentet kunne ikke laves.
export-stop = Stop
export-stopped = Arbejdet blev standset. Ingen fil blev skrevet.
# Under the name of the file that was made: another file made with it.
export-also = med { $file }
export-missing = { $count ->
    [one] Ét citeret værk blev ikke fundet og er markeret i teksten.
   *[other] { $count } citerede værker blev ikke fundet og er markeret i teksten.
}
export-show-in-folder = Vis i mappen
export-open-failed = Filen kunne ikke åbnes
export-folder-failed = Mappen kunne ikke åbnes
export-another = Eksporter en til
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Forbereder én side til udskrivning…
   *[other] Forbereder { $count } sider til udskrivning…
}
export-print-failed = Siderne kunne ikke udskrives
