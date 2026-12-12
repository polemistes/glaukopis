# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Export
export-kind = File type
export-pdf-about = As it is printed
export-docx-about = What most publishers and journals ask for
export-odt-about = For LibreOffice Writer and others
export-latex-about = To be set with LuaLaTeX or XeLaTeX
export-markdown-about = Plain text, with the citations as keys
export-html = Web page
export-html-about = One file, to be read in a browser
export-epub = E-book
export-epub-about = EPUB, for e-readers and the apps that read them; the reader sets the text
export-biblatex = Keep the citations as commands of BibLaTeX
export-biblatex-hint = The references are written to a .bib file beside the file. The reference style is then that of BibLaTeX nearest to the one chosen.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Export as { $kind }
export-run = Export…
export-working = Making the file…
export-failed = The file could not be made.
export-stop = Stop
export-stopped = The making was stopped. No file was written.
# Under the name of the file that was made: another file made with it.
export-also = with { $file }
export-missing = { $count ->
    [one] One work cited was not found, and is marked in the text.
   *[other] { $count } works cited were not found, and are marked in the text.
}
export-show-in-folder = Show in folder
export-open-failed = The file could not be opened
export-folder-failed = The folder could not be opened
export-another = Export another
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Preparing one page for printing…
   *[other] Preparing { $count } pages for printing…
}
export-print-failed = The pages could not be printed
