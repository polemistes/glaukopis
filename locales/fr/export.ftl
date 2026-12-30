# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Exporter
export-kind = Type de fichier
export-docx-about = Ce que la plupart des éditeurs et des revues demandent
export-odt-about = Pour LibreOffice Writer et d’autres
export-latex-about = À composer avec LuaLaTeX ou XeLaTeX
export-markdown-about = Texte brut, avec les citations comme clés
export-html = Page web
export-html-about = Un seul fichier, à lire dans un navigateur
export-epub = Livre numérique
export-epub-about = EPUB, pour les liseuses et les applications qui les lisent ; c’est le lecteur qui compose le texte
export-biblatex = Garder les citations comme commandes BibLaTeX
export-biblatex-hint = Les références sont écrites dans un fichier .bib à côté du document. Le style de référence est alors celui de BibLaTeX le plus proche de celui choisi.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exporter en { $kind }
export-run = Exporter…
export-working = Production du document…
export-failed = Le document n’a pas pu être produit.
export-stop = Arrêter
export-stopped = La production a été arrêtée. Aucun fichier n’a été écrit.
# Under the name of the file that was made: another file made with it.
export-also = avec { $file }
export-missing = { $count ->
    [one] Une œuvre citée n’a pas été trouvée, et est marquée dans le texte.
    [many] { $count } œuvres citées n’ont pas été trouvées, et sont marquées dans le texte.
   *[other] { $count } œuvres citées n’ont pas été trouvées, et sont marquées dans le texte.
}
export-show-in-folder = Afficher dans le dossier
export-open-failed = Le fichier n’a pas pu être ouvert
export-folder-failed = Le dossier n’a pas pu être ouvert
export-another = Exporter un autre
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Préparation d’une page pour l’impression…
    [many] Préparation de { $count } pages pour l’impression…
   *[other] Préparation de { $count } pages pour l’impression…
}
export-print-failed = Les pages n’ont pas pu être imprimées
