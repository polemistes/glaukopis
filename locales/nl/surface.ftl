## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Alles tonen

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Sleep documenten en elementen uit de lijst hierheen.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Uitvouwen
surface-collapse = Invouwen
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Eén element eronder
   *[other] { $count } elementen eronder
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Bundelen
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Van het werkvlak verwijderen
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Naar werkvlak kopiëren
surface-save-document = Opslaan als document
surface-saved-document = Opgeslagen als het document ‘{ $name }’
surface-not-saved = Kon niet als document worden opgeslagen.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Kon niet op het werkvlak worden gelegd.
