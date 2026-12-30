## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Näytä kaikki

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Vedä tähän asiakirjoja ja elementtejä luettelosta.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Laajenna
surface-collapse = Kutista
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Yksi elementti sen alla
   *[other] { $count } elementtiä sen alla
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Kokoa
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Poista pinnalta
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Kopioi pinnalle
surface-save-document = Tallenna asiakirjana
surface-saved-document = Tallennettu asiakirjana ”{ $name }”
surface-not-saved = Ei voitu tallentaa asiakirjana.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Ei voitu panna pinnalle.
