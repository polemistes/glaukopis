# The settings.

settings-title = Réglages
settings-error-system = Quelque chose de l’application n’a pas pu être lu
settings-error-read = Les réglages n’ont pas pu être lus
settings-error-save = Les réglages n’ont pas pu être enregistrés
settings-error-fonts = Les polices de cet ordinateur n’ont pas pu être énumérées
settings-error-templates = Les types de document n’ont pas pu être énumérés
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Les réglages n’ont pas pu être lus, et sont mis de côté sous le nom { $path } ; les réglages par défaut sont utilisés
settings-set-aside-person = Les réglages n’ont pas pu être lus, et sont mis de côté sous le nom { $path } ; les réglages par défaut sont utilisés, et cet appareil est une nouvelle personne dans l’historique des projets

## Appearance

settings-appearance = Apparence
settings-theme = Couleurs
settings-theme-system = Comme le système
settings-theme-light = Clair
settings-theme-dark = Sombre
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Doux
settings-theme-own = Les vôtres
settings-own = Vos propres couleurs
settings-own-paper = Papier
settings-own-ink = Encre
settings-own-accent = Accent
settings-own-gold = Seconde voix
settings-own-begin = Partir de
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Difficile à lire : l’encre est à { $ink } pour 1 sur le papier et l’accent à { $accent } pour 1 ; 4,5 et 3 ou plus se lisent bien.
settings-text-size = Taille de votre texte dans l’éditeur
settings-editor-font = Police de l’éditeur
settings-editor-font-default = Comme l’interface (Literata)
# How the text of a map shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Structure du document
settings-text-depth-numbers = Numéros
settings-text-depth-dots = Points
settings-text-depth-indent = En retrait, avec des lignes
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Numéros des titres
settings-heading-numbers-printed = Tels que le document les imprime
# Every box of the map numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Pour chaque élément
settings-heading-numbers-hidden = Masqués
settings-heading-numbers-text = Dans le texte
settings-heading-numbers-diagram = Dans le diagramme
settings-interface-size = Taille de l’interface
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Voix ambiguë d’un cœur qui, au zéphyr, préfère les jattes de kiwis.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Titre
settings-sample-subheading = Sous-titre
settings-sample-third = Un troisième niveau

## New documents

settings-new-documents = Nouveaux documents

## You

settings-you = Vos coordonnées
settings-first-name = Prénom
settings-last-name = Nom
settings-organization = Organisation
settings-position = Titre/Fonction
settings-address = Adresse
settings-phone = Téléphone
settings-email = Courriel
settings-orcid = ORCID
settings-orcid-problem = Un identifiant ORCID se compose de quatre groupes de quatre chiffres : 0000-0002-1825-0097.
settings-contact-problem = Cela ne ressemble pas à une adresse.
# Whether one's mark of how far one has read in the chat of a shared project is shown to the others.
settings-chat-read = Montrer aux autres ce que j’ai lu dans la discussion
settings-chat-read-on = Activé
settings-chat-read-off = Désactivé

## Programs: Pandoc and Typst

settings-programs = Programmes
settings-pandoc-need = Nécessaire pour l’aperçu et pour toute exportation.
settings-looking = Recherche…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Introuvable. { $need } Installez-le avec le gestionnaire de paquets de votre système, ou indiquez ci-dessous où il se trouve.
settings-program-old = Plus ancien que ce dont Glaukopis a besoin : { $least } ou plus récent.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = Le { $program } trouvé a besoin de macOS { $least } ou plus récent.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Où est { $program }
settings-program-found-by-itself = Trouvé de lui-même
settings-no-latex = Aucun LaTeX n’a été trouvé. Il n’est pas nécessaire : la source LaTeX peut être exportée sans lui, et le PDF est fait avec Typst.
settings-look-again = Chercher de nouveau
settings-error-programs = Les programmes n’ont pas pu être cherchés

## About

settings-about = À propos
settings-licence = Logiciel libre sous la GNU General Public License, version 3 ou ultérieure. Il est fourni sans garantie.
settings-data = Où tout est gardé
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Me prévenir quand une nouvelle version est sortie
settings-new-versions-on = Activé
settings-new-versions-off = Désactivé
# $version is the newer version, such as 0.2.12.
settings-new-version-out = La version { $version } de Glaukopis est sortie.
# The button that opens the web page of the installers.
settings-download-page = Page de téléchargement

## Language

settings-language = Langue
settings-language-interface = L’interface
settings-language-system = Comme le système ({ $language })
settings-language-texts = Langue des nouveaux textes
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Les mots de l’interface en { $language } n’ont pas pu être chargés

## The log of the runs.

settings-logs = Le journal

## What a line of the preview is: whether a chip at the edge of a page names it.

settings-page-chips-on = Activé
settings-page-chips-off = Désactivé

## The settings in plain words, stage 1: the defaults of new projects and documents, and the look chips.

# Whether a new project opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Vue par défaut des nouveaux projets
settings-default-type = Type de document par défaut
settings-default-look = Aspect par défaut
settings-default-style = Style de citation par défaut
# The first choice of each of the three defaults: none, so that a new document is of the plain type, and the type's look and style hold.
settings-default-none = Selon le type de document
# Whether a line of the preview, pressed, shows a chip at the edge of the page that says what it is and opens Look at it.
settings-look-chips = Afficher les pastilles d’aspect dans la fenêtre d’aperçu

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Modifier…
settings-data-move = Tout déplacer vers « { $path } »
settings-data-use = Utiliser ce qui est dans « { $path } »
settings-data-use-note = Ce qui est maintenant dans « { $path } » y reste, inutilisé.
settings-data-not-empty = Le dossier n’est pas vide.
settings-data-restart = Glaukopis se ferme et redémarre.
settings-data-move-button = Déplacer
settings-data-use-button = Utiliser
settings-data-copying = Copie… { $done } sur { $count } fichiers
settings-data-failed = Le dossier n’a pas pu être changé
# Snippets: the box that receives what is collected outside the page of Snippets, and what the names of snippets made without one begin with, the same on every device.
settings-snippets = Extraits
settings-snippets-receives = Les extraits venus de l’extérieur arrivent dans
settings-snippets-prefix = Les noms commencent par
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-snippets-images = Les images découpées sont gardées en
settings-snippets-quality = Qualité

# Firefox: telling Firefox of the helper of the plugin for Firefox (record 0102).
settings-firefox = Firefox
settings-firefox-set-up = Firefox est configuré
settings-firefox-not-set-up = Firefox n’est pas configuré
settings-firefox-other = Firefox est configuré pour une autre installation de Glaukopis
settings-firefox-set-up-button = Configurer
settings-firefox-remove = Retirer
settings-firefox-unread = Il n’a pas été possible de lire si Firefox est configuré
settings-firefox-not-set-up-error = Firefox n’a pas pu être configuré
settings-firefox-not-removed = La configuration de Firefox n’a pas pu être retirée
