## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Arată tot

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Trageți aici documente și elemente din listă.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Desfă
surface-collapse = Strânge
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Un element sub el
    [few] { $count } elemente sub el
   *[other] { $count } de elemente sub el
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Adună
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Scoate de pe suprafață
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Copiază pe suprafață
surface-save-document = Salvează ca document
surface-saved-document = Salvat ca documentul „{ $name }”
surface-not-saved = Nu s-a putut salva ca document.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Nu s-a putut pune pe suprafață.
