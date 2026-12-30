## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Tout afficher

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Glissez ici des documents et des éléments depuis la liste.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Déplier
surface-collapse = Replier
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Un élément dessous
    [many] { $count } éléments dessous
   *[other] { $count } éléments dessous
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Rassembler
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Retirer de la surface
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Copier sur une surface
surface-save-document = Enregistrer comme document
surface-saved-document = Enregistré comme document « { $name } »
surface-not-saved = N’a pas pu être enregistré comme document.
# What was dragged onto the surface could not be copied there.
surface-not-taken = N’a pas pu être mis sur la surface.
