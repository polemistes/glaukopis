# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Extraits
notebook-notes = Extraits
notebook-note = Extrait
notebook-search = Rechercher dans les extraits
notebook-search-clear = Effacer la recherche
notebook-new-note = Nouvel extrait
notebook-add-files = Ajouter des fichiers…
notebook-add-files-title = Ajouter des fichiers aux extraits
notebook-empty = Pas encore d’extraits
    .text = Recueillez ici ce qui se présente, en dehors de tous les projets : mots, images et fichiers, chacun un extrait qui garde d’où il vient.
notebook-unreadable = Les extraits n’ont pas pu être lus
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Les extraits ont été écrits par une version plus récente de Glaukopis. Mettez Glaukopis à jour pour les ouvrir.
notebook-nothing-found = Aucun extrait trouvé
notebook-empty-note = Extrait vide
# What a stack is called that has no name.
notebook-stack = Pile
notebook-resize-list = Largeur de la liste des extraits
notebook-choose = Choisissez un extrait, ou faites-en un nouveau
notebook-selected = { $count } extraits sélectionnés
notebook-deleted = { $count ->
    [one] Extrait supprimé
    [many] { $count } extraits supprimés
   *[other] { $count } extraits supprimés
}
notebook-redo = Rétablir
notebook-name = Nom
notebook-write = Écrivez, ou collez ce que vous avez trouvé
# What became of a snippet: "Used in ‹project› · quotation".
notebook-went = Ce qu’il est devenu
notebook-used-in = Utilisé dans
notebook-went-text = texte
notebook-went-quotation = citation
notebook-went-figure = image
notebook-went-reference = référence
notebook-went-file = fichier
notebook-went-element = élément
# How a box is shown: as its surface, or as a list.
notebook-shown-as = Affichage
notebook-surface = Surface
notebook-list = Liste
notebook-close-note = Fermer l’extrait
notebook-resize-column = Largeur des boîtes
notebook-resize-note = Largeur de l’extrait
notebook-box-empty = Aucun extrait dans cette boîte
# What the plugin for Firefox handed over has arrived.
notebook-arrived = Ajouté aux extraits
notebook-arrived-from = Ajouté aux extraits : { $title }
notebook-arrived-many = { $count ->
    [one] Une chose ajoutée aux extraits
    [many] { $count } choses ajoutées aux extraits
   *[other] { $count } choses ajoutées aux extraits
}

## A snippet and its text

# The first box of Snippets, named so in the copy of Snippets written as Org until it is given a name.
notebook-org-first-box = Non classés

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Ouvrir { $name }
notebook-file-not-here = Le fichier n’est pas sur cet appareil

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Certains fichiers n’ont pas pu être recueillis

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Ajouté aux extraits
notebook-from-file-not-added = N’a pas pu être ajouté aux extraits

# A picture pasted or dropped into the text of a snippet, which holds text only, made a snippet of its own beside it.
notebook-picture-beside = L’image est un extrait à part

## Sources

notebook-source-none = Aucune source
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° O

notebook-sources = Sources
notebook-source = Source
notebook-source-sort = Ce que c’est
notebook-source-web = Page web
notebook-source-reference = Référence
notebook-source-other = Autre
notebook-source-url = Adresse
notebook-source-page-title = Titre
notebook-source-choose-reference = Choisir une référence…
notebook-source-place = Lieu
notebook-source-words = D’où cela vient
notebook-source-file-name = Nom
notebook-source-file-changed = Dernière modification
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Prise
notebook-source-file-where = Où
notebook-source-make-reference = Faire une référence
notebook-source-in-library = Dans la bibliothèque :
notebook-source-passages = Ce qui en a été recueilli
notebook-source-changed = Modifié depuis qu’il a été recueilli. Il disait :
notebook-source-bring-back = Ramener
notebook-source-own-words = Mes propres mots

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Provenance
notebook-about = À propos
notebook-source-add = Ajouter une source
# Of a web page: the day it was read.
notebook-source-read = Lecture
notebook-about-made = Recueilli
# The way a snippet came: one of notebook-way-….
notebook-about-way = Arrivé
# Of a snippet imported from another program: the program.
notebook-about-program = Programme
notebook-about-device = Appareil
notebook-about-writer = Recueilli par
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Application
notebook-about-camera = Appareil photo
# Of an image: its width and height in pixels.
notebook-about-pixels = Taille
# Of a photograph: which way the camera was held.
notebook-about-turned = Orientation
notebook-about-caption = Légende
notebook-way-written = Écrit ici
notebook-way-pasted = Collé
notebook-way-file = Un fichier
notebook-way-selection = Sélection dans Firefox
notebook-way-area = Partie d’une page dans Firefox
notebook-way-image = Image dans Firefox
notebook-way-page = Page dans Firefox
notebook-way-window = Fenêtre d’un extrait
notebook-way-shared = Partagé depuis un téléphone
notebook-way-camera = Appareil photo d’un téléphone
notebook-way-read = Lu dans un fichier
notebook-way-import = Importé

