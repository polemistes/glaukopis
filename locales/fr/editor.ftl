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
editor-block-quotation = Citation en retrait
editor-list = Liste
editor-text = Texte
editor-text-hint = Un paragraphe
editor-quotation-hint = Les mots d’un autre, détachés du texte
editor-list-hint = Un point d’une liste ; un retrait fait une liste dans la liste
editor-numbered-list = Liste numérotée
editor-numbered-list-hint = Un point d’une liste numérotée ; un retrait fait une liste dans la liste
editor-todo = À faire
editor-todo-hint = Un point à cocher quand c’est fait ; un retrait fait une liste dans la liste
editor-verse = Vers
editor-verse-hint = Une ligne de poésie, de théâtre ou de transcription, gardée comme une ligne
editor-speaker = Locuteur
editor-speaker-hint = Qui parle : sur une ligne à part, ou comme mots dans une ligne
editor-direction = Didascalie
editor-direction-hint = Ce qui se fait sur scène : sur une ligne à part, ou comme mots dans une ligne
editor-line-numbers-from = Numéroter à partir de
editor-line-numbers-every = Afficher un numéro tous les
editor-line-numbers-number = Il faut un nombre entier.
editor-line-number = Son numéro ou son étiquette
editor-line-number-placeholder = Comptée comme les autres
editor-line-number-held = Ligne comptée, dont le numéro n’est pas affiché dans le document. Appuyez pour lui donner un numéro à elle.
# How the lines of a stretch are numbered: see ADR 0041.
editor-numbering = Numérotation
editor-numbering-none = Sans numérotation
editor-numbering-counted = Compte à partir du premier numéro donné
editor-numbering-given = Seulement les numéros donnés
editor-line-numbers-every-layout = Selon l’Aspect : tous les { $every }
editor-line-numbers-side = Côté des numéros
editor-side-layout = Selon l’Aspect ({ $side })
editor-side-left = Gauche
editor-side-right = Droite
# Over a number in the margin of the text, which opens a field for it when pressed.
editor-line-number-press = Le numéro de cette ligne : appuyez pour le changer

## The bracket at the left of paragraphs of one kind standing together (a
## run), named by the kind; its menu says what is said of them.
# After the name of the kind, where the lines of the run are numbered: "Verse · numbered".
editor-bracket-numbered = lignes numérotées
editor-run-label-hint = { $kind } · appuyez pour voir ce qui est dit de ces paragraphes
editor-run-select = Sélectionner ces paragraphes
editor-run-to-text = En faire du texte
editor-run-begin = Commencer une nouvelle suite ici
editor-run-join = Joindre à la suite d’avant
editor-kinds-text = Texte
editor-kinds-quotation = Citation
editor-kinds-verse = Vers
editor-kinds-script = Scénario
editor-kinds-list = Liste
editor-kinds-more = Autres
editor-kinds-words = Mots
editor-attribution = Attribution
editor-attribution-hint = De qui sont les mots d’une citation
editor-epigraph = Épigraphe
editor-epigraph-hint = Une citation en tête d’une partie
editor-headword = Entrée
editor-headword-hint = Le mot qu’un glossaire explique
editor-gloss = Glose
editor-gloss-hint = Ce que l’entrée veut dire
editor-code = Code
editor-code-hint = Une ligne de code, ou de tout ce qui est gardé lettre pour lettre
editor-break = Séparation
editor-break-hint = Une pause entre deux parties, avec le signe que l’Aspect lui donne
editor-draft = Note de travail
editor-draft-hint = Pour vos yeux : elle ne va dans aucun document
editor-foreign = Mots étrangers
editor-foreign-hint = Des mots dans une autre langue, que l’orthographe suit
editor-title-of-work = Titre d’œuvre
editor-title-of-work-hint = Le titre d’un livre, d’une pièce, d’un tableau
editor-term = Terme
editor-term-hint = Un terme là où il est employé pour la première fois
editor-mention = Mention
editor-mention-hint = Un mot dont on parle en tant que mot, entre guillemets
editor-highlight = Surlignage
editor-highlight-hint = Pour l’œil, à l’écran : il ne va dans aucun document
editor-underline = Souligné
editor-code-words = Code dans la ligne
editor-scene = Intitulé de scène
editor-scene-hint = Où et quand se passe une scène : INT. MAISON – NUIT
editor-action = Action
editor-action-hint = Ce qui se voit et se fait
editor-character = Personnage
editor-character-hint = Qui dit le dialogue qui suit
editor-dialogue = Dialogue
editor-dialogue-hint = Ce qui se dit
editor-parenthetical = Indication
editor-parenthetical-hint = Comment une réplique est dite
editor-transition = Transition
editor-transition-hint = Comment une scène fait place à la suivante : FONDU AU NOIR
editor-comment = Commentaire
editor-parallel = Deux textes côte à côte
editor-page-break = Saut de page
editor-column-break = Saut de colonne
editor-paragraph-kind = Type de paragraphe
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Type de paragraphe : { $kind }

## The kind menu: the kinds written with those where the cursor is, the kinds at hand,
## the whole catalogue under "More…", and the layout that sets them at its foot.
## The words menu, with the kinds of words. And a kind of the writer's own, in its dialog.

