## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Vis det hele

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Træk dokumenter og elementer hertil fra listen.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Fold ud
surface-collapse = Fold sammen
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Ét element under det
   *[other] { $count } elementer under det
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Saml
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Fjern fra fladen
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Kopiér til en flade
surface-save-document = Gem som et dokument
surface-saved-document = Gemt som dokumentet »{ $name }«
surface-not-saved = Kunne ikke gemmes som et dokument.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Kunne ikke lægges på fladen.