## Boxes and tags

notebook-all-notes = Tous les extraits
notebook-boxes = Boîtes
# The first box, where everything lands, until it is given a name.
notebook-box-unsorted = Non classés
notebook-box-new = Nouvelle boîte
notebook-box-name = Nom de la boîte
notebook-box-receives = Les extraits venus de l’extérieur arrivent ici
notebook-box-delete-title = Supprimer { $name } ?
notebook-box-delete-message = { $count ->
    [one] L’extrait qu’elle contient va dans { $first }.
    [many] Les { $count } extraits qu’elle contient vont dans { $first }.
   *[other] Les { $count } extraits qu’elle contient vont dans { $first }.
}
notebook-move-to = Déplacer vers
notebook-tags = Étiquettes
notebook-tag-name = Nom de l’étiquette
notebook-tag-remove = Retirer de tous les extraits
notebook-tag-remove-title = Retirer { $tag } de tous les extraits ?
notebook-tag-remove-message = { $count ->
    [one] Un extrait la porte.
    [many] { $count } extraits la portent.
   *[other] { $count } extraits la portent.
}
notebook-tag-merge-title = Renommer { $from } en { $to } ?
notebook-tag-merge-message = { $from } et { $to } ne feront plus qu’une étiquette.
notebook-tags-off = Tout afficher, quelles que soient les étiquettes
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Ajouter une étiquette
notebook-tag-take-away = Retirer { $tag }
notebook-tags-offered = Étiquettes
notebook-join = Fusionner
notebook-joined = { $count } extraits fusionnés
notebook-divide = Diviser

## The surface

notebook-surface-of-box = Surface de la boîte
notebook-surface-not-placed = Pas encore placés
notebook-surface-empty-note = Extrait vide
notebook-surface-new-note-here = Nouvel extrait ici
notebook-surface-show-all = Tout afficher
notebook-surface-link-handle = Faire glisser vers un autre extrait pour les lier

## Stacks (docs/plans/snippets-and-stacks.md, stage 2)

# The command that makes one stack of the snippets and stacks selected; notebook-stack is the name of a stack that has none.
notebook-make-stack = Empiler
notebook-take-apart = Dégrouper
notebook-stack-fold = Replier
notebook-stack-unfold = Déplier
notebook-stack-menu = Menu
notebook-stack-count = { $count ->
    [one] Un extrait
    [many] { $count } extraits
   *[other] { $count } extraits
}
notebook-stack-deleted = { $count ->
    [one] Pile supprimée
    [many] { $count } piles supprimées
   *[other] { $count } piles supprimées
}
# Snippets and stacks deleted together.
notebook-deleted-together = { $count } extraits et piles supprimés
# A snippet in a list that is searched or filtered, which lies in a stack.
notebook-in-stack = Dans { $name }
# A stack opened alone: the way back, and where it lies.
notebook-stack-back = Retour
notebook-stack-path = Où se trouve la pile
notebook-stack-name = Nom de la pile
notebook-stack-empty = Rien dans cette pile

## Finding, and starting texts

# How the list of snippets is sorted, in a menu at a button beside the filters.
notebook-sort = Trier
notebook-sort-made = Les plus récents d’abord
notebook-sort-name = Par nom

