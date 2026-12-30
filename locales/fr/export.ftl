# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Exporter
export-kind = Type de fichier
export-pdf-about = Tel qu’il s’imprime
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

export-look = Aspect
export-as-design = Comme les pages composées
# Every style by its name, and nothing said of how it looks.
export-plain = Simple
export-page = Format de page et marges
export-as-pages = Comme sur les pages
export-not-said = Non indiqué
export-edges = En-tête et pied de page
export-none = Aucun
export-breaks = Sauts de page
export-columns = Colonnes
export-columns-one = Une seule
export-fields = Champs
export-as-fields = Comme champs
export-as-words = Comme mots
export-notes = Notes dans la marge
export-as-footnotes = Comme notes de bas de page
export-in-frames = Dans des cadres
# What boxes show on the pages that the text does not hold.
export-boxes = Cadres
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Près du texte
# Each as paragraphs of the text.
export-boxes-text = Dans le texte
export-annotations = Annotations
export-left-out = Laissées de côté
export-in-line = Dans la ligne
# The lines are counted by the program that opens the file.
export-counted-word = Numéros de ligne de Word
export-counted-writer = Numéros de ligne de Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Place dans la ligne
export-before = Avant
export-after = Après
export-set-off = Séparé par
export-tab = Tabulation
export-spaces = { $count ->
    [one] 1 espace
    [many] { $count } espaces
   *[other] { $count } espaces
}
# The choices saved under a name, one for each who receives files.
export-set = Jeu de choix
export-set-none = Jeux
export-set-save = Enregistrer sous…
export-set-name = Nom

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

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Destiné à
# to be read on a screen and printed on one's own printer;
export-pdf-screen = L’écran
# to be printed on a printing press, in its inks;
export-pdf-press = L’imprimerie
# to be kept in an archive, unchanged for years.
export-pdf-archive = L’archivage
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Presse
# Offset on coated paper, the usual in Europe.
export-press-coated = Papier couché
export-press-coated-older = Papier couché, ancienne norme
export-press-uncoated = Papier non couché
export-press-uncoated-older = Papier non couché, ancienne norme
export-press-yellowish = Papier non couché jaunâtre
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Offset à bobines, papier couché
export-press-lightweight = Offset à bobines, papier couché léger
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Héliogravure, papier magazine
export-press-newsprint = Papier journal
export-press-newsprint-america = Papier journal, Amérique du Nord
export-press-coated-america = Papier couché, Amérique du Nord
export-press-web-america = Offset à bobines, Amérique du Nord
export-press-web-america-lower = Offset à bobines, qualité inférieure, Amérique du Nord
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Avec Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Ajoutés
# A profile is the file in which a printer says how their press prints.
export-press-add = Ajouter un profil…
export-press-add-title = Ajouter le profil d’une presse
# The kind of file in the dialog that asks for one.
export-press-filter = Profils de couleurs
export-press-add-failed = Le profil n’a pas pu être ajouté.
export-marks-cut = Traits de coupe
export-marks-folds = Traits de pliage
export-black-over = Noir en surimpression
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Fond perdu : { $mm } mm
export-past-none = Pas de fond perdu
export-lacks-looking = Examen des pages…
export-lacks-failed = Les pages n’ont pas pu être examinées.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Page { $pages }
    [many] Pages { $pages }
   *[other] Pages { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages } : une image, { $name }, a { $dots } points par pouce, et une presse en demande { $asked }.
export-lack-not-sharp-nameless = { $pages } : une image a { $dots } points par pouce, et une presse en demande { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages } : quelque chose atteint { $sides } de la page, où il n’y a pas de fond perdu.
export-lack-edge-nowhere = { $pages } : quelque chose atteint { $sides } de la page, et les pages n’ont pas de fond perdu.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages } : des mots se trouvent à moins de { $mm } mm du bord de la page ({ $sides }), là où elle est coupée, et risquent d’être coupés.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Page { $page } : le cadre de « { $name } » n’affiche pas tout son texte.
export-short-element-things = Page { $page } : le cadre de « { $name } » n’affiche pas tout ce qu’il contient.
# $kind: what the box has: table, formula or picture.
export-short-figure = Page { $page } : { $kind ->
    [table] un tableau
    [formula] une formule
   *[picture] une image
} de « { $name } » ne tient pas dans son cadre.
export-short-figure-nameless = Page { $page } : { $kind ->
    [table] un tableau
    [formula] une formule
   *[picture] une image
} ne tient pas dans son cadre.
export-short-box = Page { $page } : un cadre n’affiche pas tout ce qu’il contient.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Page { $page } : { $kind ->
    [table] un tableau
    [formula] une formule
    [picture] une image
   *[text] du texte
} de « { $name } » dépasse le bas de la page.
export-short-past-nameless = Page { $page } : { $kind ->
    [table] un tableau
    [formula] une formule
    [picture] une image
   *[text] du texte
} dépasse le bas de la page.
export-short-past-turned = Page { $page } : un tableau tourné sur le côté dans « { $name } » dépasse le bord de la page.
export-short-past-turned-nameless = Page { $page } : un tableau tourné sur le côté dépasse le bord de la page.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Page { $page } : une équation de « { $name } » est plus large que son cadre, et en dépasse le bord.
export-short-past-wide-nameless = Page { $page } : une équation est plus large que son cadre, et en dépasse le bord.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Tout n’est pas imprimé
export-short-print = Imprimer quand même
export-side-top = le haut
export-side-foot = le bas
export-side-left = le côté gauche
export-side-right = le côté droit
# The edge away from the spine, of a page that faces another.
export-side-outer = le côté extérieur

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Un livret
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = À imprimer recto verso, en retournant sur le petit côté.
export-booklet-title = Imprimer en livret
export-booklet-paper = Papier
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Déplacer les pages intérieures vers le pli
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Pour un livret qui est coupé après avoir été agrafé.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Indiquer par
export-booklet-weight = Grammage
export-booklet-thickness = Épaisseur
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Composition des pages…
export-booklet-failed = Les pages n’ont pas pu être composées.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Une page sur une feuille
        [many] { $pages } pages sur une feuille
       *[other] { $pages } pages sur une feuille
    }
    [many] { $pages } pages sur { $sheets } feuilles
   *[other] { $pages } pages sur { $sheets } feuilles
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Les pages sont réduites à { $percent } % de leur taille, pour tenir sur une demi-feuille.
export-booklet-empty = { $count ->
    [one] Une page vide à la fin.
    [many] { $count } pages vides à la fin.
   *[other] { $count } pages vides à la fin.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Les pages les plus intérieures sont déplacées de { $mm } mm vers le pli.
export-booklet-printer = L’imprimante imprime
export-booklet-printer-both = Recto verso
export-booklet-printer-one = Recto seulement
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Dans la fenêtre de l’imprimante, imprimez recto verso, en retournant sur le petit côté.
export-booklet-fronts-first = Les rectos des feuilles sont imprimés d’abord, puis leurs versos.
export-booklet-print = Imprimer…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Les rectos sont imprimés. Retournez la pile, et remettez-la dans l’imprimante.
export-booklet-print-backs = Imprimer les versos…
