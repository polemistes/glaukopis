# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Label
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: as it stands
kinds-title = Labels
kinds-subtitle = Labels of your own for the elements of this document, each with a colour. They change nothing that is printed.
kinds-new = New label
kinds-new-ellipsis = New label…
kinds-change = Change the label
kinds-manage = Labels of this document…
kinds-none-of-them = None
kinds-none = No labels yet. A label is a name and a colour of your own for elements: a character, a place, an idea.
kinds-name = Name
kinds-name-placeholder = Character, place, idea…
kinds-name-taken = There is a label of that name already.
kinds-colour = Colour
kinds-colour-teal = Teal
kinds-colour-amber = Amber
kinds-colour-violet = Violet
kinds-colour-rose = Rose
kinds-colour-green = Green
kinds-colour-blue = Blue
kinds-colour-rust = Rust
kinds-colour-olive = Olive
kinds-colour-slate = Slate
kinds-colour-plum = Plum
kinds-template = Text to begin with
kinds-template-placeholder = Appearance
    Wants
    Fears
kinds-template-hint = An element without text that is given this label begins with these lines, one paragraph each.
kinds-begins = An element with this label writes in
kinds-begins-hint = The text begins in this kind of paragraph, where the element has none yet
kinds-create = Create
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elements
}
kinds-delete-title = Delete the label “{ $name }”?
kinds-delete-message = { $count ->
    [0] No element has this label.
    [one] The one element with this label will have none.
   *[other] The { $count } elements with this label will have none.
}
