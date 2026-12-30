# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Exporteren
export-kind = Soort bestand
export-docx-about = Wat de meeste uitgevers en tijdschriften vragen
export-odt-about = Voor LibreOffice Writer en andere
export-latex-about = Om te zetten met LuaLaTeX of XeLaTeX
export-markdown-about = Platte tekst, met de verwijzingen als sleutels
export-html = Webpagina
export-html-about = Eén bestand, te lezen in een browser
export-epub = E-boek
export-epub-about = EPUB, voor e-readers en de apps die ze lezen; de lezer zet de tekst
export-biblatex = De verwijzingen als opdrachten van BibLaTeX houden
export-biblatex-hint = De referenties worden naar een .bib-bestand naast het document geschreven. De citeerstijl is dan die van BibLaTeX die het dichtst bij de gekozen stijl ligt.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exporteren als { $kind }
export-run = Exporteren…
export-working = Het document wordt gemaakt…
export-failed = Het document kon niet worden gemaakt.
export-stop = Stoppen
export-stopped = Het maken is gestopt. Er is geen bestand geschreven.
# Under the name of the file that was made: another file made with it.
export-also = met { $file }
export-missing = { $count ->
    [one] Eén geciteerd werk is niet gevonden, en is in de tekst gemarkeerd.
   *[other] { $count } geciteerde werken zijn niet gevonden, en zijn in de tekst gemarkeerd.
}
export-show-in-folder = In de map tonen
export-open-failed = Het bestand kon niet worden geopend
export-folder-failed = De map kon niet worden geopend
export-another = Nog een exporteren