# The filters of the list, in a window at a button beside the field that finds.
notebook-filters = Filtrer
notebook-filters-on = { $count ->
    [one] Filtre : { $count } actif
    [many] Filtre : { $count } actifs
   *[other] Filtre : { $count } actifs
}
notebook-filter-kind = Type
notebook-filter-kind-all = Tous
notebook-filter-text = Texte
notebook-filter-image = Image
notebook-filter-link = Un lien vers un autre extrait
notebook-filter-collected = Recueilli
notebook-filter-from = De
notebook-filter-to = À
notebook-filter-came = Provenance
notebook-filter-web = Une page web
notebook-filter-reference = Une référence
notebook-filter-file-source = Un fichier
notebook-filter-other = Autre
notebook-filter-no-source = Aucune source
notebook-filter-unseen = Non consulté
notebook-filter-use = Utilisation
notebook-filter-use-all = Tous
notebook-filter-used = Utilisé dans un projet
notebook-filter-unused = Non utilisé
notebook-filter-clear = Effacer les filtres
notebook-nothing-passes = Aucun extrait de la vue ne passe les filtres.
# A snippet taken in that has not been looked at: the dot before its name.
notebook-unseen = Non consulté
# Words read in the images of snippets, kept for finding.
notebook-read-text = Lire le texte
notebook-read-again = Lire de nouveau
notebook-text-read = Texte lu
notebook-reading = { $count ->
    [one] Lecture de { $name }…
    [many] Lecture de { $name } ({ $done } sur { $count })…
   *[other] Lecture de { $name } ({ $done } sur { $count })…
}
notebook-reading-stop = Arrêter
notebook-read-done = { $count ->
    [one] Le texte de l’image a été lu
    [many] Le texte de { $count } images a été lu
   *[other] Le texte de { $count } images a été lu
}
notebook-read-failed = Le texte de { $name } n’a pas pu être lu
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = En faire du texte
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (texte)
notebook-made-text = { $count ->
    [one] Un extrait de texte a été créé
    [many] { $count } extraits de texte ont été créés
   *[other] { $count } extraits de texte ont été créés
}
notebook-made-text-none = Aucun mot n’a été lu dans ces images
notebook-make-pdf = Créer un PDF
notebook-making-pdf = { $count ->
    [one] Création d’un PDF de { $name }…
    [many] Création d’un PDF de { $name } ({ $done } sur { $count })…
   *[other] Création d’un PDF de { $name } ({ $done } sur { $count })…
}
notebook-pdf-made = { $count ->
    [one] Un PDF d’une page a été créé
    [many] Un PDF de { $count } pages a été créé
   *[other] Un PDF de { $count } pages a été créé
}
notebook-pdf-without-words = Il n’a aucun mot sous ses pages : Tesseract, qui les lit, n’est pas installé.
notebook-pdf-failed-pages = { $count ->
    [one] Les mots d’une page n’ont pas pu être lus.
    [many] Les mots de { $count } pages n’ont pas pu être lus.
   *[other] Les mots de { $count } pages n’ont pas pu être lus.
}
notebook-pdf-left-out = { $count ->
    [one] Une image n’a pas pu devenir une page.
    [many] { $count } images n’ont pas pu devenir des pages.
   *[other] { $count } images n’ont pas pu devenir des pages.
}
notebook-pdf-failed = Aucun PDF n’a pu être créé à partir de { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Sans ses détails
notebook-without-details-done = L’extrait montre { $name }
notebook-without-details-nothing = Le fichier ne dit rien de lui-même qui puisse être retiré
notebook-without-details-failed = La copie sans ses détails n’a pas pu être créée
# Starting texts: a new snippet that begins with lines given.
notebook-new-note-from = Nouvel extrait à partir d’un texte de départ
notebook-starts = Textes de départ…
notebook-starts-title = Textes de départ
notebook-start-new = Nouveau
notebook-start-unnamed = Sans nom
notebook-start-name = Nom
notebook-start-lines = Lignes
notebook-start-kind = Ses lignes sont
notebook-start-up = Monter
notebook-start-down = Descendre
notebook-start-none = Pas encore de textes de départ.
notebook-start-delete-title = Supprimer { $name } ?
notebook-start-delete-message = Les extraits commencés avec lui restent tels qu’ils sont.

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are snippets (notebook-import-done).
notebook-import = Importer des notes…
notebook-import-title = Importer des notes
notebook-import-folder = Un dossier…
notebook-import-file = Un fichier…
notebook-import-programs = Un dossier d’Obsidian, de Joplin, de Notion, de Bear, de Google Keep ou de OneNote, ou de Markdown et de texte ; un fichier d’Evernote (.enex) ou de OneNote (.one), ou un seul fichier Markdown.
notebook-import-choose-folder = Choisir un dossier de notes
notebook-import-choose-file = Choisir un fichier de notes
notebook-import-filter = Notes
notebook-import-kind = { $kind ->
    [obsidian] Notes d’Obsidian
    [joplin] Notes de Joplin
    [notion] Notes de Notion
    [bear] Notes de Bear
    [evernote] Notes d’Evernote
    [keep] Notes de Google Keep
    [onenote] Notes de OneNote
   *[markdown] Fichiers Markdown et texte
}
notebook-import-count = { $count ->
    [one] Une note
    [many] { $count } notes
   *[other] { $count } notes
}
notebook-import-files = { $count ->
    [0] aucune image ni aucun fichier
    [one] une image ou un fichier
    [many] { $count } images et fichiers
   *[other] { $count } images et fichiers
}
notebook-import-none = Aucune note n’a été trouvée ici.
notebook-import-to-know = À savoir
notebook-import-unread = Cela n’a pas pu être lu comme des notes.
notebook-import-do = Importer
notebook-import-reading = Lecture de { $done } sur { $count } : { $name }
notebook-import-stop = Arrêter
notebook-import-done = { $count ->
    [one] Un extrait importé dans { $box }
    [many] { $count } extraits importés dans { $box }
   *[other] { $count } extraits importés dans { $box }
}
notebook-import-nothing = Rien à importer n’a été trouvé
notebook-import-problems = { $count ->
    [one] Une chose n’a pas pu être lue : { $first }
    [many] { $count } choses n’ont pas pu être lues : { $first }
   *[other] { $count } choses n’ont pas pu être lues : { $first }
}

## The list in the document pane, and what goes into a text

notebook-between = Entre les côtés et les extraits
notebook-pane-find = Trouver un extrait
notebook-pane-open = Ouvrir les extraits
notebook-pane-unread = Les extraits n’ont pas pu être lus
notebook-pane-empty = Pas encore d’extraits
notebook-pane-nothing-found = Aucun extrait ne contient ces mots
notebook-pane-drag = Faites glisser un extrait ou une pile parmi les éléments, ou dans un texte.
notebook-pane-used = Utilisés dans ce projet
notebook-pane-put-into-text = Mettre dans le texte
# A text snippet put into the text as paragraphs of the kind Quotation, with the citation of its sources.
notebook-pane-put-quotation = Mettre comme citation
notebook-pane-open-note = Ouvrir dans les extraits
notebook-pane-a-picture = Une image
# A source made a reference of the library, as what was taken from it went into a text.
notebook-pane-reference-made = Ajoutée à la bibliothèque : { $title }
notebook-pane-reference-not-made = { $source } n’a pas pu être ajoutée à la bibliothèque
notebook-pane-picture-not-moved = { $name } n’a pas pu être placé parmi les fichiers de la bibliothèque
notebook-pane-file-not-into-text = Un fichier ne se met pas dans un texte
notebook-pane-not-into-text = L’extrait n’a pas pu être mis dans le texte
notebook-pane-not-into-map = Les extraits n’ont pas pu être mis dans la carte

## The window of a snippet of its own (record 0109)

notebook-note-window-placeholder = Écrivez un extrait
notebook-note-window-send = Vers les extraits
notebook-note-window-add-file = Ajouter un fichier…
# A button in the row of the window of a snippet: takes away everything written in the snippet, so that it is empty. Undo brings it back.
notebook-note-window-clear = Vider l’extrait
notebook-note-window-not-sent = L’extrait n’a pas pu être envoyé
# Said in a window of a snippet that stays when its snippet is sent, as on a phone, whose one window cannot go: the field is empty again.
notebook-note-window-sent = L’extrait est envoyé

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Mis dans les fichiers
    [many] { $count } fichiers mis dans les fichiers
   *[other] { $count } fichiers mis dans les fichiers
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } n’a pas pu être mis dans les fichiers

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Auteur
# When the page was published, as the page wrote it.
notebook-about-published = Publication
# The name of the website.
notebook-about-site = Site
notebook-about-language = Langue
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adresse des mots
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adresse de l’image
