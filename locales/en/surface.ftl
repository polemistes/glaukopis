## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Show it all

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Drag documents and elements here from the list.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Expand
surface-collapse = Collapse
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] One element under it
   *[other] { $count } elements under it
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Gather
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Remove from surface
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Copy to surface
surface-save-document = Save as a document
surface-saved-document = Saved as the document “{ $name }”
surface-not-saved = Could not be saved as a document.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Could not be put on the surface.
