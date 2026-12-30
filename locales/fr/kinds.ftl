# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Étiquette
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name } : { $part }
kinds-what-it-is-nothing = { $name } : tel quel
kinds-title = Étiquettes
kinds-subtitle = Vos propres étiquettes pour les éléments de ce document, chacune avec une couleur. Elles ne changent rien à ce qui est imprimé.
kinds-new = Nouvelle étiquette
kinds-new-ellipsis = Nouvelle étiquette…
kinds-change = Changer l’étiquette
kinds-manage = Étiquettes de ce document…
kinds-none-of-them = Aucun
kinds-none = Pas encore d’étiquettes. Une étiquette est un nom et une couleur de votre choix pour des éléments : un personnage, un lieu, une idée.
kinds-name = Nom
kinds-name-taken = Il y a déjà une étiquette de ce nom.
kinds-colour = Couleur
kinds-colour-teal = Sarcelle
kinds-colour-amber = Ambre
kinds-colour-violet = Violet
kinds-colour-rose = Rose
kinds-colour-green = Vert
kinds-colour-blue = Bleu
kinds-colour-rust = Rouille
kinds-colour-olive = Olive
kinds-colour-slate = Ardoise
kinds-colour-plum = Prune
kinds-template = Texte de départ
kinds-template-hint = Un élément sans texte qui reçoit cette étiquette commence par ces lignes, un paragraphe chacune.
kinds-begins = Type de paragraphe
kinds-create = Créer
kinds-elements = { $count ->
    [one] { $count } élément
    [many] { $count } éléments
   *[other] { $count } éléments
}
kinds-delete-title = Supprimer l’étiquette « { $name } » ?
kinds-delete-message = { $count ->
    [0] Aucun élément n’a cette étiquette.
    [one] Le seul élément qui a cette étiquette n’en aura plus.
    [many] Les { $count } éléments qui ont cette étiquette n’en auront plus.
   *[other] Les { $count } éléments qui ont cette étiquette n’en auront plus.
}