editor-kinds-menu-more = Autres…
editor-kinds-mixed = Plusieurs
editor-kinds-own = Les vôtres
editor-kinds-make = Créer un type…
editor-kinds-change-own = Modifier un type à vous…
editor-kinds-change-look = L’aspect de « { $kind } »…
editor-words-make = Créer un type de mots…
# Beside the language of the map, first among the languages foreign words may be in.
editor-foreign-of-text = La langue du texte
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
editor-language-other-hint = Le passage est vérifié avec le dictionnaire de sa langue, s’il en a été importé un, et laissé tel quel sinon ; un document que l’on fait indique la langue à Word, OpenDocument, Typst et LaTeX.
editor-own-kind-new = Un type à vous
editor-own-kind-change = Modifier le type
editor-own-kind-name = Nom
editor-own-kind-name-placeholder = Lettre, télégramme, prière…
editor-own-kind-words-placeholder = Nom de navire, latin, mot-clé…
editor-own-kind-name-taken = Il y a déjà un type de ce nom.
editor-own-kind-based-on = Fondé sur
editor-own-kind-based-on-hint = Ce qui n’est pas dit ci-dessous est comme dans ce type
editor-own-kind-look = En quoi il diffère
editor-own-kind-create = Créer
editor-own-kind-delete-title = Supprimer le type « { $name } » ?
editor-own-kind-delete-message = { $count ->
    [0] Aucun texte n’en est.
    [one] Ce qui en est dans un élément reste tel quel, et est composé comme du texte dans les documents.
    [many] Ce qui en est dans { $count } éléments reste tel quel, et est composé comme du texte dans les documents.
   *[other] Ce qui en est dans { $count } éléments reste tel quel, et est composé comme du texte dans les documents.
}

## Citing, notes, and what is put into the text.

editor-cite-here = Citer une œuvre ici
editor-note = Note
editor-note-selection = Faire de la sélection une note
editor-insert = Insérer
editor-spelling-checked = Orthographe · vérifiée pendant que vous écrivez
editor-spelling-unchecked = Orthographe · non vérifiée
editor-equation = Équation
editor-table = Tableau…
editor-table-file = Tableau depuis un fichier…
editor-formula = Formule
editor-pointer = Renvoi…
editor-refmark-title = Numéro dans la ligne
editor-refmark-label = Étiquette
editor-refmark-placeholder = 3:16, 327a, 1094a1
editor-refmark-dialog-hint = La marque ne fait pas partie des mots : l’orthographe, la recherche et le compte des mots l’ignorent. L’Aspect dit si elle est surélevée dans la ligne ou placée dans la marge.
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = image

## More.


## Choosing a work to cite.

editor-picker = Choisir une référence
editor-picker-placeholder = Citer : auteur, titre, année
editor-picker-search = Rechercher des références
editor-picker-results = Références
editor-picker-in-project = Dans ce projet
editor-picker-recent = Ajoutées récemment
editor-picker-empty = Votre bibliothèque est vide.
editor-picker-no-match = Rien dans votre bibliothèque ne contient ces mots.
editor-picker-type = Tapez pour chercher dans votre bibliothèque.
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
editor-citation-split = Séparer les mots de la citation
editor-citation-split-hint = Les mots avant et après deviennent du texte de la ligne, et chaque œuvre une citation à part, avec sa page et rien d’autre
editor-citation-not-in-library = Cette référence n’est pas dans votre bibliothèque.
editor-citation-edit-reference = Modifier la référence
editor-citation-before = Avant
editor-citation-before-placeholder = voir, cf.
editor-citation-after = Après
editor-citation-after-placeholder = et passim
editor-citation-locator-kind = Type de repère
editor-citation-suppress-author = L’auteur est nommé dans ma phrase : donner l’année seulement
editor-citation-remove-work = Retirer cette œuvre
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Une citation ne peut pas se placer là
# The project keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = La référence n’a pas pu être gardée avec le projet
# Stands in the text in place of a citation of a work that is in neither the library nor the project.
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
editor-note-place = Où la note se trouve
editor-note-place-format = Là où l’Aspect met les notes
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
editor-inline-number = Numéro dans la ligne…

## The numbering of lines, in two windows, and the side of the annotations (stage 2 of the contributors and the lines)
# The title of the window, and the item of the text's right-click menu that opens it.
editor-numbering-from-here = Numérotation des lignes à partir d’ici
editor-numbering-from-here-item = Numérotation des lignes à partir d’ici…
editor-numbering-of-line = Numérotation de cette ligne
editor-numbering-of-line-item = Numérotation de cette ligne…
# In the menu of a run's bracket.
editor-run-numbering = Numérotation des lignes…
# Count the lines of: every kind, or one kind of paragraph.
editor-numbering-only = Compter les lignes de
editor-numbering-every-kind = Tous les types
editor-line-counted = Comptée
editor-line-shown = Son numéro est affiché
editor-line-shown-others = Comme les autres
editor-line-shown-always = Toujours
editor-line-shown-never = Jamais
# Named by the margin the annotation goes to.
editor-line-annotation-right = Annotation dans la marge de droite
editor-line-annotation-left = Annotation dans la marge de gauche
editor-line-annotation-placeholder = Un mètre, le numéro d’une autre édition

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Commence là où la ligne précédente s’arrête

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text and in the head of rich text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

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
editor-highlight-other = Une autre…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Couleur de surlignage

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = La langue du document
