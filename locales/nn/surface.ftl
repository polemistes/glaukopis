## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Vis alt

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Dra dokument og element hit frå lista.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Utvid
surface-collapse = Trekk saman
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Eitt element under det
   *[other] { $count } element under det
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Samle
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Fjern frå flata
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Kopier til flate
surface-save-document = Lagre som dokument
surface-saved-document = Lagra som dokumentet «{ $name }»
surface-not-saved = Kunne ikkje lagrast som dokument.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Kunne ikkje leggjast på flata.
