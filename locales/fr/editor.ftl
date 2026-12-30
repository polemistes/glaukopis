# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Écriture
editor-italic = Italique
editor-bold = Gras
editor-small-capitals = Petites capitales
editor-superscript = Exposant
editor-subscript = Indice
editor-struck = Barré
editor-quotation = Citation
editor-list = Liste
editor-text = Texte
editor-numbered-list = Liste numérotée
editor-todo = À faire
editor-caption = Légende
editor-table-caption = Légende de tableau
editor-verse = Vers
editor-speaker = Locuteur
editor-direction = Didascalie

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Sélectionner ces paragraphes
editor-run-to-text = En faire du texte
editor-attribution = Attribution
editor-epigraph = Épigraphe
editor-headword = Entrée
editor-gloss = Glose
editor-code = Code
editor-break = Séparation
editor-draft = Note de travail
editor-foreign = Mots étrangers
editor-title-of-work = Titre d’œuvre
editor-term = Terme
editor-mention = Mention
editor-caption-number = Numéro de légende
editor-highlight = Surlignage
editor-underline = Souligné
editor-code-words = Code dans la ligne
editor-scene = Intitulé de scène
editor-action = Action
editor-character = Personnage
editor-dialogue = Dialogue
editor-parenthetical = Indication
editor-transition = Transition
editor-comment = Commentaire
editor-parallel = Deux textes côte à côte
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Ce qui a été copié ne peut pas se placer ici
# The same of what was dragged there.
editor-dragged-cannot-stand = Ce qui a été glissé ne peut pas se placer ici
editor-tab = Tabulation
editor-page-break = Saut de page
editor-column-break = Saut de colonne
editor-paragraph-kind = Type de paragraphe
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Type de paragraphe : { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Autres types de document
editor-kinds-mixed = Plusieurs
editor-kinds-make = Créer un type…
editor-kinds-change-own = Modifier un type à vous…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Aspect
editor-words-make = Créer un type de mots…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Mots ordinaires
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Langue
editor-language-of-text = La langue propre du texte
editor-language-other = Autre langue…
editor-language-other-title = La langue du passage
editor-language-tag = Code de langue
editor-language-no-tag = Ce n’est pas un code de langue : un code est par exemple « grc », « la » ou « de-CH ».
editor-language-unnamed = Une langue que le système ne sait pas nommer : le code est gardé tel qu’il est écrit.
editor-language-suggested = Langues souvent citées
editor-own-kind-new = Un type à vous
editor-own-kind-change = Modifier le type
editor-own-kind-name = Nom
editor-own-kind-name-taken = Il y a déjà un type de ce nom.
editor-own-kind-based-on = Fondé sur
editor-own-kind-look = Aspect
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Commence par
    .also = étiquette, numéro, préfixe, numéro d’ordre
editor-kind-key = Touche
    .also = raccourci, clavier
editor-kind-printed = Imprimé
    .also = note, brouillon, caché
editor-kind-as-written = Gardé comme écrit
    .also = code, littéral, espaces
editor-kind-menu = Menu Type de paragraphe
editor-kind-words-menu = Menu Type de mots
editor-own-kind-create = Créer
editor-own-kind-delete-title = Supprimer le type « { $name } » ?
editor-own-kind-delete-message = { $count ->
    [0] Aucun texte n’en est.
    [one] Ce qui en est dans un élément reste tel quel, et est composé comme du texte dans les documents.
    [many] Ce qui en est dans { $count } éléments reste tel quel, et est composé comme du texte dans les documents.
   *[other] Ce qui en est dans { $count } éléments reste tel quel, et est composé comme du texte dans les documents.
}

## Citing, notes, and what is put into the text.

editor-note = Note
editor-insert = Insérer
editor-insert-part = Partie
editor-spelling-checked = Orthographe · vérifiée pendant que vous écrivez
editor-spelling-unchecked = Orthographe · non vérifiée
editor-equation = Équation
editor-table = Tableau…
editor-table-file = Tableau depuis un fichier…
editor-formula = Formule
editor-pointer = Renvoi…
editor-target = Cible de renvoi
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Numéro
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Placer des numéros
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Faire des numéros de tous les semblables…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Faire des numéros de tous les semblables
editor-like-numbering = Numérotation
editor-like-new = Nouvelle
editor-like-belongs = Appartient à
editor-like-found = { $count ->
    [one] Un seul trouvé
    [many] { $count } trouvés
   *[other] { $count } trouvés
}
# Ticks all that were found, or none of them.
editor-like-all = Tous
editor-like-none = Aucun
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Pas dans l’ordre
editor-like-make = { $count ->
    [one] Faire un numéro
    [many] Faire { $count } numéros
   *[other] Faire { $count } numéros
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name } : { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = image

## Choosing a work to cite.

editor-picker = Choisir une référence
editor-picker-placeholder = Citer : auteur, titre, année
editor-picker-search = Rechercher des références
editor-picker-results = Références
editor-picker-in-project = Dans ce document
editor-picker-recent = Ajoutées récemment
editor-picker-empty = Vous n’avez pas encore de références.
editor-picker-no-match = Aucune de vos références ne contient ces mots.
editor-picker-type = Tapez pour chercher dans vos références.
editor-picker-new = Nouvelle référence…
editor-picker-import = Importer…

## A citation, and each work in it.

editor-citation = Citation
editor-citation-add = Ajouter une œuvre
editor-citation-add-purpose = Ajouter une œuvre à la citation
editor-citation-in-text = Auteur dans le texte : Nagy (1979)
editor-citation-remove = Retirer la citation
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Copier la citation
editor-citation-split = Séparer la citation
editor-citation-split-hint = Les mots avant et après deviennent du texte de la ligne, et chaque œuvre une citation à part, avec sa page et rien d’autre
editor-citation-not-in-library = Vous n’avez pas cette référence.
editor-citation-edit-reference = Modifier la référence
editor-citation-before = Avant
editor-citation-after = Après
editor-citation-locator-kind = Repère
editor-citation-suppress-author = Omettre l’auteur
editor-citation-remove-work = Retirer cette œuvre
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Une citation ne peut pas se placer là
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = La référence n’a pas pu être gardée avec le document
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [référence introuvable]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (citation)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Page
editor-locator-chapter = Chapitre
editor-locator-section = Section
editor-locator-paragraph = Paragraphe
editor-locator-line = Ligne
editor-locator-verse = Verset
editor-locator-book = Livre
editor-locator-volume = Volume
editor-locator-part = Partie
editor-locator-column = Colonne
editor-locator-folio = Folio
editor-locator-figure = Figure
editor-locator-note = Note
editor-locator-number = Numéro
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Note { $number }
editor-note-place = Placement
editor-note-place-format = Comme le type de document
editor-note-place-foot = En bas de page
editor-note-place-end = En fin de texte
editor-note-placeholder = Le texte de la note

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Type de mots
editor-words-kind-now = Type de mots : { $kind }
editor-marks = Marques
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Plus
editor-marks-shown = Caractères invisibles
editor-breaks = Sauts et espaces
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Touche Entrée
editor-enter-paragraph = Saut de paragraphe
editor-enter-line = Saut de ligne
editor-image = Image
# A name or a number that follows what it says: a menu of those there are.
editor-field = Champ

## The words beside a line, in the margin across from the numbers

editor-annotation = Annotation
# In the right-click menu of the text.
editor-annotation-item = Annotation…
# Its field, named by the margin that it stands in.
editor-annotation-right = Marge de droite
editor-annotation-left = Marge de gauche

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Commence là où la ligne précédente s’arrête

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Recommencer ici

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Début de { $name }
editor-numbering-stop = Fin de { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Aucun
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Jaune
editor-highlight-green = Vert
editor-highlight-blue = Bleu
editor-highlight-pink = Rose
editor-highlight-orange = Orange
editor-highlight-purple = Violet
editor-highlight-grey = Gris
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Plus de couleurs…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Couleur de surlignage

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = La langue du document
