# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tableau
tables-size = { $rows ->
        [one] { $rows } ligne
        [many] { $rows } lignes
       *[other] { $rows } lignes
    }, { $columns ->
        [one] { $columns } colonne
        [many] { $columns } colonnes
       *[other] { $columns } colonnes
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Les { $shown } premières sont affichées.

## The bar over a table, and the menu on its cells.

tables-row = Ligne
tables-row-above = Une ligne au-dessus
tables-row-below = Une ligne au-dessous
tables-row-remove = Retirer la ligne
tables-column = Colonne
tables-column-before = Une colonne avant
tables-column-after = Une colonne après
tables-column-remove = Retirer la colonne
tables-join = Fusionner les cellules
tables-split = Scinder la cellule
tables-headings = En-têtes
tables-first-row-headings = Ligne d’en-tête
tables-first-column-headings = Colonne d’en-tête
tables-cell-stands = Alignement
tables-left = À gauche
tables-middle = Au centre
tables-right = À droite
tables-the-table = Propriétés du tableau…
tables-remove = Retirer le tableau

## The panel of what can be said of a table as a whole.

tables-width = Largeur
tables-width-needed = Automatique
tables-width-half = La moitié
tables-width-three-quarters = Trois quarts
tables-width-whole = Entière

## A table asked for by its size.

tables-ask = Insérer un tableau
tables-ask-heading = Un tableau
tables-ask-grid = Taille du tableau
tables-ask-by = { $rows } sur { $columns }
tables-ask-rows = Lignes
tables-ask-columns = Colonnes
tables-ask-put = Insérer

## A table from a file.

tables-from-file = Un tableau depuis un fichier
tables-sheet = Feuille
# A sheet of a file that has no name of its own.
tables-sheet-number = Feuille { $number }
tables-first-rows = Aperçu
tables-caption = Légende
tables-caption-placeholder = Légende
tables-header-row = Ligne d’en-tête
tables-header-column = Colonne d’en-tête
tables-numbers-right = Les colonnes de nombres sont alignées à droite.
tables-put = Insérer
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Choisir un tableau
# What the files that can be chosen there are called.
tables-files = Tableaux
tables-unreadable = { $file } n’a pas pu être lu comme tableau
tables-paste-rows = Le texte a { $rows } lignes. Un tableau dans un texte peut en avoir { $most } au plus : ce n’est pas un tableur. Rien n’a été collé.
tables-paste-columns = Le texte a { $columns } colonnes. Un tableau dans un texte peut en avoir { $most } au plus : ce n’est pas un tableur. Rien n’a été collé.
tables-cannot-stand = Un tableau ne peut pas se placer ici
tables-drop-on-text = Déposez un tableau sur le texte auquel il appartient

## Shown by the stylesheet, where the page has no element for the words.
