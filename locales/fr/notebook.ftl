# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Extraits
notebook-add-files = Ajouter des fichiers…
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Les extraits ont été écrits par une version plus récente de Glaukopis. Mettez Glaukopis à jour pour les ouvrir.
notebook-redo = Rétablir
notebook-name = Nom
notebook-write = Écrivez, ou collez ce que vous avez trouvé

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Ouvrir { $name }
notebook-file-not-here = Le fichier n’est pas sur cet appareil

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Certains fichiers n’ont pas pu être recueillis

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Ajouté aux extraits
notebook-from-file-not-added = N’a pas pu être ajouté aux extraits

## Sources

notebook-source-none = Aucune source
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° O

notebook-sources = Sources
notebook-source-reference = Référence
notebook-source-url = Adresse
notebook-source-page-title = Titre
notebook-source-place = Lieu
notebook-source-words = D’où cela vient
notebook-source-file-name = Nom
notebook-source-file-changed = Dernière modification
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Prise
notebook-source-file-where = Où
# A source that is an element of another project, which this was copied from (record 0142).
notebook-source-element-line = { $name }, dans { $project }
notebook-source-element-project = Projet
notebook-source-element = Élément
notebook-source-copied = Copié

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Provenance
notebook-about = À propos
# Of a web page: the day it was read.
notebook-source-read = Lecture
# The way a snippet came: one of notebook-way-….
notebook-about-way = Arrivé
# Of a snippet imported from another program: the program.
notebook-about-program = Programme
notebook-about-device = Appareil
notebook-about-writer = Recueilli par
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Application
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Fenêtre
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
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
notebook-way-shared = Partagé depuis un téléphone
notebook-way-camera = Appareil photo d’un téléphone
notebook-way-screen = Découpé de l’écran
notebook-way-read = Lu dans un fichier
notebook-way-import = Importé

## Folders and tags (the folders are the boxes of the code: record 0159)

# The first folder, where everything lands, until it is given a name.
notebook-box-unsorted = Non classés
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Ajouter une étiquette
notebook-tag-take-away = Retirer { $tag }
notebook-tags-offered = Étiquettes

## Finding, and starting texts

# Words read in the images of snippets, kept for finding.
notebook-read-text = Lire le texte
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
notebook-pdf-failed = Aucun PDF n’a pu être créé à partir de { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Sans ses détails
notebook-without-details-nothing = Le fichier ne dit rien de lui-même qui puisse être retiré
notebook-without-details-failed = La copie sans ses détails n’a pas pu être créée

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

notebook-pane-a-picture = Une image
notebook-pane-picture-not-moved = { $name } n’a pas pu être placé parmi les fichiers de la bibliothèque

## The window of a snippet of its own (record 0109)

notebook-note-window-add-file = Ajouter un fichier…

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

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-snippets = Pages vers les extraits…
notebook-pages-title = Pages de « { $name } » vers les extraits
# Under the title of the dialog.
notebook-pages-beside = Une pile est créée, avec un extrait pour chaque page.
notebook-pages-range = Pages
notebook-pages-counting = Comptage des pages…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Toutes, une page
    [many] Toutes les { $count } pages
   *[other] Toutes les { $count } pages
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = De
notebook-pages-to = à
notebook-pages-resolution = Résolution, en points par pouce
# Under the resolution.
notebook-pages-scans = Une page qui est une numérisation garde l’image qu’elle est.
notebook-pages-go = Créer la pile
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Création des images des pages de « { $name } »…
notebook-pages-progress = Création des images des pages de « { $name } », page { $done } sur { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Page { $number }
# The message when the stack is made.
notebook-pages-made = { $count ->
    [one] Une pile d’une page a été créée
    [many] Une pile de { $count } pages a été créée
   *[other] Une pile de { $count } pages a été créée
}
notebook-pages-left-out = { $count ->
    [one] Une page n’a pas pu être dessinée.
    [many] { $count } pages n’ont pas pu être dessinées.
   *[other] { $count } pages n’ont pas pu être dessinées.
}
notebook-pages-failed = Les pages de « { $name } » n’ont pas pu former une pile

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Modifier
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = L’image est modifiée

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = L’image est scindée en deux

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Scinder les pages…
notebook-split-pages-title = Scinder les pages de « { $name } »
notebook-split-pages-title-selected = Scinder les pages des images sélectionnées
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = les images sélectionnées
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } sur { $count } à scinder
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Une incertaine
    [many] { $count } incertaines
   *[other] { $count } incertaines
}
notebook-split-pages-not-sure = Pas sûr de l’endroit du pli
notebook-split-pages-alike = Au même endroit pour toutes
notebook-split-pages-order = Ordre des pages
notebook-split-pages-left-first = Page de gauche d’abord
notebook-split-pages-right-first = Page de droite d’abord
notebook-split-pages-cut-away = Couper
notebook-split-pages-cut-none = Rien
notebook-split-pages-cut-little = Un peu
notebook-split-pages-cut-more = Plus
notebook-split-pages-go = Scinder
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Scinder cette image
notebook-split-pages-large = Afficher en grand
notebook-split-pages-back = Retour à toutes les images
notebook-split-pages-previous = L’image précédente
notebook-split-pages-next = L’image suivante
notebook-split-pages-images = Les images
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Recherche du pli de « { $name } », image { $done } sur { $count }
notebook-split-working = Scission des pages de « { $name } », image { $done } sur { $count }
notebook-split-failed = Les pages de « { $name } » n’ont pas pu être scindées
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (pages)
notebook-split-pages-stack = Pages
notebook-split-left-whole = { $count ->
    [one] Une image n’a pas pu être scindée, et s’y trouve entière.
    [many] { $count } images n’ont pas pu être scindées, et s’y trouvent entières.
   *[other] { $count } images n’ont pas pu être scindées, et s’y trouvent entières.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Redresser chaque page

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Modification des images de « { $name } », image { $done } sur { $count }
notebook-edit-all-failed = Les images de « { $name } » n’ont pas pu être modifiées
notebook-edit-all-done = { $count ->
    [one] Une image est modifiée
    [many] { $count } images sont modifiées
   *[other] { $count } images sont modifiées
}
notebook-edit-all-left = { $count ->
    [one] Une image n’a pas pu être modifiée, et est comme avant.
    [many] { $count } images n’ont pas pu être modifiées, et sont comme avant.
   *[other] { $count } images n’ont pas pu être modifiées, et sont comme avant.
}
