## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Pokaż całość

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Przeciągnij tu dokumenty i elementy z listy.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Rozwiń
surface-collapse = Zwiń
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Jeden element pod nim
    [few] { $count } elementy pod nim
    [many] { $count } elementów pod nim
   *[other] { $count } elementów pod nim
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Zbierz
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Usuń z planszy
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Kopiuj na planszę
surface-save-document = Zapisz jako dokument
surface-saved-document = Zapisano jako dokument „{ $name }”
surface-not-saved = Nie udało się zapisać jako dokumentu.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Nie udało się umieścić na planszy.
