## The surface of an element (records 0143 and 0173): what stands under it as cards and stacks, arranged by hand.

surface-of = The surface of “{ $name }”
surface-empty = Nothing stands under this element yet.
surface-show-all = Show it all
# Ctrl+Shift+G on an element with text of its own, which taking it apart would lose.
surface-has-text = It has text of its own, and is not taken apart.
# A card with neither name nor text.
surface-empty-card = Empty
surface-link-handle = Drag to another card to associate them
surface-menu = Menu
# The dot at the corner of a card taken in and not yet looked at.
surface-unseen = Not looked at
# The menu of the ground of a surface.
surface-new-here = New element here
# In the head of the pile of what is not placed: places all of it on the surface.
surface-spread-out = Spread out
surface-make-stack = Stack
# The pile of what has no place on the surface of a document.
surface-not-placed = Not placed
# In the menu of what is a line of a stack: it is loose where the stack is, and lies where it lay.
surface-take-out = Take out of the stack
# The mark of a line or a row whose snippet or stack lies on the surface itself, read aloud.
surface-lies-on = On the surface

## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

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
surface-save-document = Save as a document
surface-saved-document = Saved as the document “{ $name }”
surface-not-saved = Could not be saved as a document.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Could not be put on the surface.
