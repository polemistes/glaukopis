## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Mostrar tudo

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Arraste documentos e elementos da lista para aqui.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Expandir
surface-collapse = Contrair
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Um elemento sob ele
    [many] { $count } elementos sob ele
   *[other] { $count } elementos sob ele
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Reunir
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Retirar do mural
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Copiar para um mural
surface-save-document = Guardar como documento
surface-saved-document = Guardado como o documento «{ $name }»
surface-not-saved = Não foi possível guardá-lo como documento.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Não foi possível pô-lo no mural.
