# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Image
figures-width = Largeur
figures-width-third = Un tiers
figures-width-half = La moitié
figures-width-three-quarters = Trois quarts
figures-width-whole = Entière
figures-shows = Description
figures-shows-placeholder = Décrivez l’image
figures-another-picture = Une autre image…
figures-remove = Retirer l’image
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Légende
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Légende courte
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Choisir une image
# What the files that can be chosen there are called.
figures-picture-files = Images

## The images of the library, as the text reads them.

figures-picture-not-taken = L’image n’a pas pu être ajoutée
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Une image ne peut pas se placer ici
figures-picture-not-kept = La légende n’a pas pu être gardée

## Where a figure, a table or an equation stands.

figures-stands = Position
figures-stands-in-row = à côté d’autres, en rangée
figures-stands-alone = De nouveau à part
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Position
    }
figures-side-format = Comme le type de document
figures-side-left = À gauche
figures-side-middle = Au milieu
figures-side-right = À droite
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = Le type de document place les { $kind ->
        [figure] images
        [table] tableaux
       *[equation] équations
    } { $side ->
        [left] à gauche
        [right] à droite
       *[center] au milieu
    }{ $flow ->
        [around] , avec le texte autour
        [apart] , à part du texte
       *[none] {""}
    }.
figures-text = Texte
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Habillage
    }
figures-flow-format = Comme le type de document
figures-flow-around = Coule autour
figures-flow-apart = Reste à l’écart
figures-beside = Placer à côté de ce qui précède

## A formula in the line, and an equation on a line of its own.

figures-formula = Formule
figures-equation = Équation
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Une équation ne peut pas se placer ici
figures-formula-field = Formule (TeX)
figures-formula-empty = Ce qui est écrit s’affiche ici tel qu’il se présentera.
figures-formula-hint = Écrite comme en TeX. Entrée quand c’est fini, Échap pour la laisser comme elle était.
figures-equation-hint = Écrite comme en TeX. Entrée quand c’est fini, Maj+Entrée pour une nouvelle ligne, Échap pour la laisser comme elle était.
figures-formula-unread = La formule n’a pas pu être lue.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Les formules ne peuvent pas être affichées : { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formule
figures-equation-blank = Une équation

## What can be put into a formula by pressing.

figures-sign-raised = Exposant
figures-sign-lowered = Indice
figures-sign-fraction = Fraction
figures-sign-root = Racine
figures-sign-sum = Somme
figures-sign-integral = Intégrale
figures-sign-brackets = Grandes parenthèses
figures-sign-alpha = alpha
figures-sign-beta = bêta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Inférieur ou égal
figures-sign-greater-or-equal = Supérieur ou égal
figures-sign-not-equal = Différent
figures-sign-nearly-equal = À peu près égal
figures-sign-times = Multiplié par
figures-sign-plus-or-minus = Plus ou moins
figures-sign-arrow = Flèche
figures-sign-infinity = Infini
figures-sign-words = Texte
figures-may-break = Peut se couper ici
figures-may-break-not-here = Une formule ne peut pas se couper dans une fraction, dans des accolades ou dans de grandes parenthèses.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Affiché comme
figures-form-full = Le mot et le numéro
figures-form-number = Le numéro seul
figures-form-equation = Le numéro tel qu’il est à côté de l’équation
figures-form-its-number = Son numéro
figures-form-its-name = Son nom
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Son numéro de page
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = page de { $what }
# The same of words in a text that are made a target.
figures-page-of-words = page de « { $words } »
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } à « { $words } »
figures-go-to = Aller à ce qu’il désigne
figures-pointed-gone = Ce que ce renvoi désigne n’est plus dans le document
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Ce à quoi ceci renvoie n’a pas de numéro
figures-point-elsewhere = Renvoyer à autre chose…

## Choosing what a cross-reference refers to.

figures-targets = Choisir à quoi renvoyer
figures-targets-placeholder = Image, tableau, équation, partie ou endroit du texte
figures-targets-search = Rechercher ce à quoi renvoyer
figures-targets-results = Résultats
figures-targets-figures = Images
figures-targets-tables = Tableaux
figures-targets-equations = Équations
figures-targets-parts = Parties du document
figures-targets-words = Endroits du texte
figures-targets-figure-unsaid = Une image sans légende
figures-targets-table-unsaid = Un tableau sans légende
figures-targets-no-match = Rien trouvé
figures-targets-none = Il n’y a encore rien à quoi renvoyer : ni image, ni tableau, ni équation numérotée, ni partie qui ait un nom, ni mots dont on ait fait une cible.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Par son numéro de page

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Numéro de page
figures-field-pages = Nombre de pages
figures-field-title = Titre
figures-field-subtitle = Sous-titre
figures-field-author = Auteur
figures-field-date = Date
figures-field-place = Lieu
figures-field-affiliation = Affiliation
figures-field-email = Courriel
figures-field-publisher = Éditeur
figures-field-edition = Édition
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Page du cadre suivant
figures-field-previous = Page du cadre précédent
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Pages des notes
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Numéro d’ordre
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level } : nom
figures-field-level-number = { $level } : numéro
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Niveau { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Nom
figures-field-number = Numéro
# Over how a count can be written: 1, i, a.
figures-field-written = Écrit comme
# Which field it is, in the menu of a field in the text.
figures-field-shows = Affiche
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Avant et après…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Avant et après { $field }
figures-field-before = Avant
figures-field-after = Après

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = L’image n’est pas sur cet appareil
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = L’image n’a pas pu être lue : { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versions
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
