# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = documento
export-title = Esporta
export-kind = Tipo di file
export-docx-about = Ciò che chiedono quasi tutti gli editori e le riviste
export-odt-about = Per LibreOffice Writer e altri
export-latex-about = Da comporre con LuaLaTeX o XeLaTeX
export-markdown-about = Testo semplice, con le citazioni come chiavi
export-html = Pagina web
export-html-about = Un solo file, da leggere in un browser
export-epub = E-book
export-epub-about = EPUB, per i lettori di e-book e le app che li leggono; il testo lo impagina il lettore
export-biblatex = Tieni le citazioni come comandi di BibLaTeX
export-biblatex-hint = I riferimenti sono scritti in un file .bib accanto al documento. Lo stile di citazione è allora quello di BibLaTeX più vicino a quello scelto.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Esporta come { $kind }
export-run = Esporta…
export-working = Creazione del documento…
export-failed = Il documento non si è potuto fare.
export-stop = Ferma
export-stopped = La creazione è stata fermata. Nessun file è stato scritto.
# Under the name of the file that was made: another file made with it.
export-also = con { $file }
export-missing = { $count ->
    [one] Un'opera citata non è stata trovata, ed è segnata nel testo.
    [many] { $count } opere citate non sono state trovate, e sono segnate nel testo.
   *[other] { $count } opere citate non sono state trovate, e sono segnate nel testo.
}
export-show-in-folder = Mostra nella cartella
export-open-failed = Il file non si è potuto aprire
export-folder-failed = La cartella non si è potuta aprire
export-another = Esporta un altro
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Preparazione di una pagina per la stampa…
    [many] Preparazione di { $count } pagine per la stampa…
   *[other] Preparazione di { $count } pagine per la stampa…
}
export-print-failed = Le pagine non si sono potute stampare
