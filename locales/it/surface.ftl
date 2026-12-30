## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Mostra tutto

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Trascina qui documenti ed elementi dall'elenco.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Espandi
surface-collapse = Contrai
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Un elemento sotto
    [many] { $count } elementi sotto
   *[other] { $count } elementi sotto
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Raggruppa
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Togli dal tavolo
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Copia su un tavolo
surface-save-document = Salva come documento
surface-saved-document = Salvato come documento «{ $name }»
surface-not-saved = Non si è potuto salvare come documento.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Non si è potuto mettere sul tavolo.
