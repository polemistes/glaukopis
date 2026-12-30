## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Zobrazit celou

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Přetáhněte sem dokumenty a prvky ze seznamu.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Rozbalit
surface-collapse = Sbalit
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] Pod ním jeden prvek
    [few] Pod ním { $count } prvky
   *[other] Pod ním { $count } prvků
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Shromáždit
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Odebrat z nástěnky
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Kopírovat na nástěnku
surface-save-document = Uložit jako dokument
surface-saved-document = Uloženo jako dokument „{ $name }“
surface-not-saved = Nelze uložit jako dokument.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Nelze umístit na nástěnku.
