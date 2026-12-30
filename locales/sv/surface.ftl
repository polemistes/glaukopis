## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Visa allt

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Dra dokument och element hit från listan.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Fäll ut
surface-collapse = Fäll ihop
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Ett element under det
   *[other] { $count } element under det
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Samla
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Ta bort från ytan
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Kopiera till yta
surface-save-document = Spara som ett dokument
surface-saved-document = Sparades som dokumentet ”{ $name }”
surface-not-saved = Kunde inte sparas som ett dokument.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Kunde inte läggas på ytan.
