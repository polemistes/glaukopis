# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Nom de l’élément
text-grip = Déplacer ou modifier cet élément
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Sous « { $name } »
text-drop-after = Après « { $name } »
text-drop-before = Avant « { $name } »
text-make-paragraph-element = Faire du paragraphe un élément
text-make-selection-element = Faire de la sélection un élément
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Afficher sur la page
text-paragraph-holds = Le paragraphe contient { $things } et n’est pas devenu un élément
text-selection-holds = Ce qui est sélectionné contient { $things } et n’est pas devenu un élément
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = une citation
text-holds-footnote = une note
text-holds-math = une formule
text-holds-number = un numéro
text-holds-crossref = un renvoi
text-holds-field = un champ
text-holds-linemark = un numéro réglé à la main ou une annotation
text-holds-other = quelque chose qu’un nom ne peut pas contenir
text-join = Joindre à l’élément au-dessus
text-open-as-map = Entrer

## Associations, in the margin

text-associations = Associations
text-outline = Plan
text-outline-between = Entre le plan et le texte
text-go-to = Aller à « { $name } »
text-add-label = Ajouter une étiquette…
text-change-label = Changer l’étiquette…
text-remove-association = Retirer l’association
text-hint-linking = Cliquez sur le nom de l’élément à associer · { $esc } pour renoncer

## Under the text

text-notes = { $count ->
    [one] { $count } note
    [many] { $count } notes
   *[other] { $count } notes
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nouvel élément · { $alt }+{ $shift }+{ $enter } un sous-élément · { $at } citer
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } faire du paragraphe un élément · { $alt }+{ $shift }+{ $enter } un sous-élément · { $at } citer
text-keys-selection = { $alt }+{ $enter } faire de la sélection un élément · { $alt }+{ $shift }+{ $enter } un sous-élément · { $at } citer

## Fewer words, stage 2 (agent "chrome")

text-unfold = Déplier cet élément
text-fold-this = Replier cet élément
text-unfold-all-under = Déplier tous les sous-éléments
text-fold-all-sub = Replier tous les sous-éléments
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Déplier · avec Maj, tous les sous-éléments aussi
text-fold-this-shift = Replier cet élément · avec Maj, déplier tous les sous-éléments
# The buttons of the outline.
text-outline-unfold = Déplier les sous-éléments
text-outline-fold-sub = Replier les sous-éléments
